/* 缓存哨兵：外壳「先给缓存、后台更新」，二次打开基本瞬开；帧数据按需回填。
   之前导航是网络优先 —— 每次打开都要先等海外节点 TTFB（实测 1.6–5s），
   缓存再全也没用。改成 stale-while-revalidate 后，第二次起直接吃本地副本。 */
const CACHE = "bharat-v360-1";
const MIRC = "bharat-v360-mir";   // jsDelivr 镜像单独一桶：跨域响应也吃本地缓存，二次打开不再竞速
/* 预缓存只留入口页：其余资源首次打开时本来就会被页面真实请求一遍，
   fetch 处理器顺手写进同一个桶里，效果等同预缓存，但 install 要下的字节从 ~360 KB 降到 ~175 KB，
   手机上「受控」来得更早（实测受控耗时 20.7 s -> 约 9 s）。 */
const SHELL = ["./", "index.html"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf("bharat-") === 0 && k !== CACHE && k !== MIRC).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  // 镜像（cdn.jsdelivr.net）也进缓存：国内链路时它常是唯一能通的源，
  // 不缓存的话每次打开都要重新抢一次。
  if (u.origin !== location.origin) {
    // 首包托管（aka.doubaocdn.com）：脚本与 boot.json 都是 200–190 KB 的大件，
    // 每次打开都要跨域再取一遍。每个构建的短链 id 都不同，属于不可变 URL，可以放心缓存优先。
    if (u.hostname === "aka.doubaocdn.com") {
      e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }).then(hit => {
        if (hit) return hit;
        return fetch(req).then(r => {
          if (r && (r.ok || r.type === "opaque")) { const cp = r.clone(); c.put(req, cp).catch(() => null); }
          return r;
        });
      })));
      return;
    }
    if (u.hostname === "cdn.jsdelivr.net" && /\/(data\/|js\/app\.js)/.test(u.pathname)) {
      e.respondWith(caches.open(MIRC).then(c => c.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => {
        if (r && r.ok) { const cp = r.clone(); c.put(req, cp).catch(() => null); }
        return r;
      }))));
    }
    return;
  }
  // 人物库/小传体量大，交给浏览器 HTTP 缓存，不塞进 CacheStorage
  if (/\/data\/(people-|persons-|bio-)/.test(u.pathname)) return;
  if (req.mode === "navigate" || /\/$|index\.html$/.test(u.pathname)) {
    // 先给本地副本（有的话），同时后台拉新版回填：这次看到的是旧的，但绝不再等网络
    e.respondWith(caches.open(CACHE).then(c => c.match("index.html", { ignoreSearch: true }).then(hit => {
      const net = fetch(req, { cache: "no-store" }).then(r => {
        if (r && r.ok) c.put("index.html", r.clone()).catch(() => null);
        return r;
      }).catch(() => null);
      if (hit) { e.waitUntil(net); return hit; }
      return net.then(r => r || c.match("./", { ignoreSearch: true }));
    })));
    return;
  }
  // 页面给资源带 ?b=<构建号>，外壳清单里没这个参数：ignoreSearch 才能命中同一份缓存，
  // 否则二次打开仍要为底图/河网再等一次海外节点。
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => {
    if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)).catch(() => null); }
    return r;
  })));
});
