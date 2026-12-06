// Rep Rhythm offline cache. Bump VERSION whenever any app file changes.
const VERSION = "rr-v14";
const FILES = ["./", "index.html", "data.js?v=13", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png",
  "img/quad.jpg", "img/slr.jpg", "img/bridge.jpg", "img/clam.jpg", "img/wallpush.jpg",
  "img/press.jpg", "img/row.jpg", "img/curl.jpg", "img/triceps.jpg"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// network first (so updates show up), fall back to cache when offline
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match("index.html")))
  );
});
