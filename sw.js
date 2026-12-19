const CACHE_NAME = 'luqta-shell-v39';
self.addEventListener('install', e => {
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => k !== CACHE_NAME ? caches.delete(k) : null)))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  // NEVER intercept external API/streaming requests (Firestore, Auth, Supabase, ImgBB, CDNs)
  if (url.origin !== self.location.origin) return;
  const isNav = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html') || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/luqta/');
  if (isNav) {
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(async () => (await caches.match(req)) || Response.error())
    );
    return;
  }
  e.respondWith(
    fetch(req).catch(async () => (await caches.match(req)) || Response.error())
  );
});
