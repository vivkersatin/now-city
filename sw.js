// Service Worker：預先快取核心檔案，離線時還能開啟外殼。
// 同源檔案一律「先用快取、同時背景更新」（stale-while-revalidate）：開啟時不必等網路，首屏更快；
// 背景抓到新版時（ETag／Last-Modified 不同）會通知頁面，頁面跳出「有新版本，點此更新」。
const CACHE_NAME = 'now-city-v4';
const CORE_ASSETS = [
  './',
  './index.html',
  './city.html',
  './engine.js',
  './wear.js',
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

const sig = r => (r && r.headers && (r.headers.get('etag') || r.headers.get('last-modified'))) || '';
let told = false;
function tellUpdate() {
  if (told) return; told = true;
  self.clients.matchAll({type: 'window'}).then(cs => cs.forEach(c => c.postMessage({type: 'now-city-update'})));
}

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
    const fetched = fetch(req, {cache: 'no-cache'}).then(async res => {
      if (res && res.ok && res.status === 200) {
        const changed = cached && !isImage && sig(res) && sig(cached) && sig(res) !== sig(cached);
        await cache.put(key, res.clone());
        if (changed) tellUpdate();
      }
      return res;
    });
    if (cached) { event.waitUntil(fetched.catch(() => {})); return cached; }
    return fetched.catch(() => Response.error());
  }));
});
