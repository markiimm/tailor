/* Tailor — service worker: app shell offline + cache de assets estáticos e do Monaco */
const VERSION = "tailor-v3";
const SHELL = ["/", "/manifest.webmanifest", "/icons/192", "/icons/512"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const cacheFirst = async (req) => {
  const cached = await caches.match(req);
  if (cached) return cached;
  const res = await fetch(req);
  if (res.ok || res.type === "opaque") {
    const copy = res.clone();
    caches.open(VERSION).then((c) => c.put(req, copy));
  }
  return res;
};

const networkFirst = async (req) => {
  try {
    const res = await fetch(req);
    const copy = res.clone();
    caches.open(VERSION).then((c) => c.put(req, copy));
    return res;
  } catch {
    return (await caches.match(req)) || (await caches.match("/"));
  }
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (request.mode === "navigate") return event.respondWith(networkFirst(request));
  if (url.origin === self.location.origin && (url.pathname.startsWith("/_next/static") || url.pathname.startsWith("/icons") || url.pathname.startsWith("/monaco") || url.pathname.startsWith("/vendor"))) {
    return event.respondWith(cacheFirst(request));
  }
  // Tailwind CDN (pré-visualização) (versões fixas) — cache para uso offline
  if (url.hostname === "cdn.jsdelivr.net") return event.respondWith(cacheFirst(request));
});
