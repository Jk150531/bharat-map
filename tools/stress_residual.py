#!/usr/bin/env python3
# v384 起：查「换帧后避让没跑」的残留压字。同一档同一帧连跑 N 次，每次量可见标签两两关系。
# 用法：python3 tools/stress_residual.py [base] [w] [h] [dsf] [runs] [year,year,...]
# 判据同 tools/sweep_frames.py：vt > 3 且 g < -3 记重叠（必须 0）。
import asyncio, sys
from playwright.async_api import async_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8982"
W    = int(sys.argv[2]) if len(sys.argv) > 2 else 1440
H    = int(sys.argv[3]) if len(sys.argv) > 3 else 900
DSF  = int(sys.argv[4]) if len(sys.argv) > 4 else 2
RUNS = int(sys.argv[5]) if len(sys.argv) > 5 else 8
YEARS = (sys.argv[6] if len(sys.argv) > 6 else "1500,1526,1600").split(",")
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
JS = """()=>{const sel='#gl-labels text,#gl-sites g.site-tag,#gl-phys text,#gl-rivers .river-lbl';
 const all=[...document.querySelectorAll(sel)].filter(e=>{const c=getComputedStyle(e);return c.visibility!='hidden'&&c.display!='none';})
  .map(e=>({t:(e.textContent||'').trim(),r:e.getBoundingClientRect()}));
 let ov=0;const det=[];
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];
  const vt=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top); if(vt<=3)continue;
  const g=Math.max(a.r.left,b.r.left)-Math.min(a.r.right,b.r.right);
  if(g<-3){ov++;det.push([a.t,b.t,+g.toFixed(2),+vt.toFixed(2)]);}}
 return {n:all.length,ov,det};}"""
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path="/usr/local/bin/chromium",
        args=["--no-sandbox","--disable-dev-shm-usage"])
    bad = 0
    for y in YEARS:
      for i in range(RUNS):
        ctx = await br.new_context(viewport={"width":W,"height":H},device_scale_factor=DSF,user_agent=UA)
        pg = await ctx.new_page()
        await pg.goto(f"{BASE}/index.html?year={y}&lang=zh",wait_until="load",timeout=90000)
        await pg.wait_for_selector("#gl-polities path",timeout=45000)
        await pg.wait_for_timeout(2600)
        d = await pg.evaluate(JS)
        if d["ov"]: bad += 1
        print(f"{y} run{i+1} n={d['n']} ov={d['ov']} {d['det']}", flush=True)
        await ctx.close()
    print("BAD_RUNS", bad, flush=True)
    await br.close()
asyncio.run(main())
