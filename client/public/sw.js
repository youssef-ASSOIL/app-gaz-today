/* GazToday — service worker : l'application s'ouvre même sans réseau.
   - pages : réseau d'abord (toujours la dernière version), sinon la copie gardée
   - fichiers /assets/ (noms avec empreinte) et images : copie gardée d'abord
   - /api : jamais mis en cache (les données passent par la file d'attente hors ligne de l'application) */
const V = 'gt-v3';
const SHELL = ['/', '/logo.webp', '/manifest.webmanifest', '/icon-192.png', '/maroc-bg.png?v=2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api')) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((res) => { const cp = res.clone(); caches.open(V).then((c) => c.put('/', cp)); return res; })
      .catch(() => caches.match('/').then((m) => m || Response.error())));
    return;
  }
  if (u.pathname.startsWith('/assets/') || /\.(png|webp|jpg|svg|woff2?)$/.test(u.pathname)) {
    e.respondWith(caches.match(r).then((m) => m || fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; })));
  }
});

// notification envoyée par le serveur : le push est vide, on va chercher le texte dans la « boîte » du serveur
self.addEventListener('push', (e) => {
  const show = (m) => self.registration.showNotification(m.title || 'GazToday', {
    body: m.body || '', icon: '/icon-192.png', badge: '/icon-192.png', tag: m.tag || 'gt', renotify: true,
    requireInteraction: m.prio === 'crit', data: { url: m.url || '/' }, vibrate: m.prio === 'crit' ? [200, 80, 200, 80, 200] : [120, 60, 120],
  });
  e.waitUntil(self.registration.pushManager.getSubscription()
    .then((sub) => fetch('/api/push/inbox', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub ? sub.endpoint : '' }) }))
    .then((r) => r.json())
    .then((L) => (L && L.length ? Promise.all(L.slice(-3).map(show)) : show({ title: 'GazToday', body: 'عندك إشعار جديد · Nouvelle notification' })))
    .catch(() => show({ title: 'GazToday', body: 'عندك إشعار جديد · Nouvelle notification' })));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((L) => {
    const w = L.find((c) => c.url.startsWith(self.location.origin));
    if (w) { w.focus(); return w.navigate ? w.navigate(url).catch(() => {}) : null; }
    return self.clients.openWindow(url);
  }));
});
