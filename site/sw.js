// Permite instalar la web como app y abrirla sin conexión (con los últimos datos vistos).
const CACHE = "copa-a-copa-v34";
const SHELL = ["./", "index.html", "style.css", "js/core.js", "js/views.js", "js/pages.js", "js/extras.js", "js/main.js", "content.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "fonts/lilita-one.woff2", "fonts/nunito-500.woff2", "fonts/nunito-700.woff2", "fonts/nunito-800.woff2"];

self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Red primero (datos y código siempre frescos); si no hay conexión, lo guardado.
  e.respondWith(
    fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }).then(res => {
      const copy = res.clone();
      const key = url.pathname.includes("/data/") ? url.origin + url.pathname : e.request;
      caches.open(CACHE).then(c => c.put(key, copy));
      return res;
    }).catch(() => caches.match(url.pathname.includes("/data/") ? url.origin + url.pathname : e.request))
  );
});
