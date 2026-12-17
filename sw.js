/* Ainexbot service worker: makes the site installable and keeps working pages offline.
   Network first, so you always see the latest version when online. */
const CACHE = 'ainexbot-v19';
const CORE = ['index.html', 'app.html', 'login.html', 'styles.css', 'dashboard.css', 'site.css', 'studio.css', 'mascot.css', 'config.js', 'data.js', 'auth.js', 'mascot.js', 'site.js', 'studio.js', 'transition.js', 'app.js', 'assets/logo.svg', 'assets/mark.svg', 'assets/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || /\.(mp4|mov|webm)$/i.test(r.url)) return;
  e.respondWith(fetch(r).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); return res; }).catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
