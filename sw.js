// Rep Rhythm offline cache. Bump VERSION whenever any app file changes.
const VERSION = "rr-v24";
const FILES = ["./", "index.html", "data.js?v=24", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png",
  "img/quad.jpg", "img/slr.jpg", "img/bridge.jpg", "img/clam.jpg", "img/wallpush.jpg",
  "img/press.jpg", "img/row.jpg", "img/curl.jpg", "img/triceps.jpg",
  "img/st-ham.jpg", "img/st-calf.jpg", "img/st-quad.jpg", "img/st-hip.jpg", "img/st-fig4.jpg", "img/st-it.jpg",
  "img/st-k2c.jpg", "img/st-door.jpg", "img/st-xbody.jpg", "img/st-tri.jpg", "img/st-neck.jpg"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// network first (so updates show up), fall back to cache when offline.
// Same-site files skip the browser's 10-minute HTTP cache, so a new upload shows on the next open.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const same = new URL(e.request.url).origin === self.location.origin;
  const req = same ? new Request(e.request.url, {cache: "no-cache"}) : e.request;
  e.respondWith(
    fetch(req).then(r => {
      const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match("index.html")))
  );
});
