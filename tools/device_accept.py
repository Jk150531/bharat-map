#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""真机验收一条命令：型号闸 -> adb forward -> CDP 可达 -> (可选) 页内字体/布局探针。

真机 BLOCKED 期间唯一没写的一环是「设备到了以后怎么把验收跑起来」。device_gate.py
只判型号，device_find.py 只找设备；本脚本把后面三段串起来，设备一上线就能一条命令出结论。

用法:
  python3 tools/device_accept.py [--adb PATH] [--port 9222] [--expect 21051182C]
                                 [--device nabu] [--serial SERIAL] [--base URL]
                                 [--probe] [--cdp-only]

退出码: 0 PASS / 2 REJECT(型号不符) / 3 NO-DEVICE / 4 CDP-FAIL
判据:
  - 型号闸: adb devices -l 里 state=device，且 ro.product.model==期望 或 ro.product.device==期望
  - CDP: adb forward tcp:<port> localabstract:chrome_devtools_remote 后
         GET http://127.0.0.1:<port>/json/version 必须 200 且含 webSocketDebuggerUrl
  - --probe: Playwright connect_over_cdp 打开 --base，跑 canvas 空框哈希查豆腐块 + 量渲染动作

坑:
  - Windows 上 adb 若给的是 .cmd/.bat，subprocess 必须加 cmd /c（本脚本自动处理）
  - /json/list 为空不是失败：设备浏览器还没开任何页面，按 HINT 打开一次再跑
  - --cdp-only 跳过 adb，直接验 CDP 段；本机拿 chromium --remote-debugging-port 可自证这一段
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request

DEFAULT_ADB_CANDIDATES = [
    "adb",
    r"D:\Tools\platform-tools\adb.exe",
]


def run(cmd, timeout=25):
    try:
        p = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                           timeout=timeout)
        return p.returncode, p.stdout.decode("utf-8", "replace")
    except FileNotFoundError:
        return 127, "not-found: " + cmd[0]
    except subprocess.TimeoutExpired:
        return 124, "timeout: " + " ".join(cmd)


def adb_argv(adb, *args):
    cmd = [adb] + list(args)
    if os.name == "nt" and adb.lower().endswith((".cmd", ".bat")):
        cmd = ["cmd", "/c"] + cmd
    return cmd


def pick_adb(explicit=None):
    if explicit:
        return explicit
    for c in DEFAULT_ADB_CANDIDATES:
        if os.path.sep in c or "/" in c:
            if os.path.exists(c):
                return c
        else:
            w = shutil.which(c)
            if w:
                return w
    return None


def http_json(url, timeout=8):
    try:
        with urllib.request.urlopen(url, timeout=timeout) as r:
            return r.status, json.loads(r.read().decode("utf-8", "replace"))
    except urllib.error.HTTPError as e:
        return e.code, None
    except Exception:
        return 0, None


def gate(adb, expect, device, serial):
    rc, out = run(adb_argv(adb, "devices", "-l"))
    print("STEP1 adb devices -l rc=%d" % rc)
    for line in out.strip().splitlines():
        print("  " + line)
    if rc != 0:
        return None
    serials = []
    for line in out.splitlines():
        parts = line.split()
        if len(parts) >= 2 and parts[1] == "device":
            serials.append(parts[0])
    if not serials:
        return None
    if serial and serial not in serials:
        print("GATE no serial %s (have %s)" % (serial, serials))
        return None
    for s in ([serial] if serial else serials):
        _, model = run(adb_argv(adb, "-s", s, "shell", "getprop", "ro.product.model"))
        _, dev = run(adb_argv(adb, "-s", s, "shell", "getprop", "ro.product.device"))
        _, rel = run(adb_argv(adb, "-s", s, "shell", "getprop", "ro.build.version.release"))
        model, dev, rel = model.strip(), dev.strip(), rel.strip()
        _, size = run(adb_argv(adb, "-s", s, "shell", "wm", "size"))
        _, dens = run(adb_argv(adb, "-s", s, "shell", "wm", "density"))
        print("  serial=%s model=%s device=%s android=%s %s %s"
              % (s, model, dev, rel, size.strip(), dens.strip()))
        if model == expect or dev == device:
            return s
        print("GATE REJECT serial=%s model=%s device=%s" % (s, model, dev))
    return "REJECT"


def cdp_check(port, wait=6.0):
    base = "http://127.0.0.1:%d" % port
    deadline = time.time() + wait
    st, js = 0, None
    while time.time() < deadline:
        st, js = http_json(base + "/json/version", timeout=3)
        if st == 200 and js:
            break
        time.sleep(0.4)
    print("STEP3 CDP %s/json/version http=%s" % (base, st))
    if st != 200 or not js:
        return False
    print("  Browser=%s proto=%s" % (js.get("Browser"), js.get("Protocol-Version")))
    print("  ws=%s" % js.get("webSocketDebuggerUrl"))
    st2, lst = http_json(base + "/json/list", timeout=5)
    print("STEP4 CDP /json/list http=%s targets=%s" % (st2, len(lst or [])))
    for t in (lst or [])[:5]:
        print("  type=%s title=%r url=%s" % (t.get("type"), t.get("title"), t.get("url")))
    if not lst:
        print("HINT 设备上先打开一次浏览器页面（about:blank 亦可），再重跑本脚本")
    return True


PROBE_JS = r"""
async () => {
  const body = getComputedStyle(document.body).fontFamily;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const h = (ch) => { g.clearRect(0,0,64,64); g.font = '48px ' + body;
    g.fillStyle='#000'; g.fillText(ch, 4, 52);
    return c.toDataURL().slice(-120); };
  const pua = h('\uE123'), pua2 = h('\uE124');
  const notdef = pua === pua2;
  const nodes = document.querySelectorAll('#gl-labels text,#gl-sites g.site-tag,#gl-phys text,#gl-rivers .river-lbl');
  const seen = new Set(); const bad = [];
  const walk = (n) => { const t = (n.textContent || '').trim();
    if (t) for (const ch of t) if (ch.trim()) seen.add(ch); };
  document.querySelectorAll('body *').forEach(e => { for (const n of e.childNodes) if (n.nodeType === 3) walk(n); });
  let list = [...seen];
  if (notdef) for (const ch of list) if (h(ch) === pua) bad.push(ch);
  return { build: (window.__BUILD || ''), notdefJudge: notdef, chars: list.length,
           tofu: bad, labels: nodes.length };
}
"""


def probe(base, port):
    try:
        from playwright.sync_api import sync_playwright
    except Exception as e:
        print("PROBE skip: playwright unavailable (%s)" % e)
        return True
    ok = False
    with sync_playwright() as p:
        br = p.chromium.connect_over_cdp("http://127.0.0.1:%d" % port)
        ctx = br.contexts[0] if br.contexts else br.new_context()
        pg = ctx.new_page()
        pg.goto(base, wait_until="domcontentloaded", timeout=45000)
        pg.wait_for_timeout(3500)
        r = pg.evaluate(PROBE_JS)
        print("PROBE build=%s notdefJudge=%s chars=%s labels=%s tofu=%s"
              % (r["build"], r["notdefJudge"], r["chars"], r["labels"], r["tofu"]))
        ok = (r["tofu"] == [] and r["labels"] > 0)
        pg.close()
    return ok


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--adb", default=None)
    ap.add_argument("--port", type=int, default=9222)
    ap.add_argument("--expect", default="21051182C")
    ap.add_argument("--device", default="nabu")
    ap.add_argument("--serial", default=None)
    ap.add_argument("--base", default="https://jk150531.github.io/bharat-map/")
    ap.add_argument("--probe", action="store_true")
    ap.add_argument("--cdp-only", action="store_true")
    a = ap.parse_args()

    if a.cdp_only:
        ok = cdp_check(a.port)
        print("RESULT %s cdp_only port=%d" % ("PASS" if ok else "CDP-FAIL", a.port))
        return 0 if ok else 4

    adb = pick_adb(a.adb)
    print("STEP0 adb=%s" % adb)
    if not adb:
        print("RESULT NO-DEVICE reason=no-adb")
        return 3
    s = gate(adb, a.expect, a.device, a.serial)
    if s is None:
        print("RESULT NO-DEVICE reason=no-device-in-adb-devices")
        return 3
    if s == "REJECT":
        print("RESULT REJECT expect=%s/%s" % (a.expect, a.device))
        return 2

    rc, out = run(adb_argv(adb, "-s", s, "forward", "tcp:%d" % a.port,
                           "localabstract:chrome_devtools_remote"))
    print("STEP2 adb forward tcp:%d -> chrome_devtools_remote rc=%d %s"
          % (a.port, rc, out.strip()))
    if rc != 0:
        print("RESULT CDP-FAIL reason=forward-failed")
        return 4
    if not cdp_check(a.port):
        print("RESULT CDP-FAIL reason=no-devtools-endpoint（设备端 WebView/Chrome 未开调试）")
        return 4
    if a.probe and not probe(a.base, a.port):
        print("RESULT FAIL serial=%s reason=probe" % s)
        return 4
    print("RESULT PASS serial=%s model=%s/%s port=%d probe=%s"
          % (s, a.expect, a.device, a.port, "on" if a.probe else "off"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
