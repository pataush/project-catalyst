// Garde le jeu en mémoire pour qu'il marche même sans Internet.
// Change le nom du cache à chaque version pour que la mise à jour arrive.
const CACHE = 'catalyst-v0-2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png',
  'img/kaden-portrait.jpg', 'models/kaden.glb', 'lib/three.module.js', 'lib/three.core.js', 'lib/loaders/GLTFLoader.js', 'lib/utils/BufferGeometryUtils.js', 'lib/utils/SkeletonUtils.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameSite = url.origin === location.origin;
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameSite && !fonts) return;
  // Le jeu lui-même : d'abord la version en ligne (pour les mises à jour), sinon la copie gardée.
  if (sameSite && (req.mode === 'navigate' || url.pathname.endsWith('index.html'))) {
    e.respondWith(fetch(req, {cache: 'no-cache'}).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return r;
  })));
});
