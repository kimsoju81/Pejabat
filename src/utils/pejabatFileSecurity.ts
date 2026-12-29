export const UNSUPPORTED_FILE_INFO_MESSAGE = 'Jenis fail tidak disokong Pejabat';
export const UNSUPPORTED_FILE_EVENT_NAME = 'pejabat:unsupported-file';

export interface UnsupportedFileEventDetail {
  message: string;
  fileName?: string;
}

/**
 * Dangerous executable, script, shortcut, archive, and disk-image extensions
 * that must always be rejected across Pejabat modules to prevent malware/virus spread.
 */
export const BLOCKED_DANGEROUS_EXTENSIONS = new Set<string>([
  'aab',
  'exe',
  'bat',
  'cmd',
  'vbs',
  'vbe',
  'js',
  'jse',
  'mjs',
  'cjs',
  'ts',
  'tsx',
  'jsx',
  'ps1',
  'psm1',
  'psd1',
  'scr',
  'lnk',
  'co',
  'com',
  'pif',
  'msi',
  'msp',
  'mst',
  'apk',
  'apks',
  'xapk',
  'ipa',
  'dll',
  'sys',
  'drv',
  'ocx',
  'py',
  'pyw',
  'pyc',
  'pyo',
  'pl',
  'pm',
  'rb',
  'php',
  'phtml',
  'sh',
  'bash',
  'zsh',
  'csh',
  'ksh',
  'fish',
  'jar',
  'war',
  'ear',
  'class',
  'zip',
  'rar',
  '7z',
  '7zip',
  'tar',
  'gz',
  'tgz',
  'bz2',
  'xz',
  'lz',
  'lzma',
  'zst',
  'iso',
  'img',
  'dmg',
  'toast',
  'vcd',
  'cab',
  'reg',
  'hta',
  'cpl',
  'inf',
  'wsf',
  'wsh',
  'gadget',
  'application',
  'app',
  'elf',
  'bin',
  'run',
  'deb',
  'rpm',
  'out',
  'vhd',
  'vhdx',
  'vmdk',
  'ova',
  'ovf',
  'url',
  'desktop',
  'workflow',
  'command',
]);

// Designated extensions per Pejabat creation module
export const SURAT_DOC_EXTENSIONS = [
  'docx',
  'doc',
  'dotx',
  'dot',
  'odt',
  'rtf',
  'pages',
  'pdf',
  'txt',
  'md',
  'html',
  'htm',
] as const;

export const BENTANG_DOC_EXTENSIONS = [
  'pptx',
  'ppt',
  'potx',
  'pot',
  'potm',
  'ppsx',
  'pps',
  'odp',
  'key',
  'pdf',
] as const;

export const LEMBAR_DOC_EXTENSIONS = [
  'xlsx',
  'xls',
  'xlsm',
  'xlsb',
  'ods',
  'csv',
  'numbers',
  'pdf',
] as const;

export const PDF_DOC_EXTENSIONS = ['pdf'] as const;

export const IMAGE_EXTENSIONS = [
  'png',
  'jpg',
  'jpeg',
  'jfif',
  'webp',
  'gif',
  'svg',
  'bmp',
  'tif',
  'tiff',
  'raw',
  'heic',
  'heif',
  'ico',
  'avif',
] as const;

export const LUKIS_IMAGE_EXTENSIONS = [
  'png',
  'jpg',
  'jpeg',
  'jfif',
  'webp',
  'gif',
  'svg',
  'eps',
  'ai',
  'bmp',
  'tif',
  'tiff',
  'raw',
  'heic',
  'heif',
  'ico',
] as const;

export const KOLAJ_IMAGE_EXTENSIONS = [
  'png',
  'jpg',
  'jpeg',
  'jfif',
  'webp',
  'gif',
  'bmp',
  'tif',
  'tiff',
  'heic',
  'heif',
  'avif',
] as const;

export const LAYAR_VIDEO_EXTENSIONS = [
  'mp4',
  'webm',
  'mov',
  'm4v',
  'ogv',
  'mkv',
  '3gp',
  '3gpp',
  'avi',
  'mpeg',
  'mpg',
] as const;

export const LAYAR_AUDIO_EXTENSIONS = [
  'mp3',
  'wav',
  'ogg',
  'm4a',
  'aac',
  'flac',
  'opus',
] as const;

export const LAYAR_PROJECT_EXTENSIONS = ['layar', 'json'] as const;

export const LACI_ALLOWED_EXTENSIONS = Array.from(
  new Set<string>([
    ...SURAT_DOC_EXTENSIONS,
    ...BENTANG_DOC_EXTENSIONS,
    ...LEMBAR_DOC_EXTENSIONS,
    ...PDF_DOC_EXTENSIONS,
    ...IMAGE_EXTENSIONS,
    'eps',
    'ai',
    ...LAYAR_VIDEO_EXTENSIONS,
    ...LAYAR_AUDIO_EXTENSIONS,
    ...LAYAR_PROJECT_EXTENSIONS,
  ])
);

export const TEMPLAT_ALLOWED_EXTENSIONS = Array.from(
  new Set<string>([
    ...SURAT_DOC_EXTENSIONS,
    ...BENTANG_DOC_EXTENSIONS,
    ...LEMBAR_DOC_EXTENSIONS,
    ...PDF_DOC_EXTENSIONS,
    ...IMAGE_EXTENSIONS,
    ...LAYAR_VIDEO_EXTENSIONS,
    ...LAYAR_PROJECT_EXTENSIONS,
  ])
);

export type PejabatFileValidationContext =
  | 'laci'
  | 'templat'
  | 'surat'
  | 'bentang'
  | 'lembar'
  | 'pdf'
  | 'pdfOrImage'
  | 'lukis'
  | 'image'
  | 'kolaj'
  | 'layarMedia'
  | 'layarImport'
  | 'layarVideo'
  | 'layarAudio'
  | 'layarProject';

const CONTEXT_ALLOWLIST_MAP: Record<PejabatFileValidationContext, Set<string>> = {
  laci: new Set<string>(LACI_ALLOWED_EXTENSIONS),
  templat: new Set<string>(TEMPLAT_ALLOWED_EXTENSIONS),
  surat: new Set<string>(SURAT_DOC_EXTENSIONS),
  bentang: new Set<string>(BENTANG_DOC_EXTENSIONS),
  lembar: new Set<string>(LEMBAR_DOC_EXTENSIONS),
  pdf: new Set<string>(PDF_DOC_EXTENSIONS),
  pdfOrImage: new Set<string>([...PDF_DOC_EXTENSIONS, ...IMAGE_EXTENSIONS]),
  lukis: new Set<string>(LUKIS_IMAGE_EXTENSIONS),
  image: new Set<string>(IMAGE_EXTENSIONS),
  kolaj: new Set<string>(KOLAJ_IMAGE_EXTENSIONS),
  layarMedia: new Set<string>([
    ...LAYAR_VIDEO_EXTENSIONS,
    ...LAYAR_AUDIO_EXTENSIONS,
    ...IMAGE_EXTENSIONS,
    'ppt',
    'pptx',
  ]),
  layarImport: new Set<string>([
    ...LAYAR_VIDEO_EXTENSIONS,
    ...LAYAR_AUDIO_EXTENSIONS,
    ...IMAGE_EXTENSIONS,
    'ppt',
    'pptx',
    ...LAYAR_PROJECT_EXTENSIONS,
  ]),
  layarVideo: new Set<string>(LAYAR_VIDEO_EXTENSIONS),
  layarAudio: new Set<string>(LAYAR_AUDIO_EXTENSIONS),
  layarProject: new Set<string>(LAYAR_PROJECT_EXTENSIONS),
};

export const ACCEPT_IMAGE_FILES = IMAGE_EXTENSIONS.map((e) => `.${e}`).join(',');
export const ACCEPT_LUKIS_FILES = LUKIS_IMAGE_EXTENSIONS.map((e) => `.${e}`).join(',');
export const ACCEPT_KOLAJ_FILES = KOLAJ_IMAGE_EXTENSIONS.map((e) => `.${e}`).join(',');
export const ACCEPT_PDF_OR_IMAGE_FILES = [
  '.pdf',
  ...IMAGE_EXTENSIONS.map((e) => `.${e}`),
].join(',');
export const ACCEPT_LAYAR_VIDEO_FILES = LAYAR_VIDEO_EXTENSIONS.map((e) => `.${e}`).join(',');
export const ACCEPT_LAYAR_AUDIO_FILES = LAYAR_AUDIO_EXTENSIONS.map((e) => `.${e}`).join(',');
export const ACCEPT_LAYAR_PROJECT_FILES = LAYAR_PROJECT_EXTENSIONS.map((e) => `.${e}`).join(',');
export const ACCEPT_LAYAR_MEDIA_FILES = Array.from(
  new Set<string>([
    ...LAYAR_VIDEO_EXTENSIONS,
    ...LAYAR_AUDIO_EXTENSIONS,
    ...IMAGE_EXTENSIONS,
    'ppt',
    'pptx',
  ])
)
  .map((e) => `.${e}`)
  .join(',');
export const ACCEPT_LAYAR_IMPORT_FILES = Array.from(
  new Set<string>([
    ...LAYAR_VIDEO_EXTENSIONS,
    ...LAYAR_AUDIO_EXTENSIONS,
    ...IMAGE_EXTENSIONS,
    'ppt',
    'pptx',
    ...LAYAR_PROJECT_EXTENSIONS,
  ])
)
  .map((e) => `.${e}`)
  .join(',');
export const ACCEPT_LACI_FILES = LACI_ALLOWED_EXTENSIONS.map((e) => `.${e}`).join(',');
export const ACCEPT_TEMPLAT_FILES = TEMPLAT_ALLOWED_EXTENSIONS.map((e) => `.${e}`).join(',');

export function getSafeFileExtension(fileName: string): string {
  const trimmed = (fileName || '').trim();
  const lastDot = trimmed.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === trimmed.length - 1) return '';
  return trimmed.slice(lastDot + 1).toLowerCase();
}

export function validatePejabatFileForContext(
  file: Pick<File, 'name' | 'type'> | null | undefined,
  context: PejabatFileValidationContext
): { valid: boolean; ext: string; reason?: string } {
  if (!file || !file.name) {
    return { valid: false, ext: '', reason: UNSUPPORTED_FILE_INFO_MESSAGE };
  }
  const ext = getSafeFileExtension(file.name);
  if (!ext) {
    return { valid: false, ext: '', reason: UNSUPPORTED_FILE_INFO_MESSAGE };
  }
  if (BLOCKED_DANGEROUS_EXTENSIONS.has(ext)) {
    return { valid: false, ext, reason: UNSUPPORTED_FILE_INFO_MESSAGE };
  }
  const allowSet = CONTEXT_ALLOWLIST_MAP[context];
  if (!allowSet || !allowSet.has(ext)) {
    return { valid: false, ext, reason: UNSUPPORTED_FILE_INFO_MESSAGE };
  }
  return { valid: true, ext };
}

/**
 * Validates that a `.json` file is genuinely a Pejabat work or Layar project payload,
 * preventing arbitrary configuration/script JSON payloads from masquerading as documents.
 */
export function isValidPejabatProjectJsonText(text: string): {
  valid: boolean;
  parsed: Record<string, unknown> | null;
  kind: 'layar' | 'work' | null;
} {
  try {
    const parsed = JSON.parse(text) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { valid: false, parsed: null, kind: null };
    }
    const obj = parsed as Record<string, unknown>;
    if (
      obj.format === 'pejabat-layar-project-v1' ||
      obj.type === 'layar' ||
      (obj.projectState &&
        typeof obj.projectState === 'object' &&
        !Array.isArray(obj.projectState)) ||
      (typeof obj.projectId === 'string' &&
        (Array.isArray(obj.baseClips) || Array.isArray(obj.layers)))
    ) {
      return { valid: true, parsed: obj, kind: 'layar' };
    }
    if (
      typeof obj.type === 'string' &&
      ['surat', 'bentang', 'lembar', 'pdf', 'lukis', 'layar'].includes(obj.type) &&
      typeof obj.title === 'string'
    ) {
      return { valid: true, parsed: obj, kind: 'work' };
    }
    return { valid: false, parsed: null, kind: null };
  } catch {
    return { valid: false, parsed: null, kind: null };
  }
}

export function notifyUnsupportedPejabatFile(fileName?: string): void {
  if (typeof window === 'undefined') return;
  try {
    const evt = new CustomEvent<UnsupportedFileEventDetail>(
      UNSUPPORTED_FILE_EVENT_NAME,
      {
        detail: {
          message: UNSUPPORTED_FILE_INFO_MESSAGE,
          fileName,
        },
      }
    );
    window.dispatchEvent(evt);
  } catch {
    // Fallback ignored cleanly for legacy contexts
  }
}
