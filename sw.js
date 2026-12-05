// Fonte : garde l'app disponible sans réseau.
const V = 'fonte-v5';
const IMG = ['jour-lundi', 'jour-mercredi', 'jour-vendredi', 'jour-dimanche', 'ex-goblet-squat', 'ex-swing', 'ex-fente-arriere', 'ex-rowing-un-bras', 'ex-planche', 'ex-developpe-militaire', 'ex-floor-press', 'ex-pompes', 'ex-suitcase-carry', 'ex-pull-over', 'ex-tirage-menton', 'ex-extension-triceps', 'ex-curl-biceps', 'ex-mountain-climbers', 'ex-souleve-de-terre', 'ex-halo'].map(n => `img/${n}.png`);
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', ...IMG];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  // La page : le réseau d'abord (pour recevoir les mises à jour), sinon la copie gardée.
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => {
      const copy = res.clone();
      caches.open(V).then(c => c.put('index.html', copy));
      return res;
    }).catch(() => caches.match('index.html')));
    return;
  }
  // Images, icônes, polices : la copie gardée d'abord.
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(V).then(c => c.put(r, copy)); }
    return res;
  })));
});
