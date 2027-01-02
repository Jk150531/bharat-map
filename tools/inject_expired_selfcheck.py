#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""自检页在「aka 短链全过期」下还出不出 RESULT 行 —— 真机验收链的前置证明。

背景：真机（小米平板5）缺字验收靠的是线上 /selfcheck.html 自己算出的 RESULT 行，
家机看门脚本用 adb uiautomator 读回这行再判。首包 aka 短链 2027-01-08 到期，
若这页依赖 aka，到期后读回永远拿不到行，整条验收链就断了。

三档：
  normal   不拦任何请求 —— 基准行
  aka404   把 aka.doubaocdn.com 全打成 404 + HTML 错误页 —— 判 RESULT 行是否与基准逐字相等
  origin404 把 jk150531.github.io 打成 404 —— 正控：证明 route 拦截确实生效（否则 aka404 的
           「0 条 aka 请求」是空判，页面本来就自包含）

判据（aka404 档）：
  1) 出 RESULT 行，且 selfcheck_judge.py rc=0（ACCEPT）
  2) 与 normal 档 RESULT 行逐字相等
  3) blocked 计数 > 0 说明真的拦到东西；aka 请求数如实记录（本页自包含，预期 0）
正控（origin404 档）：页面打不开或拿不到 RESULT 行 → control=OK；拿得到 → control=BROKEN（判失败）

用法：
  env -u FONTCONFIG_FILE /opt/python3.12/bin/python3 tools/inject_expired_selfcheck.py [--url URL] [--vp 1280x800] [--dsf 2]
"""
import argparse, glob, json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright

HTML404 = ("<!doctype html><html><head><title>404</title></head><body>"
           "<h1>Not Found</h1><p>The requested URL was not found on this server.</p>"
           "</body></html>")
AKA = "aka.doubaocdn.com"

ap = argparse.ArgumentParser()
ap.add_argument("--url", default="https://jk150531.github.io/bharat-map/selfcheck.html")
ap.add_argument("--vp", default="1280x800")
ap.add_argument("--dsf", type=float, default=2.0)
ap.add_argument("--timeout", type=int, default=60000)
a = ap.parse_args()
W, H = [int(x) for x in a.vp.lower().split("x")]
HOST = a.url.split("//", 1)[1].split("/", 1)[0]


def find_chrome():
    for pat in ("/opt/vm/preinstall/ms-playwright/chromium-*/chrome-linux/chrome",
                os.path.expanduser("~/.cache/ms-playwright/chromium-*/chrome-linux/chrome")):
        hit = sorted(glob.glob(pat))
        if hit:
            return hit[-1]
    return None


def judge(text):
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    j = subprocess.run([sys.executable, os.path.join(root, "tools", "selfcheck_judge.py"), "--text", text],
                       capture_output=True, text=True)
    return j.returncode, (j.stdout + j.stderr).strip().replace("\n", " ")


def run(br, mode):
    """返回 dict：res 行、judge rc、请求统计。"""
    blk_aka = mode in ("aka404",)
    blk_org = mode in ("origin404",)
    ctx = br.new_context(viewport={"width": W, "height": H}, device_scale_factor=a.dsf)
    cnt = {"aka": 0, "host": 0, "other": 0, "blocked": 0}
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:120]))

    def handler(route, request):
        u = request.url
        h = u.split("//", 1)[-1].split("/", 1)[0] if "//" in u else ""
        if AKA in h:
            cnt["aka"] += 1
        elif h == HOST:
            cnt["host"] += 1
        else:
            cnt["other"] += 1
        hit = (blk_aka and AKA in h) or (blk_org and h == HOST)
        if hit:
            cnt["blocked"] += 1
            route.fulfill(status=404, content_type="text/html; charset=utf-8", body=HTML404)
        else:
            route.continue_()

    ctx.route("**/*", handler)
    t0 = time.time()
    res, http = "", "?"
    try:
        wait = 8000 if blk_org else a.timeout  # 正控档只需证明「拿不到行」，不等满 60s
        # Pages 边缘偶发对同一路径返 503（2027-01-01 22:1x 实测 aka404 档整档 64.1s 只拿到 503 空页）：
        # 换 cb 重试，最多 3 次；只有 200 才继续等 RESULT，否则如实记 http 并判 NO-RES。
        r, tries = None, 0
        while tries < 3:
            tries += 1
            try:
                r = pg.goto(a.url + ("?cb=%d_%d" % (int(t0 * 1000), tries)), wait_until="load", timeout=wait)
            except Exception as e:
                errs.append("GOTO " + str(e)[:60]); r = None
            http = r.status if r else "?"
            if http == 200:
                break
            time.sleep(1.5)
        pg.wait_for_function("(document.getElementById('res')||{}).innerText && "
                             "document.getElementById('res').innerText.indexOf('RESULT')>=0",
                             timeout=wait)
        res = pg.inner_text("#res").replace("\n", " | ").strip()
    except Exception as e:  # 正控档预期会在这里失败
        res = ""
        errs.append("NO-RES " + str(e)[:90])
    # aka 拦截是否活着：页面本身 0 条 aka 请求（自包含），所以主动发一次 aka fetch 当正控，
    # 不能拿「页里 0 条 aka」当「aka 已拦住」的证据。注意 img 不设 width/height 时 headless 不发起请求。
    probe = {"fired": 0, "blocked": 0, "status": "skip"}
    if blk_aka and res:
        before = cnt["blocked"]
        try:
            probe["status"] = pg.evaluate(
                "async()=>{try{const r=await fetch('https://aka.doubaocdn.com/s/probe_expired_selfcheck"
                ".png?cb='+Date.now());return 'status='+r.status}catch(e){return 'ERR '+e.message.slice(0,40)}}")
            time.sleep(0.5)
            probe["fired"] = cnt["aka"]
            probe["blocked"] = cnt["blocked"] - before
        except Exception as e:
            errs.append("PROBE " + str(e)[:60])
    dt = round(time.time() - t0, 2)
    ctx.close()
    rc, jout = judge(res) if res else (2, "JUDGE skipped (no RESULT)")
    return {"mode": mode, "http": http, "tries": tries, "t": dt, "res": res, "judge_rc": rc,
            "judge": jout[:160], "cnt": cnt, "probe": probe, "errs": errs[:3]}


with sync_playwright() as p:
    kw = {"args": ["--font-render-hints=none", "--font-render-hinting=none"]}
    exe = find_chrome()
    if exe:
        kw["executable_path"] = exe
        print("CHROME " + exe)
    b = p.chromium.launch(**kw)
    print("URL %s\nVP %dx%d dsf=%s HOST=%s" % (a.url, W, H, a.dsf, HOST))
    base = run(b, "normal")
    aka = run(b, "aka404")
    org = run(b, "origin404")
    b.close()

for r in (base, aka, org):
    print("[%s] http=%s t=%ss blocked=%d aka_req=%d host_req=%d judge_rc=%d"
          % (r["mode"], r["http"], r["t"], r["cnt"]["blocked"], r["cnt"]["aka"],
             r["cnt"]["host"], r["judge_rc"]))
    print("  RES " + (r["res"][:300] if r["res"] else "(none)"))
    print("  JDG " + r["judge"])
    if r["errs"]:
        print("  ERR " + " ; ".join(r["errs"]))

print("\nPROBE aka-in-aka404 fired=%d blocked=%d %s" % (aka["probe"]["fired"], aka["probe"]["blocked"], aka["probe"]["status"]))
same = bool(base["res"]) and base["res"] == aka["res"]
ctrl = (not org["res"])
checks = {
    "base_accept": base["judge_rc"] == 0,
    "aka_accept": aka["judge_rc"] == 0,
    "aka_res_same": same,
    "aka_intercept_alive": aka["probe"]["blocked"] > 0 and "status=404" in aka["probe"]["status"],      # 塞图的 aka 请求确实被 404
    "page_selfcontained_no_aka": base["cnt"]["aka"] == 0,    # 页面自身 0 条 aka 请求
    "control_blocking_effective": ctrl,                      # 同源也拦 → 拿不到行，证明 route 有效
    "no_pageerror": not base["errs"] and not aka["errs"],
}
ok = all(checks.values())
print("\nSUMMARY " + json.dumps({"vp": "%dx%d" % (W, H), "dsf": a.dsf,
                                 "aka_req_normal": base["cnt"]["aka"],
                                 "aka_req_blocked": aka["cnt"]["aka"],
                                 "blocked_in_aka": aka["cnt"]["blocked"],
                                 "t_normal": base["t"], "t_aka404": aka["t"],
                                 "control_origin404_res": "none" if ctrl else "GOT-RES",
                                 "checks": checks, "pass": ok}, ensure_ascii=False))
print("RESULT " + ("PASS" if ok else "FAIL"))
sys.exit(0 if ok else 1)
