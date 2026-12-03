/* Kabel hisoboti: oddiy va xavfsiz service worker.
   Faqat sahifa fayllarini va Leaflet kutubxonasini keshlaydi.
   API (Google Apps Script) so'rovlariga umuman tegmaydi. */
const V = "kabel-v1";
const SHELL = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(V)
      .then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  const same = u.origin === location.origin;
  const cdn = u.hostname === "cdnjs.cloudflare.com";
  if (!same && !cdn) return;
  if (same && u.pathname.endsWith("/sw.js")) return;

  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r);
    if (cdn && hit) return hit;
    const net = fetch(r).then(res => {
      if (res && (res.ok || res.type === "opaque")) c.put(r, res.clone()).catch(() => {});
      return res;
    });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    try { return await net; }
    catch (err) {
      if (r.mode === "navigate") { const home = await c.match("./"); if (home) return home; }
      throw err;
    }
  }));
});
