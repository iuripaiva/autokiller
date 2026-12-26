// AutoKiller: network-first release assets, cache fallback for offline play.
const CACHE_PREFIX = 'Autokiller-sw-cache-';
const CACHE_NAME = CACHE_PREFIX + 'd4980060555d';
const scope = new URL(self.registration.scope);
const local = request => new URL(request.url).origin === scope.origin && new URL(request.url).pathname.startsWith(scope.pathname);
const ICON_CACHE = ["index.manifest.json?v=910b7b27918d","index.apple-touch-icon.png?v=a2a24eace12b","index.icon.png?v=skull1","index.offline.html","index.144x144.png?v=72ae3426d278","index.180x180.png?v=a2a24eace12b","index.192x192.png?v=3d8c1d4e24b0","index.512x512.png?v=199864e26295","index.maskable.192.png?v=5864a1f3bc90","index.maskable.512.png?v=f95d08859488"];
self.addEventListener('install', event => event.waitUntil((async () => { const cache = await caches.open(CACHE_NAME); await Promise.allSettled(ICON_CACHE.map(url => cache.add(url))); await self.skipWaiting(); })()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await Promise.all((await caches.keys()).filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !local(event.request)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(event.request, {cache: 'no-cache'});
      if (response.ok) await cache.put(event.request, response.clone());
      return response;
    } catch (error) {
      const cached = await cache.match(event.request);
      if (cached) return cached;
      if (event.request.mode === 'navigate') return await cache.match(new URL('index.offline.html', scope)) || Response.error();
      throw error;
    }
  })());
});