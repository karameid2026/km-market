/* ============================================================
   KM Online — Service Worker
   بيخزّن هيكل الموقع (الصفحات + الستايل + السكربتات + اللوجو)
   عشان التطبيق يفتح من غير نت. بيانات Supabase مبتتخزّنش خالص.
   ============================================================ */
const VERSION = 'km-pwa-v62';

const SHELL = [
  './',
  'index.html',
  'listings.html',
  'category.html',
  'about.html',
  'ad.html',
  'add.html',
  'favorites.html',
  'myads.html',
  'seller.html',
  'admin.html',
  'offline.html',
  'manifest.json',
  'assets/style.css',
  'assets/config.js',
  'assets/data.js',
  'assets/locations.js',
  'assets/storage.js',
  'assets/app.js',
  'assets/admin.js',
  'assets/extras.js',
  'assets/pwa.js',
  'assets/theme.css',
  'assets/theme.js',
  'assets/settings.js',
  'img/logo.jpg',
  'img/icon-180.png',
  'img/icon-192.png',
  'img/icon-512.png',
  'img/icon-maskable-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION).then((cache) =>
      Promise.all(SHELL.map((u) =>
        cache.add(new Request(u, { cache: 'reload' })).catch(() => null)
      ))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((k) => (k === VERSION ? null : caches.delete(k))))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

function offlinePage() {
  return caches.match('offline.html', { ignoreSearch: true }).then((r) => r || caches.match('./'));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;           /* Supabase والخطوط: لايف بس */
  /* أي مسار API ميتخزّنش أبدًا (Supabase على أصل تاني، وده احتياط) */
  if (url.pathname.indexOf('/rest/v1/') === 0 || url.pathname.indexOf('/storage/v1/') === 0) return;
  const SCOPE = self.registration ? self.registration.scope : new URL('./', self.location.href).href;
  if (url.href.indexOf(SCOPE) !== 0) return;

  /* الصفحات: نجرب الشبكة الأول، ولو مفيش نت نرجّع النسخة المخزّنة */
  if (req.mode === 'navigate') {
    const scopePath = new URL(SCOPE).pathname.replace(/\/+$/, '');
    const path = url.pathname.replace(/\/+$/, '');
    const isHome = path === scopePath || path === scopePath + '/index.html';
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() =>
        caches.match(req, { ignoreSearch: true })
          .then((r) => r || (isHome ? caches.match('index.html', { ignoreSearch: true }) : null))
          .then((r) => r || offlinePage())
      )
    );
    return;
  }

  /* الملفات الثابتة: من الكاش فورًا + تحديث في الخلفية */
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
