const VERSION = "nexus-v3";
const ASSETS = ["./icon-192.png", "./icon-512.png", "./icon-180.png"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(VERSION)
      .then(c => c.addAll(ASSETS.map(a => new Request(a, {cache: "reload"}))))
      .catch(() => {})
      .then(() => self.skipWaiting())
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
  if (req.method !== "GET") return;

  // Page navigation: always network
  if (req.mode === "navigate") {
    event.respondWith(fetch(req));
    return;
  }

  // Icons: network-first (so replaced icons show), cache as offline fallback
  const url = new URL(req.url);
  if (url.origin === location.origin && /icon-\d+\.png$/.test(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req, {ignoreSearch: true}))
    );
  }
});
