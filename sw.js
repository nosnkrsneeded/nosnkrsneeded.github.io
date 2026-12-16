const CACHE = 'nsn-v6';
const CORE = ['./', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './images/aj11-magic-ball.jpg', './images/kobe8-shanghai.jpg',
  './images/air-bakin-varsity-royal.jpg', './images/aj11-green-screen.jpg',
  './images/aj4-bred.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Pages: network first so drops stay fresh; fall back to cache offline.
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        if (new URL(req.url).pathname === '/' || new URL(req.url).pathname.endsWith('/index.html')) caches.open(CACHE).then(c => c.put('./index.html', copy));
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }
  // Everything else: cache first, then network.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
