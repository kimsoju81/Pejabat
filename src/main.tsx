import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AppErrorBoundary } from './components/AppErrorBoundary.tsx';
import { I18nProvider } from './i18n/I18nContext.tsx';
import './index.css';

interface SyncManagerLike {
  register(tag: string): Promise<void>;
}

interface PeriodicSyncManagerLike {
  register(tag: string, options?: { minInterval?: number }): Promise<void>;
}

interface ExtendedServiceWorkerRegistration extends ServiceWorkerRegistration {
  sync?: SyncManagerLike;
  periodicSync?: PeriodicSyncManagerLike;
}

// Pendaftaran Service Worker (./sw.js) bersama Background Sync & Periodic Sync
// Hanya aktif dalam binaan produksi supaya mod pembangunan Vite tidak mencampur cache modul React.
const _isDevSwDisabled =
  import.meta.env.DEV ||
  (typeof window !== 'undefined' &&
    window.location.hostname.includes('ais-dev-'));

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  if (_isDevSwDisabled) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    void (async () => {
      try {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
        if (hadController || regs.length > 0) {
          const flag = 'pejabat_dev_sw_purged';
          if (!sessionStorage.getItem(flag)) {
            sessionStorage.setItem(flag, '1');
            window.location.reload();
          }
        } else {
          sessionStorage.removeItem('pejabat_dev_sw_purged');
        }
      } catch {
        // Abaikan jika persekitaran menyekat akses SW/Cache
      }
    })();
  } else {
    let lastUpdateCheckAt = 0;

    window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { scope: './', updateViaCache: 'none' })
      .then(async (registration) => {
        // Semak kemas kini SW secara senyap tanpa mengganggu sesi aktif
        lastUpdateCheckAt = Date.now();
        registration.update().catch(() => {});

        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            const now = Date.now();
            if (now - lastUpdateCheckAt > 15 * 60_000) {
              lastUpdateCheckAt = now;
              registration.update().catch(() => {});
            }
          }
        });

        try {
          const readyReg = (await navigator.serviceWorker.ready) as ExtendedServiceWorkerRegistration;

          // Daftar Background Sync API untuk penyegerakan tertangguh apabila sambungan pulih
          if (readyReg.sync && typeof readyReg.sync.register === 'function') {
            await readyReg.sync.register('pejabat-sync-laci').catch(() => {});
          }

          // Daftar Periodic Background Sync API jika disokong dan dibenarkan pelayar
          if (
            readyReg.periodicSync &&
            typeof readyReg.periodicSync.register === 'function'
          ) {
            let canRegisterPeriodic = true;
            if ('permissions' in navigator && typeof navigator.permissions.query === 'function') {
              try {
                const status = await navigator.permissions.query({
                  name: 'periodic-background-sync' as PermissionName,
                });
                canRegisterPeriodic = status.state === 'granted';
              } catch {
                canRegisterPeriodic = false;
              }
            }
            if (canRegisterPeriodic) {
              await readyReg.periodicSync
                .register('pejabat-periodic-sync', {
                  minInterval: 24 * 60 * 60 * 1000,
                })
                .catch(() => {});
            }
          }
        } catch {
          // Abaikan dengan selamat pada pelayar tanpa Background/Periodic Sync
        }
      })
      .catch(() => {
        // Abaikan jika persekitaran melarang pendaftaran Service Worker
      });
  });

  // Cetuskan semula pendaftaran Background Sync apabila peranti kembali dalam talian
  window.addEventListener('online', () => {
    navigator.serviceWorker.ready
      .then((reg) => {
        reg.update().catch(() => {});
        const extReg = reg as ExtendedServiceWorkerRegistration;
        if (extReg.sync && typeof extReg.sync.register === 'function') {
          return extReg.sync.register('pejabat-sync-laci');
        }
      })
      .catch(() => {});
  });
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <I18nProvider>
      <App />
    </I18nProvider>
  </AppErrorBoundary>
);
