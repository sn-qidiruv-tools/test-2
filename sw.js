/* Offlayn rejim o'chirilgan: hech narsa keshlanmaydi, eski keshlar tozalanadi.
   Bo'sh "fetch" ishlovchisi so'rovlarni to'g'ridan-to'g'ri tarmoqqa yo'naltiradi
   va ilovani telefonga o'rnatish imkonini saqlab qoladi. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", () => {});
