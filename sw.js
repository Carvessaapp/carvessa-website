// Carvessa message alerts (picture 328, Dec 2, 2026). Only shows what our server sends after the person said
// yes; tapping opens the chat. No caching, no tracking.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Carvessa', {
    body: d.body || 'You have a new message.', icon: '/assets/img/apple-touch-icon.png', badge: '/assets/img/favicon.png',
    tag: d.tag || 'carvessa', renotify: true, data: { url: d.url || 'https://carvessa.app/messages/' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/messages/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { var c = list[i]; if (c.url.indexOf(url.replace(/^https:\/\/carvessa\.app/, '')) >= 0 && 'focus' in c) return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
