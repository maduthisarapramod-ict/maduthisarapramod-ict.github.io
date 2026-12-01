const CACHE_NAME = 'omi-royal-full-v5';
const ASSETS_TO_CACHE = [
  '/Omi/',
  '/Omi/index.html',
  '/Omi/about.html',
  '/Omi/contact.html',
  '/Omi/privacy.html',
  '/Omi/terms.html',
  '/Omi/manifest.json',
  '/launchericon-192x192.png',
  '/launchericon-512x512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((key) => key !== CACHE_NAME && caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      // Cache එකේ තියෙනවා නම් ක්ෂණිකව දෙනවා (Zero lag), නැත්නම් network එකෙන් අරන් save කරගන්නවා
      const fetchPromise = fetch(event.request)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return networkRes;
        })
        .catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match('/Omi/index.html');
          }
        });

      return cached || fetchPromise;
    })
  );
});
