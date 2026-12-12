/* Góc Ngọt SâmOS — service worker
   Chiến lược: cache-first + refresh nền cho app shell và module esm.sh → mở offline sau lần chạy online đầu.
   v4 (Việc B, 12/2026): KHÔNG cache gọi Supabase (sync + form đặt) và trang /dat/ — trước đây mọi GET đều
   qua cache, nên số "còn lại" hoặc dữ liệu kéo về có thể là bản cũ. */
const CACHE = "gocngot-v4";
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

const SKIP = (url) =>
  url.hostname.endsWith(".supabase.co") ||            // dữ liệu sống: luôn đi mạng
  (url.origin === self.location.origin && url.pathname.includes("/dat/")); // form khách

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  if (SKIP(new URL(e.request.url))) return;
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
