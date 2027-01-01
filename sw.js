const CACHE_NAME = 'bep-1-noi-v16.0.0';
const IMG_CACHE_NAME = 'bep-1-noi-images-v2';
const MAX_IMG_CACHE_ENTRIES = 300;

async function trimImageCache(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxEntries) {
      const excess = keys.length - maxEntries;
      await Promise.all(keys.slice(0, excess).map((k) => cache.delete(k)));
    }
  } catch (_) {}
}
const CDN_CACHE_NAME = 'bep-1-noi-cdn-v1';
const MODEL_CACHE_NAME = 'bep-1-noi-models-v1';

const CORE_ASSETS = [
  './',
  './index.html',
  './assets/tailwind-static.css',
  './assets/app.css',
  './vendor/lucide.min.js',
  './vendor/confetti.browser.min.js',
  './data/recipes-index.js',
  './data/recipes-data.js',
  './data/qr-mini.js',
  './data/cloud-config.js',
  './js/boot-shell.js',
  './js/core/storage.js',
  './js/core/search.js',
  './js/core/culinary-engine.js',
  './js/core/share-crypto.js',
  './js/core/speech-normalizer.js',
  './js/features/tts-engine.js',
  './js/features/voice-controller.js',
  './js/workers/tts-worker.js',
  './js/app.js',
  './js/features/smart-picker.js',
  './js/features/shortcuts.js',
  './js/features/print-export.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon-180.png',
  './icons/favicon-32.png',
  './icons/brand-logo.webp'
];

const CDN_ASSETS = [];

const ALLOWED_CDN_HOSTS = new Set([
  'cdn.tailwindcss.com',
  'unpkg.com',
  'cdn.jsdelivr.net',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'www.gstatic.com',
  'huggingface.co',
  'cdn-lfs.huggingface.co',
  'cdn-lfs-us-1.huggingface.co'
]);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const coreCache = await caches.open(CACHE_NAME);
    await coreCache.addAll(CORE_ASSETS);
    const cdnCache = await caches.open(CDN_CACHE_NAME);
    await Promise.all(
      CDN_ASSETS.map((url) =>
        fetch(url, { mode: 'no-cors' })
          .then((res) => cdnCache.put(url, res))
          .catch(() => {})
      )
    );
  })());
});

self.addEventListener('activate', (event) => {
  const keep = new Set([CACHE_NAME, IMG_CACHE_NAME, CDN_CACHE_NAME, MODEL_CACHE_NAME]);
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Always bypass cache for version.json so updates are detected immediately
  if (url.pathname.endsWith('/version.json') || url.pathname === '/version.json') {
    event.respondWith(fetch(req, { cache: 'no-store' }).catch(() => new Response('{}', { status: 503, headers: { 'Content-Type': 'application/json' } })));
    return;
  }

  // Cache-first for Piper AI voice models & ONNX WASM runtimes (same-origin or allowed CDN, persisted across updates)
  if (/\.(?:onnx|onnx\.json|wasm)(?:\?|$)/i.test(url.pathname) && (url.origin === self.location.origin || ALLOWED_CDN_HOSTS.has(url.hostname))) {
    event.respondWith(
      caches.open(MODEL_CACHE_NAME).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res && res.ok) {
              cache.put(req, res.clone()).catch(() => {});
            }
            return res;
          }).catch(() => cached || new Response('', { status: 504 }));
        })
      )
    );
    return;
  }

  // Cache-first for external CDN assets (Tailwind, Lucide, Confetti, Google Fonts, Firebase SDK)
  if (url.origin !== self.location.origin) {
    if (ALLOWED_CDN_HOSTS.has(url.hostname)) {
      event.respondWith(
        caches.open(CDN_CACHE_NAME).then((cache) =>
          cache.match(req, { ignoreSearch: false }).then((cached) => {
            if (cached) return cached;
            return fetch(req).then((res) => {
              if (res && (res.ok || res.type === 'opaque')) {
                cache.put(req, res.clone()).catch(() => {});
              }
              return res;
            }).catch(() => cached || new Response('', { status: 504 }));
          })
        )
      );
    }
    return;
  }

  // Cache-first for recipe images (separate cache so app updates don't re-download 200 photos)
  if (url.pathname.includes('/images/')) {
    event.respondWith(
      caches.open(IMG_CACHE_NAME).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res && res.ok) {
              cache.put(req, res.clone())
                .then(() => trimImageCache(IMG_CACHE_NAME, MAX_IMG_CACHE_ENTRIES))
                .catch(() => {});
            }
            return res;
          }).catch(() => cached || new Response('', { status: 404 }));
        })
      )
    );
    return;
  }

  // Stale-While-Revalidate for HTML navigation: instant startup + fresh background update + offline fallback
  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(req, { ignoreSearch: true }).then((cached) => {
          const networkFetch = fetch(req)
            .then((res) => {
              if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
              return res;
            })
            .catch(() => cached || cache.match('./index.html'));
          if (cached) {
            event.waitUntil(networkFetch);
            return cached;
          }
          return networkFetch;
        })
      )
    );
    return;
  }

  // Cache-first for icons and remaining same-origin static assets
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => new Response('', { status: 504 })))
  );
});
