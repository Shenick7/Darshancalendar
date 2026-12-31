/* Darshan Slot — Service Worker: offline temple guides + Web Push (₹0) */

const CACHE = 'darshanslot-v2';
/* "Save for offline" packs (src/lib/offlinePack.ts). Kept across updates; only the reader removes them. */
const PACK_PREFIX = 'darshanslot-pack-';
const PACK_SHELL = PACK_PREFIX + 'shell';
const FRESH_PARAM = '__fresh';
/* Replaced at build time by scripts/prerender.mjs with the temple page list. */
const PRECACHE = /*__PRECACHE__*/[];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.allSettled(
          [...PRECACHE, '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/icon-maskable-192.png', '/icon-maskable-512.png', '/favicon.svg'].map((url) =>
            cache.add(url),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE && !key.startsWith(PACK_PREFIX)).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Live figures (Cloudflare Pages Functions): always from the network, never cached here.
  if (url.pathname.startsWith('/api/')) return;
  // A pack being saved: always the network, never an older copy.
  if (url.searchParams.has(FRESH_PARAM)) return;

  // Pages: network-first so quota information is never silently stale;
  // the cached copy (with its "rules last reviewed" date) is the offline fallback.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(async () => {
          // A saved pack's page comes with its own matching scripts, so prefer it to a page
          // the main cache may hold from a newer deploy whose files were never downloaded.
          if (url.pathname === '/' && (await caches.has(PACK_SHELL))) {
            const packed = await (await caches.open(PACK_SHELL)).match('/');
            if (packed) return packed;
          }
          return (await caches.match(request)) || (await caches.match('/')) || Response.error();
        }),
    );
    return;
  }

  // Hashed assets and static files: cache-first, refreshed in the background.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});

self.addEventListener('push', (event) => {
  let data = {
    title: 'Darshan Slot',
    body: 'An official temple darshan quota is opening soon.',
    url: '__SITE_URL__',
    tag: 'darshanslot-alert',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed && typeof parsed === 'object') {
        data = { ...data, ...parsed };
      }
    } catch {
      const text = event.data.text();
      if (text) data.body = text;
    }
  }

  const options = {
    body: data.body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: data.tag || 'darshanslot-alert',
    renotify: true,
    data: {
      url: data.url || '__SITE_URL__',
    },
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl =
    (event.notification.data && event.notification.data.url) ||
    '__SITE_URL__';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url === targetUrl && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    }),
  );
});
