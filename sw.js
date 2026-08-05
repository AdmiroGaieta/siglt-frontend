const CACHE = "siglt-v2";
const ASSETS = [
  "/", "/index.html", "/css/styles.css", "/manifest.json",
  "/js/config.js","/js/api.js","/js/auth.js","/js/ui.js",
  "/js/menu.js","/js/router.js","/js/main.js",
  "/js/views/dashboard.js","/js/views/meu-painel.js",
  "/js/views/rh.js","/js/views/motoristas.js","/js/views/veiculos.js",
  "/js/views/escalas.js","/js/views/logistica.js","/js/views/stock.js",
  "/js/views/relatorios.js","/js/views/auditoria.js",
  "/js/views/usuarios.js","/js/views/perfil.js",
  "/icons/icon-192.svg","/icons/icon-512.svg"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  // API — sempre rede
  if (url.hostname.includes("onrender.com") || url.pathname.startsWith("/api/")) {
    e.respondWith(fetch(e.request).catch(() => new Response(
      JSON.stringify({ data: null, retorno: { codigo: "OFFLINE", mensagem: "Sem ligação. Tenta mais tarde." } }),
      { headers: { "Content-Type": "application/json" } }
    )));
    return;
  }
  // Assets — cache first
  e.respondWith(caches.match(e.request).then(cached => {
    if (cached) return cached;
    return fetch(e.request).then(r => {
      if (r.ok) { const clone = r.clone(); caches.open(CACHE).then(c => c.put(e.request, clone)); }
      return r;
    });
  }));
});
