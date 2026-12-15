/* 缓存哨兵：只缓存外壳与地形，帧数据走网络（体积大、按需取） */
const CACHE = "bharat-v264";
const SHELL = ["./", "index.html", "css/style.css", "js/app.js", "assets/relief.jpg", "data/stages.json", "data/land.json", "data/land-far.json"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (/\/data\/(persons-|bio-)/.test(u.pathname)) return; // 大体量人物数据交给浏览器缓存
  if (u.pathname.includes("/data/snap/")) {
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; })));
});
