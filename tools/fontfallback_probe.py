#!/usr/bin/env python3
# v387 补：真机「缺字/字体回退」验收一直 BLOCKED（两网段都没有 nabu），
# 这里把「缺字」拆成一个不依赖设备、可复算的判据——
#   ① 用 Android WebView 等价字体集（Roboto 位用 Noto Sans；Noto Sans/Serif CJK SC、
#      Noto Sans Devanagari / Sinhala / Tamil）限制 fontconfig，模拟设备侧实际字体表；
#   ② 站点源码里出现过的每一个非 ASCII 码位，逐个在 canvas 上按页面真实字体栈画 64px，
#      取像素哈希；与 PUA 未定义码位（U+E123 / U+E124）的空框哈希相同即判「缺字形」；
#   ③ 同字体集下量一遍压字（ov 必须 0），确认字体换成设备那套不会把标签挤开。
# 用法：
#   python3 tools/fontfallback_probe.py <base>                # 默认 1280x800 dsf2，帧 1500/1600/1947
#   python3 tools/fontfallback_probe.py <base> --years 1500   # 只跑一帧
#   python3 tools/fontfallback_probe.py <base> --full         # 不做字体限制（对照组）
# 退出码 0=PASS；1=有缺字或有压字。
import json, os, sys, shutil
from playwright.sync_api import sync_playwright

UA_MOB = "Mozilla/5.0 (Linux; Android 14; RMX5062) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
FONT_DIR = "/tmp/fonts_android_eq"
FONTS = [
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    "/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc",
    "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
    "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf",
    "/usr/share/fonts/truetype/noto/NotoSansSinhala-Regular.ttf",
    "/usr/share/fonts/truetype/noto/NotoSansTamil-Regular.ttf",
    "/usr/share/fonts/truetype/noto/NotoSerif-Regular.ttf",
]

LIVE_JS = r"""()=>{
  const s=new Set();
  const push=t=>{for(const ch of (t||'')){const o=ch.codePointAt(0); if(o>0x20&&o!==0xFEFF)s.add(o);}};
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(w.nextNode()){ const p=w.currentNode.parentElement;
    if(!p) continue; const st=getComputedStyle(p); if(st.display==='none'||st.visibility==='hidden') continue;
    push(w.currentNode.nodeValue);}
  document.querySelectorAll('[title],[aria-label],[placeholder]').forEach(e=>{
    push(e.getAttribute('title'));push(e.getAttribute('aria-label'));push(e.getAttribute('placeholder'));});
  document.querySelectorAll('input,option,textarea').forEach(e=>{push(e.value);push(e.textContent);});
  return [...s];}"""

JS = r"""(cps)=>{
  const cv=document.createElement('canvas'); cv.width=96; cv.height=96;
  const ctx=cv.getContext('2d');
  const fam=getComputedStyle(document.body).fontFamily || 'sans-serif';
  const sig=(t)=>{ctx.clearRect(0,0,96,96);ctx.font='64px '+fam;ctx.textBaseline='middle';ctx.textAlign='left';
    ctx.fillStyle='#000';ctx.fillText(t,10,48);
    const d=ctx.getImageData(0,0,96,96).data;let h=0x811c9dc5,ink=0;
    for(let i=0;i<d.length;i+=4){const a=d[i+3];if(a>8)ink++;h^=a+(i*31);h=(h*16777619)>>>0;}
    return [h.toString(16),ink];};
  const ref1=sig('\uE123'), ref2=sig('\uE124');
  const tofu=[]; const blank=[]; const ok=[];
  for(const cp of cps){const ch=String.fromCodePoint(cp);const r=sig(ch);
    if(r[1]===0){blank.push(cp);continue;}
    if(ref1[0]===ref2[0] && r[0]===ref1[0]){tofu.push(cp);continue;}
    ok.push(cp);}
  return {fam:fam, ref1:ref1, ref2:ref2, tofu:tofu, blank:blank, ok:ok.length, total:cps.length,
          notdefJudge: ref1[0]===ref2[0]};
}"""

LAYOUT_JS = r"""()=>{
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


def build_fontdir():
    os.makedirs(FONT_DIR, exist_ok=True)
    n = 0
    for f in FONTS:
        if not os.path.isfile(f):
            print("MISS", f, flush=True)
            continue
        dst = os.path.join(FONT_DIR, os.path.basename(f))
        if not os.path.exists(dst):
            os.symlink(f, dst)
        n += 1
    conf = os.path.join(FONT_DIR, "fonts.conf")
    with open(conf, "w", encoding="utf8") as fp:
        fp.write('<?xml version="1.0"?>\n<!DOCTYPE fontconfig SYSTEM "fonts.dtd">\n<fontconfig>\n'
                 '  <dir>%s</dir>\n  <cachedir>%s/cache</cachedir>\n</fontconfig>\n' % (FONT_DIR, FONT_DIR))
    return conf, n


def corpus(root):
    """站点源码里出现过的全部非 ASCII 码位（能渲染出来的字符一定是它的子集）"""
    cps = set()
    for rel in ("js/app.js", "publish/index.html"):
        p = os.path.join(root, rel)
        if not os.path.isfile(p):
            continue
        for ch in open(p, encoding="utf8", errors="ignore").read():
            o = ord(ch)
            if o < 0x21 or o == 0xFEFF:
                continue
            if o < 0x80 and ch.isprintable() and ch != " ":
                continue
            cps.add(o)
    cps = {c for c in cps if not (0xDC00 <= c <= 0xDFFF)}
    return sorted(cps)



def css_content_cps(html_path):
    """CSS 伪元素 content:"X" 里的字符：不在 DOM 文本里，肉眼却能看见——最容易漏的缺字面"""
    import re
    try:
        s = open(html_path, encoding="utf8", errors="ignore").read()
    except OSError:
        return []
    out = set()
    for m in re.finditer(r'content:\s*"([^"]*)"', s):
        for ch in m.group(1):
            o = ord(ch)
            if o > 0x20 and o != 0xFEFF and ch.isprintable():
                out.add(o)
    return sorted(out)

def block(o):
    for lo, hi, name in ((0x0900, 0x097F, "deva"), (0x4E00, 0x9FFF, "cjk"), (0x3400, 0x4DBF, "cjk-ext"),
                         (0x0F00, 0x0FFF, "tibt"), (0x0D80, 0x0DFF, "sinh"), (0x0B80, 0x0BFF, "taml"),
                         (0x0080, 0x024F, "latin-ext"), (0x2000, 0x206F, "punct"), (0xFF00, 0xFFEF, "fullwidth"),
                         (0x1F300, 0x1FAFF, "emoji")):
        if lo <= o <= hi:
            return name
    return "other"


def main():
    root = os.getcwd()
    base = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8987"
    years = [1500, 1600, 1947]
    if "--years" in sys.argv:
        years = [int(x) for x in sys.argv[sys.argv.index("--years") + 1].split(",")]
    full = "--full" in sys.argv
    cps = corpus(root)
    by = {}
    for c in cps:
        by[block(c)] = by.get(block(c), 0) + 1
    print("CORPUS non-ascii codepoints", len(cps), json.dumps(by, ensure_ascii=False), flush=True)
    env = dict(os.environ)
    if full:
        print("FONTSET full (no restriction)", flush=True)
    else:
        conf, n = build_fontdir()
        env["FONTCONFIG_FILE"] = conf
        env["FONTCONFIG_PATH"] = FONT_DIR
        print("FONTSET android-eq files", n, "conf", conf, flush=True)
    fails = 0
    vps = [(1280, 800, 2)]
    if "--vp" in sys.argv:
        vps = []
        for seg in sys.argv[sys.argv.index("--vp") + 1].split(";"):
            seg = seg.strip()
            if "x" in seg:            # 393x851:3
                wh, d = seg.split(":")
                w, h = wh.split("x")
            else:                     # 393:851:3
                w, h, d = seg.split(":")
            vps.append((int(w), int(h), int(d)))
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/local/bin/chromium",
                              args=["--no-sandbox", "--disable-dev-shm-usage"], env=env)
        for (vw, vh, vd) in vps:
            ctx = b.new_context(viewport={"width": vw, "height": vh}, user_agent=UA_MOB,
                                is_mobile=True, has_touch=True, device_scale_factor=vd)
            pg = ctx.new_page()
            print(f"=== VIEWPORT {vw}x{vh} dsf{vd}", flush=True)
            for y in years:
                for lang in ("hi", "zh"):
                    pg.goto(f"{base}/index.html?year={y}&lang={lang}", wait_until="load", timeout=90000)
                    try:
                        pg.wait_for_selector("#gl-polities path", timeout=45000)
                    except Exception:
                        print(f"{vw}x{vh} {y}/{lang} no-polities", flush=True)
                        fails += 1
                        continue
                    pg.wait_for_timeout(2400)
                    live = pg.evaluate(LIVE_JS)
                    r = pg.evaluate(JS, live)
                    d = pg.evaluate(LAYOUT_JS)
                    tf = r["tofu"]
                    detail = {k: sum(1 for c in tf if block(c) == k) for k in sorted({block(c) for c in tf})}
                    print(f"{vw}x{vh} {y}/{lang} fam={r['fam'][:40]!r} notdefJudge={r['notdefJudge']} "
                          f"live={r['total']} ok={r['ok']} tofu={len(tf)} "
                          f"{json.dumps(detail, ensure_ascii=False)} blank={len(r['blank'])}", flush=True)
                    if tf:
                        print("  TOFU", "".join(chr(c) for c in tf[:120]), flush=True)
                    print(f"{vw}x{vh} {y}/{lang} layout {json.dumps(d, ensure_ascii=False)}", flush=True)
                    if tf or d["ov"] > 0 or d["riv"] == 0:
                        fails += 1
                    if y == years[0] and lang == "hi":
                        cc = css_content_cps(os.path.join("publish", "index.html"))
                        if cc:
                            rcc = pg.evaluate(JS, cc)
                            print(f"{vw}x{vh} CSS-CONTENT chars={len(cc)} "
                                  f"list={' '.join(chr(c) for c in cc)} tofu={len(rcc['tofu'])} "
                                  f"{' '.join('U+%04X' % c for c in rcc['tofu'])}", flush=True)
                            if rcc["tofu"]:
                                fails += 1
                        rc = pg.evaluate(JS, cps)
                        stf = set(rc["tofu"])
                        only = sorted(stf - set(live))
                        print(f"{vw}x{vh} SRC-CORPUS {rc['total']} tofu={len(stf)} src-only={len(only)}"
                              f" {' '.join('U+%04X' % c for c in only)}", flush=True)
            ctx.close()
        b.close()
    print("RESULT", "PASS" if fails == 0 else "FAIL", "years", len(years), "viewports", len(vps), flush=True)
    sys.exit(0 if fails == 0 else 1)


if __name__ == "__main__":
    main()
