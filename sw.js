const CACHE_NAME = 'irmps-result-v60';
const ASSETS = [
  './index.html',
  './style.css',
  './theme.css',
  './app.js',
  './drive-backup.js',
  './cas.js',
  './sam.js',
  './sam.css',
  './cas-base.js',
  './cas.css',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './dpe-logo.png',
  './kalpurush.ttf',
  './bd-emblem.png'
];

const OFFLINE_FALLBACK = new Response(
  '<!DOCTYPE html><html lang="bn"><head><meta charset="UTF-8"><title>অফলাইন</title>' +
  '<meta name="viewport" content="width=device-width, initial-scale=1.0"></head>' +
  '<body style="font-family:sans-serif;text-align:center;padding:40px 20px;background:#0f766e;color:#fff;">' +
  '<h2>🔌 ইন্টারনেট সংযোগ নেই</h2>' +
  '<p>অ্যাপটি প্রথমবার লোড হতে একবার ইন্টারনেট সংযোগ প্রয়োজন।<br>সংযোগ পেলে আবার চেষ্টা করুন।</p>' +
  '<button onclick="location.reload()" style="padding:10px 20px;border:none;border-radius:6px;font-size:16px;">🔄 আবার চেষ্টা করুন</button>' +
  '</body></html>',
  { status: 200, headers: { 'Content-Type': 'text/html; charset=UTF-8' } }
);

// Install: cache each asset independently so one failure doesn't block the rest
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        ASSETS.map((url) =>
          cache.add(url).catch((err) => {
            console.warn('[sw] failed to cache', url, err);
          })
        )
      )
    )
  );
  self.skipWaiting();
});

// Activate: drop old caches, take control immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Only handle same-origin GET requests; let everything else (fonts, etc.) go straight to network
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) {
    return;
  }

  // Page navigations: network-first, cache fallback, offline page as last resort.
  // This means the app self-heals on the next successful load instead of getting
  // permanently stuck on a broken/empty cache.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          return res;
        })
        .catch(() =>
          caches.match('./index.html').then((cached) => cached || OFFLINE_FALLBACK)
        )
    );
    return;
  }

  // Other assets: network-first (always the newest files after a deploy),
  // cache fallback when offline. Never cache an HTML fallback page in place of CSS/JS/images.
  event.respondWith(
    fetch(req)
      .then((res) => {
        const type = (res && res.headers.get('content-type')) || '';
        const bad = req.destination && req.destination !== 'document' && /text\/html/i.test(type);
        if (res && res.ok && !bad) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
