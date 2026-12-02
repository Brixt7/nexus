const VERSION = "nexus-v2";
const ASSETS = ["./icon-192.png", "./icon-512.png", "./icon-180.png"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(VERSION).then(c => c.addAll(ASSETS)).catch(() => {}).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.mode === "navigate") {
    event.respondWith(fetch(req));
    return;
  }
  // Icons: cache-first so splash logo shows instantly
  const url = new URL(req.url);
  if (url.origin === location.origin && /icon-\d+\.png$/.test(url.pathname)) {
    event.respondWith(caches.match(req).then(r => r || fetch(req)));
  }
});
