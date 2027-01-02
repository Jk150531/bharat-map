#!/usr/bin/env python3
# 跨版本升级实测：老用户缓存着 vNNN，发新版本后打开会不会白屏/永久卡旧版。
# sw.js 是「导航先给缓存、后台回填」(stale-while-revalidate) + CACHE 名带版本号，
# 所以升级路径=旧 index 再来一次，然后 activate 删旧桶、下一次吃新。这条从没实测过。
#
# 用法：env -u FONTCONFIG_FILE /opt/python3.12/bin/python3 tools/swupgrade_probe.py [--port 8987]
# 判据：最后一次访问 build 必须是新版；全程 pageerror=0；每步 pol>0（没白屏）；最终受控=true。
# 收尾：无论成败都还原 publish/index.html、version.json、sw.js（还原后 git status 应干净）。
import argparse
import http.server
import json
import os
import re
import shutil
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "publish")
UA = ("Mozilla/5.0 (Linux; Android 14; RMX5062) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/131.0.0.0 Mobile Safari/537.36")
JS = ("async()=>{const r=await navigator.serviceWorker.getRegistration();let ks=[];"
      "try{ks=await caches.keys()}catch(e){};"
      "return {build:window.__BUILD||'',pol:document.querySelectorAll('#gl-labels text').length,"
      "ctl:!!(navigator.serviceWorker&&navigator.serviceWorker.controller),"
      "act:(r&&r.active)?(r.active.state||'?'):'none',keys:ks.join('|'),"
      "waiting:!!(r&&r.waiting),installing:!!(r&&r.installing)}}")


def snapshot():
    out = {}
    for rel in ("index.html", "version.json", "sw.js"):
        p = os.path.normpath(os.path.join(PUB, rel))
        out[p] = open(p, "rb").read()
    return out


def bump(old, new):
    """把 publish 假装成新版本：index 的 ?b=、version.json 的 build、sw.js 的 CACHE/MIRC。"""
    o = old.lstrip("v")
    n = new.lstrip("v")
    for rel, pairs in (
        ("index.html", [(old, new)]),   # 含 window.__BUILD 与 ?b=，只替版本串
        ("version.json", [(f'"bharat{o}"', f'"bharat{n}"')]),
        ("sw.js", [(f"bharat-{old}-1", f"bharat-{new}-1"), (f"bharat-{old}-mir", f"bharat-{new}-mir")]),
    ):
        p = os.path.normpath(os.path.join(PUB, rel))
        s = open(p, encoding="utf-8").read()
        hit = 0
        for a, b in pairs:
            hit += s.count(a)
            s = s.replace(a, b)
        open(p, "w", encoding="utf-8").write(s)
        print(f"  bump {rel}: 命中 {hit} 处 {pairs[0][0]} -> {pairs[0][1]}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8987)
    ap.add_argument("--out", default="")
    a = ap.parse_args()
    old = json.load(open(os.path.join(ROOT, "version.json"), encoding="utf-8"))["build"]
    old = "v" + re.sub(r"\D", "", str(int(re.sub(r"\D", "", old)) + 1)) if False else "v" + re.sub(r"\D", "", old)
    new = "v" + str(int(old[1:]) + 1)
    bak = snapshot()
    srv = None
    rc = 3
    rows = []
    try:
        os.chdir(PUB)
        class hd(http.server.SimpleHTTPRequestHandler):
            def log_message(self, *x, **k):
                pass

            def end_headers(self):   # GitHub Pages 对 sw.js 发 max-age=600；夹具要等价，
                self.send_header("Cache-Control", "no-cache")   # 否则 Chromium 24h 内不查更新
                super().end_headers()

        socketserver.TCPServer.allow_reuse_address = True
        srv = socketserver.TCPServer(("127.0.0.1", a.port), hd)
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        base = f"http://probe.test:{a.port}/"
        print(f"== sw 升级实测 旧={old} 新={new} base={base}")
        with sync_playwright() as p:
            # app.js 有 qi=/^(localhost|127\.0\.0\.1)$/ 分支：本地主机一律注销 sw + 清缓存。
            # 故用假域名 probe.test 指回 127.0.0.1，并把它标记成安全上下文，sw 才装得上。
            b = p.chromium.launch(executable_path="/usr/local/bin/chromium", args=[
                "--no-sandbox", "--disable-dev-shm-usage",
                "--host-resolver-rules=MAP probe.test 127.0.0.1",
                f"--unsafely-treat-insecure-origin-as-secure=http://probe.test:{a.port}"])
            ctx = b.new_context(viewport={"width": 800, "height": 1280}, user_agent=UA,
                                is_mobile=True, has_touch=True, device_scale_factor=2)
            page = ctx.new_page()
            errs = []
            page.on("pageerror", lambda e: errs.append(str(e)[:120]))

            def visit(tag, wait_ms=0):
                page.goto(base, wait_until="load", timeout=45000)
                if wait_ms:
                    page.wait_for_timeout(wait_ms)
                else:
                    page.wait_for_function("()=>window.__BUILD", timeout=30000)
                page.wait_for_timeout(800)
                d = page.evaluate(JS)
                rows.append((tag, d["build"], d["pol"], d["ctl"]))
                print(f"  {tag:<18} build={d['build'] or '?':<6} pol={d['pol']:<3} 受控={int(d['ctl'])} "
                  f"act={d['act']:<8} w/i={int(d['waiting'])}{int(d['installing'])} keys={d['keys']}")
                return d

            visit("1 首访(装 sw)")
            visit("2 二访(应受控)")
            bump(old, new)
            d3 = visit("3 升版后首访", wait_ms=3000)   # 预期仍 393（stale），后台回填
            d4 = visit("4 升版后二访", wait_ms=3000)   # 预期 394
            ctl = d4["ctl"]
            ok = (d4["build"].endswith(new)) and (not errs) and ctl and all(r[2] > 0 for r in rows)
            print(f"  pageerror={len(errs)} {errs[:2]}")
            print(f"RESULT {'PASS' if ok else 'FAIL'} old={old} new={new} "
                  f"final_build={d4['build']} step3={d3['build']} ctl={int(ctl)} "
                  f"pol_min={min(r[2] for r in rows)}")
            rc = 0 if ok else 3
            b.close()
    finally:
        if srv:
            srv.shutdown()
        for p, data in bak.items():
            open(p, "wb").write(data)
        print("  已还原 publish/index.html、version.json、sw.js")
        if a.out:
            with open(a.out, "w", encoding="utf-8") as f:
                f.write("\n".join(f"{t}\tbuild={b}\tpol={p}\tctl={int(c)}" for t, b, p, c in rows) + "\n")
    return rc


if __name__ == "__main__":
    sys.exit(main())
