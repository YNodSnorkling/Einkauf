// Offline: App-Hülle und Firebase-Bibliotheken aus dem Zwischenspeicher, Updates im Hintergrund
const CACHE = 'einkauf-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // App selbst: erst Netz (max. 3 s), sonst Zwischenspeicher – so kommen Updates an und offline geht es trotzdem
  if (url.origin === location.origin) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const net = await Promise.race([fetch(e.request), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3000))]);
        if (net && net.ok) cache.put(e.request, net.clone());
        return net;
      } catch (err) {
        return (await cache.match(e.request)) || (await cache.match('./index.html')) || Response.error();
      }
    })());
    return;
  }
  // Firebase-Bibliotheken (feste Version): einmal laden, dann aus dem Zwischenspeicher
  if (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) {
    e.respondWith(caches.open(CACHE).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  }
});
