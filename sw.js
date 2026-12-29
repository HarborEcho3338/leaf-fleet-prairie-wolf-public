/* pixel calc offline 0708fbf5a4 */
const CACHE = "pixel-calc-0708fbf5a4";
const CORE = [
  "./index.html",
  "./manifest.json",
  "./manifest.webmanifest",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE.map((path) => new Request(path, { cache: "reload" })));
    const index = await cache.match("./index.html");
    if (index) await cache.put("./", index.clone());
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (!url.href.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (req.mode === "navigate") {
      try {
        const fresh = await fetch(req);
        if (fresh.ok) {
          await cache.put("./index.html", fresh.clone());
          await cache.put(req, fresh.clone());
        }
        return fresh;
      } catch {
        return (await cache.match(req)) || (await cache.match("./index.html")) || (await cache.match("./"));
      }
    }
    const hit = await cache.match(req);
    if (hit) return hit;
    const fresh = await fetch(req);
    if (fresh.ok) await cache.put(req, fresh.clone());
    return fresh;
  })());
});
