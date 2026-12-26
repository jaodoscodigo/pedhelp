// Rede primeiro (correções chegam logo); cache quando offline ou com sinal ruim.
const CACHE = 'helped-v3';
const SHELL = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (url.pathname === '/health' || url.pathname === '/sw.js') return;

  const isSameOrigin = url.origin === self.location.origin;
  const isGoogleFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!isSameOrigin && !isGoogleFont) return;

  const isPage = req.mode === 'navigate';
  const key = isPage ? './' : req;
  let timerId;

  const network = fetch(req).then(async (res) => {
    clearTimeout(timerId);
    if (res.ok || (res.type === 'opaque' && isGoogleFont)) {
      const cache = await caches.open(CACHE);
      await cache.put(key, res.clone());
    } else if (isPage) {
      throw new Error(`HTTP ${res.status}`);
    }
    return res;
  }, (err) => {
    clearTimeout(timerId);
    throw err;
  });

  e.waitUntil(network.catch(() => {}));
  const timeout = new Promise((_, reject) => {
    timerId = setTimeout(reject, 3000);
  });
  e.respondWith(Promise.race([network, timeout])
    .catch(async () => (await caches.match(key)) || network));
});
