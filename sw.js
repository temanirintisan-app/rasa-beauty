/* Rasa Beauty: halaman selalu diambil dari internet dulu. Kalau dalam 3 detik belum datang, dipakai simpanan di perangkat. */
const CACHE = 'rasa-2cb450a8e3', ISI = ['./', 'manifest.json', 'favicon.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => Promise.all(ISI.map(u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(u); return c.put(u, r); }))))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('rasa-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return; /* data salon tidak pernah lewat sini */
  e.respondWith(e.request.mode === 'navigate' ? halaman() : caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
async function halaman() {
  const c = await caches.open(CACHE), ada = await c.match('./'), baru = fetch('./', { cache: 'no-cache' }).then(r => { if (r.ok) c.put('./', r.clone()); return r.ok || !ada ? r : ada; });
  if (!ada) return baru; return Promise.race([baru.catch(() => ada), new Promise(ok => setTimeout(() => ok(ada), 3000))]).then(r => r.clone());
}
