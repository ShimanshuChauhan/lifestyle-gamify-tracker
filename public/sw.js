// Service worker: makes the app installable and shows the evening reminder push.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// A network-only fetch handler keeps the app installable without caching stale game state.
self.addEventListener('fetch', () => {});

self.addEventListener('push', (event) => {
  let data = { title: 'Your garden', body: 'Anything left today?' };
  try {
    data = { ...data, ...event.data.json() };
  } catch {}
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: 'evening-reminder',
      data: { url: '/' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url ?? '/', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      for (const w of windows) if (w.url.startsWith(self.location.origin)) return w.navigate(url).then((c) => c?.focus());
      return self.clients.openWindow(url);
    }),
  );
});
