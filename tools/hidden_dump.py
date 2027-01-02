#!/usr/bin/env python3
# 打印某档某帧「可见 / 被避让隐藏」的标签集合，用于前后版本逐帧比对（防靠多隐换干净）。
# 用法：python3 tools/hidden_dump.py [base] [w] [h] [dsf] [year,...] [out.json]
import asyncio, sys, json
from playwright.async_api import async_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8982"
W   = int(sys.argv[2]) if len(sys.argv) > 2 else 1440
H   = int(sys.argv[3]) if len(sys.argv) > 3 else 900
DSF = int(sys.argv[4]) if len(sys.argv) > 4 else 2
YEARS = [int(x) for x in (sys.argv[5] if len(sys.argv) > 5 else "1500").split(",")]
OUT = sys.argv[6] if len(sys.argv) > 6 else ""
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
JS = """()=>{const G={pol:'#gl-polities text, #gl-labels text',geo:'#gl-phys text',riv:'#gl-rivers .river-lbl',site:'#gl-sites g.site-tag'};
 const out={};let vis=0,hid=0;
 for(const k in G){const arr=[...document.querySelectorAll(G[k])];
  const v=[],h=[];
  for(const e of arr){const t=(e.textContent||'').trim(); if(!t) continue;
    const cs=getComputedStyle(e); const r=e.getBoundingClientRect();
    if(cs.display==='none'||r.width<1) continue;
    if(cs.visibility==='hidden') h.push(t); else v.push(t);}
  out[k]={vis:v.sort(),hid:h.sort()}; vis+=v.length; hid+=h.length;}
 return {vis,hid,groups:out,build:(document.documentElement.getAttribute('data-build')||'')};}"""
async def main():
  res={}
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path="/usr/local/bin/chromium", args=["--no-sandbox","--disable-dev-shm-usage"])
    for y in YEARS:
      pg = await br.new_page(viewport={"width":W,"height":H}, device_scale_factor=DSF, is_mobile=False, user_agent=UA)
      await pg.goto(f"{BASE}/index.html?year={y}&lang=zh", wait_until="load")
      await pg.wait_for_timeout(4500)
      d = await pg.evaluate(JS)
      res[str(y)]=d
      print(json.dumps({"view":f"{W}x{H}","dsf":DSF,"year":y,"vis":d["vis"],"hid":d["hid"]}, ensure_ascii=False))
      await pg.close()
    await br.close()
  if OUT: open(OUT,"w",encoding="utf-8").write(json.dumps({"view":f"{W}x{H}","dsf":DSF,"data":res},ensure_ascii=False,indent=1))
asyncio.run(main())
