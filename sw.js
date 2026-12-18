// GP Ampel – Service Worker
// Bei jedem App-Update steigt VERSION. Der Browser erkennt die geänderte sw.js,
// die App zeigt „Neue Version verfügbar“, ein Tipp auf „Laden“ aktiviert sie.
// Gesundheitsdaten liegen NICHT hier, sondern nur im localStorage des Browsers.
const VERSION = '2.2.0';
const CACHE_NAME = 'gp-ampel-' + VERSION;
const ASSETS = ['./', './index.html', './manifest.json', './icon.svg'];
 
self.addEventListener('install', e => {
  // Neue Version vollständig vorladen, aber erst nach Bestätigung aktivieren
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS.map(a => new Request(a, { cache: 'reload' })))));
});
 
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
 
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});
 
// Cache zuerst: Die App läuft stabil in der installierten Version, offline wie online.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    caches.open(CACHE_NAME).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
      if (res.ok) c.put(e.request, res.clone());
      return res;
    }).catch(() => c.match('./index.html'))))
  );
});
 