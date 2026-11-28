/* 또굽네치킨 비서실 서비스 워커 — 오프라인이어도 마지막 화면은 열린다 */
const CACHE = 'togup-office-v1';
// 배포 경로(루트 또는 /repo-name/)에 맞춰 상대 경로로 계산한다.
const BASE = new URL('./', self.location).pathname;
const SHELL = [
  BASE,
  `${BASE}index.html`,
  `${BASE}manifest.webmanifest`,
  `${BASE}icons/icon-192.png`,
  `${BASE}images/office-basic.png`,
  `${BASE}images/office-clay.png`,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        const copy = response.clone();
        caches
          .open(CACHE)
          .then((cache) => cache.put(request, copy))
          .catch(() => undefined);
        return response;
      })
      .catch(() =>
        caches.match(request).then((hit) => hit || caches.match(`${BASE}index.html`).then((page) => page || Response.error())),
      ),
  );
});
