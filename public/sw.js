// Generated into public/sw.js by prepare-service-worker.cjs before every build.
const CACHE_NAME = 'mi-argentina-vde9d72fc2aadec59';
const OFFLINE_PAGE = '/offline.html';

// Página de fallback con botones funcionales para iPhone modo standalone
// (no hay barra de navegación del navegador, así que nunca quedamos sin back/recarga).
const FALLBACK_HTML = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Mi Argentina</title><style>body{font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100dvh;padding:24px;background:#f0f0f0;color:#333;text-align:center}h1{color:#362fc1;margin:0 0 8px}p{margin:0 0 20px;font-size:16px}.btn{display:inline-block;padding:14px 26px;border-radius:12px;background:#362fc1;color:#fff;text-decoration:none;font-weight:600;font-size:16px;margin:0 6px 12px;cursor:pointer;border:none}.btn.secondary{background:#e5e7eb;color:#111}</style></head><body><h1>Mi Argentina</h1><p>Esta pantalla no pudo cargar. Tocá "Recargar" para intentarlo de nuevo o "Inicio" para volver a la pantalla principal.</p><a href="/" class="btn">Ir al inicio</a><button class="btn secondary" onclick="location.reload()">Recargar</button></body></html>`;

self.addEventListener('install', (event) => {
  // Do not skipWaiting: an open editor, DNI or payment flow keeps its current worker.
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.add(OFFLINE_PAGE)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((names) => Promise.all(
    names.filter((name) => name.startsWith('mi-argentina-v') && name !== CACHE_NAME)
      .map((name) => caches.delete(name))
  )));
  // Do not claim existing clients. The next navigation uses the updated worker.
});

async function cacheIfPublic(request, response) {
  if (response.ok && response.type === 'basic') {
    try {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    } catch { /* Storage may be full; a successful network response still wins. */ }
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Account, DNI and payment responses must never be stored in Cache Storage.
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
    event.respondWith(fetch(request, { cache: 'no-store' }));
    return;
  }

  if (request.mode === 'navigate') {
    // A newly opened app fetches the latest Next.js HTML (and its new hashed assets).
    // Offline fallback is a neutral page with a working Reload button, never Response.error()
    // so iPhone standalone users are never trapped without a back/refresh browser button.
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .catch(async () => {
          const cached = await caches.match(OFFLINE_PAGE);
          if (cached) return cached;
          return new Response(FALLBACK_HTML, {
            headers: { 'content-type': 'text/html; charset=utf-8' },
          });
        })
    );
    return;
  }

  if (url.pathname.startsWith('/_next/static/')) {
    // Next.js fingerprints these URLs. Old and new builds cannot collide.
    event.respondWith(caches.match(request).then((cached) => cached ||
      fetch(request).then((response) => cacheIfPublic(request, response))));
    return;
  }

  if (/\.(png|jpe?g|webp|svg|ico|otf|woff2|css|js)$/.test(url.pathname)) {
    // Public assets with stable names may change between releases: network first.
    event.respondWith(fetch(request).then((response) => cacheIfPublic(request, response))
      .catch(async () => (await caches.match(request)) || Response.error()));
  }
});
