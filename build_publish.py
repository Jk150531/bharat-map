#!/usr/bin/env python3
# 把 bharat-site 打成单文件可发布版本：CSS/JS 内联，帧数据内联，地形图走 assets/（发布时会爬取）
import json, shutil, os, re, sys, gzip, base64

BUILDNO = "v393"
ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "publish")

def read(p):
    with open(os.path.join(ROOT, p), encoding="utf-8") as f:
        return f.read()

html = read("index.html")
# 手机扫码：二维码内容固定指向正式站。短链七天过期，二维码不能跟着轮换，所以不取 fast_entry。
# 图先离线生成成 assets/qr-phone.svg（见 刷新CDN说明.md 第 30 节），构建时只做内联，不依赖构建机装 qrcode。
if "__QR_SVG__" in html:
    try:
        _qr = read("assets/qr-phone.svg").strip()
    except Exception:
        _qr = ""
        print("!! assets/qr-phone.svg 缺失，扫码入口会留空")
    html = html.replace("__QR_SVG__", _qr)
# 样式优先用 csso 压过的版本（css/style.min.css，省 17%）；没有就用源文件。
_css_min = os.path.join(ROOT, "css/style.min.css")
# 样式每次都从 style.css 现压一遍（csso）：以前"有 min 就用 min"会让改了源文件却上线旧样式的坑复现
_NM = "/tmp/node_modules"
if not os.path.isdir(_NM):
    _NM = os.path.join(ROOT, "_tools", "node_modules")
_csso = os.path.join(_NM, ".bin", "csso")
if os.path.exists(_csso):
    import subprocess
    try:
        out = subprocess.run([_csso, os.path.join(ROOT, "css/style.css"), "--output", os.path.join(ROOT, "css/style.min.css")],
                             capture_output=True, timeout=120)
        css = read("css/style.min.css") if out.returncode == 0 else read("css/style.css")
    except Exception:
        css = read("css/style.css")
else:
    css = read("css/style.css")

# 海纹贴图直接内联成 dataURL，单页发布不依赖相对路径
import base64
_sea = os.path.join(ROOT, "assets/sea-tile.png")
if os.path.exists(_sea):
    _b64 = base64.b64encode(open(_sea, "rb").read()).decode()
_crest = os.path.join(ROOT, "assets/icons/crest_white.webp")
if os.path.exists(_crest):
    _b64c = base64.b64encode(open(_crest, "rb").read()).decode()
    css = css.replace("url(../assets/icons/crest_white.webp)", "url(data:image/webp;base64,%s)" % _b64c)
css = css.replace("url(../assets/sea-tile-in.png)", "url(data:image/png;base64,%s)" % _b64)

js = read("js/app.js")


payload = {"stages": json.loads(read("data/stages.json")), "land": json.loads(read("data/land.json")), "snaps": {}}
DEFER = ("regions", "figures", "genealogy", "gazetteer", "polity-notes", "quotations", "passes", "people-index",
         "poems", "region-tracks", "china-era", "ports", "battles", "temples", "forts", "region-poems", "routes",
         "revolts", "polity-track", "stage-essay", "role-notes", "journey-via", "polity-colors", "site-coords")
# 只有首屏必需的 sites 内联；河网/周边陆地/古岸/地文注记由 app 在首帧后单独 fetch 真实文件
# 首屏真正需要的小表一起内联：polity-colors 1.8 KB、site-coords 8 KB、figures 12 KB。
# 它们原先各自从 github.io 走一次请求，实测每个约 1.1–1.2 s 延迟（不是体积问题，是域名往返），
# 并行也只是把 1.2 s 摊平，不如直接跟着 boot.json 从 CDN 一次到。
for extra in ("sites", "polity-colors", "site-coords", "figures"):
    fp = "data/%s.json" % extra
    if os.path.exists(os.path.join(ROOT, fp)):
        payload[extra] = json.loads(read(fp))
# 河网（32 KB）与三块小图层（古岸/周边陆地/地文注记，合计 12 KB）也一起走 boot.json：
# 它们画在第一屏上，从 github.io 单独取要 0.3–0.45 s，河名就是「先出来再补」的观感来源。
for extra in ("rivers", "paleo", "land-far", "physgeo"):
    fp = "data/%s.json" % extra
    if os.path.exists(os.path.join(ROOT, fp)):
        payload[extra] = json.loads(read(fp))
# 首段的事件卡内容（13 KB）：首帧就要显示，别让它自己再走一趟（源是整包 events-extra，构建时才拆分）
try:
    _evx_all = json.loads(read("data/events-extra.json"))
    if _evx_all.get("sindhu"):
        payload["evx-sindhu"] = _evx_all["sindhu"]
except Exception as _e:
    print("evx 内联跳过:", _e)
# 首帧快照也内联：首帧必须等它，从 github.io 拿要 1 s 上下，改由 boot.json 一起到。
_BOOT_SNAP = "f_harappa_2600"
_snap_fp = os.path.join(ROOT, "data", "snap", _BOOT_SNAP + ".json")
if os.path.exists(_snap_fp):
    payload["snaps"][_BOOT_SNAP] = json.loads(read(_snap_fp))
for fn in sorted(os.listdir(os.path.join(ROOT, "data/snap"))):
    if fn.endswith(".json"):
        pass  # 帧数据改为运行时按帧取，不内联

# persons / person-bio 体积过大，单文件发布会顶到 20 MiB 上限；改为独立 js 外挂
pdb = json.loads(read("data/persons.json"))
bdb = json.loads(read("data/person-bio.json"))

# 内联数据不再走 gzip+base64：那要 atob + DecompressionStream（旧 WebView 没有就直接不显示），
# 安卓上 inflate 是首屏最贵的一笔主线程开销。改成裸 JSON 塞进 <script type="application/json">，
# 传输交给服务端 gzip，客户端只剩一次 JSON.parse。
blob = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")

# 样式不再内联：150 KB 内联会把首包 HTML 顶到 360 KB，安卓上首字节到手后还要等整段到达才能渲染。
# 外置成 css/app.css?v=<构建号> 后可与主脚本并行下载，且能单独吃 Service Worker 缓存。
# 2026-12-15：这份 app.css 从来没被 HTML 引用（样式是内联的），却还挂在 sw.js 的预缓存清单里，
# 等于每次装 SW 白拉 154 KB。直接不再产出，接入缓存清单里那一条也一并删掉。
# 实测（1.6 Mbps / 4x CPU）：样式外置后首帧从 1.1 s 掉到 3.7 s —— 首包变小了，但渲染要等 CSS 那一趟，
# 用户体感反而更慢。所以样式仍内联，只把首屏 JSON 外置。
html = html.replace('<link rel="stylesheet" href="css/style.css">', "<style>\n" + css + "\n</style>")

# ---- 国内 CDN：构建前若存在 cdn.json（文件名 → aka.doubaocdn 短链），首包大文件走它
CDN = {}
try:
    import json as _json
    if os.path.exists(os.path.join(ROOT, "cdn.json")):
        CDN = _json.load(open(os.path.join(ROOT, "cdn.json"), encoding="utf-8")) or {}
except Exception as e:
    print("cdn.json 读取失败:", e)
CDN_JS = CDN.get("js/app.js", "")
try:
    import os as _os
    if CDN_JS and _os.path.getmtime("cdn.json") < _os.path.getmtime("js/app.js"):
        print("!! cdn.json 比 js/app.js 旧：线上会先加载 CDN 上的旧脚本，记得重传 gz 并更新 cdn.json")
except Exception:
    pass
# 主脚本（约 318 KB）也放在 github.io 上，国内这条链路一旦卡住，HTML 已到、脚本还在路上，
# 页面就是一片骨架屏。这里改成内联引导：主源与 jsDelivr 镜像并行取源码文本，谁先到先跑，
# 另一个 abort（只传了一小段）。执行时机仍与原来的 defer 对齐：DOM 就绪后再注入。
_INFLATE = open(os.path.join(ROOT, "js/inflate.js"), encoding="utf-8").read()
BOOTJS = """<script>%s</script><script>
(function () {
  var B = "%s", done = false, acs = [];
  var MIR = /(^|\\.)github\\.io$/i.test(location.hostname) ? "https://cdn.jsdelivr.net/gh/Jk150531/bharat-map@main/" : "";
  var CDNU = "%s";
  var urls = [];
  if (CDNU) urls.push(CDNU);
  urls.push("js/app.js?v=" + B);
  // ---- 本地存档：主脚本 344 KB，微信/豆包这类内置 WebView 里 Service Worker 常常装不上，
  // 每次打开都要从 github.io 重新拉一遍，就是「卡的动不了」的来源。这里按构建号把源码文本
  // 存进 localStorage：同一次发布内再打开直接就地执行，一个字节都不走网络；发新版时
  // index.html 里的构建号变了，键也跟着变，自然失效，不会串版本。
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsPut(k, v) { try { if (v && v.length < 3200000) localStorage.setItem(k, v); } catch (e) {} }
  var LSK = "bs3:" + B + ":js/app.js";
  var cachedCode = lsGet(LSK);
  if (cachedCode && cachedCode.length > 100000) run(cachedCode);   // run 是函数声明，已提升
  if (done) return;
  if (MIR) urls.push(MIR + "js/app.js?v=" + B);
  function run(code) {
    if (done) return; done = true;
    acs.forEach(function (a) { try { a.abort(); } catch (e) {} });
    function inject() {
      var s = document.createElement("script");
      s.textContent = code;
      (document.body || document.documentElement).appendChild(s);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inject);
    else inject();
  }
  function bad() {
    if (done) return; done = true;
    var h = document.getElementById("bs-hint");
    if (h) h.innerHTML = '<span style="display:block;margin-bottom:10px">\\u5730\\u56fe\\u811a\\u672c\\u6ca1\\u4e0b\\u8f7d\\u6210\\u529f\\uff0c\\u8bf7\\u91cd\\u65b0\\u52a0\\u8f7d</span>' +
      '<button type="button" id="bs-retry2" style="border:1px solid rgba(181,69,47,.5);background:#fbf5e6;color:#8d3524;border-radius:999px;padding:6px 18px;font:inherit;cursor:pointer" onclick="location.reload()">\\u91cd\\u65b0\\u52a0\\u8f7d</button>';
  }
  // 错峰：CDN 立刻起，同源 1.2 s 后补，jsDelivr 再晚 2 s。快网下只花一路流量，
  // 慢网下后两路照样是兜底，不会三份都下满。
  function ungz(buf) {
    return window.__UZT(buf);
  }
  setTimeout(function () {
    if (done) return;
    var h = document.getElementById("bs-hint");
    if (h && !h.__slow) { h.__slow = 1; h.textContent = "线路慢，正在换一条通道…"; }
  }, 8000);
  var pend = urls.length;
  // 弱网（2g/3g/省流）下不早早把同源也拉起来：两份都下等于把 300 KB 走两遍。
  var CONN = navigator.connection || {};
  var SLOW = CONN.saveData || /(^|-)2g$|(^|-)3g$/.test(CONN.effectiveType || "");
  // CDN 在国内通常几百毫秒就回，同源兜底没必要 1.2 s 就起（那等于把 150 KB 走两遍）；
  // 统一 6 s 再补，快网根本走不到，慢网也是 CDN 先到。
  // 错峰按「通道角色」而不是数组下标：aka 立刻起，同源 2.5 s 补，jsDelivr 6 s 再补。
  // 按下标会把同源推到 12 s——aka 秒 404 时页面白 12 秒（v392 全 404 实测）。
  function waitOf(u) {
    if (/aka\.doubaocdn\.com/.test(u)) return 0;
    if (/cdn\.jsdelivr\.net/.test(u)) return 6000;
    return 2500;
  }
  urls.forEach(function (u) {
    var w = waitOf(u), i = w ? 1 : 0;
    if (w) setTimeout(function () { go(u, i); }, w);
    else go(u, i);
  });
  function go(u, i) {
    if (done) return;
    var ac = null;
    try { ac = new AbortController(); } catch (e) {}
    if (ac) acs.push(ac);
    var opt = {}; if (ac) opt.signal = ac.signal;
    var t = setTimeout(function () { if (ac) { try { ac.abort(); } catch (e) {} } if (!done && --pend <= 0) bad(); }, i === 0 ? 12000 : 18000);
    var isGz = /\.gz($|\?)|[?&]gz=1/.test(u);
    fetch(u, opt).then(function (r) {
      clearTimeout(t);
      if (!r.ok) throw new Error("HTTP " + r.status);
      return isGz ? r.arrayBuffer().then(ungz) : r.text();
    }).then(function (code) {
      if (done) return;
      lsPut(LSK, code);
      run(code);
    }).catch(function () { clearTimeout(t); if (!done && --pend <= 0) bad(); });
  }
})();
</script>""" % (_INFLATE, BUILDNO, CDN_JS)
html = html.replace('<script src="js/app.js"></script>', BOOTJS)

# 首屏 JSON 也外置：HTML 只剩结构（约 40 KB），boot.json 与主脚本并行下载。
os.makedirs(os.path.join(OUT, "data"), exist_ok=True)
with open(os.path.join(OUT, "data", "boot.json"), "w", encoding="utf-8") as f:
    f.write(blob)
shim = """
<script>
(function () {
  // 首屏 JSON 已外置成 data/boot.json：这里保持原有「虚拟 fetch」，只是数据晚一步到，
  // 任何 data/*.json 都被串到 boot 就绪之后，避免与主脚本抢同一批请求。
  var real = window.fetch.bind(window);
  // 首屏那几件大文件也按构建号存一份在 localStorage：内置 WebView 没有 Service Worker 时，
  // 浏览器 HTTP 缓存只有 10 分钟，过了就得再等 github.io。存档按构建号失效，不串版本。
  var LSN = "bs3:" + (window.__BUILD || "0") + ":";
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsPut(k, v) { try { if (v && v.length < 3000000) localStorage.setItem(k, v); } catch (e) {} }
  function bigKey(u) {
    // 只把 boot / rivers 这种首屏必须且体积可控的存进 localStorage；快照一帧 200 KB，
    // 28 帧就是 6 MB，安卓上每次 setItem 都是主线程同步落盘，翻帧和后台预取会一起卡住。
    var m = String(u).match(/data\/(rivers|boot)\.json/);
    return m ? LSN + "data/" + m[1] + ".json" : null;
  }
  function lsFetch(u, opt) {
    var k = bigKey(u);
    if (!k) return real(u, opt);
    var hit = lsGet(k);
    if (hit) return Promise.resolve(new Response(hit, { headers: { "Content-Type": "application/json" } }));
    return real(u, opt).then(function (r) {
      if (!r || !r.ok) return r;
      return r.clone().text().then(function (t) { lsPut(k, t); return r; });
    });
  }
  // boot.json 是首屏唯一阻塞文件（约 167 KB）。国内到 github.io 常见「连上但不回包」，
  // 之前只能干等到超时。这里改成主源 + jsDelivr 镜像并行竞速：谁先回谁算，另一个立刻 abort，
  // 输的那份只传了一小段就停，流量代价可忽略；镜像也不可用时自然只剩主源一路。
  var BOOTREL = "data/boot.json?b=" + (window.__BUILD || "0");
  var MIR = /(^|\.)github\.io$/i.test(location.hostname) ? "https://cdn.jsdelivr.net/gh/Jk150531/bharat-map@main/" : "";
  function ungzB(buf) {
    return window.__UZT(buf);
  }
  function textOf(r, u) {
    return (/\.gz($|\?)|[?&]gz=1/.test(u)) ? r.arrayBuffer().then(ungzB) : r.text();
  }
  function raceBoot() {
    // 国内主源之外再加两路：jsDelivr 镜像 + aka.doubaocdn 短链（构建时注入），三路竞速谁先回谁算
    var CDNC = (window.__CDN && window.__CDN["data/boot.json"]) || "";
    if (!MIR && !CDNC) return real(BOOTREL, { cache: "force-cache" }).then(function (r) { return textOf(r, BOOTREL); });
    return new Promise(function (res, rej) {
      var done = false, pend = (MIR ? 1 : 0) + (CDNC ? 1 : 0) + 1, kids = [];
      function fail(e) { if (done) return; if (--pend <= 0) { done = true; rej(e); } }
      function go(u, ms, isMir) {
        var kid = { ac: null, mir: !!isMir };
        kids.push(kid);
        try { kid.ac = new AbortController(); } catch (e) {}
        var opt = { cache: "force-cache" };
        if (kid.ac) opt.signal = kid.ac.signal;
        var t = setTimeout(function () { try { kid.ac && kid.ac.abort(); } catch (e) {} }, ms);
        real(u, opt).then(function (r) {
          clearTimeout(t);
          if (!r.ok) throw new Error("HTTP " + r.status);
          return textOf(r, u);
        }).then(function (txt) {
          if (done) return;
          done = true;
          // 只砍掉输的那一路；赢家必须留着，否则 body 流会被一起 abort
          kids.forEach(function (k) { if (k !== kid && k.ac) { try { k.ac.abort(); } catch (e) {} } });
          try { window.__MIRWIN = !!kid.mir; } catch (e) {}
          res(txt);
        }, function (e) { clearTimeout(t); fail(e); });
      }
      var CN = navigator.connection || {};
      var SL = CN.saveData || /(^|-)2g$|(^|-)3g$/.test(CN.effectiveType || "");
      if (CDNC) go(CDNC, 9000, true);
      setTimeout(function () { if (!done) go(BOOTREL, 8000, false); }, CDNC ? 4500 : 0);
      if (MIR) setTimeout(function () { if (!done) go(MIR + BOOTREL, 15000, true); }, CDNC ? 10000 : 1200);
    });
  }
  var BK = LSN + "data/boot.json";
  // head 里的 kickstart 已经把 boot 那一趟开出去了（省掉「等 165 KB HTML 解析完」那 300–600 ms），
  // 这里直接接现成的 buffer；它失败或没开（弱网/存档命中）就走原竞速逻辑。
  function fromKick() {
    var kb = window.__BOOTKB;
    if (!kb) return null;
    // 记分：kick 这一趟若 7 s 还没回（国内偶发「连上不回包」），立刻让竞速逻辑接手，别干等
    var guard = new Promise(function (_, rej) { setTimeout(function () { rej(new Error("kick timeout")); }, 7000); });
    return Promise.race([kb, guard]).then(function (buf) {
      var t = window.__BOOTKGZ ? window.__UZT(buf) : new TextDecoder("utf-8").decode(buf);
      return Promise.resolve(t).then(function (x) {
        if (!x || x.length < 1000) throw new Error("short");
        return JSON.parse(x);
      });
    });
  }
  var BOOTP = (function () {
    var hit = lsGet(BK);
    if (hit) {
      try { var j = JSON.parse(hit); return Promise.resolve(j); } catch (e) { try { localStorage.removeItem(BK); } catch (e2) {} }
    }
    var kick = null;
    try { kick = fromKick(); } catch (e) { kick = null; }
    var net = function () { return raceBoot(); };
    var p = kick ? kick.then(function (j) {
      // 吃到 kick 的那份就不再重复竞速；顺手把原始文本落档，下次直接免网
      try { if (!lsGet(BK)) lsPut(BK, JSON.stringify(j)); } catch (e) {}
      return j;
    }).catch(function () { return net(); }) : net();
    return p.then(function (t) {
      if (typeof t === "string") {
        // v386：aka 偶发 503 时 body 是 "upstream connect error ..." 文本，原来直接 JSON.parse 抛出
        // （未捕获 → 整页 boot 空、政权名/站点全缺）。这里先验首字符，不像 JSON 就重竞速一次。
        // v387：parse 明确包 try，且落档挪到 parse 成功之后——坏文本既不当数据用，也不写进 localStorage。
        var j;
        try {
          if (!/^\s*[{[]/.test(t)) throw new Error("boot not json");
          j = JSON.parse(t);
        } catch (e) {
          try { localStorage.removeItem(BK); } catch (e2) {}
          throw e;
        }
        lsPut(BK, t); return j;
      }
      return t;
    }).catch(function () { return raceBoot(); });
  })()
    .then(function (j) { D = j || {}; window.__BOOT = j; return D; })
    .catch(function () { D = D || {}; return D; });
  var D = null;
  var MAP = { "stages":1,"land":1,"regions":1,"rivers":1,"figures":1,"genealogy":1,"land-far":1,"paleo":1,
    "sites":1,"gazetteer":1,"polity-notes":1,"quotations":1,"passes":1,"poems":1,"region-tracks":1,
    "region-poems":1,"routes":1,"revolts":1,"polity-track":1,"stage-essay":1,"physgeo":1,"journey-via":1,
    "china-era":1,"ports":1,"battles":1,"temples":1,"forts":1,
    "polity-colors":1,"site-coords":1,"figures":1,
    "rivers":1,"paleo":1,"land-far":1,"physgeo":1 };
  function pick(p) { if (p === "persons") return window.__D_PERSONS; if (p === "person-bio") return window.__D_BIO; return D ? D[p] : undefined; }
  function resp(v) { return Promise.resolve(new Response(JSON.stringify(v), { headers: { "Content-Type": "application/json" } })); }
  window.fetch = function (url, opt) {
    var sm = String(url).match(/data\/snap\/([A-Za-z0-9_\-]+)\.json/);
    if (sm) {
      var sn = D && D.snaps && D.snaps[sm[1]];
      if (sn) return resp(sn);
      return BOOTP.then(function () {
        var sn2 = D && D.snaps && D.snaps[sm[1]];
        return sn2 ? resp(sn2) : lsFetch(url, opt);
      });
    }
    var m = String(url).match(/data\/([A-Za-z0-9_\-]+)\.json/);
    if (!m) return lsFetch(url, opt);
    if (!MAP[m[1]] && m[1].indexOf("evx-") !== 0) return lsFetch(url, opt);
    var p = m[1], v = pick(p);
    if (v !== undefined && v !== null) return resp(v);
    return BOOTP.then(function () {
      var v2 = pick(p);
      return (v2 !== undefined && v2 !== null) ? resp(v2) : lsFetch(url, opt);
    });
  };
})();
</script>
"""

# 主脚本不内联：内联脚本必须整段在主线程同步解析/编译，安卓 WebView 上就是首屏卡住那几秒。
# 外部 defer 脚本能后台流式编译，还能单独缓存。
def minify(src):
    out, in_block = [], False
    for line in src.split("\n"):
        t = line.strip()
        if in_block:
            if "*/" in t: in_block = False
            continue
        if t.startswith("/*"):
            if "*/" not in t: in_block = True
            continue
        if t.startswith("//") or not t:
            continue
        out.append(t)
    return "\n".join(out)

# 真压缩（terser）：mangle 局部变量名，安卓上编译更快、gzip 更小；装不到 terser 就退回去注释版
def terser(src):
    import subprocess, tempfile, shutil as _sh
    node = _sh.which("node") or "/opt/nodejs/22/bin/node"
    _nm = "/tmp/node_modules"
    if not os.path.isdir(_nm):
        _nm = os.path.join(ROOT, "_tools", "node_modules")
    ters = os.path.join(_nm, "terser", "bin", "terser")
    if not os.path.exists(ters):
        return None
    if not os.path.exists(node):
        node = "node"
    d = tempfile.mkdtemp()
    fi, fo = os.path.join(d, "a.js"), os.path.join(d, "b.js")
    open(fi, "w", encoding="utf-8").write(src)
    try:
        r = subprocess.run([node, ters, fi, "-c", "passes=2", "-m", "--comments", "false", "-o", fo],
                           capture_output=True, text=True, timeout=180)
        if r.returncode == 0 and os.path.exists(fo):
            return open(fo, encoding="utf-8").read()
        print("terser 失败，退回注释剥离:", (r.stderr or "")[:200])
    except Exception as e:
        print("terser 异常，退回注释剥离:", e)
    return None

os.makedirs(os.path.join(OUT, "js"), exist_ok=True)
_jsmin = terser(js) or minify(js)
with open(os.path.join(OUT, "js", "app.js"), "w", encoding="utf-8") as f:
    f.write(_jsmin)
print("js %.0f KB inline -> %.0f KB external (-%.0f%%)" % (len(js)/1024, len(_jsmin)/1024, 100 - 100*len(_jsmin)/max(1,len(js))))

html = html.replace("</body>",  "__SHARD_TAGS__" + shim + "</body>")

# 单页发布：about/story 已由 js/app.js 的 T[lang].guide/story 渲染进 #doc-body，
# 此处不再注入中文静态副本（旧副本造成重复 #doc-sheet 与 hi 模式中文残留）。

# 首帧后才拉的地理数据必须作为真实文件发布（不再内联）
os.makedirs(os.path.join(OUT, "data"), exist_ok=True)
for _g in ("rivers", "land-far", "paleo", "physgeo"):
    _src = os.path.join(ROOT, "data", _g + ".json")
    if os.path.exists(_src):
        shutil.copy(_src, os.path.join(OUT, "data", _g + ".json"))

os.makedirs(os.path.join(OUT, "assets"), exist_ok=True)
# 手机底图与桌面底图都要随包：部署只认目录里真实存在的文件
for _a in ("relief.jpg", "relief-m.jpg", "relief-m.webp"):
    _fp = os.path.join(ROOT, "assets", _a)
    if os.path.exists(_fp):
        shutil.copy(_fp, os.path.join(OUT, "assets", _a))
# 人物不再随首屏：persons 分片 JSON，bio 按名字哈希分桶 JSON
LIMIT = 12 * 1024 * 1024
def chunk(items, sizer):
    out, cur, size = [], [], 0
    for x in items:
        b = sizer(x) + 1
        if cur and size + b > LIMIT:
            out.append(cur); cur, size = [], 0
        cur.append(x); size += b
    if cur: out.append(cur)
    return out
PSRC = pdb if isinstance(pdb, list) else list(pdb.values())
PSTR = [json.dumps(p, ensure_ascii=False, separators=(",", ":")) for p in PSRC]
# 人物按断代分组、组内 6 MB 切片：手机上只取当前断代，绝不一次拉全库
SLICE = 1500 * 1024   # 1.5 MB 一片：首片到得快，列表边到边画
by_stage = {}
for p, js in zip(PSRC, PSTR):
    by_stage.setdefault(p.get("s") or "misc", []).append(js)
manifest = {"total": len(PSRC), "byStage": {}, "towns": len({p.get("site") for p in PSRC if p.get("site")})}
files_all = []
for st_id, items in by_stage.items():
    parts, cur, size = [], [], 0
    for x in items:
        b = len(x.encode("utf-8")) + 1
        if cur and size + b > SLICE:
            parts.append(cur); cur, size = [], 0
        cur.append(x); size += b
    if cur: parts.append(cur)
    names = []
    for i, c in enumerate(parts):
        fn = "people-%s-%d.json" % (st_id, i)
        names.append("data/" + fn)
        files_all.append((fn, "[" + ",".join(c) + "]"))
    manifest["byStage"][st_id] = {"n": len(items), "files": names}
BIO_N = 256
BIOB = [{} for _ in range(BIO_N)]
for k, v in bdb.items():
    h = 0
    for ch in k: h = (h * 31 + ord(ch)) & 0xFFFFFFFF
    BIOB[h % BIO_N][k] = v
BPARTS = [json.dumps(b, ensure_ascii=False, separators=(",", ":")) for b in BIOB]
FONTCSS = ("https://miaoda.feishu.cn/fonts/css2?family=Noto+Serif+SC:wght@400;600;700"
           "&family=Noto+Sans+SC:wght@300;400;500;700"
           "&family=Noto+Serif+Devanagari:wght@400;600;700"
           "&family=Noto+Sans+Devanagari:wght@300;400;500;700&display=swap")
LOADER = ('<script>window.__BUILD = "%s";window.__FONT_CSS__ = "' % BUILDNO) + FONTCSS + '";' \
  + ('window.__CDN = ' + __import__("json").dumps(CDN, ensure_ascii=False) + ';' if CDN else '') \
  + '</script>'
LOADER += """
<script>
(function () {
  var MAN = null, LOADED = {}, PART = {}, REQ = {}, WANT = [];
  function ready(cb) { if (MAN) return cb(); (REQ.__man || (REQ.__man = fetch("data/people-manifest.json?b=" + window.__BUILD).then(function (r) { return r.json(); }))).then(function (m) { MAN = m || { byStage: {} }; cb(); }).catch(function () { MAN = { byStage: {} }; cb(); }); }
  // 一屏只列 90 人，没有必要把整段 15 MB 人物库拖下来：先拉够「首屏 + 两屏」就停，余下的等用户点「继续」
  var CAP = (window.innerWidth <= 900 ? 3.2 : 7) * 1024 * 1024;
  var BYTES = {};
  function stage(id, more) {
    if (!id) return Promise.resolve();
    if (LOADED[id]) return Promise.resolve();
    if (PART[id]) {
      if (more && PART[id].__open) PART[id].__resume();
      return PART[id];
    }
    var api = { __open: false, __resume: null };
    var pr = new Promise(function (res) {
      ready(function () {
        var g = MAN.byStage[id];
        if (!g || !g.files.length) { LOADED[id] = 1; return res(); }
        var i = 0, pending = [], paused = false;
        var flush = function (force) {
          if (!pending.length) return;
          if (!force && pending.length < 2) return;      // 攒两片再重绘，省掉每片一次重排
          var batch = pending; pending = [];
          if (window.__PEOPLE_APPEND) window.__PEOPLE_APPEND(batch, id);
        };
        api.__resume = function () { if (!paused) return; paused = false; api.__open = false; step(); };
        function step() {
          if (i >= g.files.length) { LOADED[id] = 1; flush(true); return res(); }
          if (!paused && (BYTES[id] || 0) > CAP) { paused = true; api.__open = true; flush(true); return; }
          fetch(g.files[i] + "?b=" + window.__BUILD).then(function (r) { return r.text(); })
            .then(function (t) {
              BYTES[id] = (BYTES[id] || 0) + t.length;
              var a = JSON.parse(t);
              pending = pending.concat(a); i++; flush(i === 1); step();
            })
            .catch(function () { i++; step(); });
        }
        step();
      });
    });
    Object.defineProperty(pr, "__open", { get: function () { return api.__open; } });
    pr.__resume = function () { if (api.__resume) api.__resume(); };
    PART[id] = pr;
    return pr;
  }
  window.__peopleStage = stage;
  window.__peopleMore = function (id) { return stage(id, true); };
  window.__peopleManifest = function () { return MAN; };
  // 首屏：只预取当前断代（空闲时），不做全库预取
  window.__peoplePrefetch = function (id) {
    var run = function () {
      // 手机上抽屉没开就没人看人物列表，先别把 6–12MB 分片拖下来
      if (window.innerWidth <= 900 && !document.getElementById("workspace-body").classList.contains("pane-open")) return;
      stage(id);
    };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 8000 }); else setTimeout(run, 3000);
  };
  var si = document.getElementById("search-input");
  if (si) si.addEventListener("focus", function () { var s = window.__curStage && window.__curStage(); if (s) stage(s); }, { once: true });
})();
</script>
"""
# 首屏三段并行走：脚本、底图、首帧数据都提前开下，别等 360KB HTML 解析到底再排队
_PRE = ('<link rel="preconnect" href="https://aka.doubaocdn.com" crossorigin><link rel="dns-prefetch" href="https://p3-flow-sign.byteimg.com">' +
  '<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>' +
  # CDN 上的 app.js 是 .gz，加载器要用 fetch 拉下来自己解压；此时 as="script" 的预载会被浪费
  # （预载走 script 通道，fetch 再下一遍 = 白拉 147 KB）。所以 gz 时改成 as="fetch"。
  ('<link rel="preload" as="fetch" crossorigin href="%s">' % CDN_JS if (CDN_JS and "gz=1" in CDN_JS)
   else ('<link rel="preload" as="script" href="%s" crossorigin>' % CDN_JS if CDN_JS
         else '<link rel="preload" as="script" href="js/app.js?v=%s">' % BUILDNO)) +

        # 手机底图同理：app.js 要等 boot 装配完才设 <image href>，先按屏幕宽度预载窄图
        ('<link rel="preload" as="image" href="%s" media="(max-width:900px)">'
         % ((CDN.get("assets/relief-m.jpg") or "assets/relief-m.jpg") + "?b=" + BUILDNO)) +
        '<link rel="preload" as="image" fetchpriority="low" href="assets/relief.jpg?b=%s" media="(min-width:901px)">' % BUILDNO +
        # 首帧快照已内联进 boot.json（见 payload["snaps"]），不再单独预载，省一次 github.io 往返
        '')
html = html.replace("</head>", _PRE + "</head>", 1)
# ── head 里就把首帧 JSON 甩出去（对照 jiangshan-map-epe：它靠 Cloudflare 的 103 Early Hints 让
#    所有脚本在首字节就并行起飞；github.io 没有 Early Hints，就在 <meta charset> 后面自己起跑）
_BOOTURL = CDN.get("data/boot.json") or ("data/boot.json?b=" + BUILDNO)
# 短链 404/503 时整条启动链就断在这里（__BOOTKB 的 reject 还会变成未捕获异常 PAGEERR 0），
# 所以必须自带同源兜底：CDN 挂了就退到本站 data/boot.json，宁可慢也不白屏。
_KICK = ('<script>(function(){try{var U=%s,S=(location.origin+location.pathname.replace(/[^\\/]*$/,"")+"data/boot.json?b=%s");'
         'if(localStorage.getItem("bs3:%s:data/boot.json"))return;'
         'function gz(u,ab){window.__BOOTKGZ=/[?&]gz=1|\\.gz($|\\?)/.test(u);return ab;}'
         'window.__BOOTKB=fetch(U,{cache:"force-cache"}).then(function(r){'
         'if(!r.ok)throw 0;return r.arrayBuffer().then(function(b){return gz(U,b);});})'
         '.catch(function(){return fetch(S,{cache:"reload"}).then(function(r){'
         'if(!r.ok)throw 0;return r.arrayBuffer().then(function(b){return gz(S,b);});});});'
         '}catch(e){}})();</script>'
         % (__import__("json").dumps(_BOOTURL), BUILDNO, BUILDNO))
html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + _KICK, 1)
SHARD_TAGS = LOADER
html = html.replace("__SHARD_TAGS__", SHARD_TAGS)
os.makedirs(os.path.join(OUT, "data", "snap"), exist_ok=True)
# 几何坐标量化到两位小数（约 1km），画面看不出来，体积掉三分之一：
# regions 479→325KB、rivers 79→53KB、land-far 20→10KB
_GEOQ = {"regions", "rivers", "land-far", "paleo"}
def _q(o):
    if isinstance(o, float): return round(o, 2)
    if isinstance(o, list): return [_q(x) for x in o]
    if isinstance(o, dict): return {k: _q(v) for k, v in o.items()}
    return o
for n in DEFER:
    fp = os.path.join(ROOT, "data", n + ".json")
    if not os.path.exists(fp):
        continue
    if n in _GEOQ:
        with open(fp, encoding="utf-8") as f:
            d = _q(json.load(f))
        with open(os.path.join(OUT, "data", n + ".json"), "w", encoding="utf-8") as f:
            f.write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
    else:
        shutil.copy(fp, os.path.join(OUT, "data", n + ".json"))
# 区界细线只需要轮廓：把 regions 再抽一遍稀（RDP，容差 0.012°，约 1.3 km，图上 <0.2 px），
# 23117 点 → 7914 点、538 KB → 186 KB。首帧之后只取这份小包，528 KB 的全量不再下。
def _rdp(pts, eps=0.012):
    n = len(pts)
    if n < 4:
        return pts
    keep = [False] * n
    keep[0] = keep[-1] = True
    stack = [(0, n - 1)]
    while stack:
        a, b = stack.pop()
        if b - a < 2:
            continue
        ax, ay = pts[a]; bx, by = pts[b]
        dx, dy = bx - ax, by - ay
        L = (dx * dx + dy * dy) ** 0.5 or 1e-12
        best = -1.0; bi = -1
        for i in range(a + 1, b):
            px, py = pts[i]
            dist = abs(dy * (px - ax) - dx * (py - ay)) / L
            if dist > best:
                best = dist; bi = i
        if best > eps:
            keep[bi] = True
            stack.append((a, bi)); stack.append((bi, b))
    return [q for q, k in zip(pts, keep) if k]

_rg_fp = os.path.join(ROOT, "data", "regions.json")
if os.path.exists(_rg_fp):
    _rg = _q(json.loads(read("data/regions.json")))
    for _f in _rg.get("features", []):
        _g = _f.get("geometry") or {}
        _c = _g.get("coordinates")
        if _g.get("type") == "Polygon":
            _g["coordinates"] = [_rdp(r) for r in _c]
        elif _g.get("type") == "MultiPolygon":
            _g["coordinates"] = [[_rdp(r) for r in poly] for poly in _c]
    with open(os.path.join(OUT, "data", "regions-lite.json"), "w", encoding="utf-8") as f:
        f.write(json.dumps(_rg, ensure_ascii=False, separators=(",", ":")))
    print("regions-lite.json written")

# 首屏不再整包下 events-extra（540KB），按断代拆成 evx-<断代>.json（每份 ~30KB），换帧时才取
_evx = json.loads(read("data/events-extra.json"))
for _k, _v in _evx.items():
    with open(os.path.join(OUT, "data", "evx-%s.json" % _k), "w", encoding="utf-8") as f:
        f.write(json.dumps(_v, ensure_ascii=False, separators=(",", ":")))
_stale = os.path.join(OUT, "data", "events-extra.json")
if os.path.exists(_stale):
    os.remove(_stale)

with open(os.path.join(OUT, "data", "people-manifest.json"), "w", encoding="utf-8") as f:
    f.write(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")))
for fn, body in files_all:
    with open(os.path.join(OUT, "data", fn), "w", encoding="utf-8") as f:
        f.write(body)
for i, x in enumerate(BPARTS):
    with open(os.path.join(OUT, "data", "bio-%d.json" % i), "w", encoding="utf-8") as f:
        f.write(x)
for _f in os.listdir(OUT):
    if _f.startswith(("data-persons-", "data-bio-")) and _f.endswith(".js"):
        os.remove(os.path.join(OUT, _f))
# 快照里的 void 是「无主地带」多边形，只有 ?dbg 调试视图用得到，却占了每帧 40–50 KB(gz)。
# 线上每翻一帧都要白拉这一坨，首屏那一帧更是首包里最大的单项。构建时剥出来单独存，
# 只在真的带 ?dbg 时才去取。
_voids = {}
for fn in sorted(os.listdir("data/snap")):
    if not fn.endswith(".json"):
        continue
    with open(os.path.join("data/snap", fn), "r", encoding="utf-8") as f:
        _snap = json.load(f)
    if "void" in _snap:
        _voids[fn[:-5]] = _snap.pop("void")
    with open(os.path.join(OUT, "data", "snap", fn), "w", encoding="utf-8") as f:
        f.write(json.dumps(_snap, ensure_ascii=False, separators=(",", ":")))
if _voids:
    with open(os.path.join(OUT, "data", "void.json"), "w", encoding="utf-8") as f:
        f.write(json.dumps(_voids, ensure_ascii=False, separators=(",", ":")))
# 使用说明 / 制作笔记的三语正文（36 KB）从主脚本里搬出来，第一次打开长文档时才取
_hil = os.path.join(ROOT, "data", "hi-lore.json")
if os.path.exists(_hil):
    with open(os.path.join(OUT, "data", "hi-lore.json"), "w", encoding="utf-8") as f:
        f.write(read("data/hi-lore.json"))

_doc = os.path.join(ROOT, "data", "doc.json")
if os.path.exists(_doc):
    with open(os.path.join(OUT, "data", "doc.json"), "w", encoding="utf-8") as f:
        f.write(read("data/doc.json"))

# ---- 启动屏陆地剪影：把首屏几何压成 ~4 KB 路径，内联进 head 之前的 boot-screen ----
def _land_stub():
    import json as _j, math as _m
    d = _j.loads(read("data/land.json"))
    def _merc(lon, lat):
        return (_m.radians(lon), _m.log(_m.tan(_m.pi / 4 + _m.radians(lat) / 2)))
    rings = []
    for poly in d["geometry"]["coordinates"]:
        for ring in poly:
            pts = [(q[0], q[1]) for q in ring]
            if len(pts) > 3 and pts[0] == pts[-1]:
                pts = pts[:-1]
            r = _rdp(pts, 0.09)
            if len(r) >= 3:
                rings.append(r)
    mx = [_merc(a, b)[0] for r in rings for a, b in r]
    my = [_merc(a, b)[1] for r in rings for a, b in r]
    cx = (min(mx) + max(mx)) / 2.0
    cy = (min(my) + max(my)) / 2.0
    W, H, FILL = 366.0, 800.0, 0.80
    sc = (H * FILL) / (max(my) - min(my))
    out = []
    for r in rings:
        seg = []
        for lon, lat in r:
            X, Y = _merc(lon, lat)
            seg.append("%.0f,%.0f" % ((X - cx) * sc + W / 2, H / 2 - (Y - cy) * sc))
        out.append("M" + "L".join(seg) + "Z")
    return "".join(out)

try:
    _stub_path = _land_stub()
except Exception as exc:
    _stub_path = ""
    print("land stub skipped:", exc)

if _stub_path:
    _svg = ('<svg class="bs-land" viewBox="0 0 366 800" preserveAspectRatio="xMidYMid slice" '
            'aria-hidden="true" focusable="false"><path d="' + _stub_path + '"/></svg>')
    html = html.replace("<!--LAND-STUB-->", _svg)
else:
    html = html.replace("<!--LAND-STUB-->", "")

with open(os.path.join(OUT, "index.html"), "w", encoding="utf-8") as f:
    f.write(html)
print("ok %.2f MB html" % (len(html.encode("utf-8")) / 1048576))


# CDN 入口页（publish/fast.html）：首页搬去 CDN 也能独立起站，见 make_fast.py
try:
    import subprocess as _sp
    _sp.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "make_fast.py")], check=False)
except Exception as _e:
    print("fast.html 跳过：", _e)
