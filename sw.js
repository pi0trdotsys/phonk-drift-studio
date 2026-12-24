/* Service worker: aplikacja działa offline po pierwszym wczytaniu.
   Strategia: z cache od razu, a w tle pobiera świeżą wersję (stale-while-revalidate).
   Po zmianie plików podbij numer w CACHE, żeby wymusić odświeżenie. */
const CACHE = 'phonk-studio-v3';
const ASSETS = [
  './', './index.html', './style.css', './i18n.js', './lang-pl.js', './lang-en.js', './audio.js', './voices.js', './state.js', './share.js', './ui.js', './arrange.js', './editor.js', './tutorial.js', './manifest.webmanifest',
  './icon.svg', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

/* Pamięć podręczna jest wspólna dla całej domeny (pi0trdotsys.github.io), więc usuwamy tylko własne stare wersje. */
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('phonk-studio-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      const net = fetch(req).then(res => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => null);
      return hit || net.then(res => res || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
    })
  );
});
