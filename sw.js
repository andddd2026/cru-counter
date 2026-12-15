// counter.vapecru.it — copia offline.
// Con la rete prende SEMPRE la versione più nuova (così i soci sono aggiornati subito);
// senza rete usa l'ultima copia salvata nel dispositivo.
const CACHE = "cru-online-35a1bcab6d";
const FILES = ["./", "index.html", "app.enc.json", "keys.json", "manifest.webmanifest", "logo.svg",
  "apple-touch-icon.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return; // i dati su GitHub non passano di qui
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await Promise.race([
        fetch(req, { cache: "no-cache" }),
        new Promise((_, ko) => setTimeout(() => ko(new Error("lento")), 6000)),
      ]);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch (_) {
      return (await cache.match(req, { ignoreSearch: true })) ||
        (req.mode === "navigate" ? await cache.match("index.html") : Response.error());
    }
  })());
});
