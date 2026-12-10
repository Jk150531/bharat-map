#!/usr/bin/env python3
# 把 bharat-site 打成单文件可发布版本：CSS/JS 内联，帧数据内联，地形图走 assets/（发布时会爬取）
import json, os, re, shutil, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "publish")

def read(p):
    with open(os.path.join(ROOT, p), encoding="utf-8") as f:
        return f.read()

html = read("index.html")
css = read("css/style.css")

# 海纹贴图直接内联成 dataURL，单页发布不依赖相对路径
import base64
_sea = os.path.join(ROOT, "assets/sea-tile.png")
if os.path.exists(_sea):
    _b64 = base64.b64encode(open(_sea, "rb").read()).decode()
_crest = os.path.join(ROOT, "assets/icons/crest_white.png")
if os.path.exists(_crest):
    _b64c = base64.b64encode(open(_crest, "rb").read()).decode()
    css = css.replace("url(../assets/icons/crest_white.png)", "url(data:image/png;base64,%s)" % _b64c)
css = css.replace("url(../assets/sea-tile-in.png)", "url(data:image/png;base64,%s)" % _b64)

js = read("js/app.js")


payload = {"stages": json.loads(read("data/stages.json")), "land": json.loads(read("data/land.json")), "snaps": {}}
for extra in ("regions", "rivers", "figures", "genealogy", "land-far", "paleo", "sites",
               "persons", "gazetteer", "polity-notes", "quotations", "events-extra", "person-bio", "world", "passes", "poems", "region-tracks", "china-era", "ports", "battles", "temples", "forts", "region-poems", "routes", "revolts", "polity-track", "stage-essay", "physgeo"):
    fp = "data/%s.json" % extra
    if os.path.exists(os.path.join(ROOT, fp)):
        payload[extra] = json.loads(read(fp))
for fn in sorted(os.listdir(os.path.join(ROOT, "data/snap"))):
    if fn.endswith(".json"):
        payload["snaps"][fn[:-5]] = json.loads(read("data/snap/" + fn))

blob = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))

html = html.replace('<link rel="stylesheet" href="css/style.css">', "<style>\n" + css + "\n</style>")
html = html.replace('<script src="js/app.js"></script>', "")

shim = """
<script id="__DATA__" type="application/json">%s</script>
<script>
(function () {
  var raw = document.getElementById("__DATA__").textContent;
  var D = JSON.parse(raw);
  var real = window.fetch.bind(window);
  window.fetch = function (url, opt) {
    var m = String(url).match(/data\\/([A-Za-z0-9_\\-\\/]+)\\.json/);
    if (m) {
      var p = m[1], v;
      if (p === "stages") v = D.stages;
      else if (p === "land") v = D.land;
      else if (p === "regions") v = D.regions;
      else if (p === "rivers") v = D.rivers;
      else if (p === "figures") v = D.figures;
      else if (p === "genealogy") v = D.genealogy;
      else if (p === "land-far") v = D["land-far"];
      else if (p === "paleo") v = D.paleo;
      else if (p === "sites") v = D.sites;
      else if (p === "persons") v = D.persons;
      else if (p === "gazetteer") v = D.gazetteer;
      else if (p === "polity-notes") v = D["polity-notes"];
      else if (p === "quotations") v = D.quotations;
      else if (p === "events-extra") v = D["events-extra"];
      else if (p === "person-bio") v = D["person-bio"];
      else if (p === "world") v = D.world;
      else if (p === "passes") v = D.passes;
      else if (p === "poems") v = D.poems;
      else if (p === "region-tracks") v = D["region-tracks"];
      else if (p === "region-poems") v = D["region-poems"];
      else if (p === "routes") v = D["routes"];
      else if (p === "revolts") v = D["revolts"];
      else if (p === "polity-track") v = D["polity-track"];
      else if (p === "stage-essay") v = D["stage-essay"];
      else if (p === "physgeo") v = D.physgeo;
      else if (p === "china-era") v = D["china-era"];
      else if (p === "ports") v = D.ports;
      else if (p === "battles") v = D.battles;
      else if (p === "temples") v = D.temples;
      else if (p === "forts") v = D.forts;
      else if (p.indexOf("snap/") === 0) v = D.snaps[p.slice(5)];
      if (v) return Promise.resolve(new Response(JSON.stringify(v), { headers: { "Content-Type": "application/json" } }));
    }
    return real(url, opt);
  };
})();
</script>
""" % blob

html = html.replace("</body>", shim + "<script>\n" + js + "\n</script>\n</body>")

# 单页发布：把 about/story 收进页内文档层
def doc_body(fname):
    html = read(fname)
    m = re.search(r'<div class="doc-wrap">(.*?)</div>\s*</body>', html, re.S)
    return m.group(1) if m else ""

about = doc_body("about.html").replace('<a class="doc-back" href="./">← 回到地图</a>', "")
story = doc_body("story.html").replace('<a class="doc-back" href="./">← 回到地图</a>', "")
doc_sheet = """
<div class="sheet doc-sheet" id="doc-sheet">
  <div class="sheet-card">
    <button class="sheet-close" data-doc-close>×</button>
    <div class="doc-body" id="doc-about" hidden>%s</div>
    <div class="doc-body" id="doc-story" hidden>%s</div>
  </div>
</div>
<script>
(function(){
  var sheet=document.getElementById("doc-sheet");
  document.addEventListener("click",function(e){
    var a=e.target.closest("a[href='about.html'],a[href='story.html']");
    if(a){ e.preventDefault();
      var k=a.getAttribute("href")==="about.html"?"about":"story";
      document.getElementById("doc-about").hidden=k!=="about";
      document.getElementById("doc-story").hidden=k!=="story";
      sheet.classList.add("on"); return; }
    if(e.target.closest("[data-doc-close]")||e.target===sheet) sheet.classList.remove("on");
  });
})();
</script>
""" % (about, story)
html = html.replace("</body>", doc_sheet + "</body>")

os.makedirs(os.path.join(OUT, "assets"), exist_ok=True)
with open(os.path.join(OUT, "index.html"), "w", encoding="utf-8") as f:
    f.write(html)
shutil.copy(os.path.join(ROOT, "assets/relief.jpg"), os.path.join(OUT, "assets/relief.jpg"))
for extra in ("manifest.webmanifest", "sw.js", "version.json"):
    if os.path.exists(os.path.join(ROOT, extra)):
        shutil.copy(os.path.join(ROOT, extra), os.path.join(OUT, extra))
os.makedirs(os.path.join(OUT, "assets/icons"), exist_ok=True)
for icon in ("seal_180.png", "seal_192.png", "seal_512.png"):
    src = os.path.join(ROOT, "assets/icons", icon)
    if os.path.exists(src):
        shutil.copy(src, os.path.join(OUT, "assets/icons", icon))
print("ok", round(os.path.getsize(os.path.join(OUT, "index.html")) / 1048576, 2), "MB html")
