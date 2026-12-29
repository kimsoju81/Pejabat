import {
  MemoTask,
  MemoNotificationTiming,
  MEMO_NOTIFICATION_OPTIONS,
} from '../types/pejabat';

/**
 * Formats a Date object as YYYY-MM-DD (internal calendar key) using local device timezone.
 */
export function getDeviceISODate(date: Date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Formats a Date object as HH:mm (24-hour device clock) using local device timezone.
 */
export function getDeviceTimeHHMM(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${min}`;
}

/**
 * Formats a Date object as HH:mm:ss using local device timezone.
 */
export function getDeviceTimeHHMMSS(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const sec = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${min}:${sec}`;
}

/**
 * Converts YYYY-MM-DD (or Date or DD/MM/YYYY) into strict DD/MM/YYYY format (e.g. 13/01/2027).
 */
export function formatDateDDMMYYYY(input: string | Date): string {
  if (input instanceof Date) {
    const dd = String(input.getDate()).padStart(2, '0');
    const mm = String(input.getMonth() + 1).padStart(2, '0');
    const yyyy = input.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  const trimmed = (input || '').trim();
  // Already DD/MM/YYYY
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
    return trimmed;
  }
  // YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    const dd = String(parsed.getDate()).padStart(2, '0');
    const mm = String(parsed.getMonth() + 1).padStart(2, '0');
    const yyyy = parsed.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  return trimmed;
}

/**
 * Parses a DD/MM/YYYY or YYYY-MM-DD string into YYYY-MM-DD internal key, or returns null if invalid.
 */
export function parseToISODate(input: string): string | null {
  const trimmed = (input || '').trim();
  const dmyMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]);
    const year = Number(dmyMatch[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      const check = new Date(year, month - 1, day);
      if (
        check.getFullYear() === year &&
        check.getMonth() === month - 1 &&
        check.getDate() === day
      ) {
        return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(
          2,
          '0'
        )}`;
      }
    }
  }

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    return trimmed;
  }

  return null;
}

/**
 * Returns the human-readable Bahasa Melayu label for a notification timing option.
 */
export function getNotificationTimingLabel(
  timing?: MemoNotificationTiming
): string {
  if (!timing) return '10 minit sebelum';
  const found = MEMO_NOTIFICATION_OPTIONS.find((opt) => opt.id === timing);
  return found ? found.label : '10 minit sebelum';
}

/**
 * Computes the exact Date object when the event occurs, and when its notification should trigger.
 */
export function getTaskScheduleTimestamps(task: MemoTask): {
  eventDateObj: Date;
  triggerDateObj: Date;
  triggerLabel: string;
} | null {
  const isoDate = parseToISODate(task.date) || task.date;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);

  const timeStr =
    task.time && /^\d{2}:\d{2}$/.test(task.time) ? task.time : '09:00';
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = Number(hoursStr) || 0;
  const minutes = Number(minutesStr) || 0;

  const eventDateObj = new Date(year, month, day, hours, minutes, 0, 0);
  const timing: MemoNotificationTiming =
    task.notificationTiming || '10_min_before';

  let triggerDateObj: Date;
  if (timing === '1_day_before') {
    triggerDateObj = new Date(eventDateObj.getTime() - 24 * 60 * 60 * 1000);
  } else if (timing === 'midnight') {
    // Pada 12 malam (00:00 pada tarikh acara tersebut)
    triggerDateObj = new Date(year, month, day, 0, 0, 0, 0);
  } else if (timing === '1_hour_before') {
    triggerDateObj = new Date(eventDateObj.getTime() - 60 * 60 * 1000);
  } else {
    // 10_min_before
    triggerDateObj = new Date(eventDateObj.getTime() - 10 * 60 * 1000);
  }

  return {
    eventDateObj,
    triggerDateObj,
    triggerLabel: getNotificationTimingLabel(timing),
  };
}

/**
 * Plays a modern phone notification chime using the Web Audio API.
 */
export function playPhoneNotificationSound(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Two-tone modern smartphone notification chime
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, now); // D5
    osc1.frequency.setValueAtTime(880, now + 0.11); // A5

    gain1.gain.setValueAtTime(0.001, now);
    gain1.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);

    osc1.start(now);
    osc1.stop(now + 0.4);
  } catch {
    // Ignore audio restriction if user hasn't interacted yet
  }
}

/**
 * Registers the unified Pejabat PWA & Notification Service Worker (./sw.js)
 * so offline caching and Phone Notification Drawer notifications share one scope cleanly.
 */
export async function registerPejabatNotificationServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  if (
    import.meta.env.DEV ||
    window.location.hostname.includes('ais-dev-')
  ) {
    return null;
  }
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', {
      scope: './',
    });
    return reg;
  } catch {
    try {
      const existing = await navigator.serviceWorker.getRegistration();
      return existing || null;
    } catch {
      return null;
    }
  }
}

/**
 * Requests Web Notifications API permission if not yet decided.
 */
export async function ensureNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  if (Notification.permission === 'default') {
    try {
      const perm = await Notification.requestPermission();
      return perm;
    } catch {
      return Notification.permission;
    }
  }
  return Notification.permission;
}

/**
 * Dispatches a real system notification to the Phone Notification Drawer
 * via Service Worker (`showNotification` with quick actions & `notificationclick`)
 * and Web Notifications API (`new Notification` with `onclick` -> `window.focus()` + Kalender).
 */
export async function fireNativeLocalNotification(
  task: MemoTask,
  onClickOpenEvent?: () => void,
  requestIfDefault = false
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }

  try {
    let permission = Notification.permission;
    if (permission === 'default' && requestIfDefault) {
      permission = await Notification.requestPermission();
    }
    if (permission !== 'granted') {
      return false;
    }

    // Trigger subtle phone vibration if supported on mobile device
    if ('vibrate' in navigator) {
      try {
        navigator.vibrate([200, 100, 200]);
      } catch {
        // ignore vibration restriction
      }
    }

    const formattedDate = formatDateDDMMYYYY(task.date);
    const timeLabel = task.time || '09:00';
    const timingLabel = getNotificationTimingLabel(task.notificationTiming);
    const title = `Pejabat · ${task.category}: ${task.title}`;
    const body = `Tarikh: ${formattedDate} · Masa: ${timeLabel} (${timingLabel})\nKeutamaan: ${
      task.priority
    }${task.notes ? `\nCatatan: ${task.notes}` : ''}`;

    const swOptions: NotificationOptions & {
      renotify?: boolean;
      vibrate?: number[];
      actions?: Array<{ action: string; title: string }>;
    } = {
      body,
      icon: './icons/icon-192x192.png',
      badge: './icons/icon-192x192.png',
      tag: `pejabat-memo-${task.id}`,
      renotify: true,
      requireInteraction: true,
      vibrate: [200, 100, 200],
      data: {
        module: 'laci',
        taskId: task.id,
        date: task.date,
        title: task.title,
      },
      actions: [
        { action: 'confirm', title: '✓ Sahkan' },
        { action: 'open', title: '↗ Buka Acara' },
        { action: 'close', title: '✕ Tutup' },
      ],
    };

    // 1. Primary Path: Service Worker Notification Drawer (Mobile Android / iOS PWA / Desktop)
    if ('serviceWorker' in navigator) {
      const reg =
        (await navigator.serviceWorker.getRegistration()) ||
        (await registerPejabatNotificationServiceWorker());

      if (reg && 'showNotification' in reg) {
        await reg.showNotification(title, swOptions);
        return true;
      }
    }

    // 2. Fallback Path: Web Notifications API (new Notification) with onclick -> window.focus() + Kalender
    const notif = new Notification(title, {
      body,
      icon: './icons/icon-192x192.png',
      badge: './icons/icon-192x192.png',
      tag: `pejabat-memo-${task.id}`,
      requireInteraction: true,
      data: {
        module: 'laci',
        taskId: task.id,
        date: task.date,
      },
    });

    notif.onclick = (event) => {
      event.preventDefault();
      try {
        window.focus();
      } catch {
        // ignore focus error
      }
      if (onClickOpenEvent) {
        onClickOpenEvent();
      }
      notif.close();
    };

    return true;
  } catch {
    return false;
  }
}
