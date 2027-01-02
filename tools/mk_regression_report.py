#!/usr/bin/env python3
# 把 tools/sweep_frames.py 的原始日志压成一张可对比的回归表（markdown）。
# 用法：python3 tools/mk_regression_report.py docs/regression_v382_12tier.log [版本号] > docs/xxx.md
# 判据：每档 ov（横缝 < -3 px 的重叠对）必须为 0；riv 按 dsf=3（真机档）看条数；
# near 是 0<缝<2 px 的近贴对，不判失败但要报出来（历史遗留多为 1~2 px 边界抖动）。
import json,sys,re
from collections import OrderedDict

log=sys.argv[1]
VER=sys.argv[2] if len(sys.argv)>2 else "v382"
rows=OrderedDict(); bads={}
for ln in open(log,encoding="utf-8"):
    ln=ln.rstrip("\n")
    if ln.startswith("BAD "):
        m=re.match(r"BAD (\d+) dsf (\d+) (\[.*?\]) rivs (\[.*\])",ln)
        if m: bads[(int(m.group(1)),int(m.group(2)))]=m.group(3)
        continue
    p=ln.split(" ",3)
    if len(p)<4 or not p[3].startswith("{"): continue
    try: d=json.loads(p[3])
    except Exception: continue
    k=(int(p[0]),int(p[1]))          # (宽, dsf)
    rows.setdefault(k,[]).append((int(p[2]),d))

print(f"# 跨帧回归表 · {VER}（{len(rows)} 档）\n")
print("每档跑 11 帧（3300/2600/1500/900/600/320/1206/1526/1600/1707/1947）。")
print("`ov` = 横缝 < -3 px 的重叠对（**判据：必须 0**）；`near` = 0~2 px 的近贴对（记录不判负）；")
print("`riv` = 河名可见条数，真机档看 dsf=3。\n")
print("| 视口 | dsf | 帧数 | ov 合计 | near 合计 | riv 逐帧 | 最小字高 | 结论 |")
print("| --- | --- | --- | --- | --- | --- | --- | --- |")
tot_ov=tot_near=0
for (w,dsf),lst in rows.items():
    ov=sum(d["ov"] for _,d in lst); near=sum(d["near"] for _,d in lst)
    tot_ov+=ov; tot_near+=near
    rivs=",".join(str(d["riv"]) for _,d in lst)
    rmh=min(d["rmh"] for _,d in lst)
    worst=[y for y,d in lst if d["ov"]>0]
    ok="PASS" if ov==0 else "FAIL "+str(worst)
    if ov==0 and near>0: ok+="（near %d）"%near
    print(f"| {w}×- | {dsf} | {len(lst)} | {ov} | {near} | {rivs} | {rmh} px | {ok} |")
print(f"\n**合计：ov {tot_ov}，near {tot_near}，档数 {len(rows)}。**")
print("\n说明：393 dsf=1 的 1500/1526 帧河名 6 条（其余 7 条）是已知 DPR 亚像素舍入翻转，")
print("真机 DPR 2~3 两档均 7 条，未做代码改动（见 刷新CDN说明.md §八）。")
