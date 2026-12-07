// Service Worker：快取核心靜態資源，採用 Stale-While-Revalidate 策略
const CACHE_NAME = 'now-city-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './city.html',
  './engine.js',
  './manifest.json',
  './img/icon.png',
  './cities/kit.js',
  './cities/terrain.js',
  './cities/auto.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // 只快取同源靜態資源，外部 API（Open-Meteo、Worker 等）直接走網路
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(cache =>
      cache.match(req).then(cached => {
        const fetched = fetch(req).then(res => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(() => cached);
        return cached || fetched;
      })
    )
  );
});
