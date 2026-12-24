/* Offline support: network first, cached copy when offline. Bump VERSION on every publish.
   Cache names MUST start with this app's PREFIX: all isaymotion apps share one origin and one cache storage. */
const PREFIX = 'mmwghmanual-';
const VERSION = PREFIX + '1.23.3';
const CORE = ['./data/howto.js', './js/tour.js', './js/offline.js', './offline-files.json', './', './index.html', './css/app.css', './js/app.js', './js/skins.js', './data/app-meta.js', './data/changelog.js', './data/changes.js', './data/cloud.js', './js/cloud.js', './js/vendor/firebase.js', './data/hospital.js', './data/strings.js', './data/toc.js', './data/sections/s01-s04.js', './data/sections/s05.js', './data/sections/s06.js', './data/sections/s07.js', './data/sections/s08.js', './data/sections/s09.js', './data/sections/s10.js', './data/sections/s11.js', './data/sections/s12.js', './data/sections/s13.js', './data/sections/a01.js', './data/sections/a02.js', './data/sections/a03.js', './data/sections/a04.js', './data/sections/a05.js', './data/sections/a06.js', './data/sections/a07.js', './data/sections/a08.js', './data/sections/a09.js', './data/tracker.js', './data/portfolio.js', './data/quiz-5.js', './data/answers-5.js', './data/quiz-4.js', './data/answers-4.js', './data/quiz-3.js', './data/answers-3.js', './data/quiz-2.js', './data/answers-2.js', './data/answers-1.js', './data/quiz-1.js', './icons/apple-touch-icon.png', './img/fig01.jpg', './img/fig02.jpg', './img/fig03.jpg', './img/fig04.jpg', './img/fig05.jpg', './img/fig06.jpg', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/favicon-32.png', './icons/favicon-64.png', './img/forms/p210.jpg', './img/forms/p211.jpg', './img/forms/p212.jpg', './img/forms/p213.jpg', './img/forms/p214.jpg', './img/forms/p215.jpg', './img/forms/p216.jpg', './img/forms/p217.jpg', './img/forms/p218.jpg', './img/forms/p219.jpg', './img/forms/p220.jpg', './img/forms/p221.jpg', './img/forms/p222.jpg', './img/forms/p223.jpg', './img/forms/p224.jpg', './img/forms/p225.jpg', './img/forms/p226.jpg', './img/forms/p227.jpg', './img/forms/p228.jpg', './img/forms/p229.jpg', './img/forms/p230.jpg', './img/forms/p231.jpg', './img/forms/p232.jpg', './img/forms/p233.jpg', './img/forms/p234.jpg', './img/forms/p235.jpg', './img/forms/p236.jpg', './img/forms/p237.jpg', './img/forms/p244.jpg', './img/forms/p245.jpg'];
self.addEventListener('install', (event) => {
  // add() one by one so a not-yet-uploaded icon cannot make the whole install fail.
  // cache: 'reload' = ask the site, not the browser's own short-lived copy, so a new version never installs old files.
  event.waitUntil(caches.open(VERSION).then((c) => Promise.all(CORE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      // Only delete this app's own old caches: other study apps on isaymotion.github.io share this cache storage.
      .then((keys) => Promise.all(keys.filter((k) => k.indexOf(PREFIX) === 0 && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (req.url.indexOf('?check=') > -1) return;   // the new-version check goes straight to the site and is not kept
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
