// Service Worker：預先快取核心檔案，離線時還能開啟外殼。
// 程式與頁面「先連網路、失敗才用快取」，這樣更新後重新整理一次就會拿到新版；圖片則先用快取、背景更新。
const CACHE_NAME = 'now-city-v3';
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
  // 只處理同源靜態資源；外部 API（Open-Meteo、Worker 等）直接走網路
  if (url.origin !== self.location.origin) return;

  // 快取用「不含查詢字串」的網址，避免每個搜尋地點都多存一份 index.html
  const key = new Request(url.origin + url.pathname);
  const isImage = url.pathname.includes('/img/');
  event.respondWith(caches.open(CACHE_NAME).then(async cache => {
    const cached = await cache.match(key);
    const fetched = fetch(req, {cache: 'no-cache'}).then(res => {
      if (res && res.ok && res.status === 200) cache.put(key, res.clone());
      return res;
    });
    if (isImage) { if (cached) { fetched.catch(() => {}); return cached; } return fetched; }
    return fetched.catch(() => cached || Response.error());
  }));
});
