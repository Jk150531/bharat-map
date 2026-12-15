/* 缓存哨兵：外壳网络优先（更新及时、离线回落缓存），帧数据按需回填。
   旧清单里有 css/style.css、data/stages.json、data/land.json 等**单页构建根本不存在**的路径，
   而 addAll 只要一个 404 就整体失败 —— 也就是说此前 SW 从未装成功过，每次打开都是全新下载。
   这里改成逐个 add 并忽略失败。 */
const CACHE = "bharat-v265-1";
const SHELL = ["./", "index.html", "js/app.js", "manifest.webmanifest", "assets/relief-m.jpg", "assets/relief.jpg", "data/rivers.json", "data/physgeo.json"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin !== location.origin) return;
  // 人物库/小传体量大，交给浏览器 HTTP 缓存，不塞进 CacheStorage
  if (/\/data\/(people-|persons-|bio-)/.test(u.pathname)) return;
  // 页面导航：网络优先，弱网/离线回落缓存
  if (req.mode === "navigate" || /\/$|index\.html$/.test(u.pathname)) {
    e.respondWith(fetch(req).then(r => {
      const cp = r.clone();
      caches.open(CACHE).then(c => c.put("index.html", cp)).catch(() => null);
      return r;
    }).catch(() => caches.match("index.html").then(hit => hit || caches.match("./"))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)).catch(() => null); }
    return r;
  })));
});
