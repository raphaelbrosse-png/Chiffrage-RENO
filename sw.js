// Service worker : appli disponible hors connexion
const CACHE = 'chiffrage-reno-1.0.1';
const ASSETS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "exceljs.min.js",
  "jspdf.umd.min.js",
  "jspdf.plugin.autotable.min.js",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png"
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === 'navigate' || req.url.endsWith('/index.html');
  if (isPage) {
    // Page : réseau d'abord (pour recevoir les mises à jour), cache si hors-ligne
    e.respondWith(fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((k) => k.put('index.html', c)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req).then((r) => r || fetch(req)));
});
