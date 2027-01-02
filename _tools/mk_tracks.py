# -*- coding: utf-8 -*-
"""为每个大区算出 28 帧的归属序列（按与政权多边形的重叠面积），压成断代沿革。"""
import json,glob,os
from shapely.geometry import shape
from shapely.ops import unary_union

R=json.load(open("data/regions.json",encoding="utf-8"))
S=json.load(open("data/stages.json",encoding="utf-8"))
regs={f["properties"]["key"]:(f["properties"],shape(f["geometry"])) for f in R["features"]}
snaps={}
for fp in sorted(glob.glob("data/snap/*.json")):
    fid=os.path.basename(fp)[:-5]
    snaps[fid]=json.load(open(fp,encoding="utf-8"))
# 帧顺序按 stages
order=[]
for st in S["stages"]:
    for fr in st["frames"]:
        order.append((st["id"],st["zh"],st["en"],fr["id"],fr["year"],fr["caption"],fr.get("caption_en","")))
out={k:[] for k in regs}
for sid,szh,sen,fid,yr,cap,cape in order:
    sn=snaps.get(fid)
    if not sn: continue
    geoms=[(p, shape(p["geom"])) for p in sn["polities"] if p.get("geom")]
    for rk,(props,rg) in regs.items():
        best=None;ba=0
        for p,pg in geoms:
            try: a=pg.intersection(rg).area
            except Exception: a=0
            if a>ba: ba=a;best=p
        # 重叠不足本区一成半者，视为该帧此区无主色（几何只是近似）
        if ba < rg.area * 0.15: best=None
        if best is None: out[rk].append({"frame":fid,"y":yr,"pid":None,"zh":"","en":"","cap":"","capEn":""})
        else: out[rk].append({"frame":fid,"y":yr,"pid":best["id"],"zh":best["zh"],"en":best["en"],"cap":best.get("cap",""),"capEn":best.get("capEn","")})
# 压成连续段（同 pid 合并）
T={}
for k,seq in out.items():
    segs=[]
    for it in seq:
        if segs and segs[-1]["pid"]==it["pid"]:
            segs[-1]["to"]=it["y"]; segs[-1]["frames"].append(it["frame"])
        else:
            segs.append({"pid":it["pid"],"zh":it["zh"],"en":it["en"],"cap":it["cap"],"capEn":it["capEn"],"from":it["y"],"to":it["y"],"frames":[it["frame"]]})
    T[k]=segs
json.dump(T,open("data/region-tracks.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
cov=sum(1 for k,v in T.items() if any(s["pid"] for s in v))
print("regions",len(T),"with-owner",cov)
for k in list(T)[:6]:
    print(k, " | ".join(f"{s['zh'] or '空'}{s['from']}~{s['to']}" for s in T[k]))
