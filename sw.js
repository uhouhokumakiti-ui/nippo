/* 試錐日報 サービスワーカー
   アプリを更新したときは VERSION の数字を上げてください。
   次に電波のある場所でアプリを開いたとき、新しい版に切り替わります。 */
const VERSION = '0.6.0';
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
  './help/04-top.webp',
  './help/05-st1.webp',
  './help/06-st2.webp',
  './help/07-st3.webp',
  './help/08-st4.webp',
  './help/09-item.webp',
  './help/10-soils.webp',
  './help/11-nvals.webp',
  './help/12-drills.webp',
  './help/13-tests.webp',
  './help/14-view.webp',
  './help/15-column.webp',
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
