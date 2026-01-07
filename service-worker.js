
const CACHE_NAME = 'hanzi-flash-v3';
const ASSETS = [
  'index.html',
  'styles.css',
  'app.js',
  'data.js',
  'manifest.json',
  'icons/icon-192.png',
  'icons/icon-512.png'
];
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});
self.addEventListener('activate', (event) => { event.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (event) => {
  event.respondWith(caches.match(event.request).then((c) => c || fetch(event.request)));
});
