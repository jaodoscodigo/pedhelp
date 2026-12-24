// Rede primeiro (correções chegam logo); cache quando offline ou com sinal ruim.
const CACHE = 'helped-v1';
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
  const isPage = req.mode === 'navigate';
  const key = isPage ? './' : req;
  const network = fetch(req).then(async (res) => {
    if (res.ok || res.type === 'opaque') (await caches.open(CACHE)).put(key, res.clone());
    else if (isPage) throw new Error(`HTTP ${res.status}`);
    return res;
  });
  e.waitUntil(network.catch(() => {}));
  const timeout = new Promise((_, reject) => setTimeout(reject, 3000));
  e.respondWith(Promise.race([network, timeout])
    .catch(async () => (await caches.match(key)) || network));
});
