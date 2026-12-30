import { useEffect } from 'react';

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

type WakeLockListener = (active: boolean) => void;

let currentSentinel: WakeLockSentinelLike | null = null;
let wakeLockDesired = false;
let wakeLockAcquireInFlight: Promise<boolean> | null = null;
let currentSentinelReleaseHandler: (() => void) | null = null;
const wakeLockListeners = new Set<WakeLockListener>();

function notifyWakeLockListeners(active: boolean): void {
  wakeLockListeners.forEach((cb) => {
    try {
      cb(active);
    } catch {
      // ignore subscriber errors
    }
  });
}

function setNativeWebViewKeepScreenOn(enable: boolean): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as Record<string, unknown>;

  // Median.co / GoNative Android & iOS native bridge
  for (const key of ['median', 'gonative']) {
    const bridge = w[key] as
      | {
          screen?: {
            keepScreenOn?: (arg?: unknown) => void;
            keepScreenNormal?: () => void;
          };
        }
      | undefined;
    if (bridge?.screen) {
      try {
        if (typeof bridge.screen.keepScreenOn === 'function') {
          if (enable) {
            bridge.screen.keepScreenOn({ enable: true });
          } else if (typeof bridge.screen.keepScreenNormal === 'function') {
            bridge.screen.keepScreenNormal();
          } else {
            bridge.screen.keepScreenOn({ enable: false });
          }
        }
      } catch {
        // ignore native bridge invocation variance
      }
    }
  }

  // Common WebView JavaScript interfaces (WebToAPK / Android wrappers)
  try {
    const android = w.Android as
      | { setKeepScreenOn?: (flag: boolean) => void }
      | undefined;
    if (android && typeof android.setKeepScreenOn === 'function') {
      android.setKeepScreenOn(enable);
    }
  } catch {
    // ignore
  }
}

export function isScreenWakeLockSupported(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    'wakeLock' in navigator &&
    typeof (navigator as unknown as { wakeLock?: { request?: unknown } })
      .wakeLock?.request === 'function'
  );
}

export function isScreenWakeLockActive(): boolean {
  return Boolean(currentSentinel && !currentSentinel.released);
}

export function subscribeWakeLockStatus(listener: WakeLockListener): () => void {
  wakeLockListeners.add(listener);
  return () => {
    wakeLockListeners.delete(listener);
  };
}

export async function requestScreenWakeLock(): Promise<boolean> {
  wakeLockDesired = true;
  setNativeWebViewKeepScreenOn(true);

  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
    return false;
  }

  if (currentSentinel && !currentSentinel.released) {
    return true;
  }

  if (!isScreenWakeLockSupported()) {
    return false;
  }

  if (wakeLockAcquireInFlight) {
    return wakeLockAcquireInFlight;
  }

  wakeLockAcquireInFlight = (async () => {
    try {
      const nav = navigator as unknown as {
        wakeLock: {
          request: (type: 'screen') => Promise<WakeLockSentinelLike>;
        };
      };
      const sentinel = await nav.wakeLock.request('screen');
      if (!wakeLockDesired) {
        try {
          await sentinel.release();
        } catch {
          // ignore
        }
        return false;
      }

      if (currentSentinel && currentSentinelReleaseHandler) {
        try {
          currentSentinel.removeEventListener?.(
            'release',
            currentSentinelReleaseHandler
          );
        } catch {
          // ignore
        }
      }

      const handleRelease = () => {
        if (currentSentinel === sentinel) {
          currentSentinel = null;
          currentSentinelReleaseHandler = null;
          notifyWakeLockListeners(false);
        }
      };

      currentSentinel = sentinel;
      currentSentinelReleaseHandler = handleRelease;
      sentinel.addEventListener?.('release', handleRelease);
      notifyWakeLockListeners(true);
      return true;
    } catch {
      notifyWakeLockListeners(false);
      return false;
    } finally {
      wakeLockAcquireInFlight = null;
    }
  })();

  return wakeLockAcquireInFlight;
}

export async function releaseScreenWakeLock(): Promise<void> {
  wakeLockDesired = false;
  setNativeWebViewKeepScreenOn(false);

  const sentinel = currentSentinel;
  const handler = currentSentinelReleaseHandler;
  currentSentinel = null;
  currentSentinelReleaseHandler = null;

  if (sentinel) {
    try {
      if (handler) {
        sentinel.removeEventListener?.('release', handler);
      }
      if (!sentinel.released) {
        await sentinel.release();
      }
    } catch {
      // ignore release errors
    }
  }
  notifyWakeLockListeners(false);
}

/**
 * Keeps the device screen awake (Always-On Display) while the app is open & visible,
 * with automatic re-acquisition on visibility return, focus, and user gestures
 * (especially important during Layar playback, timeline editing, and video export).
 */
export function useAlwaysOnDisplay(options: {
  enabled: boolean;
  highPriority?: boolean;
}): void {
  const { enabled, highPriority = false } = options;

  useEffect(() => {
    if (!enabled) {
      void releaseScreenWakeLock();
      return;
    }

    let cancelled = false;

    const ensureAwake = () => {
      if (cancelled || !enabled) return;
      if (
        typeof document !== 'undefined' &&
        document.visibilityState === 'hidden'
      ) {
        return;
      }
      if (!isScreenWakeLockActive()) {
        void requestScreenWakeLock();
      }
    };

    ensureAwake();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        ensureAwake();
      }
    };

    const handleGesture = () => {
      ensureAwake();
    };

    const handlePageHide = () => {
      if (currentSentinel && !currentSentinel.released) {
        void currentSentinel.release().catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', ensureAwake);
    window.addEventListener('pageshow', ensureAwake);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture, { passive: true });

    // In high-priority modules (e.g. Layar), periodically verify wake lock if OS dropped it
    const intervalId = highPriority
      ? window.setInterval(ensureAwake, 12000)
      : null;

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', ensureAwake);
      window.removeEventListener('pageshow', ensureAwake);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('keydown', handleGesture);
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
    };
  }, [enabled, highPriority]);
}
