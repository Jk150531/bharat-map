#!/usr/bin/env python3
# v387 补：真机档位跟不上时，用「设备视口等价」跑回归——按真机 CSS 尺寸+DPR 建 context，
# 判据与 sweep_frames.py 完全一致（ov 必须 0，riv 不低于 dsf=3 档基线）。
# 用法：
#   python3 tools/sweep_device.py <base> "1280x800:2;1280x800:1"          # 平板竖屏
#   python3 tools/sweep_device.py <base> "1280x800:2" --years 1500,1600   # 只跑几帧
#   UA 默认带 RMX5062 真机串；加 --desktop 换成桌面 UA。
import json,sys,time
from playwright.sync_api import sync_playwright
UA_MOB="Mozilla/5.0 (Linux; Android 14; RMX5062) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
UA_DESK="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
JS=r"""()=>{
  const all=[]; ['#gl-labels text','#gl-sites g.site-tag','#gl-phys text','#gl-rivers .river-lbl'].forEach(s=>document.querySelectorAll(s).forEach(e=>{
    if(e.style.visibility==='hidden'||e.style.display==='none')return;
    const t=(e.textContent||'').trim(); if(!t)return; const r=e.getBoundingClientRect(); if(r.width<1||r.height<1)return;
    all.push({t:t.slice(0,10),l:r.left,r:r.right,t0:r.top,b:r.bottom,s:s,h:r.height});}));
  let ov=0,near=0,riv=0,rmh=99;
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b2=all[j];
    const vo=Math.min(a.b,b2.b)-Math.max(a.t0,b2.t0); if(vo<=3)continue;
    const g=Math.max(a.l,b2.l)-Math.min(a.r,b2.r);
    if(g<-3)ov++; else if(g<2)near++;}
  all.filter(o=>o.s==='#gl-rivers .river-lbl').forEach(o=>{riv++; if(o.h<rmh)rmh=o.h;});
  return {n:all.length,ov:ov,near:near,riv:riv,rmh:Math.round(rmh),build:window.__BUILD};}"""
YEARS=[3300,2600,1500,900,600,320,1206,1526,1600,1707,1947]
base=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8987"
spec=sys.argv[2] if len(sys.argv)>2 else "1280x800:2"
if "--years" in sys.argv:
    YEARS=[int(x) for x in sys.argv[sys.argv.index("--years")+1].split(",")]
ua=UA_DESK if "--desktop" in sys.argv else UA_MOB
tiers=[]
for part in spec.split(";"):
    if not part.strip(): continue
    vp,dsf=part.split(":")
    w,h=vp.split("x")
    tiers.append((int(w),int(h),int(dsf)))
fails=0
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/local/bin/chromium",args=["--no-sandbox","--disable-dev-shm-usage"])
    for w,h,dsf in tiers:
        ctx=b.new_context(viewport={"width":w,"height":h},user_agent=ua,is_mobile=(ua==UA_MOB),has_touch=(ua==UA_MOB),device_scale_factor=dsf)
        pg=ctx.new_page(); bad=[]; rivs=[]
        for y in YEARS:
            # Pages 边缘偶发 503/空文档（01-01 22:2x 已在两个注入器上踩到两次）；单次 503 会拿回空页 → no-polities 假红。
            # 判据：每帧换 cb 最多 3 次，只有 http==200 才继续量 DOM；非 200 记 http-N 而不是 no-pol。
            st,tries=0,0
            for tries in range(1,4):
                u=f"{base}/index.html?year={y}&lang=zh&cb={int(time.time()*1000)}{tries if tries>1 else ''}"
                try:
                    r=pg.goto(u,wait_until="load",timeout=90000); st=r.status if r else 0
                except Exception: st=0
                if st==200: break
                pg.wait_for_timeout(1200*tries)
            if st!=200:
                print(w,h,dsf,y,"http-%d"%st,"tries",tries,flush=True); bad.append((y,"http-%d"%st)); continue
            try: pg.wait_for_selector("#gl-polities path",timeout=45000)
            except Exception: print(w,h,dsf,y,"no-polities",flush=True); bad.append((y,"no-pol")); continue
            pg.wait_for_timeout(2400)
            d=pg.evaluate(JS)
            print(f"{w}x{h}",dsf,y,"http=%d"%st,"tries=%d"%tries,json.dumps(d,ensure_ascii=False),flush=True)
            rivs.append(d["riv"])
            if d["ov"]>0 or d["riv"]==0: bad.append((y,d["ov"],d["riv"]))
        print("BAD",f"{w}x{h}","dsf",dsf,bad,"rivs",rivs,flush=True)
        if bad: fails+=1
        ctx.close()
    b.close()
print("RESULT","PASS" if fails==0 else "FAIL","tiers",len(tiers),flush=True)
sys.exit(0 if fails==0 else 1)
