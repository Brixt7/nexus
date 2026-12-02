const VERSION = "nexus-v4";
const ASSETS = ["./", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-180.png"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(VERSION)
      .then(cache => cache.addAll(ASSETS.map(url => new Request(url, {cache:"reload"}))).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith("nexus-") && key !== VERSION)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Always request the latest app shell; GitHub Pages should not serve a stale wrapper.
  if (request.mode === "navigate" || url.pathname.endsWith("/index.html")) {
    event.respondWith(fetch(request, {cache:"no-store"}).catch(() => caches.match("./")));
    return;
  }

  // Network-first for local assets, with cache fallback for offline launch.
  event.respondWith(
    fetch(request, {cache:"no-store"}).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(VERSION).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(() => caches.match(request, {ignoreSearch:true}))
  );
});
