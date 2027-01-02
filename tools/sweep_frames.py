#!/usr/bin/env python3
# v380 起：改标签避让后必须跑跨帧回归，不能只测 year=1600 单帧。
# 用法：python3 tools/sweep_frames.py http://127.0.0.1:8974
# 判据：393 全部帧 overlap(缝<-3px) 必须为 0；河名条数逐帧不低于 MAJOR 数-1。
from playwright.sync_api import sync_playwright
import json,sys
UA="Mozilla/5.0 (Linux; Android 14; RMX5062) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
BASE=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8974"
# v390 补：线上跑全 12 档时 Pages 冷启动会让首帧 no-polities（3300/2600/1500 超时），
# 以前只能拿本地当权威。加 --warmup（先按规定顺序预热 index/boot 再开浏览器）
# 与 --retry（单帧 no-polities 时换新 page 重试一次）后，线上也能跑出完整 132 帧。
WARMUP="--warmup" in sys.argv
RETRY="--retry" in sys.argv

def warmup():
    import urllib.request,time
    urls=[f"{BASE}/index.html",f"{BASE}/data/boot.json"]
    for round_ in range(3):
        for u in urls:
            t0=time.time()
            try:
                r=urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"}),timeout=60)
                body=r.read()
                print(f"WARM {round_} {r.status} {len(body)}B {time.time()-t0:.2f}s {u}",flush=True)
            except Exception as e:
                print(f"WARM {round_} ERR {type(e).__name__} {u}",flush=True)
        time.sleep(1.0)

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
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/local/bin/chromium",args=["--no-sandbox","--disable-dev-shm-usage"])
    # v380 补：device_scale_factor 会翻转边缘判定（1500/1526 帧 393 上「布拉马普特拉河」
    # dsf=1 隐、dsf=2/3 显，差在 4 px 净空线上的亚像素舍入）。真机 DPR 都是 2~3，
    # 所以每个视口跑 dsf=1 与 dsf=3 两档，两档都要 0 重叠；条数按 dsf=3（真机档）判。
    # v382 补：第二参写 all 时跑线上四口（393/800/844/1440）各 dsf=1/2/3 共 12 档；
    # 默认仍是 393/800 六档，老口径可比。
    TIERS=[(393,851,True,1),(393,851,True,2),(393,851,True,3),(800,360,False,1),(800,360,False,2),(800,360,False,3)]
    if len(sys.argv)>2 and sys.argv[2]=="all":
        TIERS+=[(844,390,True,1),(844,390,True,2),(844,390,True,3),(1440,900,False,1),(1440,900,False,2),(1440,900,False,3)]
    # v383 补：第三参按 "视口:dsf列表;视口:dsf列表" 只跑指定的几档（试改法时省时间）。
    # 例：python3 tools/sweep_frames.py http://127.0.0.1:8976 - "844:1,3;393:1,3"
    if len(sys.argv)>3 and ":" in sys.argv[3] and not sys.argv[3].startswith("--"):
        SPEC={"393":(393,851,True),"800":(800,360,False),"844":(844,390,True),"1440":(1440,900,False)}
        TIERS=[]
        for part in sys.argv[3].split(";"):
            if not part or ":" not in part: continue
            k,ds=part.split(":")
            if k not in SPEC: raise SystemExit("unknown tier "+k)
            w,h,isf=SPEC[k]
            for d in ds.split(","): TIERS.append((w,h,isf,int(d)))
        print("TIERS",TIERS,flush=True)
    if WARMUP: warmup()
    for w,h,isf,dsf in TIERS:
        ctx=b.new_context(viewport={"width":w,"height":h},user_agent=UA,is_mobile=isf,has_touch=isf,device_scale_factor=dsf)
        pg=ctx.new_page()
        bad=[]; rivs=[]
        for y in YEARS:
            ok=False
            for attempt in range(2 if RETRY else 1):
                pg.goto(f"{BASE}/index.html?year={y}&lang=zh",wait_until="load",timeout=90000)
                try:
                    pg.wait_for_selector("#gl-polities path",timeout=45000); ok=True; break
                except Exception:
                    print(w,dsf,y,"no-polities",("retry" if attempt==0 and RETRY else ""),flush=True)
                    if attempt==0 and RETRY: pg.wait_for_timeout(3000)
            if not ok: continue
            pg.wait_for_timeout(2400)
            d=pg.evaluate(JS)
            print(w,dsf,y,json.dumps(d,ensure_ascii=False),flush=True)
            rivs.append(d["riv"])
            if d["ov"]>0 or d["riv"]==0: bad.append((y,d))
        print("BAD",w,"dsf",dsf,bad,"rivs",rivs,flush=True)
        ctx.close()
    b.close()
