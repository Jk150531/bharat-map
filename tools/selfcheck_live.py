#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""selfcheck_live.py —— 直接打线上常驻页（Pages /selfcheck.html），确认「从网络取回来的那一份」自己算出的 RESULT。
与 selfcheck_run.py 的区别：那份跑 file://，这份跑 https://，用于证明线上副本与本地同一份、且在浏览器里真跑过。
用法：python3 tools/selfcheck_live.py [--url URL] [--vp WxH] [--dsf N]
"""
import argparse, os, sys
from playwright.sync_api import sync_playwright

DEF = "https://jk150531.github.io/bharat-map/selfcheck.html"
ap = argparse.ArgumentParser()
ap.add_argument("--url", default=DEF)
ap.add_argument("--vp", default="393x851")
ap.add_argument("--dsf", type=float, default=3)
ap.add_argument("--timeout", type=int, default=45000)
a = ap.parse_args()
W, H = [int(x) for x in a.vp.lower().split("x")]


def find_chrome():
    import glob
    for pat in ("/opt/vm/preinstall/ms-playwright/chromium-*/chrome-linux/chrome",
                os.path.expanduser("~/.cache/ms-playwright/chromium-*/chrome-linux/chrome")):
        hit = sorted(glob.glob(pat))
        if hit:
            return hit[-1]
    return None


with sync_playwright() as p:
    kw = {"args": ["--font-render-hinting=none"]}
    exe = find_chrome()
    if exe:
        kw["executable_path"] = exe
        print("CHROME " + exe)
    b = p.chromium.launch(**kw)
    pg = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=a.dsf)
    # Pages 边缘偶发 503/空文档（01-01 22:2x 在两个注入器上各踩一次）；单次取回空页会让本脚本直接抛 traceback，
    # 看不出是「站点坏了」还是「边缘抖了」。判据：每档换 cb 最多 3 次，只有 http==200 才继续等 RESULT。
    import time
    status, tries = 0, 0
    for tries in range(1, 4):
        u = a.url + ("&" if "?" in a.url else "?") + "cb=%d%s" % (
            int(time.time() * 1000), tries if tries > 1 else "")
        try:
            r = pg.goto(u, wait_until="load", timeout=a.timeout)
            status = r.status if r else 0
        except Exception as e:
            status = 0
            print("GOTO-ERR try=%d %s" % (tries, str(e)[:80]))
        if status == 200:
            break
        pg.wait_for_timeout(1200 * tries)
    print("HTTP %s tries=%d url=%s" % (status, tries, pg.url))
    if status != 200:
        print("RESULT FAIL http=%d tries=%d（边缘非 200，重试 3 次仍拿不到；不是自检页结论）" % (status, tries))
        b.close()
        sys.exit(1)
    try:
        pg.wait_for_function("document.getElementById('res').innerText.indexOf('RESULT')>=0", timeout=a.timeout)
    except Exception:
        print("RESULT FAIL no-RESULT 行（http=200 但 %ds 内没算出结论）" % (a.timeout // 1000))
        b.close()
        sys.exit(1)
    print("VP %dx%d dsf=%s" % (W, H, a.dsf))
    print("ENV " + pg.inner_text("#env").replace("\n", " | "))
    res = pg.inner_text("#res").replace("\n", " | ")
    print(res)
    bad = "RESULT PASS" not in res
    # PASS 不够：必须有 total/notdefJudge/notdefRefs 三关，交 selfcheck_judge 复算
    import subprocess
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    j = subprocess.run([sys.executable, os.path.join(root, "tools", "selfcheck_judge.py"), "--text", res],
                       capture_output=True, text=True)
    print(j.stdout.rstrip())
    if j.returncode != 0:
        bad = True
    b.close()
    sys.exit(1 if bad else 0)
