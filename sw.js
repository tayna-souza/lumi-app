// Lumi — guarda os arquivos do app para ele abrir mesmo sem internet.
// Sempre tenta a versão mais nova pela internet; se a internet falhar (ou o arquivo não existir mais),
// usa a cópia guardada. Os dados (Supabase) nunca passam por aqui: só os arquivos do próprio site.
const CACHE = "lumi-app";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  // A página em si nunca vem do cache do navegador: assim ela sempre aponta para os arquivos certos
  const daInternet = req.mode === "navigate" ? fetch(req, { cache: "no-store" }) : fetch(req);
  e.respondWith(
    daInternet
      .then((resp) => {
        if (resp.ok) {
          const copia = resp.clone();
          caches.open(CACHE).then((c) => c.put(req, copia));
          return resp;
        }
        return caches.match(req).then((r) => r || resp);
      })
      .catch(() => caches.match(req).then((r) => r || caches.match("./"))),
  );
});
