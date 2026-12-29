import { useState, useEffect } from 'react';

const IDB_NAME = 'pejabat_offline_db_v1';
const IDB_STORE = 'pejabat_kv_store';
const IDB_MEDIA_STORE = 'pejabat_layar_media_blobs';
const IDB_VERSION = 2;

let cachedDbInstance: IDBDatabase | null = null;
let cachedDbPromise: Promise<IDBDatabase | null> | null = null;

function resetCachedPejabatIDB() {
  cachedDbInstance = null;
  cachedDbPromise = null;
}

/**
 * Fast, zero-allocation approximate UTF-16/binary byte-size estimator.
 * Stops early once `limitBytes` is exceeded so large multi-MB canvases/images
 * never trigger synchronous JSON.stringify heap spikes.
 */
export function estimateObjectByteSize(
  value: unknown,
  limitBytes = Number.POSITIVE_INFINITY
): number {
  const seen = new WeakSet<object>();
  let total = 0;

  const visit = (node: unknown, depth: number) => {
    if (total >= limitBytes || depth > 24 || node === null || node === undefined) {
      return;
    }
    const t = typeof node;
    if (t === 'string') {
      total += (node as string).length * 2;
      return;
    }
    if (t === 'number') {
      total += 8;
      return;
    }
    if (t === 'boolean') {
      total += 4;
      return;
    }
    if (t !== 'object') {
      return;
    }
    const obj = node as object;
    if (typeof Blob !== 'undefined' && obj instanceof Blob) {
      total += obj.size;
      return;
    }
    if (obj instanceof ArrayBuffer) {
      total += obj.byteLength;
      return;
    }
    if (ArrayBuffer.isView(obj)) {
      total += obj.byteLength;
      return;
    }
    if (seen.has(obj)) return;
    seen.add(obj);

    if (Array.isArray(obj)) {
      total += 16;
      for (let i = 0; i < obj.length; i++) {
        visit(obj[i], depth + 1);
        if (total >= limitBytes) return;
      }
      return;
    }

    const rec = obj as Record<string, unknown>;
    const keys = Object.keys(rec);
    total += 24;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      total += k.length * 2;
      visit(rec[k], depth + 1);
      if (total >= limitBytes) return;
    }
  };

  try {
    visit(value, 0);
  } catch {
    return limitBytes;
  }
  return total;
}

function openPejabatIDB(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  if (cachedDbInstance) {
    return Promise.resolve(cachedDbInstance);
  }
  if (cachedDbPromise) {
    return cachedDbPromise;
  }

  cachedDbPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (db: IDBDatabase | null) => {
      if (settled) return;
      settled = true;
      if (db) {
        cachedDbInstance = db;
        db.onclose = () => {
          if (cachedDbInstance === db) resetCachedPejabatIDB();
        };
        db.onversionchange = () => {
          try {
            db.close();
          } catch {
            // ignore
          }
          if (cachedDbInstance === db) resetCachedPejabatIDB();
        };
      } else {
        cachedDbPromise = null;
      }
      resolve(db);
    };
    const timer = window.setTimeout(() => finish(null), 3500);
    try {
      const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
        if (!db.objectStoreNames.contains(IDB_MEDIA_STORE)) {
          db.createObjectStore(IDB_MEDIA_STORE);
        }
      };
      req.onsuccess = () => {
        window.clearTimeout(timer);
        finish(req.result);
      };
      req.onerror = () => {
        window.clearTimeout(timer);
        finish(null);
      };
      req.onblocked = () => {
        window.clearTimeout(timer);
        finish(null);
      };
    } catch {
      window.clearTimeout(timer);
      finish(null);
    }
  });

  return cachedDbPromise;
}

// ============================================================================
// PERSISTENT BINARY MEDIA BLOB STORE (FOR LAYAR MP4 / WEBM / AUDIO / MEDIA)
// Stores raw File/Blob binaries directly in IndexedDB so videos NEVER break
// or degrade into static thumbnails when re-entering Layar from Laci / reload.
// ============================================================================

interface StoredLayarMediaRecord {
  blob: Blob;
  mimeType: string;
  name: string;
  size: number;
  savedAt: number;
}

const sessionMediaObjectUrlCache = new Map<string, string>();
const preRegisteredDeviceFileMap = new WeakMap<
  File,
  { mediaKey: string; objectUrl: string }
>();

export function registerLayarMediaObjectUrl(mediaId: string, blob: Blob): string {
  const existing = sessionMediaObjectUrlCache.get(mediaId);
  if (existing) {
    return existing;
  }
  const url = URL.createObjectURL(blob);
  sessionMediaObjectUrlCache.set(mediaId, url);
  return url;
}

/**
 * Synchronously pre-registers a File from a device <input type="file"> into the
 * session object-URL cache BEFORE the launch modal unmounts, guaranteeing the
 * blob URL remains valid on ChromeOS 103 and mobile WebViews.
 */
export function preRegisterLayarDeviceFile(
  file: File,
  prefix = 'layar-dev'
): { mediaKey: string; objectUrl: string } {
  const cached = preRegisteredDeviceFileMap.get(file);
  if (cached) {
    if (!sessionMediaObjectUrlCache.has(cached.mediaKey)) {
      sessionMediaObjectUrlCache.set(cached.mediaKey, cached.objectUrl);
    }
    return cached;
  }
  const rand = Math.random().toString(36).slice(2, 8);
  const mediaKey = `${prefix}-${Date.now()}-${rand}`;
  const objectUrl = registerLayarMediaObjectUrl(mediaKey, file);
  const entry = { mediaKey, objectUrl };
  preRegisteredDeviceFileMap.set(file, entry);
  return entry;
}

export function getPreRegisteredLayarDeviceFile(
  file: File
): { mediaKey: string; objectUrl: string } | null {
  return preRegisteredDeviceFileMap.get(file) ?? null;
}

export async function saveLayarMediaBlob(
  mediaId: string,
  blob: Blob,
  meta?: { name?: string; mimeType?: string }
): Promise<string> {
  const mimeType = blob.type || meta?.mimeType || 'video/mp4';
  const record: StoredLayarMediaRecord = {
    blob,
    mimeType,
    name: meta?.name || mediaId,
    size: blob.size,
    savedAt: Date.now(),
  };

  try {
    const db = await openPejabatIDB();
    if (db && db.objectStoreNames.contains(IDB_MEDIA_STORE)) {
      await new Promise<void>((resolve) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        const timer = window.setTimeout(done, 4500);
        try {
          const tx = db.transaction(IDB_MEDIA_STORE, 'readwrite');
          const req = tx.objectStore(IDB_MEDIA_STORE).put(record, mediaId);
          req.onerror = () => {
            window.clearTimeout(timer);
            done();
          };
          tx.oncomplete = () => {
            window.clearTimeout(timer);
            done();
          };
          tx.onerror = () => {
            window.clearTimeout(timer);
            done();
          };
          tx.onabort = () => {
            window.clearTimeout(timer);
            done();
          };
        } catch {
          window.clearTimeout(timer);
          done();
        }
      });
    }
  } catch {
    // ignore storage error
  }

  return mediaId;
}

export async function loadLayarMediaBlob(mediaId: string): Promise<Blob | null> {
  if (!mediaId) return null;
  try {
    const db = await openPejabatIDB();
    if (db && db.objectStoreNames.contains(IDB_MEDIA_STORE)) {
      const rec = await new Promise<StoredLayarMediaRecord | Blob | null>((resolve) => {
        let settled = false;
        const done = (val: StoredLayarMediaRecord | Blob | null) => {
          if (settled) return;
          settled = true;
          resolve(val);
        };
        const timer = window.setTimeout(() => done(null), 5000);
        try {
          const tx = db.transaction(IDB_MEDIA_STORE, 'readonly');
          const req = tx.objectStore(IDB_MEDIA_STORE).get(mediaId);
          req.onsuccess = () => {
            window.clearTimeout(timer);
            done((req.result as StoredLayarMediaRecord | Blob) ?? null);
          };
          req.onerror = () => {
            window.clearTimeout(timer);
            done(null);
          };
          tx.onabort = () => {
            window.clearTimeout(timer);
            done(null);
          };
        } catch (err) {
          window.clearTimeout(timer);
          if (err instanceof DOMException && err.name === 'InvalidStateError') {
            resetCachedPejabatIDB();
          }
          done(null);
        }
      });
      if (!rec) return null;
      if (rec instanceof Blob) return rec;
      if (rec.blob instanceof Blob) return rec.blob;
    }
  } catch {
    // ignore
  }
  return null;
}

export async function resolveLayarMediaBlobUrl(
  mediaId: string,
  forceFresh = false
): Promise<string | null> {
  if (!mediaId) return null;
  if (!forceFresh) {
    const cached = sessionMediaObjectUrlCache.get(mediaId);
    if (cached) return cached;
  } else {
    const prev = sessionMediaObjectUrlCache.get(mediaId);
    if (prev) {
      try {
        URL.revokeObjectURL(prev);
      } catch {
        // ignore
      }
      sessionMediaObjectUrlCache.delete(mediaId);
    }
  }

  const blob = await loadLayarMediaBlob(mediaId);
  if (!blob || blob.size === 0) return null;
  const freshUrl = URL.createObjectURL(blob);
  sessionMediaObjectUrlCache.set(mediaId, freshUrl);
  return freshUrl;
}

export async function persistExistingBlobUrlToIdb(
  blobUrl: string,
  mediaId: string,
  meta?: { name?: string; mimeType?: string }
): Promise<string | null> {
  if (!blobUrl || !blobUrl.startsWith('blob:')) return null;
  try {
    const res = await fetch(blobUrl);
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob || blob.size === 0) return null;
    await saveLayarMediaBlob(mediaId, blob, {
      name: meta?.name,
      mimeType: blob.type || meta?.mimeType || 'video/mp4',
    });
    if (!sessionMediaObjectUrlCache.has(mediaId)) {
      sessionMediaObjectUrlCache.set(mediaId, blobUrl);
    }
    return mediaId;
  } catch {
    return null;
  }
}

export async function deleteLayarMediaBlob(mediaId: string): Promise<void> {
  if (!mediaId) return;
  const cached = sessionMediaObjectUrlCache.get(mediaId);
  if (cached) {
    try {
      URL.revokeObjectURL(cached);
    } catch {
      // ignore
    }
    sessionMediaObjectUrlCache.delete(mediaId);
  }
  try {
    const db = await openPejabatIDB();
    if (db && db.objectStoreNames.contains(IDB_MEDIA_STORE)) {
      await new Promise<void>((resolve) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        const timer = window.setTimeout(done, 4500);
        try {
          const tx = db.transaction(IDB_MEDIA_STORE, 'readwrite');
          tx.objectStore(IDB_MEDIA_STORE).delete(mediaId);
          tx.oncomplete = () => {
            window.clearTimeout(timer);
            done();
          };
          tx.onerror = () => {
            window.clearTimeout(timer);
            done();
          };
          tx.onabort = () => {
            window.clearTimeout(timer);
            done();
          };
        } catch (err) {
          window.clearTimeout(timer);
          if (err instanceof DOMException && err.name === 'InvalidStateError') {
            resetCachedPejabatIDB();
          }
          done();
        }
      });
    }
  } catch {
    // ignore
  }
}

const MAX_LOCALSTORAGE_MIRROR_BYTES = 1_400_000;

/**
 * Saves data to localStorage (only when compact enough to avoid main-thread
 * JSON.stringify heap spikes) and IndexedDB (for large offline canvases,
 * collages, slides, PDFs, documents, and video timelines).
 * Works 100% offline without any network dependency.
 */
export async function saveOfflineData<T>(key: string, value: T): Promise<boolean> {
  let savedLocal = false;
  try {
    const estBytes = estimateObjectByteSize(value, MAX_LOCALSTORAGE_MIRROR_BYTES + 1);
    if (estBytes <= MAX_LOCALSTORAGE_MIRROR_BYTES) {
      const serialized = JSON.stringify(value);
      if (serialized.length * 2 <= MAX_LOCALSTORAGE_MIRROR_BYTES * 1.4) {
        localStorage.setItem(key, serialized);
        savedLocal = true;
      }
    }
  } catch {
    // QuotaExceededError or restricted storage — IndexedDB stores the full payload
  }

  try {
    const db = await openPejabatIDB();
    if (db) {
      const idbOk = await new Promise<boolean>((resolve) => {
        let settled = false;
        const done = (ok: boolean) => {
          if (settled) return;
          settled = true;
          resolve(ok);
        };
        const timer = window.setTimeout(() => done(false), 8000);
        try {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          const store = tx.objectStore(IDB_STORE);
          const req = store.put(value, key);
          req.onerror = () => {
            window.clearTimeout(timer);
            done(false);
          };
          tx.oncomplete = () => {
            window.clearTimeout(timer);
            done(true);
          };
          tx.onerror = () => {
            window.clearTimeout(timer);
            done(false);
          };
          tx.onabort = () => {
            window.clearTimeout(timer);
            done(false);
          };
        } catch (err) {
          window.clearTimeout(timer);
          if (err instanceof DOMException && err.name === 'InvalidStateError') {
            resetCachedPejabatIDB();
          }
          done(false);
        }
      });
      if (idbOk) return true;
    }
  } catch {
    // ignore IDB errors
  }

  return savedLocal;
}

/**
 * Loads data from IndexedDB (preferred for large offline payloads) or falls back to localStorage.
 */
export async function loadOfflineData<T>(key: string): Promise<T | null> {
  try {
    const db = await openPejabatIDB();
    if (db) {
      const idbVal = await new Promise<T | null>((resolve) => {
        let settled = false;
        const done = (val: T | null) => {
          if (settled) return;
          settled = true;
          resolve(val);
        };
        const timer = window.setTimeout(() => done(null), 6000);
        try {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const store = tx.objectStore(IDB_STORE);
          const req = store.get(key);
          req.onsuccess = () => {
            window.clearTimeout(timer);
            done((req.result as T) ?? null);
          };
          req.onerror = () => {
            window.clearTimeout(timer);
            done(null);
          };
          tx.onabort = () => {
            window.clearTimeout(timer);
            done(null);
          };
        } catch (err) {
          window.clearTimeout(timer);
          if (err instanceof DOMException && err.name === 'InvalidStateError') {
            resetCachedPejabatIDB();
          }
          done(null);
        }
      });
      if (idbVal !== null && idbVal !== undefined) {
        return idbVal;
      }
    }
  } catch {
    // fallback to localStorage
  }

  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw) as T;
    }
  } catch {
    // ignore parse error
  }
  return null;
}

export async function clearOfflineData(key: string): Promise<void> {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
  try {
    const db = await openPejabatIDB();
    if (db) {
      await new Promise<void>((resolve) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        const timer = window.setTimeout(done, 4500);
        try {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).delete(key);
          tx.oncomplete = () => {
            window.clearTimeout(timer);
            done();
          };
          tx.onerror = () => {
            window.clearTimeout(timer);
            done();
          };
          tx.onabort = () => {
            window.clearTimeout(timer);
            done();
          };
        } catch (err) {
          window.clearTimeout(timer);
          if (err instanceof DOMException && err.name === 'InvalidStateError') {
            resetCachedPejabatIDB();
          }
          done();
        }
      });
    }
  } catch {
    // ignore
  }
}

export function useOnlineConnectivity() {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [lastOfflineAutoSaveAt, setLastOfflineAutoSaveAt] = useState<string | null>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => {
      setIsOnline(false);
      const nowStr = new Date().toLocaleTimeString('ms-MY', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setLastOfflineAutoSaveAt(nowStr);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return {
    isOnline,
    lastOfflineAutoSaveAt,
    markAutoSaved: () => {
      const nowStr = new Date().toLocaleTimeString('ms-MY', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setLastOfflineAutoSaveAt(nowStr);
    },
  };
}

// ============================================================================
// ISOLATED LAYAR PROJECT MANAGER & STORAGE QUOTA ENGINE
// Ensures user edits in modul "Layar" have unique project IDs and separate
// storage keys so user drafts never mix with or get overwritten by templates.
// ============================================================================

export const LAYAR_PROJECTS_INDEX_KEY = 'pejabat_layar_projects_index_v1';
export const LAYAR_ACTIVE_PROJECT_ID_KEY = 'pejabat_layar_active_project_id_v1';
export const LAYAR_PROJECT_ITEM_PREFIX = 'pejabat_layar_project_item_v1__';

export interface LayarProjectIndexItem {
  id: string;
  title: string;
  updatedAt: string;
  updatedAtMs: number;
  aspectRatio: '16:9' | '9:16' | '4:5' | '1:1' | '4:3' | '21:9';
  targetFps: '24' | '30' | '60' | '120' | 'unlimited';
  playbackSpeed: number;
  playhead: number;
  layerCount: number;
  clipCount: number;
  audioCount: number;
  isFromTemplate?: boolean;
  thumbnailDataUrl?: string;
}

export function getLayarProjectStorageKey(projectId: string): string {
  return `${LAYAR_PROJECT_ITEM_PREFIX}${projectId}`;
}

export function getActiveLayarProjectId(): string | null {
  try {
    return localStorage.getItem(LAYAR_ACTIVE_PROJECT_ID_KEY);
  } catch {
    return null;
  }
}

export function setActiveLayarProjectId(projectId: string): void {
  try {
    localStorage.setItem(LAYAR_ACTIVE_PROJECT_ID_KEY, projectId);
  } catch {
    // ignore storage errors
  }
}

export async function loadLayarProjectsIndex(): Promise<LayarProjectIndexItem[]> {
  const list = await loadOfflineData<LayarProjectIndexItem[]>(LAYAR_PROJECTS_INDEX_KEY);
  if (Array.isArray(list)) {
    return list.slice().sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
  }
  return [];
}

export async function saveLayarProjectIsolated<T>(
  summary: LayarProjectIndexItem,
  fullProjectState: T
): Promise<LayarProjectIndexItem[]> {
  const itemKey = getLayarProjectStorageKey(summary.id);
  await saveOfflineData(itemKey, fullProjectState);
  setActiveLayarProjectId(summary.id);

  const existing = await loadLayarProjectsIndex();
  const hasExisting = existing.some((p) => p.id === summary.id);
  const nextIndex = hasExisting
    ? existing.map((p) => (p.id === summary.id ? summary : p))
    : [summary, ...existing];
  const sorted = nextIndex.slice().sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
  await saveOfflineData(LAYAR_PROJECTS_INDEX_KEY, sorted);
  return sorted;
}

export async function loadLayarProjectIsolated<T>(projectId: string): Promise<T | null> {
  if (!projectId) return null;
  const itemKey = getLayarProjectStorageKey(projectId);
  return loadOfflineData<T>(itemKey);
}

export async function deleteLayarProjectIsolated(
  projectId: string
): Promise<LayarProjectIndexItem[]> {
  const itemKey = getLayarProjectStorageKey(projectId);
  await clearOfflineData(itemKey);
  const existing = await loadLayarProjectsIndex();
  const nextIndex = existing.filter((p) => p.id !== projectId);
  await saveOfflineData(LAYAR_PROJECTS_INDEX_KEY, nextIndex);

  const currentActive = getActiveLayarProjectId();
  if (currentActive === projectId) {
    if (nextIndex.length > 0) {
      setActiveLayarProjectId(nextIndex[0].id);
    } else {
      try {
        localStorage.removeItem(LAYAR_ACTIVE_PROJECT_ID_KEY);
      } catch {
        // ignore
      }
    }
  }
  return nextIndex;
}

export interface PejabatStorageUsageReport {
  localStorageBytes: number;
  idbTotalBytes: number;
  layarProjectsBytes: number;
  layarProjectCount: number;
  quotaBytes: number;
  usedTotalBytes: number;
  usagePercent: number;
}

export function formatStorageBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function estimatePejabatStorageUsage(): Promise<PejabatStorageUsageReport> {
  let localStorageBytes = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || '';
      const v = localStorage.getItem(k) || '';
      localStorageBytes += (k.length + v.length) * 2;
    }
  } catch {
    // ignore
  }

  let idbTotalBytes = 0;
  let layarProjectsBytes = 0;
  let layarProjectCount = 0;

  try {
    const db = await openPejabatIDB();
    if (db) {
      await new Promise<void>((resolve) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        const timer = window.setTimeout(done, 8000);
        try {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const store = tx.objectStore(IDB_STORE);
          const cursorReq = store.openCursor();
          cursorReq.onsuccess = () => {
            const cursor = cursorReq.result;
            if (!cursor) {
              window.clearTimeout(timer);
              done();
              return;
            }
            try {
              const keyStr = String(cursor.key);
              const byteLen = estimateObjectByteSize(cursor.value);
              idbTotalBytes += byteLen;
              if (
                keyStr.indexOf(LAYAR_PROJECT_ITEM_PREFIX) === 0 ||
                keyStr === 'pejabat_layar_project_autosave_v1'
              ) {
                layarProjectsBytes += byteLen;
                if (keyStr.indexOf(LAYAR_PROJECT_ITEM_PREFIX) === 0) {
                  layarProjectCount += 1;
                }
              }
            } catch {
              // ignore individual record estimation error
            }
            cursor.continue();
          };
          cursorReq.onerror = () => {
            window.clearTimeout(timer);
            done();
          };
          tx.onabort = () => {
            window.clearTimeout(timer);
            done();
          };
        } catch {
          window.clearTimeout(timer);
          done();
        }
      });
      if (db.objectStoreNames.contains(IDB_MEDIA_STORE)) {
        await new Promise<void>((resolve) => {
          let settled = false;
          const done = () => {
            if (settled) return;
            settled = true;
            resolve();
          };
          const timer = window.setTimeout(done, 8000);
          try {
            const tx = db.transaction(IDB_MEDIA_STORE, 'readonly');
            const store = tx.objectStore(IDB_MEDIA_STORE);
            const cursorReq = store.openCursor();
            cursorReq.onsuccess = () => {
              const cursor = cursorReq.result;
              if (!cursor) {
                window.clearTimeout(timer);
                done();
                return;
              }
              const entry = cursor.value;
              const sz =
                entry instanceof Blob
                  ? entry.size
                  : typeof (entry as StoredLayarMediaRecord)?.size === 'number'
                  ? (entry as StoredLayarMediaRecord).size
                  : (entry as StoredLayarMediaRecord)?.blob instanceof Blob
                  ? (entry as StoredLayarMediaRecord).blob.size
                  : 0;
              idbTotalBytes += sz;
              layarProjectsBytes += sz;
              cursor.continue();
            };
            cursorReq.onerror = () => {
              window.clearTimeout(timer);
              done();
            };
            tx.onabort = () => {
              window.clearTimeout(timer);
              done();
            };
          } catch {
            window.clearTimeout(timer);
            done();
          }
        });
      }
    }
  } catch {
    // ignore
  }

  let quotaBytes = 500 * 1024 * 1024; // fallback 500 MB
  let browserUsageBytes = 0;
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.storage &&
      typeof navigator.storage.estimate === 'function'
    ) {
      const est = await navigator.storage.estimate();
      if (est && typeof est.quota === 'number' && est.quota > 0) {
        quotaBytes = est.quota;
      }
      if (est && typeof est.usage === 'number' && est.usage > 0) {
        browserUsageBytes = est.usage;
      }
    }
  } catch {
    // ignore
  }

  const measuredBytes = Math.max(idbTotalBytes, localStorageBytes);
  const usedTotalBytes = Math.max(measuredBytes, browserUsageBytes);
  const usagePercent = Math.min(100, Math.max(0.1, (usedTotalBytes / quotaBytes) * 100));

  return {
    localStorageBytes,
    idbTotalBytes,
    layarProjectsBytes,
    layarProjectCount,
    quotaBytes,
    usedTotalBytes,
    usagePercent,
  };
}

// ============================================================================
// ISOLATED PER-MODULE LAST SAVE STATE ENGINE (Bentang, Lukis, Layar, Lembar, Surat)
// Prevents cross-module data leaks or blank/template overwrites when using "Buka yang Lalu"
// ============================================================================

export type LaunchableWorkspaceModule =
  | 'bentang'
  | 'lukis'
  | 'layar'
  | 'lembar'
  | 'surat'
  | 'pdf'
  | 'kad';

export const MODULE_LAST_SAVE_KEYS: Record<LaunchableWorkspaceModule, string> = {
  bentang: 'pejabat_isolated_last_save_bentang_v1',
  lukis: 'pejabat_isolated_last_save_lukis_v1',
  layar: 'pejabat_isolated_last_save_layar_v1',
  lembar: 'pejabat_isolated_last_save_lembar_v1',
  surat: 'pejabat_isolated_last_save_surat_v1',
  pdf: 'pejabat_isolated_last_save_pdf_v1',
  kad: 'pejabat_isolated_last_save_kad_v1',
};

export async function saveModuleIsolatedDraft<T>(
  module: LaunchableWorkspaceModule,
  work: T
): Promise<boolean> {
  const key = MODULE_LAST_SAVE_KEYS[module];
  return saveOfflineData<T>(key, work);
}

export async function loadModuleIsolatedDraft<T>(
  module: LaunchableWorkspaceModule
): Promise<T | null> {
  const key = MODULE_LAST_SAVE_KEYS[module];
  return loadOfflineData<T>(key);
}

/**
 * Stores a structured-cloneable value (such as a non-extractable Web Crypto CryptoKey)
 * directly in IndexedDB without attempting JSON.stringify / localStorage serialization.
 */
export async function saveIndexedDBObject<T>(
  key: string,
  value: T
): Promise<boolean> {
  try {
    const db = await openPejabatIDB();
    if (!db || !db.objectStoreNames.contains(IDB_STORE)) {
      return false;
    }
    return await new Promise<boolean>((resolve) => {
      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };
      const timer = window.setTimeout(() => done(false), 3000);
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(value, key);
        tx.oncomplete = () => {
          window.clearTimeout(timer);
          done(true);
        };
        tx.onerror = () => {
          window.clearTimeout(timer);
          done(false);
        };
        tx.onabort = () => {
          window.clearTimeout(timer);
          done(false);
        };
      } catch {
        window.clearTimeout(timer);
        done(false);
      }
    });
  } catch {
    return false;
  }
}

export async function loadIndexedDBObject<T>(key: string): Promise<T | null> {
  try {
    const db = await openPejabatIDB();
    if (!db || !db.objectStoreNames.contains(IDB_STORE)) {
      return null;
    }
    return await new Promise<T | null>((resolve) => {
      let settled = false;
      const done = (val: T | null) => {
        if (settled) return;
        settled = true;
        resolve(val);
      };
      const timer = window.setTimeout(() => done(null), 3000);
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => {
          window.clearTimeout(timer);
          done((req.result as T) ?? null);
        };
        req.onerror = () => {
          window.clearTimeout(timer);
          done(null);
        };
      } catch {
        window.clearTimeout(timer);
        done(null);
      }
    });
  } catch {
    return null;
  }
}



