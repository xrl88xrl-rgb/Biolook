const V = "libros-v1", COVERS = "libros-portadas";
const SHELL = ["./", "index.html", "auth.js", "auth-hashes.json", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== COVERS).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  if (new URL(r.url).origin === location.origin) {
    // archivos de la app: red primero (para recibir mejoras) y copia local si no hay internet
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match("index.html"))));
  } else if (r.destination === "image") {
    // portadas: se guardan al verlas (máx. 300) para mostrarlas sin conexión
    e.respondWith(caches.open(COVERS).then(async c => {
      const m = await c.match(r);
      if (m) return m;
      try { const res = await fetch(r); if ((await c.keys()).length < 300) c.put(r, res.clone()); return res; } catch { return Response.error(); }
    }));
  }
});
