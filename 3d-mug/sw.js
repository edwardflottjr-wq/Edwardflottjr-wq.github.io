// Lets the 3D Mug page open with no internet connection.
// Opens the saved copy at once, then refreshes it in the background when online,
// so a change you publish appears the second time the app is opened.
const CACHE = '3d-mug';
const PAGE = new URL('./index.html', self.location).href;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.add(new Request(PAGE, { cache: 'reload' })))
      .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const url = event.request.url.split(/[?#]/)[0];
  const isPage = url === PAGE || url === new URL('./', self.location).href;
  if (event.request.method !== 'GET' || !isPage) return;

  const update = caches.open(CACHE).then(async cache => {
    const fresh = await fetch(PAGE, { cache: 'no-cache' });
    if (fresh.ok) await cache.put(PAGE, fresh.clone());
    return fresh;
  });
  event.waitUntil(update.catch(() => {}));
  event.respondWith(caches.match(PAGE, { cacheName: CACHE }).then(saved => saved || update));
});
