import os, sys, json
from playwright.sync_api import sync_playwright
PAGE = "file:///home/user/Doubao/chats/38459493251114242/bharat-site/docs/selfcheck.html"
def run(env_extra, label):
    env = dict(os.environ); env.update(env_extra)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/local/bin/chromium", env=env)
        pg = b.new_page(viewport={"width":1280,"height":800})
        pg.goto(PAGE)
        pg.wait_for_function("document.getElementById('res').innerText.indexOf('RESULT')===0 || document.getElementById('res').innerText.indexOf('RESULT')>0", timeout=30000)
        res = pg.inner_text("#res").splitlines()
        envl = pg.inner_text("#env")
        b.close()
    print(label + " | " + (res[0] if res else "NO-RESULT"))
    print(label + " | " + envl[:160])
    return res[0]
r1 = run({}, "POS")
r2 = run({"FONTCONFIG_FILE":"/tmp/ff/fonts.conf"}, "NEG")
print("VERDICT pos_pass=%s neg_fail=%s" % (r1.startswith("RESULT PASS"), r2.startswith("RESULT FAIL")))
