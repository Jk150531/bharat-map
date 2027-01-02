#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""selfcheck_run.py —— 用 Playwright 打开 docs/selfcheck.html，按指定视口/DPR 打印页面自己算出的 RESULT 行。
用法：python3 tools/selfcheck_run.py [--html PATH] [--vp WxH] [--dsf N] [--font-dir DIR]
判据来自页面自身（真机同源逻辑），这里只负责起环境、等结果、原文回显。
"""
import argparse, os, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument("--html", default=os.path.join(ROOT, "docs", "selfcheck.html"))
ap.add_argument("--vp", default="393x851")
ap.add_argument("--dsf", type=float, default=3)
ap.add_argument("--font-dir", default="")
ap.add_argument("--timeout", type=int, default=30000)
a = ap.parse_args()
W, H = [int(x) for x in a.vp.lower().split("x")]
if a.font_dir:
    os.environ["FONTCONFIG_PATH"] = "/etc/fonts"
    os.environ["XDG_DATA_HOME"] = a.font_dir

def find_chrome():
    """容器重启会换 playwright 版本，装好的 chromium 目录名跟库里的期望版本对不上；这里自己找。"""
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
    pg.goto("file://" + os.path.abspath(a.html))
    pg.wait_for_function("document.getElementById('res').innerText.indexOf('RESULT')>=0", timeout=a.timeout)
    res = pg.inner_text("#res").replace("\n", " | ")
    env = pg.inner_text("#env")
    print("VP %dx%d dsf=%s" % (W, H, a.dsf))
    print("ENV " + env)
    print(res)
    bad = "RESULT PASS" not in res
    # PASS 不够：total/notdefJudge/notdefRefs 三关交 selfcheck_judge 复算
    import subprocess
    j = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "selfcheck_judge.py"), "--text", res],
                       capture_output=True, text=True)
    print(j.stdout.rstrip())
    if j.returncode != 0:
        bad = True
    b.close()
    sys.exit(1 if bad else 0)
