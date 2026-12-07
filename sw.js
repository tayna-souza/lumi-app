// Lumi — guarda os arquivos do app para ele abrir mesmo sem internet.
// Sempre tenta a versão mais nova pela internet; se não houver internet, usa a cópia guardada.
// Os dados (Supabase) nunca passam por aqui: só os arquivos do próprio site.
const CACHE = "lumi-app";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp.ok) {
          const copia = resp.clone();
          caches.open(CACHE).then((c) => c.put(req, copia));
        }
        return resp;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match("./"))),
  );
});
