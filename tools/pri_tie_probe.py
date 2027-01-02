#!/usr/bin/env python3
# 打印某档若干帧里第三趟「残留压字复核」的每一次裁决，专门看同优先级（ap==bp）那一档：
# 谁让位、两条名字多长。用于验证 v385 的确定性规则（保名字更长 / 再保靠西 / 再保靠上）。
# 用法：python3 tools/pri_tie_probe.py [base] [w] [h] [dsf] [year,...]
import asyncio, sys, json
from playwright.async_api import async_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8983"
W   = int(sys.argv[2]) if len(sys.argv) > 2 else 1440
H   = int(sys.argv[3]) if len(sys.argv) > 3 else 900
DSF = int(sys.argv[4]) if len(sys.argv) > 4 else 2
YEARS = [int(x) for x in (sys.argv[5] if len(sys.argv) > 5 else "1500").split(",")]
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path="/usr/local/bin/chromium", args=["--no-sandbox","--disable-dev-shm-usage"])
    for y in YEARS:
      pg = await br.new_page(viewport={"width":W,"height":H}, device_scale_factor=DSF, is_mobile=False, user_agent=UA)
      await pg.add_init_script("window.__TIELOG=[];")
      await pg.goto(f"{BASE}/index.html?year={y}&lang=zh", wait_until="load")
      await pg.wait_for_timeout(4500)
      log = await pg.evaluate("()=>{const L=window.__TIELOG||[];const seen={};const out=[];for(const e of L){const k=e.a+'|'+e.b+'|'+e.hid;if(seen[k])continue;seen[k]=1;out.push(e);}return out;}")
      ties = [e for e in log if e['ap']==e['bp']]
      print(json.dumps({"view":f"{W}x{H}","dsf":DSF,"year":y,"all":len(log),"tie":len(ties),"ties":ties}, ensure_ascii=False))
      await pg.close()
    await br.close()
asyncio.run(main())
