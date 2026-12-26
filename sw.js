// TT Mobile Manager - hotfix trang trắng / Service Worker
// Build 948: loại bỏ 2 thư viện không tồn tại khỏi cache bắt buộc.
// Không xóa IndexedDB hoặc dữ liệu ứng dụng.
const CACHE = 'tt-mobile-v948';
const V = '?v=947';
const FILES = [
  './', 'index.html',
  'style.css' + V, 'ui3d.css' + V,
  'db.js' + V, 'app.js' + V, 'rev.js' + V, 'storage92.js' + V, 'sync.js' + V,
  'v6.js' + V, 'v8.js' + V, 'v81.js' + V, 'v84.js' + V, 'v91.js' + V, 'v93.js' + V,
  'perm.js' + V, 'nav.js' + V, 'secret.js' + V, 'intake.js' + V, 'stock.js' + V,
  'print.js' + V, 'update.js' + V,
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'logo.png',
  'version.json'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Chỉ cache các file thực sự có trong repository. Một tài nguyên phụ lỗi
    // không được phép làm hỏng toàn bộ quá trình cài Service Worker.
    const results = await Promise.allSettled(
      FILES.map(async path => {
        const request = new Request(path, { cache: 'reload' });
        const response = await fetch(request);
        if (!response.ok) throw new Error(path + ' HTTP ' + response.status);
        await cache.put(request, response);
      })
    );
    const failed = results.map((r, i) => r.status === 'rejected' ? FILES[i] : null).filter(Boolean);
    // Ghi nhận lỗi tài nguyên phụ để có thể kiểm tra trong DevTools.
    if (failed.length) console.warn('[TT Mobile Manager] Không cache được:', failed);
    // Hotfix khẩn: kích hoạt ngay để thoát khỏi worker cũ đang giữ cache lỗi.
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('tt-mobile-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/version.json')) return;

  event.respondWith((async () => {
    const cached = await caches.match(request, { ignoreSearch: false })
      || await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      return await fetch(request);
    } catch (error) {
      // Chỉ điều hướng trang mới được fallback về index.html.
      if (request.mode === 'navigate') {
        const page = await caches.match('index.html');
        if (page) return page;
      }
      throw error;
    }
  })());
});
