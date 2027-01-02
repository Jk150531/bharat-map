import asyncio,json
from playwright.async_api import async_playwright
BASE="https://jk150531.github.io/bharat-map"
UA="Mozilla/5.0 (Linux; Android 14; RMX5062) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
FORCE="""()=>{document.querySelectorAll('#gl-labels text,#gl-sites g.site-tag,#gl-phys text,#gl-rivers .river-lbl').forEach(e=>{e.style.visibility='visible';});}"""
CALC="""(name)=>{const all=[...document.querySelectorAll('#gl-labels text,#gl-sites g.site-tag,#gl-phys text,#gl-rivers .river-lbl')].map(e=>({t:(e.textContent||'').trim(),r:e.getBoundingClientRect()}));
 const self=all.find(a=>a.t===name); if(!self) return null; const out=[];
 for(const a of all){ if(a.t===name) continue;
  const ov=Math.min(self.r.right,a.r.right)-Math.max(self.r.left,a.r.left);
  const vt=Math.min(self.r.bottom,a.r.bottom)-Math.max(self.r.top,a.r.top);
  if(ov>-2 && vt>-2) out.push({t:a.t,ov:+ov.toFixed(2),vt:+vt.toFixed(2)}); }
 out.sort((p,q)=>q.ov-p.ov); return {self:[+self.r.left.toFixed(2),+self.r.top.toFixed(2),+self.r.width.toFixed(2),+self.r.height.toFixed(2)],near:out.slice(0,5)};}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/local/bin/chromium",args=["--no-sandbox","--disable-dev-shm-usage"])
    for dsf in (1,2,3):
      for y in (1526,1500):
        pg=await b.new_page(viewport={"width":393,"height":851},device_scale_factor=dsf,is_mobile=True,has_touch=True,user_agent=UA)
        await pg.goto(f"{BASE}/index.html?year={y}&lang=zh",wait_until="load")
        await pg.wait_for_timeout(4000)
        before=await pg.evaluate("()=>[...document.querySelectorAll('#gl-rivers .river-lbl')].filter(e=>getComputedStyle(e).visibility=='hidden').map(e=>e.textContent.trim())")
        await pg.evaluate(FORCE); await pg.wait_for_timeout(150)
        res=await pg.evaluate(CALC,"布拉马普特拉河")
        print(json.dumps({"dsf":dsf,"y":y,"hidden_before":before,"probe":res},ensure_ascii=False))
        await pg.close()
    await b.close()
asyncio.run(main())
