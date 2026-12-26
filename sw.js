// 声をageていきまっしょい: オフラインでも開けるようにするための最小SW
// ページ本体はネットワーク優先（更新がすぐ反映される）、失敗時のみキャッシュ。
const CACHE = "koe-age-v2";
const ASSETS = ["./", "index.html", "manifest.json", "icon.svg", "icon.png", "icon-192.png", "icon-maskable.png"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      // アイコンPNGがまだ置かれていなくてもSW自体は有効にする
      .then(cache => Promise.allSettled(ASSETS.map(a => cache.add(a))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true })
        .then(hit => hit || caches.match("index.html")))
  );
});
