/* 試錐日報 サービスワーカー
   アプリを更新したときは VERSION の数字を上げてください。
   次に電波のある場所でアプリを開いたとき、新しい版に切り替わります。 */
const VERSION = '0.4.1';
const CACHE = 'shisui-nippo-' + VERSION;
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './lib/html2canvas.min.js',
  './lib/jspdf.umd.min.js',
  './lib/encoding.min.js',
  './lib/pdf-lib.min.js',
  './lib/fontkit.umd.min.js',
  './fonts/NotoSansJP-Subset.ttf',
  './help/01-home.webp',
  './help/02-holes.webp',
  './help/03-days.webp',
  './help/04-menu.webp',
  './help/05-basic.webp',
  './help/06-water.webp',
  './help/07-workers.webp',
  './help/08-times.webp',
  './help/09-soils.webp',
  './help/10-nvals.webp',
  './help/11-drills.webp',
  './help/12-tests.webp',
  './help/13-view.webp',
  './help/14-column.webp',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('shisui-nippo-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  if (e.data === 'skip') self.skipWaiting();
});

/* 保存してあるファイルを先に使う（電波がなくても起動できる） */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
    })
  );
});
