var CACHE_NAME = 'hb-cache-v1';

var PRECACHE_URLS = [
    '/',
    '/index.html',
    '/editor.html',
    '/categories.html',
    '/works.html',
    '/mine.html',
    '/css/style.css',
    '/js/config.js',
    '/js/cache.js',
    '/js/utils.js',
    '/js/ai.js',
    '/js/common.js',
    '/js/templates.js',
    '/js/home.js',
    '/js/editor.js',
    '/js/categories.js',
    '/js/works.js',
    '/js/mine.js',
    '/manifest.webmanifest',
    '/icons/icon.svg'
];

self.addEventListener('install', function (event) {
    event.waitUntil(
        caches.open(CACHE_NAME).then(function (cache) {
            return cache.addAll(PRECACHE_URLS);
        })
    );
    self.skipWaiting();
});

self.addEventListener('activate', function (event) {
    event.waitUntil(
        caches.keys().then(function (names) {
            return Promise.all(
                names.filter(function (n) { return n !== CACHE_NAME; })
                    .map(function (n) { return caches.delete(n); })
            );
        })
    );
    self.clients.claim();
});

self.addEventListener('fetch', function (event) {
    var url = new URL(event.request.url);

    // Skip non-GET requests
    if (event.request.method !== 'GET') return;

    // Skip API calls — caching handled by IndexedDB
    if (url.hostname === 'api.deepseek.com' || url.pathname.indexOf('/chat/completions') >= 0) return;

    // Skip CDN resources
    if (url.hostname !== self.location.hostname) return;

    // Navigation requests: network-first, offline fallback
    if (event.request.mode === 'navigate') {
        event.respondWith(
            fetch(event.request).catch(function () {
                return caches.match('/index.html');
            })
        );
        return;
    }

    // Static assets: cache-first
    event.respondWith(
        caches.match(event.request).then(function (cached) {
            if (cached) return cached;
            return fetch(event.request).then(function (response) {
                if (response.ok) {
                    var clone = response.clone();
                    caches.open(CACHE_NAME).then(function (cache) {
                        cache.put(event.request, clone);
                    });
                }
                return response;
            });
        })
    );
});
