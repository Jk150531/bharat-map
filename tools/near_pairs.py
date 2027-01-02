#!/usr/bin/env python3
# 列出某一档可见标签之间「贴着」的对：ov = min(right)-max(left)，vt = min(bottom)-max(top)。
# 用法：python3 tools/near_pairs.py [base] [w] [h] [dsf] [year,...]
# 判据与 tools/sweep_frames.py 对齐：ov < -3 记重叠（必须 0）；-3 ≤ ov ≤ 2 记 near（记录不判负）。
import asyncio, sys, json
from playwright.async_api import async_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else "https://jk150531.github.io/bharat-map"
W   = int(sys.argv[2]) if len(sys.argv) > 2 else 1440
H   = int(sys.argv[3]) if len(sys.argv) > 3 else 900
DSF = int(sys.argv[4]) if len(sys.argv) > 4 else 1
YEARS = [int(x) for x in (sys.argv[5] if len(sys.argv) > 5 else "1500").split(",")]
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
JS = """()=>{const sel='#gl-labels text,#gl-sites g.site-tag,#gl-phys text,#gl-rivers .river-lbl';
 const all=[...document.querySelectorAll(sel)].filter(e=>{const cs=getComputedStyle(e);return cs.visibility!='hidden'&&cs.display!='none';})
   .map(e=>({t:(e.textContent||'').trim(),r:e.getBoundingClientRect()}));
 const out=[];
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
   const a=all[i],b=all[j];
   const ov=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left);
   const vt=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);
   if(ov>-3&&vt>-3) out.push({a:a.t,b:b.t,ov:+ov.toFixed(2),vt:+vt.toFixed(2),
     ax:+a.r.left.toFixed(1),ay:+a.r.top.toFixed(1),bx:+b.r.left.toFixed(1),by:+b.r.top.toFixed(1)});
 }
 out.sort((p,q)=>p.ov-q.ov); return out;}"""
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path="/usr/local/bin/chromium",
        args=["--no-sandbox","--disable-dev-shm-usage"])
    for y in YEARS:
      pg = await br.new_page(viewport={"width":W,"height":H}, device_scale_factor=DSF,
          is_mobile=False, user_agent=UA)
      await pg.goto(f"{BASE}/index.html?year={y}&lang=zh", wait_until="load")
      await pg.wait_for_timeout(4000)
      pairs = await pg.evaluate(JS)
      print(json.dumps({"view":f"{W}x{H}","dsf":DSF,"year":y,"pairs":pairs}, ensure_ascii=False))
      await pg.close()
    await br.close()
asyncio.run(main())
