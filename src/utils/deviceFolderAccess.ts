import { loadIndexedDBObject, saveIndexedDBObject } from './offlineStorage';
import {
  PejabatFileValidationContext,
  getSafeFileExtension,
  validatePejabatFileForContext,
} from './pejabatFileSecurity';

const DEVICE_FOLDER_HANDLE_IDB_KEY = 'pejabat_connected_device_folder_handle_v1';
const DEVICE_FOLDER_META_LS_KEY = 'pejabat_connected_device_folder_meta_v1';
const DEVICE_FOLDER_CHANGE_EVENT = 'pejabat:device-folder-change';

export interface FileSystemPermissionDescriptorLike {
  mode?: 'read' | 'readwrite';
}

export interface FileSystemWritableFileStreamLike {
  write: (data: Blob | BufferSource | string) => Promise<void>;
  close: () => Promise<void>;
}

export interface FileSystemFileHandleLike {
  kind: 'file';
  name: string;
  getFile: () => Promise<File>;
  createWritable?: (options?: {
    keepExistingData?: boolean;
  }) => Promise<FileSystemWritableFileStreamLike>;
}

export interface FileSystemDirectoryHandleLike {
  kind: 'directory';
  name: string;
  values: () => AsyncIterable<
    FileSystemFileHandleLike | FileSystemDirectoryHandleLike
  >;
  getFileHandle: (
    name: string,
    options?: { create?: boolean }
  ) => Promise<FileSystemFileHandleLike>;
  queryPermission?: (
    descriptor?: FileSystemPermissionDescriptorLike
  ) => Promise<'granted' | 'denied' | 'prompt'>;
  requestPermission?: (
    descriptor?: FileSystemPermissionDescriptorLike
  ) => Promise<'granted' | 'denied' | 'prompt'>;
}

export interface ConnectedDeviceFolderInfo {
  folderName: string;
  source: 'fsa' | 'webkitdirectory';
  mode: 'read' | 'readwrite';
  connectedAt: string;
  fileCount?: number;
}

export interface DeviceFolderEntry {
  id: string;
  name: string;
  relativePath: string;
  ext: string;
  size: number;
  lastModified: number;
  mimeType: string;
  file?: File;
  handle?: FileSystemFileHandleLike;
}

let sessionDirectoryHandle: FileSystemDirectoryHandleLike | null = null;
let sessionWebkitFiles: DeviceFolderEntry[] = [];

function notifyDeviceFolderChange(): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent(DEVICE_FOLDER_CHANGE_EVENT));
  } catch {
    // ignore
  }
}

export function subscribeDeviceFolderChange(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => cb();
  window.addEventListener(DEVICE_FOLDER_CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener(DEVICE_FOLDER_CHANGE_EVENT, handler);
  };
}

export function isDirectoryPickerSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as {
    showDirectoryPicker?: unknown;
  };
  return typeof w.showDirectoryPicker === 'function';
}

export function isWebkitDirectorySupported(): boolean {
  if (typeof document === 'undefined') return false;
  const input = document.createElement('input');
  return 'webkitdirectory' in input;
}

export function getConnectedFolderInfo(): ConnectedDeviceFolderInfo | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(DEVICE_FOLDER_META_LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConnectedDeviceFolderInfo>;
    if (!parsed || typeof parsed.folderName !== 'string' || !parsed.folderName) {
      return null;
    }
    return {
      folderName: parsed.folderName,
      source: parsed.source === 'webkitdirectory' ? 'webkitdirectory' : 'fsa',
      mode: parsed.mode === 'readwrite' ? 'readwrite' : 'read',
      connectedAt:
        typeof parsed.connectedAt === 'string'
          ? parsed.connectedAt
          : new Date().toISOString(),
      fileCount:
        typeof parsed.fileCount === 'number' ? parsed.fileCount : undefined,
    };
  } catch {
    return null;
  }
}

function saveConnectedFolderInfo(info: ConnectedDeviceFolderInfo | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!info) {
      localStorage.removeItem(DEVICE_FOLDER_META_LS_KEY);
    } else {
      localStorage.setItem(DEVICE_FOLDER_META_LS_KEY, JSON.stringify(info));
    }
  } catch {
    // ignore storage errors
  }
  notifyDeviceFolderChange();
}

async function getActiveDirectoryHandle(): Promise<FileSystemDirectoryHandleLike | null> {
  if (sessionDirectoryHandle) {
    return sessionDirectoryHandle;
  }
  const stored = await loadIndexedDBObject<FileSystemDirectoryHandleLike>(
    DEVICE_FOLDER_HANDLE_IDB_KEY
  );
  if (stored && stored.kind === 'directory') {
    sessionDirectoryHandle = stored;
    return stored;
  }
  return null;
}

export async function verifyOrRequestFolderAccessPermission(
  mode: 'read' | 'readwrite' = 'readwrite',
  allowPrompt = true
): Promise<boolean> {
  const handle = await getActiveDirectoryHandle();
  if (!handle) return false;
  try {
    if (typeof handle.queryPermission === 'function') {
      const state = await handle.queryPermission({ mode });
      if (state === 'granted') return true;
    }
    if (allowPrompt && typeof handle.requestPermission === 'function') {
      const next = await handle.requestPermission({ mode });
      return next === 'granted';
    }
    return !handle.queryPermission;
  } catch {
    return false;
  }
}

export async function connectDeviceFolderWithPicker(): Promise<{
  ok: boolean;
  cancelled?: boolean;
  fallbackRequired?: boolean;
  info?: ConnectedDeviceFolderInfo;
  error?: string;
}> {
  if (!isDirectoryPickerSupported()) {
    return { ok: false, fallbackRequired: true };
  }

  const w = window as unknown as {
    showDirectoryPicker: (options?: {
      id?: string;
      mode?: 'read' | 'readwrite';
      startIn?: string;
    }) => Promise<FileSystemDirectoryHandleLike>;
  };

  let handle: FileSystemDirectoryHandleLike | null = null;
  let grantedMode: 'read' | 'readwrite' = 'readwrite';

  try {
    handle = await w.showDirectoryPicker({
      id: 'pejabat_device_folder',
      mode: 'readwrite',
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { ok: false, cancelled: true };
    }
    // Some browsers disallow 'readwrite' or block showDirectoryPicker in cross-origin iframes
    try {
      handle = await w.showDirectoryPicker({
        id: 'pejabat_device_folder',
        mode: 'read',
      });
      grantedMode = 'read';
    } catch (err2) {
      if (err2 instanceof DOMException && err2.name === 'AbortError') {
        return { ok: false, cancelled: true };
      }
      return {
        ok: false,
        fallbackRequired: true,
        error:
          err2 instanceof Error
            ? err2.message
            : 'Pemilih folder sistem disekat dalam konteks pelayar ini.',
      };
    }
  }

  if (!handle) {
    return { ok: false, cancelled: true };
  }

  sessionDirectoryHandle = handle;
  sessionWebkitFiles = [];
  await saveIndexedDBObject(DEVICE_FOLDER_HANDLE_IDB_KEY, handle);

  const info: ConnectedDeviceFolderInfo = {
    folderName: handle.name || 'Folder Peranti',
    source: 'fsa',
    mode: grantedMode,
    connectedAt: new Date().toISOString(),
  };
  saveConnectedFolderInfo(info);

  return { ok: true, info };
}

export function registerWebkitDirectoryFiles(
  fileList: FileList | File[],
  context: PejabatFileValidationContext = 'laci'
): ConnectedDeviceFolderInfo | null {
  const arr = Array.from(fileList || []);
  if (arr.length === 0) return null;

  const firstRelPath = (arr[0] as File & { webkitRelativePath?: string })
    .webkitRelativePath;
  const folderName =
    (firstRelPath && firstRelPath.split('/')[0]) || 'Folder Peranti';

  const entries: DeviceFolderEntry[] = [];
  for (let i = 0; i < arr.length && entries.length < 300; i++) {
    const file = arr[i];
    const check = validatePejabatFileForContext(file, context);
    if (!check.valid) continue;
    const relPath =
      (file as File & { webkitRelativePath?: string }).webkitRelativePath ||
      file.name;
    entries.push({
      id: `wk-${i}-${file.name}-${file.lastModified}`,
      name: file.name,
      relativePath: relPath,
      ext: check.ext,
      size: file.size,
      lastModified: file.lastModified,
      mimeType: file.type || '',
      file,
    });
  }

  sessionDirectoryHandle = null;
  sessionWebkitFiles = entries;

  const info: ConnectedDeviceFolderInfo = {
    folderName,
    source: 'webkitdirectory',
    mode: 'read',
    connectedAt: new Date().toISOString(),
    fileCount: entries.length,
  };
  saveConnectedFolderInfo(info);
  return info;
}

export async function disconnectDeviceFolder(): Promise<void> {
  sessionDirectoryHandle = null;
  sessionWebkitFiles = [];
  await saveIndexedDBObject(DEVICE_FOLDER_HANDLE_IDB_KEY, null);
  saveConnectedFolderInfo(null);
}

async function scanDirectoryHandleRecursive(
  dirHandle: FileSystemDirectoryHandleLike,
  prefix: string,
  depth: number,
  maxDepth: number,
  maxEntries: number,
  context: PejabatFileValidationContext,
  out: DeviceFolderEntry[]
): Promise<void> {
  if (depth > maxDepth || out.length >= maxEntries) return;

  for await (const entry of dirHandle.values()) {
    if (out.length >= maxEntries) break;
    if (!entry || !entry.name || entry.name.startsWith('.')) continue;

    const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.kind === 'directory') {
      await scanDirectoryHandleRecursive(
        entry,
        relPath,
        depth + 1,
        maxDepth,
        maxEntries,
        context,
        out
      );
      continue;
    }

    const ext = getSafeFileExtension(entry.name);
    const check = validatePejabatFileForContext(
      { name: entry.name, type: '' },
      context
    );
    if (!check.valid) continue;

    try {
      const file = await entry.getFile();
      out.push({
        id: `fsa-${relPath}-${file.lastModified}`,
        name: entry.name,
        relativePath: relPath,
        ext,
        size: file.size,
        lastModified: file.lastModified,
        mimeType: file.type || '',
        file,
        handle: entry,
      });
    } catch {
      out.push({
        id: `fsa-${relPath}`,
        name: entry.name,
        relativePath: relPath,
        ext,
        size: 0,
        lastModified: 0,
        mimeType: '',
        handle: entry,
      });
    }
  }
}

export async function listConnectedDeviceFolderFiles(
  context: PejabatFileValidationContext = 'laci',
  options?: { allowPermissionPrompt?: boolean }
): Promise<{
  ok: boolean;
  needsPermission?: boolean;
  info: ConnectedDeviceFolderInfo | null;
  entries: DeviceFolderEntry[];
}> {
  const info = getConnectedFolderInfo();

  // Session webkitdirectory cache
  if (sessionWebkitFiles.length > 0) {
    const filtered = sessionWebkitFiles.filter(
      (entry) => validatePejabatFileForContext({ name: entry.name, type: entry.mimeType }, context).valid
    );
    return {
      ok: true,
      info: info || {
        folderName: 'Folder Peranti',
        source: 'webkitdirectory',
        mode: 'read',
        connectedAt: new Date().toISOString(),
        fileCount: filtered.length,
      },
      entries: filtered,
    };
  }

  const handle = await getActiveDirectoryHandle();
  if (!handle) {
    return { ok: false, info, entries: [] };
  }

  const hasRead = await verifyOrRequestFolderAccessPermission(
    'read',
    Boolean(options?.allowPermissionPrompt)
  );
  if (!hasRead) {
    return {
      ok: false,
      needsPermission: true,
      info: info || {
        folderName: handle.name || 'Folder Peranti',
        source: 'fsa',
        mode: 'read',
        connectedAt: new Date().toISOString(),
      },
      entries: [],
    };
  }

  const entries: DeviceFolderEntry[] = [];
  try {
    await scanDirectoryHandleRecursive(handle, '', 0, 2, 300, context, entries);
    entries.sort((a, b) => b.lastModified - a.lastModified || a.name.localeCompare(b.name));
    const nextInfo: ConnectedDeviceFolderInfo = {
      folderName: handle.name || info?.folderName || 'Folder Peranti',
      source: 'fsa',
      mode: info?.mode || 'readwrite',
      connectedAt: info?.connectedAt || new Date().toISOString(),
      fileCount: entries.length,
    };
    saveConnectedFolderInfo(nextInfo);
    return { ok: true, info: nextInfo, entries };
  } catch {
    return { ok: false, needsPermission: true, info, entries: [] };
  }
}

export async function readDeviceFolderEntryFile(
  entry: DeviceFolderEntry
): Promise<File | null> {
  if (entry.file) return entry.file;
  if (entry.handle) {
    try {
      return await entry.handle.getFile();
    } catch {
      return null;
    }
  }
  return null;
}

export async function saveBlobToConnectedDeviceFolder(
  blob: Blob,
  fileName: string
): Promise<{ saved: boolean; folderName?: string; reason?: string }> {
  if (!blob || blob.size === 0 || !fileName) {
    return { saved: false, reason: 'Fail kosong atau nama tidak sah.' };
  }

  const handle = await getActiveDirectoryHandle();
  if (!handle) {
    return { saved: false, reason: 'Tiada folder peranti disambungkan.' };
  }

  try {
    // Check readwrite permission WITHOUT throwing when user gesture expired during long export
    if (typeof handle.queryPermission === 'function') {
      const state = await handle.queryPermission({ mode: 'readwrite' });
      if (state !== 'granted') {
        if (typeof handle.requestPermission === 'function') {
          const req = await handle.requestPermission({ mode: 'readwrite' });
          if (req !== 'granted') {
            return { saved: false, reason: 'Kebenaran tulis folder belum diluluskan.' };
          }
        } else {
          return { saved: false, reason: 'Kebenaran tulis folder tiada.' };
        }
      }
    }

    const cleanName = fileName.replace(/[\\/:*?"<>|]+/g, '_');
    const fileHandle = await handle.getFileHandle(cleanName, { create: true });
    if (typeof fileHandle.createWritable !== 'function') {
      return { saved: false, reason: 'Pelayar tidak menyokong penulisan fail terus.' };
    }
    const writable = await fileHandle.createWritable();
    await writable.write(blob);
    await writable.close();
    return { saved: true, folderName: handle.name || 'Folder Peranti' };
  } catch (err) {
    return {
      saved: false,
      reason:
        err instanceof Error ? err.message : 'Gagal menulis ke folder peranti.',
    };
  }
}
