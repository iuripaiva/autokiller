// AutoKiller: network-first release assets, cache fallback for offline play.
const CACHE_PREFIX = 'Autokiller-sw-cache-';
const CACHE_NAME = CACHE_PREFIX + '8d7936b7fd87';
const scope = new URL(self.registration.scope);
const local = request => new URL(request.url).origin === scope.origin && new URL(request.url).pathname.startsWith(scope.pathname);
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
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