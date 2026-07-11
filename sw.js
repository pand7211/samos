/* Góc Ngọt SâmOS — service worker v1
   Chiến lược: cache-first + refresh nền. App shell + module esm.sh đều được cache
   → mở app offline hoàn toàn sau lần chạy online đầu tiên. IndexedDB không bị ảnh hưởng. */
const CACHE = "gocngot-v3"; // bump 10/7: bỏ 涼茶 khỏi header + icon mới (khi có logo v2)
const CORE = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((hit) => {
      const refresh = fetch(e.request)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, clone));
          }
          return res;
        })
        .catch(() => hit); // offline → dùng cache
      return hit || refresh;
    })
  );
});
