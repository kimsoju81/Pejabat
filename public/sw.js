/**
 * Pejabat Progressive Web App (PWA) Service Worker
 * Serasi 100% dengan PWABuilder (APK/TWA/Windows/Edge), Netlify, dan GitHub Pages.
 *
 * Keupayaan utama:
 * 1. Precaching fail teras (HTML, Manifest, Ikon, Widget, JS & CSS binaan Vite) untuk pelancaran luar talian.
 * 2. Strategi Network-First untuk navigasi HTML dengan sandaran segera kepada cache.
 * 3. Strategi Stale-While-Revalidate / Cache-First untuk JS, CSS, fon, dan imej utama.
 * 4. Pengendalian Web Share Target (POST multipart/form-data).
 * 5. Background Sync API (`sync`) & Periodic Background Sync API (`periodicsync`).
 * 6. Web Push Notifications API (`push`, `pushsubscriptionchange`, `notificationclick`).
 * 7. Windows PWA Widgets lifecycle (`widgetinstall`, `widgetuninstall`, `widgetresume`, `widgetclick`).
 */

const CACHE_VERSION = 'v6';
const CACHE_NAME = 'pejabat-pwa-cache-v6';
const RUNTIME_CACHE = 'pejabat-runtime-cache-v6';
const SHARE_TARGET_CACHE = 'pejabat-share-target-v1';

// Aset teras statik (laluan relatif supaya serasi di root Netlify & sub-laluan GitHub Pages)
const CORE_PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './.well-known/web-app-origin-association',
  './favicon.ico',
  './apple-touch-icon.png',
  './icons/icon-192x192.png',
  './icons/icon-512x512.png',
  './icons/icon-maskable-192x192.png',
  './icons/icon-maskable-512x512.png',
  './pejabat-notif-icon.svg',
  './widgets/pejabat-widget-template.json',
  './widgets/pejabat-widget-data.json',
  './assets/aistudio/IMG_20261117_225201_8c5f5d4d.jpg',
];

// Disuntik secara automatik semasa `vite build` dengan fail JS/CSS ber-hash dari dist/assets/
const BUILD_PRECACHE_URLS = /*__PEJABAT_BUILD_ASSETS__*/[];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  const urlsToCache = Array.from(
    new Set([...CORE_PRECACHE_URLS, ...BUILD_PRECACHE_URLS])
  );

  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        urlsToCache.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => {
            // Abaikan aset pilihan yang tidak wujud dalam mod dev
          })
        )
      );
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.keys().then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key !== CACHE_NAME &&
                key !== RUNTIME_CACHE &&
                key !== SHARE_TARGET_CACHE
            )
            .map((key) => caches.delete(key))
        )
      ),
    ]).then(async () => {
      const clients = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });
      for (const client of clients) {
        client.postMessage({
          type: 'PEJABAT_SW_UPDATED',
          version: CACHE_VERSION,
          activatedAt: Date.now(),
        });
      }
    })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // 0. Web Share Target (POST multipart/form-data ke ./share-target)
  if (
    req.method === 'POST' &&
    url.origin === self.location.origin &&
    url.pathname.endsWith('/share-target')
  ) {
    event.respondWith(
      (async () => {
        try {
          const formData = await req.formData();
          const title = String(formData.get('title') || '');
          const text = String(formData.get('text') || '');
          const sharedUrl = String(formData.get('url') || '');
          const files = formData.getAll('media');

          const cache = await caches.open(SHARE_TARGET_CACHE);
          const payload = {
            title,
            text,
            url: sharedUrl,
            fileNames: files
              .filter((f) => f && typeof f === 'object' && 'name' in f)
              .map((f) => f.name),
            receivedAt: Date.now(),
          };
          await cache.put(
            './share-target-payload.json',
            new Response(JSON.stringify(payload), {
              headers: { 'Content-Type': 'application/json; charset=utf-8' },
            })
          );
        } catch {
          // Abaikan ralat penghuraian formData dan tetap alihkan ke ruang kerja
        }

        const redirectUrl = new URL('./index.html?action=share-target', self.location.href);
        return Response.redirect(redirectUrl.toString(), 303);
      })()
    );
    return;
  }

  if (req.method !== 'GET') return;

  // 1. Navigasi halaman HTML: Network-First dengan sandaran App Shell luar talian
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => {
                cache.put('./index.html', clone.clone()).catch(() => {});
                cache.put(req, clone).catch(() => {});
              })
              .catch(() => {});
          }
          return networkResponse;
        })
        .catch(async () => {
          const cached =
            (await caches.match(req)) ||
            (await caches.match('./index.html')) ||
            (await caches.match('./'));
          if (cached) return cached;
          return new Response(
            '<!doctype html><html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pejabat — Mod Luar Talian</title></head><body style="font-family:system-ui,sans-serif;background:#efece1;color:#0f1c30;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center"><div><h1>Pejabat (Mod Luar Talian)</h1><p>Sila sambungkan internet sekali untuk memuat turun aset aplikasi, kemudian ia akan berfungsi sepenuhnya di luar talian.</p></div></body></html>',
            {
              status: 200,
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
            }
          );
        })
    );
    return;
  }

  // 2. Manifest, Origin Association & Widget JSON: Network-First (no-cache) supaya tetapan baharu pejabat.org segera segar
  if (
    url.origin === self.location.origin &&
    (url.pathname.endsWith('/manifest.json') ||
      url.pathname.endsWith('/web-app-origin-association') ||
      url.pathname.includes('/widgets/'))
  ) {
    event.respondWith(
      fetch(new Request(req, { cache: 'no-cache' }))
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(req, clone))
              .catch(() => {});
          }
          return networkResponse;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // 3. Permintaan Vite dev server (deps, HMR, modul sumber): Jangan cache dalam SW supaya versi React/deps sentiasa seragam
  if (
    url.origin === self.location.origin &&
    (url.pathname.includes('/node_modules/.vite/') ||
      url.pathname.includes('/@vite') ||
      url.pathname.includes('/@fs/') ||
      url.pathname.includes('/@id/') ||
      url.pathname.startsWith('/src/') ||
      url.search.includes('v=') ||
      url.search.includes('t='))
  ) {
    return;
  }

  // 3. Google Fonts & CDN Fon: Cache-First
  if (
    url.origin === 'https://fonts.googleapis.com' ||
    url.origin === 'https://fonts.gstatic.com'
  ) {
    event.respondWith(
      caches.match(req).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;
        return fetch(req)
          .then((networkResponse) => {
            if (
              networkResponse &&
              (networkResponse.status === 200 || networkResponse.type === 'opaque')
            ) {
              const clone = networkResponse.clone();
              caches
                .open(RUNTIME_CACHE)
                .then((cache) => cache.put(req, clone))
                .catch(() => {});
            }
            return networkResponse;
          })
          .catch(() => cachedResponse);
      })
    );
    return;
  }

  // 4. Fail statik aplikasi (JS, CSS, Imej, Ikon, Manifest, Widget): Stale-While-Revalidate
  event.respondWith(
    caches.match(req).then((cachedResponse) => {
      const networkFetch = fetch(req)
        .then((networkResponse) => {
          if (
            networkResponse &&
            (networkResponse.status === 200 || networkResponse.type === 'opaque')
          ) {
            const clone = networkResponse.clone();
            const targetCache =
              url.origin === self.location.origin ? CACHE_NAME : RUNTIME_CACHE;
            caches
              .open(targetCache)
              .then((cache) => cache.put(req, clone))
              .catch(() => {});
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || networkFetch;
    })
  );
});

// ============================================================================
// BACKGROUND SYNC API
// Menjalankan penyegerakan tertangguh apabila sambungan internet stabil semula
// ============================================================================
self.addEventListener('sync', (event) => {
  if (
    event.tag === 'pejabat-sync-laci' ||
    event.tag === 'pejabat-background-sync'
  ) {
    event.waitUntil(
      (async () => {
        try {
          const cache = await caches.open(CACHE_NAME);
          await Promise.allSettled([
            cache.add(new Request('./manifest.json', { cache: 'reload' })),
            cache.add(new Request('./widgets/pejabat-widget-data.json', { cache: 'reload' })),
          ]);
        } catch {
          // Kekal selamat jika luar talian
        }

        const clients = await self.clients.matchAll({
          type: 'window',
          includeUncontrolled: true,
        });
        for (const client of clients) {
          client.postMessage({
            type: 'PEJABAT_BACKGROUND_SYNC_COMPLETE',
            tag: event.tag,
            syncedAt: Date.now(),
          });
        }
      })()
    );
  }
});

// ============================================================================
// PERIODIC BACKGROUND SYNC API
// Menyegarkan aset teras, manifest dan data widget secara berkala di latar belakang
// ============================================================================
self.addEventListener('periodicsync', (event) => {
  if (
    event.tag === 'pejabat-periodic-sync' ||
    event.tag === 'pejabat-content-refresh'
  ) {
    event.waitUntil(
      (async () => {
        try {
          const cache = await caches.open(CACHE_NAME);
          await Promise.allSettled(
            ['./index.html', './manifest.json', './widgets/pejabat-widget-template.json', './widgets/pejabat-widget-data.json'].map(
              (url) => cache.add(new Request(url, { cache: 'reload' }))
            )
          );
          await updatePejabatWidget();
        } catch {
          // Abaikan ralat rangkaian sementara
        }
      })()
    );
  }
});

// ============================================================================
// WEB PUSH NOTIFICATIONS API
// Memaparkan notifikasi tolak (push) walaupun aplikasi tidak dibuka
// ============================================================================
self.addEventListener('push', (event) => {
  let payload = {
    title: 'Pejabat',
    body: 'Anda mempunyai kemas kini atau peringatan baharu dalam ruang kerja Pejabat.',
    icon: './icons/icon-192x192.png',
    badge: './icons/icon-192x192.png',
    tag: 'pejabat-push-notification',
    data: { module: 'kalender', url: './index.html?module=kalender' },
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = {
        ...payload,
        ...parsed,
        data: { ...payload.data, ...(parsed.data || {}) },
      };
    } catch {
      const textBody = event.data.text();
      if (textBody) {
        payload.body = textBody;
      }
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: payload.icon,
      badge: payload.badge,
      tag: payload.tag,
      renotify: true,
      data: payload.data,
      actions: [
        { action: 'open', title: 'Buka Pejabat' },
        { action: 'close', title: 'Tutup' },
      ],
    })
  );
});

self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        for (const client of clients) {
          client.postMessage({
            type: 'PEJABAT_PUSH_SUBSCRIPTION_CHANGED',
            oldEndpoint: event.oldSubscription?.endpoint || null,
            newEndpoint: event.newSubscription?.endpoint || null,
          });
        }
      })
  );
});

// ============================================================================
// WINDOWS PWA WIDGETS API
// Mengemas kini Adaptive Card widget apabila dipasang, disambung, atau diklik
// ============================================================================
async function updatePejabatWidget(tag = 'pejabat-quick-widget') {
  if (!self.widgets || typeof self.widgets.updateByTag !== 'function') return;
  try {
    const [templateRes, dataRes] = await Promise.all([
      fetch('./widgets/pejabat-widget-template.json'),
      fetch('./widgets/pejabat-widget-data.json'),
    ]);
    if (!templateRes.ok || !dataRes.ok) return;
    const template = await templateRes.text();
    const rawData = await dataRes.json();
    const now = new Date();
    const updatedData = {
      ...rawData,
      lastUpdated: now.toLocaleTimeString('ms-MY', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    await self.widgets.updateByTag(tag, {
      template,
      data: JSON.stringify(updatedData),
    });
  } catch {
    // Abaikan jika persekitaran tidak menyokong Windows Widgets API
  }
}

self.addEventListener('widgetinstall', (event) => {
  const tag = event.widget?.definition?.tag || 'pejabat-quick-widget';
  event.waitUntil(updatePejabatWidget(tag));
});

self.addEventListener('widgetresume', (event) => {
  const tag = event.widget?.definition?.tag || 'pejabat-quick-widget';
  event.waitUntil(updatePejabatWidget(tag));
});

self.addEventListener('widgetclick', (event) => {
  if (event.action === 'refresh-pejabat-widget') {
    const tag = event.widget?.definition?.tag || 'pejabat-quick-widget';
    event.waitUntil(updatePejabatWidget(tag));
  }
});

self.addEventListener('widgetuninstall', () => {
  // Tiada pembersihan pelayan diperlukan — widget beroperasi sepenuhnya secara tempatan
});

// ============================================================================
// MESEJ APLIKASI & NOTIFICATIONCLICK
// ============================================================================
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data) return;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'SHOW_PEJABAT_NOTIFICATION') {
    const { title, options } = data.payload || {};
    if (!title) return;
    event.waitUntil(self.registration.showNotification(title, options));
  }
});

// Acara notificationclick daripada Notification Drawer peranti
self.addEventListener('notificationclick', (event) => {
  const notification = event.notification;
  const action = event.action;
  const notifData = notification.data || {};
  const taskId = notifData.taskId || '';
  const taskDate = notifData.date || '';
  const targetModule = notifData.module || 'kalender';

  notification.close();

  if (action === 'close') {
    event.waitUntil(
      self.clients
        .matchAll({ type: 'window', includeUncontrolled: true })
        .then((clientList) => {
          for (const client of clientList) {
            client.postMessage({
              type: 'PEJABAT_NOTIFICATION_ACTION',
              action: 'close',
              taskId,
              date: taskDate,
            });
          }
        })
    );
    return;
  }

  const resolvedAction = action === 'confirm' ? 'confirm' : 'open';
  const targetUrl =
    './index.html?module=' +
    encodeURIComponent(targetModule) +
    (taskId ? '&taskId=' + encodeURIComponent(taskId) : '') +
    (taskDate ? '&date=' + encodeURIComponent(taskDate) : '') +
    (resolvedAction === 'confirm' ? '&action=confirm' : '');

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(async (clientList) => {
        for (const client of clientList) {
          if ('focus' in client) {
            try {
              await client.focus();
            } catch {
              // Abaikan sekatan focus()
            }
          }
          client.postMessage({
            type: 'PEJABAT_NOTIFICATION_CLICK',
            action: resolvedAction,
            module: targetModule,
            taskId,
            date: taskDate,
          });
          return;
        }

        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
      })
  );
});
