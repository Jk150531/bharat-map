#!/usr/bin/env python3
# 生成 publish/fast.html：把首页搬到 CDN 上也能独立起站的版本。
# github.io 的首页 TTFB 在国内会抽到 10–60 s，而 aka.doubaocdn 的短链 300–600 ms。
# 做法：所有同源相对路径换成 cdn.json 里的绝对短链，去掉 manifest / 同源预取，
# 其余（含内联 CSS、LOADER、天城文 shim）原样保留。产物上传 CDN 后即可当第二个入口。
import json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(ROOT, "publish")
CDN = json.load(open(os.path.join(ROOT, "cdn.json"), encoding="utf-8"))
FRAMES = json.load(open(os.path.join(ROOT, "fast-frames.json"), encoding="utf-8")) if os.path.exists(os.path.join(ROOT, "fast-frames.json")) else {}
html = open(os.path.join(PUB, "index.html"), encoding="utf-8").read()
before = len(html)

def swap(tag_regex, repl=""):
    global html
    html2, n = re.subn(tag_regex, repl, html)
    html = html2
    return n

# 1) 底图预取指到 CDN（同源在 CDN 域下必然 404，白等一趟）
if "assets/relief.jpg" in CDN:
    html = html.replace("assets/relief.jpg?b=", CDN["assets/relief.jpg"] + "?p=")
# 2) 首帧快照预取在 CDN 域下没有，直接摘掉（shim 会把 data/*.json 转成内存里的 boot.json）
n_snap = swap(r'<link rel="preload" as="fetch" crossorigin href="data/snap/[^"]*">')
# 换成「首帧快照的 CDN 短链」：解析阶段就开下这一帧，别等 boot.json 到齐再发
FIRST = FRAMES.get("data/snap/f_harappa_2600.json") if FRAMES else None
if FIRST:
    html = html.replace("</head>", '<link rel="preload" as="fetch" crossorigin href="%s"></head>' % FIRST, 1)
# 3) manifest / apple-touch-icon 属于 github.io 源，搬过去只会 404
n_man = swap(r'<link rel="manifest"[^>]*>')
swap(r'<link rel="apple-touch-icon"[^>]*>')
swap(r'<link rel="canonical"[^>]*>')

# 4) 装载顺序：CDN 短链 → 同源一档。短链 7 天过期返 404 时，同源那份 js/app.js 顶上；
#    所以 fast.html 也能挂到 Pages（/fast.html）当永久地址，不再是一次性链接。
#    （原来把同源档整条替换掉，aka 一过期就白屏。）
# aka 那一档已由 CDNU 自己 push，这里再插一条就变成「index0=aka index1=aka」，
# 白白把同源兜底往后挤一格（v392 实测同源被推到 12 s）。
pass

# 5) 数据层：CDN 域下没有 data/ 目录。核心几何/断代/事件/快照打在同一个 tar.gz 里
#    （fast-bundle.json 只有一条短链，每周换一次就行），浏览器端解压 + 解析 tar 后
#    直接从内存应答 fetch("data/...")；包里没有的（bio-*.json 这类按人取的）回落 github.io。
BUNDLE = json.load(open(os.path.join(ROOT, "fast-bundle.json"), encoding="utf-8"))["url"]
BIOS = json.load(open(os.path.join(ROOT, "fast-bios.json"), encoding="utf-8")) if os.path.exists(os.path.join(ROOT, "fast-bios.json")) else {}
IDX = json.load(open(os.path.join(ROOT, "bios-index.json"), encoding="utf-8")) if os.path.exists(os.path.join(ROOT, "bios-index.json")) else {}
PATCH = r"""<script>(function(){var B="%s",F="https://jk150531.github.io/bharat-map/",FR=%s,BI="%s",IX=%s,OF=window.fetch,P=null,DB=null;
function tar(u){var d=new TextDecoder(),m={},i=0;while(i+512<=u.length){var n=d.decode(u.subarray(i,i+100)).replace(/\0[\s\S]*$/,"");
if(!n){i+=512;continue;}var sz=parseInt(d.decode(u.subarray(i+124,i+136)).replace(/\0[\s\S]*$/,"").trim(),8)||0,t=u[i+156],s=i+512;
if(t<49||t===48||t===0){m[n]=u.subarray(s,s+sz);}i=s+Math.ceil(sz/512)*512;}return m;}
function load(){if(P)return P;P=OF.call(window,B).then(function(r){return r.arrayBuffer();}).then(function(ab){
return window.__UZ?window.__UZ(ab):null;}).then(function(o){if(o)DB=tar(new Uint8Array(o));return DB;})
.catch(function(){return null;});return P;}
var FK=Object.keys(FR),WN={};
// 短链过期（403/5xx）时回落 github.io 同源路径：不整块坏掉，只慢一点
function fb(u,k,o){return OF.call(window,u,o).then(function(r){if(!r||!r.ok)throw 0;return r;})
.catch(function(){return OF.call(window,F+k);});}
// 翻帧预热：点了某一帧，就悄悄把前后各一帧下进 HTTP 缓存，下一次滑动基本是 0 等待
function warm(k){try{var c=navigator.connection||{};if(c.saveData||(c.effectiveType&&/^(slow-)?2g$/.test(c.effectiveType)))return;
var i=FK.indexOf(k);if(i<0)return;[i+1,i-1].forEach(function(j){var n=FK[j];if(!n||WN[n])return;WN[n]=1;
setTimeout(function(){try{OF.call(window,FR[n],{priority:"low"}).then(function(r){return r.arrayBuffer();}).catch(function(){});}catch(e){}},500);});}catch(e){}}
window.fetch=function(u,o){try{var s=(typeof u==="string")?u:(u&&u.url)||"",m=s.match(/\/?(data\/[A-Za-z0-9._\-\/]+\.json)/);
if(m){if(FR[m[1]]){warm(m[1]);return fb(FR[m[1]],m[1],o);}
if(IX[m[1]]){var q=IX[m[1]];return fb(BI,m[1],{headers:{Range:"bytes="+q[0]+"-"+(q[0]+q[1]-1)}})
.then(function(r){return r.text();}).then(function(t){if(!/^\s*[\[{]/.test(t))throw 0;
return new Response(t,{status:200,headers:{"content-type":"application/json; charset=utf-8"}});})
.catch(function(){return OF.call(window,F+m[1]);});}
return load().then(function(db){if(db&&db[m[1]])return new Response(db[m[1]],{status:200,headers:{"content-type":"application/json; charset=utf-8"}});
return OF.call(window,F+m[1],o);});}}catch(e){}return OF.apply(window,arguments);};
// 立刻开下数据包：和 app.js 并行，别等第一个 data 请求才发
Promise.resolve().then(load);})();</script>""" % (BUNDLE, json.dumps(FRAMES, ensure_ascii=False),
       BIOS.get("url", ""), json.dumps(IDX, ensure_ascii=False, separators=(",",":")))
assert html.count("</head>") == 1
PRE = '<link rel="preconnect" href="https://aka.doubaocdn.com" crossorigin><link rel="dns-prefetch" href="https://p3-flow-sign.byteimg.com">'
html = html.replace("</head>", PRE + PATCH + "</head>")

open(os.path.join(PUB, "fast.html"), "w", encoding="utf-8").write(html)
print("fast.html %.1f KB（原 %.1f KB），摘掉 快照预取 %d / manifest %d"
      % (len(html) / 1024, before / 1024, n_snap, n_man))
