// service worker — game-engine-3d-ar
// Three.js 0.160.0 مضمّنة محليًا في vendor/ (بلا CDN) وتدخل precache،
// فالمحرر يشتغل أوفلاين بعد أول تحميل. بديل index.html للتنقل فقط،
// وباقي الطلبات الفاشلة 504 بدل HTML كسكريبت.
const CACHE = 'game-engine-3d-ar-v8-teamc';
const PREFIX = 'game-engine-3d-ar-';
const CORE = ['./', './index.html', './editor.js', './runtime.js',
  './vendor/three.module.min.js', './vendor/three.min.js',
  './manifest.webmanifest', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
      if (res && res.ok && new URL(e.request.url).origin === self.location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => {
      if (e.request.mode === 'navigate') return caches.match('./index.html');
      return new Response('', { status: 504, statusText: 'offline' });
    }))
  );
});
