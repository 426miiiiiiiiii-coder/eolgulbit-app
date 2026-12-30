/* 얼굴빛에스테틱 PWA — 최소 Service Worker
 *
 * · 설치 시 앱 껍데기(index.html·manifest·아이콘)만 캐시한다.
 * · 데이터(고객·예약·매출)는 절대 캐시하지 않는다 — 모든 요청은
 *   Apps Script(/exec)로 네트워크 패스스루된다.
 * · 같은 출처(GitHub Pages)의 GET 요청만 다룬다: 화면 이동은 네트워크 우선(실패 시 캐시),
 *   그 밖의 정적 파일은 캐시 우선.
 * · 다른 출처(script.google.com 등) 요청은 가로채지 않고 브라우저가 그대로 보낸다.
 */
const CACHE_NAME = 'eolgulbit-shell-v14';
const SHELL_FILES = ['./', './index.html', './manifest.json', './logo.png', './icon-192.png', './icon-512.png', './care-report.js', './assets/care-report/seal_ivory.png', './assets/care-report/qr_littly.png', './assets/care-report/m1_dry.svg', './assets/care-report/m_oil.svg', './assets/care-report/m3_cheek.svg', './assets/care-report/m_itch.svg', './assets/care-report/m2_flake.svg', './assets/care-report/lift.svg', './assets/care-report/m_pore.svg', './assets/care-report/m4_neck.svg', './assets/care-report/back.svg', './assets/care-report/trap.svg', './assets/care-report/legs.svg', './assets/care-report/l_energy.svg', './assets/care-report/l3_circulation.svg', './assets/care-report/m_tone.svg', './assets/care-report/m_wrinkle.svg', './assets/care-report/m_pigment.svg', './assets/care-report/m_temp.svg'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_FILES))
      .catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return; // POST 등은 패스스루

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Apps Script API(다른 출처) — 패스스루, 캐시 금지

  if (req.mode === 'navigate') {
    // 화면(index.html)은 항상 최신을 먼저 받아 오고, 오프라인일 때만 캐시로 연다.
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match('./index.html').then((hit) => hit || caches.match('./')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok && url.origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
