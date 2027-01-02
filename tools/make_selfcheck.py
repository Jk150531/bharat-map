#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""make_selfcheck.py —— 生成 docs/selfcheck.html：平板/手机直接打开就能跑完「缺字」验收的单页。
不依赖 adb、不依赖站点同源；判据与 tools/fontfallback_probe.py 完全同源（同一段 canvas 空框哈希）。
用法：python3 tools/make_selfcheck.py            # 写 docs/selfcheck.html
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TSV = os.path.join(ROOT, "docs", "glyph_coverage.tsv")
OUT = os.path.join(ROOT, "docs", "selfcheck.html")

cps = []
with open(TSV, encoding="utf-8") as f:
    for i, line in enumerate(f):
        if i == 0 or line.startswith("#"):
            continue
        p = line.rstrip("\n").split("\t")
        if len(p) < 4:
            continue
        try:
            cp = int(p[1], 16); cnt = int(p[3])
        except ValueError:
            continue
        if cnt > 0 and cp > 0x7F:
            cps.append(cp)
cps = sorted(set(cps))

HTML = """<!doctype html><html lang="zh"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>五天竺图谱 · 缺字自检</title>
<style>
:root{color-scheme:dark}
body{margin:0;background:#12100e;color:#f3ece1;font:16px/1.6 system-ui,-apple-system,"Noto Sans CJK SC",sans-serif;padding:18px 16px 60px}
h1{font-size:20px;margin:0 0 6px}
.sub{color:#a99e8e;font-size:13px;margin:0 0 16px}
#res{background:#1c1a17;border:1px solid #3a352e;border-radius:10px;padding:14px;margin:0 0 14px;
 font:600 15px/1.7 ui-monospace,Menlo,Consolas,monospace;word-break:break-all;white-space:pre-wrap}
.pass{color:#7fd77f}.fail{color:#ff7b6b}
#env{color:#c9bda9;font-size:13px;white-space:pre-wrap;margin:0 0 14px}
#grid{display:flex;flex-wrap:wrap;gap:2px;font-size:26px;line-height:1.15}
#grid span{display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:38px;
 background:#201d19;border-radius:5px}
#grid span.bad{background:#4a1f1b;outline:1px solid #ff7b6b}
button{margin:16px 0 0;padding:10px 18px;font-size:15px;border-radius:8px;border:1px solid #4a4038;
 background:#2a2620;color:#f3ece1}
</style></head><body>
<h1>缺字自检 · 五天竺图谱</h1>
<p class="sub">这个页面自己跑一遍豆腐块检测，不需要连电脑。等下会出一行 RESULT，截图或点按钮复制回传即可。</p>
<div id="res">检测中…</div>
<div id="env"></div>
<button id="cp">复制结果</button>
<div id="grid"></div>
<script>
const CPS = %CPS%;
// notdef 参照码位：混 PUA + Unicode 非字符 + 未分配点，单字被某台设备自带字形占掉时仍有备份
const REFS = [0xE123, 0xE124, 0xFDD0, 0x0378, 0x0379, 0x2FE0];
function sig(ctx, t, fam){
  ctx.clearRect(0,0,96,96); ctx.font='64px '+fam; ctx.textBaseline='middle'; ctx.textAlign='left';
  ctx.fillStyle='#000'; ctx.fillText(t,10,48);
  const d=ctx.getImageData(0,0,96,96).data; let h=0x811c9dc5, ink=0;
  for(let i=0;i<d.length;i+=4){const a=d[i+3]; if(a>8) ink++; h^=a+(i*31); h=(h*16777619)>>>0;}
  return [h.toString(16), ink];
}
function run(){
  const cv=document.createElement('canvas'); cv.width=96; cv.height=96;
  const ctx=cv.getContext('2d',{willReadFrequently:true});
  const fam=getComputedStyle(document.body).fontFamily || 'sans-serif';
  // 参照码位里取「渲染完全一致的最大同形组」当 notdef 签名：≥2 个参照同形才算判据成立
  const rs=REFS.map(cp=>sig(ctx,String.fromCodePoint(cp),fam));
  const grp={};
  for(const r of rs){ if(r[1]>0){ grp[r[0]]=(grp[r[0]]||0)+1; } }
  let tofuSig=null, bestN=0;
  for(const k in grp){ if(grp[k]>bestN){ bestN=grp[k]; tofuSig=k; } }
  const judged = (tofuSig!==null && bestN>=2);
  const refN = REFS.length;
  const tofu=[], blank=[];
  const g=document.getElementById('grid'); const frag=document.createDocumentFragment();
  for(const cp of CPS){
    const r=sig(ctx,String.fromCodePoint(cp),fam);
    let bad=0;
    if(r[1]===0){blank.push(cp);bad=1}
    else if(judged && r[0]===tofuSig){tofu.push(cp);bad=1}
    const s=document.createElement('span');
    s.textContent=String.fromCodePoint(cp);
    if(bad) s.className='bad';
    frag.appendChild(s);
  }
  g.appendChild(frag);
  const vp=innerWidth+'x'+innerHeight, dsf=window.devicePixelRatio||1;
  const ok = tofu.length===0 && blank.length===0;
  document.getElementById('env').textContent =
    '视口 '+vp+' · dpr '+dsf+' · 字体 '+fam+' · refSigs '+rs.map((r,i)=>REFS[i].toString(16).toUpperCase()+':'+r[0]+'/'+r[1]).join(' ')+' · UA '+(navigator.userAgent||'');
  const hex = a => a.slice(0,24).map(c=>'U+'+c.toString(16).toUpperCase().padStart(4,'0')).join(' ');
  document.getElementById('res').innerHTML =
    '<span class="'+(ok?'pass':'fail')+'">RESULT '+(ok?'PASS':'FAIL')+'</span>'+
    ' tofu='+tofu.length+' blank='+blank.length+' total='+CPS.length+
    ' notdefJudge='+(judged?1:0)+' notdefRefs='+bestN+'/'+refN+' vp='+vp+' dsf='+dsf+
    (tofu.length?'\\ntofu: '+hex(tofu):'')+(blank.length?'\\nblank: '+hex(blank):'');
  document.getElementById('cp').onclick=()=>{
    const t=document.getElementById('res').innerText+'\\n'+document.getElementById('env').innerText;
    navigator.clipboard ? navigator.clipboard.writeText(t) : 0;
  };
}
setTimeout(run, 300);
</script></body></html>"""

html = HTML.replace("%CPS%", json.dumps(cps, separators=(",", ":")))
with open(OUT, "w", encoding="utf-8") as f:
    f.write(html)
print("cps=%d bytes=%d out=%s" % (len(cps), len(html.encode("utf-8")), OUT))
