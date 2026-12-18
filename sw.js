// Shedly service worker: shows phone notifications (Web Push). It does not cache the app,
// so updates still arrive the normal way.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = { body: event.data ? event.data.text() : '' }; }
  const base = self.registration.scope;
  event.waitUntil(
    self.registration.showNotification(data.title || 'Shedly', {
      body: data.body || '',
      tag: data.tag || undefined,
      icon: base + 'icon-192.png',
      badge: base + 'icon-192.png',
      data: { url: data.url || base },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || self.registration.scope, self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url.startsWith(self.registration.scope) && 'focus' in c) return c.focus();
      }
      return self.clients.openWindow(url);
    }),
  );
});
