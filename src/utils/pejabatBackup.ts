import {
  INITIAL_USER_PROFILE,
  MemoTask,
  SavedBentangWork,
  SavedKadJemputanWork,
  SavedLayarWork,
  SavedLembarWork,
  SavedLukisWork,
  SavedPdfWork,
  SavedSuratWork,
  SavedWork,
  TextScaleOption,
  UserProfile,
} from '../types/pejabat';
import { PejabatPermissionsState } from '../components/MandatoryPermissionsGate';
import {
  LAYAR_PROJECTS_INDEX_KEY,
  LayarProjectIndexItem,
  MODULE_LAST_SAVE_KEYS,
  getActiveLayarProjectId,
  getLayarProjectStorageKey,
  loadLayarProjectIsolated,
  loadLayarProjectsIndex,
  loadOfflineData,
  saveOfflineData,
  setActiveLayarProjectId,
} from './offlineStorage';
import { triggerReliableBlobDownload } from './fileOperations';

export const PEJABAT_BACKUP_SUITE_ID = 'pejabat' as const;
export const PEJABAT_BACKUP_VERSION = 3;

export const PEJABAT_STORAGE_KEYS_MAP = {
  WORKS: 'pejabat_my_saved_works_v1',
  MEMOS: 'pejabat_my_memo_tasks_v1',
  PROFILE: 'pejabat_my_user_profile_v1',
  FIRED_NOTIFS: 'pejabat_my_fired_notifs_v1',
  PERMISSIONS: 'pejabat_my_mandatory_permissions_v1',
  TEXT_SCALE: 'pejabat_my_text_scale_v1',
  ACTIVE_DRAFTS: 'pejabat_my_active_drafts_v1',
  LAST_BACKUP_META: 'pejabat_last_backup_meta_v1',
  CUSTOM_TEMPLATES: 'pejabat_custom_templates_v2',
  CUSTOM_UNSUR: 'pejabat_custom_unsur_assets_v2',
  RESIZE_PRESETS: 'pejabat_resize_presets_v1',
  LAYAR_AUTOSAVE: 'pejabat_layar_project_autosave_v1',
  PROFILE_SESSION: 'pejabat_profile_session_v1',
} as const;

export interface PejabatProfileSummary {
  fullName?: string;
  roleTitle?: string;
  organization?: string;
}

export interface PejabatActiveDraftsBundle {
  lembar: SavedLembarWork;
  surat: SavedSuratWork;
  bentang: SavedBentangWork;
  lukis: SavedLukisWork;
  pdf: SavedPdfWork;
  kad?: SavedKadJemputanWork;
}

export interface PejabatBackupPayload {
  laci: {
    savedWorks: SavedWork[];
  };
  kalendar?: {
    memoTasks: MemoTask[];
    firedNotificationKeys: string[];
  };
  lembar?: {
    activeDraft: SavedLembarWork | null;
    isolatedLastSave: SavedLembarWork | null;
  };
  surat?: {
    activeDraft: SavedSuratWork | null;
    isolatedLastSave: SavedSuratWork | null;
  };
  bentang?: {
    activeDraft: SavedBentangWork | null;
    isolatedLastSave: SavedBentangWork | null;
  };
  lukis?: {
    activeDraft: SavedLukisWork | null;
    isolatedLastSave: SavedLukisWork | null;
    customResizePresets: unknown[] | null;
  };
  layar?: {
    activeProjectId: string | null;
    projectsIndex: LayarProjectIndexItem[];
    projectStates: Record<string, unknown>;
    autosaveDraft: unknown | null;
    isolatedLastSave: SavedLayarWork | null;
  };
  pdf?: {
    activeDraft: SavedPdfWork | null;
    isolatedLastSave: SavedPdfWork | null;
  };
  tetapan: {
    userProfile: UserProfile;
    textScale: TextScaleOption;
    permissions?: PejabatPermissionsState;
  };
  templat?: {
    customTemplates: unknown[];
    customUnsurAssets: unknown[];
  };
}

/** Legacy optional metadata retained ONLY for verifying checksums of older v1/v2 .json backups */
interface LegacyBackupSecurityCore {
  algorithm: string;
  iterations: number;
  salt: string;
  identityId: string;
  profileId: string;
  keyVerifier: string;
}

export interface PejabatBackupDocument {
  suite: typeof PEJABAT_BACKUP_SUITE_ID;
  version: number | string;
  exportedAt: string;
  /** Optional for backward compatibility with older .json files; omitted in new backups */
  profileId?: string;
  profileSummary?: PejabatProfileSummary;
  /** Legacy field accepted on old .json files only; never generated on new backups */
  security?: LegacyBackupSecurityCore & Record<string, unknown>;
  payload: PejabatBackupPayload;
  checksum: string;
}

export interface PejabatBackupRecordMeta {
  profileLabel: string;
  lastFileName: string;
  lastExportedAt: string;
  lastChecksum: string;
  payloadHash: string;
  mode: 'manual' | 'auto' | 'import';
  worksCount: number;
  memosCount: number;
}

export interface PejabatReferenceBackupInfo {
  fileName: string;
  exportedAt: string;
  checksum: string;
  payloadHash?: string;
  profileSummary?: PejabatProfileSummary;
}

export interface PejabatRestoredLiveState {
  savedWorks: SavedWork[];
  memoTasks: MemoTask[];
  firedNotificationKeys: string[];
  userProfile: UserProfile;
  textScale: TextScaleOption;
  permissions?: PejabatPermissionsState;
  activeDrafts: Partial<PejabatActiveDraftsBundle>;
  mode: 'replace' | 'merge';
}

export interface PejabatBackupValidationSuccess {
  ok: true;
  document: PejabatBackupDocument;
  fileName: string;
  fileSizeBytes: number;
}

export interface PejabatBackupValidationError {
  ok: false;
  errorCode: 'json_syntax' | 'invalid_structure' | 'checksum_mismatch' | 'read_error';
  title: string;
  detail: string;
}

export type PejabatBackupValidationResult =
  | PejabatBackupValidationSuccess
  | PejabatBackupValidationError;

const VALID_WORK_TYPES = new Set<string>([
  'lembar',
  'surat',
  'bentang',
  'lukis',
  'layar',
  'pdf',
]);

const VALID_TEXT_SCALES = new Set<string>(['Asal', '+1', '+2', '+3', '+4']);

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

// ============================================================================
// NO-OP PROFILE ID HELPERS (ID PROFIL SANDARAN ABOLISHED)
// ============================================================================

export function ensurePersistentProfileId(_profile?: Partial<UserProfile> | null): string {
  return '';
}

export async function hydratePersistentProfileId(): Promise<string> {
  return '';
}

export function isBackupProfileComplete(_profile?: Partial<UserProfile> | null): boolean {
  return true;
}

export function stripLegacyAuthFields(profile?: Partial<UserProfile> | null): UserProfile {
  return {
    ...INITIAL_USER_PROFILE,
    ...(profile || {}),
    profileId: '',
    backupAuthSalt: undefined,
    backupAuthIterations: undefined,
    backupKeyVerifier: undefined,
    backupProfileConfiguredAt: undefined,
  };
}

export function buildProfileLabelSummary(
  profile?: Partial<UserProfile> | null
): PejabatProfileSummary {
  const summary: PejabatProfileSummary = {};
  if (profile?.fullName && profile.fullName.trim()) {
    summary.fullName = profile.fullName.trim();
  }
  if (profile?.roleTitle && profile.roleTitle.trim()) {
    summary.roleTitle = profile.roleTitle.trim();
  }
  if (profile?.organization && profile.organization.trim()) {
    summary.organization = profile.organization.trim();
  }
  return summary;
}

export function formatProfileLabel(
  summary?: PejabatProfileSummary | Partial<UserProfile> | null
): string {
  const name = summary?.fullName?.trim();
  return name || 'Pejabat';
}

// ============================================================================
// UNIQUE FILENAME GENERATOR: pejabatDDMMYYxxxxx.json
// ============================================================================

export function generatePejabatBackupFilename(now: Date = new Date()): string {
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yy = String(now.getFullYear()).slice(-2);
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';

  let rand5 = '';
  try {
    if (
      typeof window !== 'undefined' &&
      window.crypto &&
      typeof window.crypto.getRandomValues === 'function'
    ) {
      const buf = new Uint8Array(5);
      window.crypto.getRandomValues(buf);
      for (let i = 0; i < 5; i++) {
        rand5 += alphabet.charAt(buf[i] % alphabet.length);
      }
    }
  } catch {
    // fallback below
  }
  if (rand5.length !== 5) {
    rand5 = '';
    for (let i = 0; i < 5; i++) {
      rand5 += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    }
  }
  return `pejabat${dd}${mm}${yy}${rand5}.json`;
}

// ============================================================================
// CANONICAL JSON + SHA-256 INTEGRITY CHECKSUM (NO PASSWORDS)
// ============================================================================

export function canonicalJsonStringify(value: unknown): string {
  if (value === null) return 'null';
  const t = typeof value;
  if (t === 'boolean') return value ? 'true' : 'false';
  if (t === 'number') {
    return Number.isFinite(value as number) ? String(value) : 'null';
  }
  if (t === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) {
    const parts: string[] = [];
    for (let i = 0; i < value.length; i++) {
      const el = value[i];
      if (
        el === undefined ||
        typeof el === 'function' ||
        typeof el === 'symbol'
      ) {
        parts.push('null');
      } else {
        parts.push(canonicalJsonStringify(el));
      }
    }
    return `[${parts.join(',')}]`;
  }
  if (t === 'object') {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj).sort();
    const parts: string[] = [];
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const v = obj[k];
      if (
        v === undefined ||
        typeof v === 'function' ||
        typeof v === 'symbol'
      ) {
        continue;
      }
      parts.push(`${JSON.stringify(k)}:${canonicalJsonStringify(v)}`);
    }
    return `{${parts.join(',')}}`;
  }
  return 'null';
}

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function encodeUtf8Bytes(str: string): Uint8Array {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str);
  }
  const encoded = unescape(encodeURIComponent(str));
  const out = new Uint8Array(encoded.length);
  for (let i = 0; i < encoded.length; i++) {
    out[i] = encoded.charCodeAt(i);
  }
  return out;
}

function bytesToHex(bytes: Uint8Array): string {
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

function constantTimeEqualHex(a: string, b: string): boolean {
  const x = (a || '').trim().toLowerCase();
  const y = (b || '').trim().toLowerCase();
  if (!x || x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) {
    diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  }
  return diff === 0;
}

function sha256PureJsBytes(data: Uint8Array): Uint8Array {
  const len = data.length;
  const bitLenHi = Math.floor((len * 8) / 0x100000000);
  const bitLenLo = (len * 8) >>> 0;

  const totalBlocks = Math.ceil((len + 9) / 64);
  const padded = new Uint8Array(totalBlocks * 64);
  padded.set(data, 0);
  padded[len] = 0x80;
  const dv = new DataView(padded.buffer);
  dv.setUint32(padded.length - 8, bitLenHi, false);
  dv.setUint32(padded.length - 4, bitLenLo, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < padded.length; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = dv.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
      const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outDv = new DataView(out.buffer);
  outDv.setUint32(0, h0, false);
  outDv.setUint32(4, h1, false);
  outDv.setUint32(8, h2, false);
  outDv.setUint32(12, h3, false);
  outDv.setUint32(16, h4, false);
  outDv.setUint32(20, h5, false);
  outDv.setUint32(24, h6, false);
  outDv.setUint32(28, h7, false);
  return out;
}

function copyToStandaloneBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export async function computeSha256Hex(text: string): Promise<string> {
  const bytes = encodeUtf8Bytes(text);
  try {
    if (
      typeof window !== 'undefined' &&
      window.crypto &&
      window.crypto.subtle &&
      typeof window.crypto.subtle.digest === 'function'
    ) {
      const digest = await window.crypto.subtle.digest(
        'SHA-256',
        copyToStandaloneBuffer(bytes)
      );
      return bytesToHex(new Uint8Array(digest));
    }
  } catch {
    // Fallback cleanly to deterministic pure-JS SHA-256
  }
  return bytesToHex(sha256PureJsBytes(bytes));
}

export async function computePejabatBackupChecksum(envelope: {
  suite: string;
  version: number | string;
  exportedAt: string;
  profileId?: string;
  securityCore?: LegacyBackupSecurityCore;
  payload: PejabatBackupPayload;
}): Promise<string> {
  const obj: Record<string, unknown> = {
    suite: envelope.suite,
    version: envelope.version,
    exportedAt: envelope.exportedAt,
    payload: envelope.payload,
  };
  if (typeof envelope.profileId === 'string' && envelope.profileId.length > 0) {
    obj.profileId = envelope.profileId;
  }
  if (envelope.securityCore) {
    obj.securityCore = envelope.securityCore;
  }
  return computeSha256Hex(canonicalJsonStringify(obj));
}

// ============================================================================
// COLLECT ALL PEJABAT MODULE DATA & BUILD BACKUP (NO PASSWORD, NO ID)
// ============================================================================

export interface CollectBackupInput {
  savedWorks: SavedWork[];
  memoTasks: MemoTask[];
  userProfile: UserProfile;
  textScale?: TextScaleOption;
  permissions?: PejabatPermissionsState;
  activeDrafts?: Partial<PejabatActiveDraftsBundle>;
}

function safeReadLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function buildPejabatBackup(
  input: CollectBackupInput
): Promise<{
  document: PejabatBackupDocument;
  fileName: string;
  payloadHash: string;
}> {
  const cleanProfile = stripLegacyAuthFields(input.userProfile);

  const [
    idbDrafts,
    isolatedLembar,
    isolatedSurat,
    isolatedBentang,
    isolatedLukis,
    isolatedLayar,
    isolatedPdf,
    layarIndex,
    layarAutosave,
  ] = await Promise.all([
    loadOfflineData<Partial<PejabatActiveDraftsBundle>>(
      PEJABAT_STORAGE_KEYS_MAP.ACTIVE_DRAFTS
    ),
    loadOfflineData<SavedLembarWork>(MODULE_LAST_SAVE_KEYS.lembar),
    loadOfflineData<SavedSuratWork>(MODULE_LAST_SAVE_KEYS.surat),
    loadOfflineData<SavedBentangWork>(MODULE_LAST_SAVE_KEYS.bentang),
    loadOfflineData<SavedLukisWork>(MODULE_LAST_SAVE_KEYS.lukis),
    loadOfflineData<SavedLayarWork>(MODULE_LAST_SAVE_KEYS.layar),
    loadOfflineData<SavedPdfWork>(MODULE_LAST_SAVE_KEYS.pdf),
    loadLayarProjectsIndex(),
    loadOfflineData<unknown>(PEJABAT_STORAGE_KEYS_MAP.LAYAR_AUTOSAVE),
  ]);

  const layarProjectStates: Record<string, unknown> = {};
  for (let i = 0; i < layarIndex.length; i++) {
    const item = layarIndex[i];
    if (!item || !item.id) continue;
    const state = await loadLayarProjectIsolated<unknown>(item.id);
    if (state !== null && state !== undefined) {
      layarProjectStates[item.id] = state;
    }
  }

  const firedNotificationKeys = safeReadLocalJson<string[]>(
    PEJABAT_STORAGE_KEYS_MAP.FIRED_NOTIFS,
    []
  );
  const customTemplates = safeReadLocalJson<unknown[]>(
    PEJABAT_STORAGE_KEYS_MAP.CUSTOM_TEMPLATES,
    []
  );
  const customUnsurAssets = safeReadLocalJson<unknown[]>(
    PEJABAT_STORAGE_KEYS_MAP.CUSTOM_UNSUR,
    []
  );
  const customResizePresets = safeReadLocalJson<unknown[] | null>(
    PEJABAT_STORAGE_KEYS_MAP.RESIZE_PRESETS,
    null
  );

  let resolvedTextScale: TextScaleOption = input.textScale || 'Asal';
  if (!input.textScale) {
    try {
      const rawScale = localStorage.getItem(PEJABAT_STORAGE_KEYS_MAP.TEXT_SCALE);
      if (rawScale && VALID_TEXT_SCALES.has(rawScale)) {
        resolvedTextScale = rawScale as TextScaleOption;
      }
    } catch {
      // ignore
    }
  }

  const resolvedPermissions =
    input.permissions ||
    safeReadLocalJson<PejabatPermissionsState | undefined>(
      PEJABAT_STORAGE_KEYS_MAP.PERMISSIONS,
      undefined
    );

  const payload: PejabatBackupPayload = {
    laci: {
      savedWorks: Array.isArray(input.savedWorks) ? input.savedWorks : [],
    },
    kalendar: {
      memoTasks: Array.isArray(input.memoTasks) ? input.memoTasks : [],
      firedNotificationKeys: Array.isArray(firedNotificationKeys)
        ? firedNotificationKeys
        : [],
    },
    lembar: {
      activeDraft: input.activeDrafts?.lembar || idbDrafts?.lembar || null,
      isolatedLastSave: isolatedLembar || null,
    },
    surat: {
      activeDraft: input.activeDrafts?.surat || idbDrafts?.surat || null,
      isolatedLastSave: isolatedSurat || null,
    },
    bentang: {
      activeDraft: input.activeDrafts?.bentang || idbDrafts?.bentang || null,
      isolatedLastSave: isolatedBentang || null,
    },
    lukis: {
      activeDraft: input.activeDrafts?.lukis || idbDrafts?.lukis || null,
      isolatedLastSave: isolatedLukis || null,
      customResizePresets: Array.isArray(customResizePresets)
        ? customResizePresets
        : null,
    },
    layar: {
      activeProjectId: getActiveLayarProjectId(),
      projectsIndex: Array.isArray(layarIndex) ? layarIndex : [],
      projectStates: layarProjectStates,
      autosaveDraft: layarAutosave ?? null,
      isolatedLastSave: isolatedLayar || null,
    },
    pdf: {
      activeDraft: input.activeDrafts?.pdf || idbDrafts?.pdf || null,
      isolatedLastSave: isolatedPdf || null,
    },
    tetapan: {
      userProfile: cleanProfile,
      textScale: resolvedTextScale,
      permissions: resolvedPermissions,
    },
    templat: {
      customTemplates: Array.isArray(customTemplates) ? customTemplates : [],
      customUnsurAssets: Array.isArray(customUnsurAssets)
        ? customUnsurAssets
        : [],
    },
  };

  const normalizedPayload = JSON.parse(
    JSON.stringify(payload)
  ) as PejabatBackupPayload;
  const exportedAt = new Date().toISOString();
  const profileSummary = buildProfileLabelSummary(cleanProfile);

  const [checksum, payloadHash] = await Promise.all([
    computePejabatBackupChecksum({
      suite: PEJABAT_BACKUP_SUITE_ID,
      version: PEJABAT_BACKUP_VERSION,
      exportedAt,
      payload: normalizedPayload,
    }),
    computeSha256Hex(canonicalJsonStringify(normalizedPayload)),
  ]);

  const doc: PejabatBackupDocument = {
    suite: PEJABAT_BACKUP_SUITE_ID,
    version: PEJABAT_BACKUP_VERSION,
    exportedAt,
    ...(Object.keys(profileSummary).length > 0 ? { profileSummary } : {}),
    payload: normalizedPayload,
    checksum,
  };

  return {
    document: doc,
    fileName: generatePejabatBackupFilename(new Date()),
    payloadHash,
  };
}

// ============================================================================
// LAST BACKUP METADATA PERSISTENCE
// ============================================================================

export async function loadLastBackupMeta(): Promise<PejabatBackupRecordMeta | null> {
  try {
    const idbVal = await loadOfflineData<PejabatBackupRecordMeta>(
      PEJABAT_STORAGE_KEYS_MAP.LAST_BACKUP_META
    );
    if (idbVal && typeof idbVal.lastFileName === 'string') {
      return idbVal;
    }
  } catch {
    // fallback to localStorage
  }
  const localVal = safeReadLocalJson<PejabatBackupRecordMeta | null>(
    PEJABAT_STORAGE_KEYS_MAP.LAST_BACKUP_META,
    null
  );
  return localVal && typeof localVal.lastFileName === 'string' ? localVal : null;
}

export async function saveBackupMetaRecord(
  meta: PejabatBackupRecordMeta
): Promise<void> {
  await saveOfflineData(PEJABAT_STORAGE_KEYS_MAP.LAST_BACKUP_META, meta);
}

// ============================================================================
// EXPORT ALL & AUTO BACKUP ACTIONS (ZERO PASSWORD, ZERO ID REQUIRED)
// ============================================================================

export async function exportFullPejabatBackupToDevice(
  input: CollectBackupInput
): Promise<{
  fileName: string;
  document: PejabatBackupDocument;
  meta: PejabatBackupRecordMeta;
}> {
  const { document, fileName, payloadHash } = await buildPejabatBackup(input);
  const jsonText = JSON.stringify(document, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  triggerReliableBlobDownload(blob, fileName, 20000);

  const meta: PejabatBackupRecordMeta = {
    profileLabel: formatProfileLabel(document.profileSummary),
    lastFileName: fileName,
    lastExportedAt: document.exportedAt,
    lastChecksum: document.checksum,
    payloadHash,
    mode: 'manual',
    worksCount: document.payload.laci.savedWorks.length,
    memosCount: document.payload.kalendar?.memoTasks?.length || 0,
  };
  await saveBackupMetaRecord(meta);
  return { fileName, document, meta };
}

export async function runAutoPejabatBackup(
  input: CollectBackupInput,
  linkedReference?: PejabatReferenceBackupInfo | null
): Promise<{
  matched: boolean;
  sameContentHash: boolean;
  fileName: string;
  document: PejabatBackupDocument;
  meta: PejabatBackupRecordMeta;
  statusMessage: string;
}> {
  const [lastMeta, built] = await Promise.all([
    loadLastBackupMeta(),
    buildPejabatBackup(input),
  ]);

  const { document, fileName, payloadHash } = built;
  const hasPrevious = Boolean(linkedReference || lastMeta);
  const sameContentHash = Boolean(
    (linkedReference?.payloadHash && linkedReference.payloadHash === payloadHash) ||
      (lastMeta && lastMeta.payloadHash === payloadHash)
  );

  const jsonText = JSON.stringify(document, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  triggerReliableBlobDownload(blob, fileName, 20000);

  const meta: PejabatBackupRecordMeta = {
    profileLabel: formatProfileLabel(document.profileSummary),
    lastFileName: fileName,
    lastExportedAt: document.exportedAt,
    lastChecksum: document.checksum,
    payloadHash,
    mode: 'auto',
    worksCount: document.payload.laci.savedWorks.length,
    memosCount: document.payload.kalendar?.memoTasks?.length || 0,
  };
  await saveBackupMetaRecord(meta);

  let statusMessage = '';
  if (linkedReference) {
    statusMessage = `Sandaran kemas kini baharu "${fileName}" telah dijana dan dimuat turun berdasarkan fail rujukan "${linkedReference.fileName}".`;
  } else if (lastMeta) {
    statusMessage = sameContentHash
      ? `Sandaran Auto "${fileName}" telah dimuat turun (kandungan sama dengan rekod terakhir).`
      : `Kemas kini data terkini berjaya dijana sebagai "${fileName}" dan dimuat turun.`;
  } else {
    statusMessage = `Sandaran Auto baharu "${fileName}" telah dicipta dan dimuat turun ke peranti.`;
  }

  return {
    matched: hasPrevious,
    sameContentHash,
    fileName,
    document,
    meta,
    statusMessage,
  };
}

// ============================================================================
// SAFE FILE READING + JSON STRUCTURE & SHA-256 CHECKSUM VALIDATION (NO PASSWORD)
// ============================================================================

async function readFileAsUtf8Text(file: File): Promise<string> {
  if (typeof file.text === 'function') {
    return file.text();
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Gagal membaca fail sandaran.'));
    reader.readAsText(file, 'utf-8');
  });
}

const TAMPERED_BACKUP_WARNING_TITLE =
  'Fail sandaran ini rosak atau tidak sah (struktur/checksum tidak sepadan). Import dibatalkan tanpa mengubah data sedia ada.';

function validateBackupStructure(rawObj: unknown): string | null {
  if (!isPlainObject(rawObj)) {
    return 'Akar fail JSON bukan objek sandaran yang sah.';
  }
  if (rawObj.suite !== PEJABAT_BACKUP_SUITE_ID) {
    return 'Medan "suite" bukan milik aplikasi Pejabat ("pejabat").';
  }
  if (
    rawObj.version === undefined ||
    rawObj.version === null ||
    (typeof rawObj.version !== 'number' &&
      (typeof rawObj.version !== 'string' || !rawObj.version.trim()))
  ) {
    return 'Medan "version" tiada atau tidak sah.';
  }
  if (typeof rawObj.exportedAt !== 'string' || !rawObj.exportedAt.trim()) {
    return 'Medan "exportedAt" tiada atau tidak sah.';
  }
  if (typeof rawObj.checksum !== 'string' || !rawObj.checksum.trim()) {
    return 'Medan "checksum" tiada.';
  }
  if (!isPlainObject(rawObj.payload)) {
    return 'Medan "payload" tiada atau rosak.';
  }

  const p = rawObj.payload;

  // 1. Laci
  if (!isPlainObject(p.laci) || !Array.isArray(p.laci.savedWorks)) {
    return 'Struktur modul Laci (laci.savedWorks) tidak sah.';
  }
  for (let i = 0; i < p.laci.savedWorks.length; i++) {
    const item = p.laci.savedWorks[i];
    if (
      !isPlainObject(item) ||
      typeof item.id !== 'string' ||
      !item.id.trim() ||
      typeof item.type !== 'string' ||
      !VALID_WORK_TYPES.has(item.type)
    ) {
      return `Rekod Laci pada indeks ${i} mempunyai struktur tidak sah.`;
    }
  }

  // 2. Kalendar (optional for older files)
  if (p.kalendar !== undefined) {
    if (!isPlainObject(p.kalendar) || !Array.isArray(p.kalendar.memoTasks)) {
      return 'Struktur modul Kalendar (kalendar.memoTasks) tidak sah.';
    }
    for (let i = 0; i < p.kalendar.memoTasks.length; i++) {
      const task = p.kalendar.memoTasks[i];
      if (
        !isPlainObject(task) ||
        typeof task.id !== 'string' ||
        !task.id.trim() ||
        typeof task.title !== 'string'
      ) {
        return `Rekod Kalendar pada indeks ${i} mempunyai struktur tidak sah.`;
      }
    }
    if (
      p.kalendar.firedNotificationKeys !== undefined &&
      !Array.isArray(p.kalendar.firedNotificationKeys)
    ) {
      return 'Struktur notifikasi Kalendar tidak sah.';
    }
  }

  // 3. Lembar, Surat, Bentang, Lukis, PDF
  const draftModules: Array<{ key: string; label: string }> = [
    { key: 'lembar', label: 'Lembar' },
    { key: 'surat', label: 'Surat' },
    { key: 'bentang', label: 'Bentang' },
    { key: 'lukis', label: 'Lukis' },
    { key: 'pdf', label: 'PDF' },
  ];
  for (let i = 0; i < draftModules.length; i++) {
    const { key, label } = draftModules[i];
    const modObj = p[key];
    if (modObj === undefined) continue;
    if (!isPlainObject(modObj)) {
      return `Struktur modul ${label} tidak lengkap atau rosak.`;
    }
    if (
      modObj.activeDraft !== undefined &&
      modObj.activeDraft !== null &&
      !isPlainObject(modObj.activeDraft)
    ) {
      return `Draf aktif modul ${label} tidak sah.`;
    }
    if (
      modObj.isolatedLastSave !== undefined &&
      modObj.isolatedLastSave !== null &&
      !isPlainObject(modObj.isolatedLastSave)
    ) {
      return `Simpanan terakhir modul ${label} tidak sah.`;
    }
  }

  // 4. Layar
  if (p.layar !== undefined) {
    if (!isPlainObject(p.layar)) {
      return 'Struktur modul Layar tidak lengkap atau rosak.';
    }
    if (
      p.layar.projectsIndex !== undefined &&
      !Array.isArray(p.layar.projectsIndex)
    ) {
      return 'Indeks projek Layar bukan senarai (array) yang sah.';
    }
    if (
      p.layar.projectStates !== undefined &&
      !isPlainObject(p.layar.projectStates)
    ) {
      return 'Peta projek Layar (projectStates) bukan objek yang sah.';
    }
  }

  // 5. Tetapan
  if (!isPlainObject(p.tetapan) || !isPlainObject(p.tetapan.userProfile)) {
    return 'Struktur modul Tetapan (tetapan.userProfile) tiada atau rosak.';
  }
  if (
    p.tetapan.textScale !== undefined &&
    (typeof p.tetapan.textScale !== 'string' ||
      !VALID_TEXT_SCALES.has(p.tetapan.textScale))
  ) {
    return 'Nilai saiz teks dalam Tetapan tidak sah.';
  }

  return null;
}

export async function parseAndVerifyPejabatBackupFile(
  file: File
): Promise<PejabatBackupValidationResult> {
  if (!file) {
    return {
      ok: false,
      errorCode: 'read_error',
      title: TAMPERED_BACKUP_WARNING_TITLE,
      detail: 'Tiada fail dipilih.',
    };
  }

  const lowerName = (file.name || '').trim().toLowerCase();
  if (!lowerName.endsWith('.json')) {
    return {
      ok: false,
      errorCode: 'invalid_structure',
      title: TAMPERED_BACKUP_WARNING_TITLE,
      detail: 'Format fail mestilah fail sandaran Pejabat berakhiran .json.',
    };
  }

  let rawText = '';
  try {
    rawText = await readFileAsUtf8Text(file);
  } catch {
    return {
      ok: false,
      errorCode: 'read_error',
      title: TAMPERED_BACKUP_WARNING_TITLE,
      detail: 'Gagal membaca teks daripada fail pada peranti.',
    };
  }

  return parseAndVerifyPejabatBackupText(rawText, file.name, file.size);
}

export async function parseAndVerifyPejabatBackupText(
  rawText: string,
  fileName: string,
  fileSizeBytes?: number
): Promise<PejabatBackupValidationResult> {
  const lowerName = (fileName || '').trim().toLowerCase();
  if (!lowerName.endsWith('.json')) {
    return {
      ok: false,
      errorCode: 'invalid_structure',
      title: TAMPERED_BACKUP_WARNING_TITLE,
      detail: 'Format fail mestilah fail sandaran Pejabat berakhiran .json.',
    };
  }

  if (!rawText || !rawText.trim()) {
    return {
      ok: false,
      errorCode: 'json_syntax',
      title: TAMPERED_BACKUP_WARNING_TITLE,
      detail: 'Fail kosong atau tidak mengandungi data JSON.',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      errorCode: 'json_syntax',
      title: TAMPERED_BACKUP_WARNING_TITLE,
      detail: 'Ralat sintaks JSON — fail mungkin terpotong atau rosak.',
    };
  }

  const structureIssue = validateBackupStructure(parsed);
  if (structureIssue) {
    return {
      ok: false,
      errorCode: 'invalid_structure',
      title: TAMPERED_BACKUP_WARNING_TITLE,
      detail: `Struktur data Pejabat tidak lengkap atau rosak (${structureIssue})`,
    };
  }

  const doc = parsed as PejabatBackupDocument;
  const declaredChecksum = doc.checksum
    .trim()
    .toLowerCase()
    .replace(/^sha256:/, '');
  if (!/^[a-f0-9]{64}$/.test(declaredChecksum)) {
    return {
      ok: false,
      errorCode: 'checksum_mismatch',
      title: TAMPERED_BACKUP_WARNING_TITLE,
      detail: 'Format checksum dalam fail tidak sah.',
    };
  }

  // Recompute checksum compatibly for both v3 (no profileId/security) and legacy v1/v2 backups (never requiring password, ID, or admin key)
  const rawRecord = parsed as Record<string, unknown>;
  const sec = isPlainObject(doc.security) ? doc.security : null;
  const legacySecurityCore: LegacyBackupSecurityCore | undefined =
    sec &&
    typeof sec.algorithm === 'string' &&
    typeof sec.iterations === 'number' &&
    typeof sec.salt === 'string' &&
    typeof sec.identityId === 'string' &&
    typeof sec.profileId === 'string' &&
    typeof sec.keyVerifier === 'string'
      ? {
          algorithm: sec.algorithm,
          iterations: sec.iterations,
          salt: sec.salt,
          identityId: sec.identityId,
          profileId: sec.profileId,
          keyVerifier: sec.keyVerifier,
        }
      : undefined;

  const legacyProfileId =
    typeof doc.profileId === 'string' && doc.profileId.length > 0
      ? doc.profileId
      : undefined;
  const legacyIdentityId =
    typeof rawRecord.identityId === 'string' && rawRecord.identityId.length > 0
      ? rawRecord.identityId
      : undefined;

  // Candidate SHA-256 integrity envelopes (every candidate cryptographically binds doc.payload)
  const candidateEnvelopes: Array<Record<string, unknown>> = [
    // Current v3 format (no profileId, no security)
    {
      suite: doc.suite,
      version: doc.version,
      exportedAt: doc.exportedAt,
      payload: doc.payload,
    },
  ];

  if (legacyProfileId) {
    // Legacy v1 format (with profileId)
    candidateEnvelopes.push({
      suite: doc.suite,
      version: doc.version,
      exportedAt: doc.exportedAt,
      profileId: legacyProfileId,
      payload: doc.payload,
    });
  }

  if (legacySecurityCore) {
    // Legacy v2 format (securityCore field)
    candidateEnvelopes.push({
      suite: doc.suite,
      version: doc.version,
      exportedAt: doc.exportedAt,
      ...(legacyProfileId ? { profileId: legacyProfileId } : {}),
      securityCore: legacySecurityCore,
      payload: doc.payload,
    });
    // Legacy v2 variant (security field with core subset)
    candidateEnvelopes.push({
      suite: doc.suite,
      version: doc.version,
      exportedAt: doc.exportedAt,
      ...(legacyProfileId ? { profileId: legacyProfileId } : {}),
      security: legacySecurityCore,
      payload: doc.payload,
    });
    if (legacyIdentityId) {
      candidateEnvelopes.push({
        suite: doc.suite,
        version: doc.version,
        exportedAt: doc.exportedAt,
        ...(legacyProfileId ? { profileId: legacyProfileId } : {}),
        identityId: legacyIdentityId,
        securityCore: legacySecurityCore,
        payload: doc.payload,
      });
    }
  }

  if (sec) {
    // Legacy v2 variant (full security block included in checksum)
    candidateEnvelopes.push({
      suite: doc.suite,
      version: doc.version,
      exportedAt: doc.exportedAt,
      ...(legacyProfileId ? { profileId: legacyProfileId } : {}),
      security: sec,
      payload: doc.payload,
    });
  }

  let checksumMatched = false;
  for (let i = 0; i < candidateEnvelopes.length; i++) {
    const candidateHash = await computeSha256Hex(
      canonicalJsonStringify(candidateEnvelopes[i])
    );
    if (constantTimeEqualHex(candidateHash, declaredChecksum)) {
      checksumMatched = true;
      break;
    }
  }

  if (!checksumMatched) {
    return {
      ok: false,
      errorCode: 'checksum_mismatch',
      title: TAMPERED_BACKUP_WARNING_TITLE,
      detail:
        'Checksum tidak sepadan — kandungan fail mungkin telah disunting secara manual atau korup.',
    };
  }

  return {
    ok: true,
    document: doc,
    fileName,
    fileSizeBytes:
      typeof fileSizeBytes === 'number' ? fileSizeBytes : rawText.length,
  };
}

// ============================================================================
// SAFE RESTORE (REPLACE / MERGE) TO DEVICE STORAGE & LIVE APP STATE
// ============================================================================

function mergeArraysById<T extends { id: string }>(
  existing: T[],
  incoming: T[]
): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (let i = 0; i < incoming.length; i++) {
    const item = incoming[i];
    if (item && typeof item.id === 'string' && !seen.has(item.id)) {
      seen.add(item.id);
      result.push(item);
    }
  }
  for (let i = 0; i < existing.length; i++) {
    const item = existing[i];
    if (item && typeof item.id === 'string' && !seen.has(item.id)) {
      seen.add(item.id);
      result.push(item);
    }
  }
  return result;
}

function mergeProfileFields(
  current: UserProfile,
  incoming: UserProfile
): UserProfile {
  return stripLegacyAuthFields({
    ...incoming,
    ...current,
    avatarDataUrl: current.avatarDataUrl || incoming.avatarDataUrl,
    fullName: current.fullName || incoming.fullName || '',
    roleTitle: current.roleTitle || incoming.roleTitle || '',
    organization: current.organization || incoming.organization || '',
    icNumber: current.icNumber || incoming.icNumber || '',
    address: current.address || incoming.address || '',
    phone: current.phone || incoming.phone || '',
    email: current.email || incoming.email || '',
    stateName: current.stateName || incoming.stateName || '',
    defaultMotto: current.defaultMotto || incoming.defaultMotto || '',
    acceptedTerms: current.acceptedTerms ?? incoming.acceptedTerms ?? true,
    acceptedTermsAt: current.acceptedTermsAt || incoming.acceptedTermsAt || '',
  });
}

export async function applyPejabatBackupToDevice(
  doc: PejabatBackupDocument,
  mode: 'replace' | 'merge',
  currentInput: CollectBackupInput,
  sourceFileName: string
): Promise<PejabatRestoredLiveState> {
  const p = doc.payload;

  const incomingWorks = Array.isArray(p.laci?.savedWorks)
    ? p.laci.savedWorks
    : [];
  const nextWorks =
    mode === 'replace'
      ? incomingWorks
      : mergeArraysById(currentInput.savedWorks || [], incomingWorks);

  const incomingMemos = Array.isArray(p.kalendar?.memoTasks)
    ? p.kalendar.memoTasks
    : [];
  const nextMemos =
    mode === 'replace'
      ? incomingMemos
      : mergeArraysById(currentInput.memoTasks || [], incomingMemos);

  const currentFired = safeReadLocalJson<string[]>(
    PEJABAT_STORAGE_KEYS_MAP.FIRED_NOTIFS,
    []
  );
  const incomingFired = Array.isArray(p.kalendar?.firedNotificationKeys)
    ? p.kalendar.firedNotificationKeys
    : [];
  const nextFired =
    mode === 'replace'
      ? incomingFired
      : Array.from(new Set<string>([...currentFired, ...incomingFired]));

  const incomingProfile = stripLegacyAuthFields(p.tetapan?.userProfile);
  const nextProfile: UserProfile =
    mode === 'replace'
      ? incomingProfile
      : mergeProfileFields(currentInput.userProfile, incomingProfile);

  const nextTextScale: TextScaleOption =
    mode === 'replace' &&
    p.tetapan?.textScale &&
    VALID_TEXT_SCALES.has(p.tetapan.textScale)
      ? p.tetapan.textScale
      : currentInput.textScale || 'Asal';

  const nextPermissions =
    mode === 'replace' && p.tetapan?.permissions
      ? p.tetapan.permissions
      : currentInput.permissions;

  const nextActiveDrafts: Partial<PejabatActiveDraftsBundle> = {};
  if (mode === 'replace') {
    if (p.lembar?.activeDraft) nextActiveDrafts.lembar = p.lembar.activeDraft;
    if (p.surat?.activeDraft) nextActiveDrafts.surat = p.surat.activeDraft;
    if (p.bentang?.activeDraft) nextActiveDrafts.bentang = p.bentang.activeDraft;
    if (p.lukis?.activeDraft) nextActiveDrafts.lukis = p.lukis.activeDraft;
    if (p.pdf?.activeDraft) nextActiveDrafts.pdf = p.pdf.activeDraft;
  } else {
    nextActiveDrafts.lembar =
      currentInput.activeDrafts?.lembar || p.lembar?.activeDraft || undefined;
    nextActiveDrafts.surat =
      currentInput.activeDrafts?.surat || p.surat?.activeDraft || undefined;
    nextActiveDrafts.bentang =
      currentInput.activeDrafts?.bentang || p.bentang?.activeDraft || undefined;
    nextActiveDrafts.lukis =
      currentInput.activeDrafts?.lukis || p.lukis?.activeDraft || undefined;
    nextActiveDrafts.pdf =
      currentInput.activeDrafts?.pdf || p.pdf?.activeDraft || undefined;
  }

  await Promise.all([
    saveOfflineData(PEJABAT_STORAGE_KEYS_MAP.WORKS, nextWorks),
    saveOfflineData(PEJABAT_STORAGE_KEYS_MAP.MEMOS, nextMemos),
    saveOfflineData(PEJABAT_STORAGE_KEYS_MAP.PROFILE, nextProfile),
    saveOfflineData(PEJABAT_STORAGE_KEYS_MAP.ACTIVE_DRAFTS, nextActiveDrafts),
  ]);

  try {
    localStorage.setItem(
      PEJABAT_STORAGE_KEYS_MAP.FIRED_NOTIFS,
      JSON.stringify(nextFired)
    );
    localStorage.setItem(PEJABAT_STORAGE_KEYS_MAP.TEXT_SCALE, nextTextScale);
    if (nextPermissions) {
      localStorage.setItem(
        PEJABAT_STORAGE_KEYS_MAP.PERMISSIONS,
        JSON.stringify(nextPermissions)
      );
    }
  } catch {
    // ignore quota errors
  }

  const isolatedWrites: Promise<unknown>[] = [];
  if (
    p.lembar?.isolatedLastSave &&
    (mode === 'replace' || !(await loadOfflineData(MODULE_LAST_SAVE_KEYS.lembar)))
  ) {
    isolatedWrites.push(
      saveOfflineData(MODULE_LAST_SAVE_KEYS.lembar, p.lembar.isolatedLastSave)
    );
  }
  if (
    p.surat?.isolatedLastSave &&
    (mode === 'replace' || !(await loadOfflineData(MODULE_LAST_SAVE_KEYS.surat)))
  ) {
    isolatedWrites.push(
      saveOfflineData(MODULE_LAST_SAVE_KEYS.surat, p.surat.isolatedLastSave)
    );
  }
  if (
    p.bentang?.isolatedLastSave &&
    (mode === 'replace' || !(await loadOfflineData(MODULE_LAST_SAVE_KEYS.bentang)))
  ) {
    isolatedWrites.push(
      saveOfflineData(MODULE_LAST_SAVE_KEYS.bentang, p.bentang.isolatedLastSave)
    );
  }
  if (
    p.lukis?.isolatedLastSave &&
    (mode === 'replace' || !(await loadOfflineData(MODULE_LAST_SAVE_KEYS.lukis)))
  ) {
    isolatedWrites.push(
      saveOfflineData(MODULE_LAST_SAVE_KEYS.lukis, p.lukis.isolatedLastSave)
    );
  }
  if (
    p.layar?.isolatedLastSave &&
    (mode === 'replace' || !(await loadOfflineData(MODULE_LAST_SAVE_KEYS.layar)))
  ) {
    isolatedWrites.push(
      saveOfflineData(MODULE_LAST_SAVE_KEYS.layar, p.layar.isolatedLastSave)
    );
  }
  if (
    p.pdf?.isolatedLastSave &&
    (mode === 'replace' || !(await loadOfflineData(MODULE_LAST_SAVE_KEYS.pdf)))
  ) {
    isolatedWrites.push(
      saveOfflineData(MODULE_LAST_SAVE_KEYS.pdf, p.pdf.isolatedLastSave)
    );
  }

  const incomingLayarIndex = Array.isArray(p.layar?.projectsIndex)
    ? p.layar.projectsIndex
    : [];
  const existingLayarIndex =
    mode === 'merge' ? await loadLayarProjectsIndex() : [];
  const nextLayarIndex =
    mode === 'replace'
      ? incomingLayarIndex
      : mergeArraysById(existingLayarIndex, incomingLayarIndex);
  isolatedWrites.push(saveOfflineData(LAYAR_PROJECTS_INDEX_KEY, nextLayarIndex));

  const projectStates = isPlainObject(p.layar?.projectStates)
    ? p.layar.projectStates
    : {};
  const stateKeys = Object.keys(projectStates);
  for (let i = 0; i < stateKeys.length; i++) {
    const pid = stateKeys[i];
    if (!pid) continue;
    isolatedWrites.push(
      saveOfflineData(getLayarProjectStorageKey(pid), projectStates[pid])
    );
  }
  if (p.layar?.autosaveDraft !== undefined && p.layar?.autosaveDraft !== null) {
    if (
      mode === 'replace' ||
      !(await loadOfflineData(PEJABAT_STORAGE_KEYS_MAP.LAYAR_AUTOSAVE))
    ) {
      isolatedWrites.push(
        saveOfflineData(
          PEJABAT_STORAGE_KEYS_MAP.LAYAR_AUTOSAVE,
          p.layar.autosaveDraft
        )
      );
    }
  }
  if (p.layar?.activeProjectId) {
    setActiveLayarProjectId(p.layar.activeProjectId);
  }

  try {
    if (Array.isArray(p.lukis?.customResizePresets) && mode === 'replace') {
      localStorage.setItem(
        PEJABAT_STORAGE_KEYS_MAP.RESIZE_PRESETS,
        JSON.stringify(p.lukis.customResizePresets)
      );
    }
    if (p.templat) {
      if (Array.isArray(p.templat.customTemplates)) {
        const existingTpl = safeReadLocalJson<Array<{ id: string }>>(
          PEJABAT_STORAGE_KEYS_MAP.CUSTOM_TEMPLATES,
          []
        );
        const incomingTpl = p.templat.customTemplates.filter(
          (x): x is { id: string } =>
            isPlainObject(x) && typeof x.id === 'string'
        );
        const nextTpl =
          mode === 'replace'
            ? incomingTpl
            : mergeArraysById(existingTpl, incomingTpl);
        localStorage.setItem(
          PEJABAT_STORAGE_KEYS_MAP.CUSTOM_TEMPLATES,
          JSON.stringify(nextTpl)
        );
      }
      if (Array.isArray(p.templat.customUnsurAssets)) {
        const existingUnsur = safeReadLocalJson<Array<{ id: string }>>(
          PEJABAT_STORAGE_KEYS_MAP.CUSTOM_UNSUR,
          []
        );
        const incomingUnsur = p.templat.customUnsurAssets.filter(
          (x): x is { id: string } =>
            isPlainObject(x) && typeof x.id === 'string'
        );
        const nextUnsur =
          mode === 'replace'
            ? incomingUnsur
            : mergeArraysById(existingUnsur, incomingUnsur);
        localStorage.setItem(
          PEJABAT_STORAGE_KEYS_MAP.CUSTOM_UNSUR,
          JSON.stringify(nextUnsur)
        );
      }
    }
  } catch {
    // ignore localStorage quota errors
  }

  await Promise.all(isolatedWrites);

  const payloadHash = await computeSha256Hex(canonicalJsonStringify(p));
  await saveBackupMetaRecord({
    profileLabel: formatProfileLabel(doc.profileSummary || nextProfile),
    lastFileName: sourceFileName,
    lastExportedAt: doc.exportedAt,
    lastChecksum: doc.checksum,
    payloadHash,
    mode: 'import',
    worksCount: nextWorks.length,
    memosCount: nextMemos.length,
  });

  return {
    savedWorks: nextWorks,
    memoTasks: nextMemos,
    firedNotificationKeys: nextFired,
    userProfile: nextProfile,
    textScale: nextTextScale,
    permissions: nextPermissions,
    activeDrafts: nextActiveDrafts,
    mode,
  };
}

// ============================================================================
// DUMMY SIGN IN / SIGN OUT SESSION STATE (NO PASSWORD, NO ID REQUIRED)
// ============================================================================

export interface PejabatProfileSessionState {
  isSignedIn: boolean;
  signedInAt: string | null;
  signedOutAt: string | null;
}

export function loadProfileSessionState(
  _fallbackProfile?: Partial<UserProfile> | null
): PejabatProfileSessionState {
  try {
    const raw = localStorage.getItem(PEJABAT_STORAGE_KEYS_MAP.PROFILE_SESSION);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PejabatProfileSessionState>;
      if (typeof parsed.isSignedIn === 'boolean') {
        return {
          isSignedIn: parsed.isSignedIn,
          signedInAt:
            typeof parsed.signedInAt === 'string' ? parsed.signedInAt : null,
          signedOutAt:
            typeof parsed.signedOutAt === 'string' ? parsed.signedOutAt : null,
        };
      }
    }
  } catch {
    // ignore
  }
  return {
    isSignedIn: true,
    signedInAt: null,
    signedOutAt: null,
  };
}

export function saveProfileSessionState(
  state: PejabatProfileSessionState
): void {
  try {
    localStorage.setItem(
      PEJABAT_STORAGE_KEYS_MAP.PROFILE_SESSION,
      JSON.stringify(state)
    );
  } catch {
    // ignore
  }
  void saveOfflineData(PEJABAT_STORAGE_KEYS_MAP.PROFILE_SESSION, state);
}

export async function hydrateProfileSessionState(
  fallbackProfile?: Partial<UserProfile> | null
): Promise<PejabatProfileSessionState> {
  const local = loadProfileSessionState(fallbackProfile);
  try {
    const fromIdb = await loadOfflineData<PejabatProfileSessionState>(
      PEJABAT_STORAGE_KEYS_MAP.PROFILE_SESSION
    );
    if (fromIdb && typeof fromIdb.isSignedIn === 'boolean') {
      saveProfileSessionState(fromIdb);
      return fromIdb;
    }
  } catch {
    // ignore
  }
  return local;
}

export function dummyProfileSignIn(): PejabatProfileSessionState {
  const next: PejabatProfileSessionState = {
    isSignedIn: true,
    signedInAt: new Date().toISOString(),
    signedOutAt: null,
  };
  saveProfileSessionState(next);
  return next;
}

export function dummyProfileSignOut(activeProfile: UserProfile): {
  session: PejabatProfileSessionState;
  clearedProfile: UserProfile;
} {
  const next: PejabatProfileSessionState = {
    isSignedIn: false,
    signedInAt: null,
    signedOutAt: new Date().toISOString(),
  };
  saveProfileSessionState(next);

  const clearedProfile: UserProfile = {
    ...INITIAL_USER_PROFILE,
    profileId: '',
    avatarDataUrl: undefined,
    fullName: '',
    roleTitle: '',
    organization: '',
    icNumber: '',
    address: '',
    phone: '',
    email: '',
    stateName: '',
    defaultMotto: '',
    acceptedTerms: activeProfile.acceptedTerms,
    acceptedTermsAt: activeProfile.acceptedTermsAt,
    backupAuthSalt: undefined,
    backupAuthIterations: undefined,
    backupKeyVerifier: undefined,
    backupProfileConfiguredAt: undefined,
  };

  return {
    session: next,
    clearedProfile,
  };
}
