const CACHE_NAME = 'service-report-colleague-cache-v3';
const CACHE_PREFIX = 'service-report-colleague-cache-';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/html2canvas.min.js',
  './assets/jspdf.umd.min.js',
  './assets/industrial-header.png',
  './assets/customer-care-footer.png',
  './icons/app-icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async cache => {
        await Promise.all(CORE.map(url => cache.add(url).catch(() => null)));
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
          .map(name => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)).catch(() => {});
        return response;
      })
      .catch(async () => {
        const hit = await caches.match(event.request, { cacheName: CACHE_NAME });
        return hit || caches.match('./index.html', { cacheName: CACHE_NAME });
      })
  );
});
