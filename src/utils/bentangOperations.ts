import JSZip from 'jszip';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  BentangSlide,
  BentangVisualElement,
  BentangMediaClip,
  SavedBentangWork,
  SlideLayoutType,
  SlideTransitionType,
  SlideElementAnimationType,
  SlideThemeVariant,
  PaperSizeFormat,
} from '../types/pejabat';
import {
  sanitizeFileName,
  resolveJsPdfFormat,
  parseOle2Streams,
  triggerReliableBlobDownload,
} from './fileOperations';
import {
  escapeXmlSafe,
  hex6ToRgbTuple,
  normalizeCssColorToHex6,
  parseCssLinearGradient,
  rasterizeArrowItemToOfficeAsset,
  rasterizeImageSourceToOfficeAsset,
  rasterizeSvgElementToOfficeAsset,
  rasterizeTextArtToOfficeAsset,
  resolveOfficeFontName,
} from './officeExportHelpers';

function escapeXml(str: string): string {
  return escapeXmlSafe(str);
}

function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getLocalTag(el: Element): string {
  return el.localName || el.tagName.split(':').pop() || '';
}

function hasAncestorTag(el: Element, localTagNames: string[]): boolean {
  const targetSet = new Set(localTagNames.map((t) => t.toLowerCase()));
  let curr: Element | null = el.parentElement;
  while (curr) {
    if (targetSet.has(getLocalTag(curr).toLowerCase())) {
      return true;
    }
    curr = curr.parentElement;
  }
  return false;
}

function getXmlAttr(el: Element, localAttr: string): string | null {
  if (el.hasAttribute(localAttr)) return el.getAttribute(localAttr);
  if (el.hasAttribute(`r:${localAttr}`)) return el.getAttribute(`r:${localAttr}`);
  if (el.hasAttribute(`p:${localAttr}`)) return el.getAttribute(`p:${localAttr}`);
  if (el.hasAttribute(`a:${localAttr}`)) return el.getAttribute(`a:${localAttr}`);
  for (let i = 0; i < el.attributes.length; i++) {
    const attr = el.attributes[i];
    if (
      attr.localName === localAttr ||
      attr.name === localAttr ||
      attr.name.endsWith(`:${localAttr}`)
    ) {
      return attr.value;
    }
  }
  return null;
}

/**
 * Strip HTML tags to plain text lines
 */
export function stripHtmlToLines(html: string): string[] {
  const temp = document.createElement('div');
  temp.innerHTML = (html || '')
    .replace(/<\/p>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/li>/gi, '\n');
  return (temp.textContent || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

/**
 * Convert Uint8Array to base64 data URL safely in chunks
 */
function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const sub = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, Array.from(sub));
  }
  return btoa(binary);
}

/**
 * Detect MIME type from binary magic bytes or file extension
 */
function detectMediaMimeType(
  fileName: string,
  bytes: Uint8Array
): { mime: string; category: 'image' | 'video' | 'audio' } | null {
  // Check binary signatures first
  if (bytes.length >= 12) {
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    ) {
      return { mime: 'image/png', category: 'image' };
    }
    // JPEG: FF D8 FF
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
      return { mime: 'image/jpeg', category: 'image' };
    }
    // GIF: 47 49 46 38 ("GIF8")
    if (
      bytes[0] === 0x47 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x38
    ) {
      return { mime: 'image/gif', category: 'image' };
    }
    // WEBP: "RIFF" .... "WEBP"
    if (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    ) {
      return { mime: 'image/webp', category: 'image' };
    }
    // BMP: "BM"
    if (bytes[0] === 0x42 && bytes[1] === 0x4d) {
      return { mime: 'image/bmp', category: 'image' };
    }
    // TIFF: "II*\0" or "MM\0*"
    if (
      (bytes[0] === 0x49 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x2a &&
        bytes[3] === 0x00) ||
      (bytes[0] === 0x4d &&
        bytes[1] === 0x4d &&
        bytes[2] === 0x00 &&
        bytes[3] === 0x2a)
    ) {
      return { mime: 'image/tiff', category: 'image' };
    }
    // MP4 / MOV: ftyp at offset 4
    if (
      bytes[4] === 0x66 &&
      bytes[5] === 0x74 &&
      bytes[6] === 0x79 &&
      bytes[7] === 0x70
    ) {
      const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
      if (brand === 'avif' || brand === 'avis') {
        return { mime: 'image/avif', category: 'image' };
      }
      if (brand === 'M4A ' || brand === 'M4B ') {
        return { mime: 'audio/mp4', category: 'audio' };
      }
      return { mime: 'video/mp4', category: 'video' };
    }
    // Check if SVG XML text
    const headTxt = new TextDecoder('utf-8', { fatal: false })
      .decode(bytes.subarray(0, Math.min(512, bytes.length)))
      .trim();
    if (/<svg[\s>]/i.test(headTxt)) {
      return { mime: 'image/svg+xml', category: 'image' };
    }
  }

  const lower = fileName.toLowerCase();
  if (lower.endsWith('.png')) return { mime: 'image/png', category: 'image' };
  if (
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.jfif') ||
    lower.endsWith('.jpe')
  ) {
    return { mime: 'image/jpeg', category: 'image' };
  }
  if (lower.endsWith('.gif')) return { mime: 'image/gif', category: 'image' };
  if (lower.endsWith('.webp')) return { mime: 'image/webp', category: 'image' };
  if (lower.endsWith('.svg') || lower.endsWith('.svgz')) {
    return { mime: 'image/svg+xml', category: 'image' };
  }
  if (lower.endsWith('.bmp') || lower.endsWith('.dib')) {
    return { mime: 'image/bmp', category: 'image' };
  }
  if (lower.endsWith('.ico')) return { mime: 'image/x-icon', category: 'image' };
  if (lower.endsWith('.avif')) return { mime: 'image/avif', category: 'image' };
  if (lower.endsWith('.tif') || lower.endsWith('.tiff')) {
    return { mime: 'image/tiff', category: 'image' };
  }
  if (lower.endsWith('.mp4') || lower.endsWith('.m4v') || lower.endsWith('.mov')) {
    return { mime: 'video/mp4', category: 'video' };
  }
  if (lower.endsWith('.webm')) return { mime: 'video/webm', category: 'video' };
  if (lower.endsWith('.mp3')) return { mime: 'audio/mpeg', category: 'audio' };
  if (lower.endsWith('.wav')) return { mime: 'audio/wav', category: 'audio' };
  if (lower.endsWith('.ogg')) return { mime: 'audio/ogg', category: 'audio' };
  if (lower.endsWith('.m4a')) return { mime: 'audio/mp4', category: 'audio' };

  return null;
}

/**
 * Extract embedded PNG and JPEG images from a binary .ppt (OLE2 Pictures stream) or EMF/WMF container
 */
function extractEmbeddedImagesFromBinaryPpt(bytes: Uint8Array): string[] {
  const images: string[] = [];
  const maxImages = 36;

  // 1. Scan for PNG signatures: 89 50 4E 47 0D 0A 1A 0A ... IEND (49 45 4E 44 AE 42 60 82)
  for (let i = 0; i < bytes.length - 16 && images.length < maxImages; i++) {
    if (
      bytes[i] === 0x89 &&
      bytes[i + 1] === 0x50 &&
      bytes[i + 2] === 0x4e &&
      bytes[i + 3] === 0x47 &&
      bytes[i + 4] === 0x0d &&
      bytes[i + 5] === 0x0a &&
      bytes[i + 6] === 0x1a &&
      bytes[i + 7] === 0x0a
    ) {
      for (let j = i + 8; j < Math.min(bytes.length - 8, i + 8_000_000); j++) {
        if (
          bytes[j] === 0x49 &&
          bytes[j + 1] === 0x45 &&
          bytes[j + 2] === 0x4e &&
          bytes[j + 3] === 0x44
        ) {
          const endIdx = j + 8;
          const slice = bytes.subarray(i, endIdx);
          if (slice.length > 64) {
            try {
              images.push(`data:image/png;base64,${uint8ToBase64(slice)}`);
            } catch {
              // ignore
            }
          }
          i = endIdx - 1;
          break;
        }
      }
    }
  }

  // 2. Scan for JPEG signatures: FF D8 FF (E0 | E1 | DB | EE | C0) ... FF D9
  for (let i = 0; i < bytes.length - 16 && images.length < maxImages; i++) {
    if (
      bytes[i] === 0xff &&
      bytes[i + 1] === 0xd8 &&
      bytes[i + 2] === 0xff &&
      (bytes[i + 3] === 0xe0 ||
        bytes[i + 3] === 0xe1 ||
        bytes[i + 3] === 0xdb ||
        bytes[i + 3] === 0xee ||
        bytes[i + 3] === 0xc0)
    ) {
      for (let j = i + 4; j < Math.min(bytes.length - 2, i + 8_000_000); j++) {
        if (bytes[j] === 0xff && bytes[j + 1] === 0xd9) {
          const endIdx = j + 2;
          const slice = bytes.subarray(i, endIdx);
          if (slice.length > 256) {
            try {
              images.push(`data:image/jpeg;base64,${uint8ToBase64(slice)}`);
            } catch {
              // ignore
            }
          }
          i = endIdx - 1;
          break;
        }
      }
    }
  }

  // 3. Scan for GIF87a / GIF89a signatures: 47 49 46 38 (37|39) 61 ... 00 3B
  for (let i = 0; i < bytes.length - 16 && images.length < maxImages; i++) {
    if (
      bytes[i] === 0x47 &&
      bytes[i + 1] === 0x49 &&
      bytes[i + 2] === 0x46 &&
      bytes[i + 3] === 0x38 &&
      (bytes[i + 4] === 0x37 || bytes[i + 4] === 0x39) &&
      bytes[i + 5] === 0x61
    ) {
      for (let j = i + 10; j < Math.min(bytes.length - 2, i + 6_000_000); j++) {
        if (bytes[j] === 0x00 && bytes[j + 1] === 0x3b) {
          const endIdx = j + 2;
          const slice = bytes.subarray(i, endIdx);
          if (slice.length > 64) {
            try {
              images.push(`data:image/gif;base64,${uint8ToBase64(slice)}`);
            } catch {
              // ignore
            }
          }
          i = endIdx - 1;
          break;
        }
      }
    }
  }

  return images;
}

/**
 * Parse binary presentation 97-2003 (.ppt / .pot) records using OLE2 stream extraction
 * Preserves slide boundaries (0x03EE), Master fallback (0x03F8 for .pot templates),
 * StyleTextPropAtom (0x0FA1) colors/bold/sizes, OfficeArtFOPT background colors, and Pictures stream images.
 */
function parseBinaryPptRecords(
  rawBytes: Uint8Array,
  cleanTitle: string
): BentangSlide[] {
  const streams = parseOle2Streams(new Uint8Array(rawBytes).buffer);
  const pptStream = streams.get('PowerPoint Document') || rawBytes;
  const picStream = streams.get('Pictures');

  const noiseRegex =
    /^(?:Root Entry|PowerPoint Document|Current User|SummaryInformation|DocumentSummaryInformation|Pictures|Arial|Calibri|Times New Roman|Tahoma|Verdana|Courier New|Wingdings|Symbol|Master|Default Design|Microsoft|MSPowerPoint|Click to edit Master|Click to edit Master title style|Click to edit Master subtitle style|Click to edit Master text styles|Klik untuk sunting)/i;

  const isCleanTextBlock = (txt: string): boolean => {
    const trimmed = txt.trim();
    if (!trimmed) return false;
    if (noiseRegex.test(trimmed)) return false;
    if (!/[a-zA-Z0-9\u00C0-\u024F]/.test(trimmed)) return false;
    let printable = 0;
    for (let i = 0; i < trimmed.length; i++) {
      const c = trimmed.charCodeAt(i);
      if (c === 9 || c === 10 || c === 13 || (c >= 32 && c <= 0xd7ff)) {
        printable++;
      }
    }
    return printable / trimmed.length >= 0.85;
  };

  interface ExtractedPptTextAtom {
    offset: number;
    textType: number;
    text: string;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    fontSizePt?: number;
    colorHex?: string;
    slideGroupIdx: number;
    isMaster: boolean;
    bgColor?: string;
  }

  // First pass: map byte ranges of Slide (0x03EE) and MainMaster (0x03F8) containers inside presentation document stream
  interface ContainerRange {
    start: number;
    end: number;
    isMaster: boolean;
    bgColor?: string;
  }
  const containers: ContainerRange[] = [];
  const view = new DataView(pptStream.buffer, pptStream.byteOffset, pptStream.byteLength);

  for (let i = 0; i <= pptStream.length - 8; i++) {
    const recVerInstance = view.getUint16(i, true);
    const recVer = recVerInstance & 0x000f;
    const recType = view.getUint16(i + 2, true);
    const recLen = view.getUint32(i + 4, true);

    if (
      (recType === 0x03ee || recType === 0x03f8) &&
      recVer === 0x0f &&
      recLen >= 16 &&
      i + 8 + recLen <= pptStream.length
    ) {
      // Inspect inside container for OfficeArtFOPT (0xF00B) fillColor (0x0181) for slide background
      let bgColor: string | undefined;
      const cEnd = i + 8 + recLen;
      for (let j = i + 8; j <= cEnd - 8; j++) {
        const subVerInst = view.getUint16(j, true);
        const subType = view.getUint16(j + 2, true);
        const subLen = view.getUint32(j + 4, true);
        if (subType === 0xf00b && subLen >= 6 && j + 8 + subLen <= cEnd) {
          const propCount = (subVerInst >>> 4) & 0x0fff;
          for (let p = 0; p < Math.min(propCount, 64) && j + 8 + (p + 1) * 6 <= cEnd; p++) {
            const propId = view.getUint16(j + 8 + p * 6, true) & 0x3fff;
            const propVal = view.getUint32(j + 8 + p * 6 + 2, true);
            if (propId === 0x0181) {
              const flag = (propVal >>> 24) & 0xff;
              if (flag === 0x00 || flag === 0x02) {
                const r = propVal & 0xff;
                const g = (propVal >>> 8) & 0xff;
                const b = (propVal >>> 16) & 0xff;
                const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
                if (hex !== '#000000' || r === 0) bgColor = hex;
              }
            }
          }
          break;
        }
      }
      containers.push({
        start: i,
        end: cEnd,
        isMaster: recType === 0x03f8,
        bgColor,
      });
    }
  }

  const realSlideContainers = containers.filter((c) => !c.isMaster);
  const activeContainers =
    realSlideContainers.length > 0 ? realSlideContainers : containers;

  const findContainerIndex = (offset: number): { idx: number; isMaster: boolean; bgColor?: string } => {
    for (let c = 0; c < activeContainers.length; c++) {
      if (offset >= activeContainers[c].start && offset <= activeContainers[c].end) {
        return { idx: c, isMaster: activeContainers[c].isMaster, bgColor: activeContainers[c].bgColor };
      }
    }
    return { idx: -1, isMaster: false };
  };

  const atoms: ExtractedPptTextAtom[] = [];
  let currentTextType = 1;
  let fallbackSlideGroup = 0;

  for (let i = 0; i <= pptStream.length - 8; i++) {
    const recVerInstance = view.getUint16(i, true);
    const recVer = recVerInstance & 0x000f;
    const recType = view.getUint16(i + 2, true);
    const recLen = view.getUint32(i + 4, true);

    if (recType === 0x0f9f && recVer === 0x00 && recLen === 4 && i + 12 <= pptStream.length) {
      const tType = view.getUint32(i + 8, true);
      if (tType <= 8) {
        currentTextType = tType;
        if (tType === 0 || tType === 6) fallbackSlideGroup++;
        i += 11;
        continue;
      }
    }

    let decoded = '';
    let atomEnd = -1;

    if (
      (recType === 0x0fa0 || recType === 0x0fba) &&
      recVer === 0x00 &&
      recLen >= 2 &&
      recLen <= 65536 &&
      recLen % 2 === 0 &&
      i + 8 + recLen <= pptStream.length
    ) {
      let validChars = 0;
      const charCount = recLen / 2;
      for (let c = 0; c < charCount; c++) {
        const code = view.getUint16(i + 8 + c * 2, true);
        if (code === 0x000d || code === 0x000a || code === 0x000b) {
          decoded += '\n';
          validChars++;
        } else if (code === 0x0009) {
          decoded += ' ';
          validChars++;
        } else if (
          (code >= 32 && code <= 0x024f) ||
          (code >= 0x1e00 && code <= 0x206f) ||
          (code >= 0x20a0 && code <= 0x218f)
        ) {
          decoded += String.fromCharCode(code);
          validChars++;
        }
      }
      if (charCount > 0 && validChars / charCount >= 0.85 && isCleanTextBlock(decoded)) {
        atomEnd = i + 8 + recLen;
      } else {
        decoded = '';
      }
    } else if (
      recType === 0x0fa8 &&
      recVer === 0x00 &&
      recLen >= 2 &&
      recLen <= 32768 &&
      i + 8 + recLen <= pptStream.length
    ) {
      let validChars = 0;
      for (let c = 0; c < recLen; c++) {
        const b = pptStream[i + 8 + c];
        if (b === 13 || b === 10 || b === 11) {
          decoded += '\n';
          validChars++;
        } else if (b === 9) {
          decoded += ' ';
          validChars++;
        } else if ((b >= 32 && b <= 126) || (b >= 160 && b <= 255)) {
          decoded += String.fromCharCode(b);
          validChars++;
        }
      }
      if (recLen > 0 && validChars / recLen >= 0.88 && isCleanTextBlock(decoded)) {
        atomEnd = i + 8 + recLen;
      } else {
        decoded = '';
      }
    }

    if (decoded && atomEnd > 0) {
      const cInfo = findContainerIndex(i);
      if (realSlideContainers.length > 0 && cInfo.idx === -1) {
        // Ignore stray master/header text when real slides exist
        currentTextType = 1;
        i = atomEnd - 1;
        continue;
      }

      // Inspect immediately following StyleTextPropAtom (0x0FA1) if present
      let bold: boolean | undefined;
      let italic: boolean | undefined;
      let underline: boolean | undefined;
      let fontSizePt: number | undefined;
      let colorHex: string | undefined;

      if (atomEnd + 8 <= pptStream.length) {
        const nextType = view.getUint16(atomEnd + 2, true);
        const nextLen = view.getUint32(atomEnd + 4, true);
        if (nextType === 0x0fa1 && nextLen >= 10 && atomEnd + 8 + nextLen <= pptStream.length) {
          try {
            // Skip past first TextPFRun (4-byte count + 4-byte mask + variable fields) by scanning style CFRun patterns safely:
            const stStart = atomEnd + 8;
            const pfCount = view.getUint32(stStart, true);
            let cursor = stStart + 4;
            if (pfCount <= decoded.length + 2) {
              const pfMask = view.getUint32(cursor + 2, true);
              cursor += 6;
              const pfBitOffsets: [number, number][] = [
                [0x0001, 2], [0x0002, 2], [0x0004, 2], [0x0008, 2],
                [0x0010, 2], [0x0020, 2], [0x0040, 2], [0x0080, 2],
                [0x0100, 2], [0x0200, 2], [0x0400, 2], [0x0800, 2],
                [0x1000, 2], [0x2000, 2], [0x4000, 2], [0x8000, 2],
                [0x10000, 4], [0x200000, 2],
              ];
              // Basic paragraph flags check; CF run starts right after PFRun in simple atoms
              for (const [bit, sz] of pfBitOffsets) {
                if (pfMask & bit) cursor += sz;
              }
              if (cursor + 8 <= stStart + nextLen) {
                const cfCount = view.getUint32(cursor, true);
                if (cfCount <= decoded.length + 2) {
                  const cfMask = view.getUint32(cursor + 4, true);
                  cursor += 8;
                  if (cfMask & 0xffff) {
                    const styleFlags = view.getUint16(cursor, true);
                    if (styleFlags & 0x0001) bold = true;
                    if (styleFlags & 0x0002) italic = true;
                    if (styleFlags & 0x0004) underline = true;
                    cursor += 2;
                  }
                  if (cfMask & 0x00010000) cursor += 2; // fontRef
                  if (cfMask & 0x00200000) cursor += 2; // oldEAFontRef
                  if (cfMask & 0x00400000) cursor += 2; // ansiFontRef
                  if (cfMask & 0x00800000) cursor += 2; // symbolFontRef
                  if (cfMask & 0x00020000 && cursor + 2 <= stStart + nextLen) {
                    const fSz = view.getUint16(cursor, true);
                    if (fSz >= 6 && fSz <= 144) fontSizePt = fSz;
                    cursor += 2;
                  }
                  if (cfMask & 0x00040000 && cursor + 4 <= stStart + nextLen) {
                    const clrVal = view.getUint32(cursor, true);
                    const flag = (clrVal >>> 24) & 0xff;
                    if (flag === 0xfe || flag === 0x00) {
                      const r = clrVal & 0xff;
                      const g = (clrVal >>> 8) & 0xff;
                      const b = (clrVal >>> 16) & 0xff;
                      colorHex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
                    }
                  }
                }
              }
            }
          } catch {
            // ignore style atom bounds
          }
        }
      }

      atoms.push({
        offset: i,
        textType: currentTextType,
        text: decoded.trim(),
        bold,
        italic,
        underline,
        fontSizePt,
        colorHex,
        slideGroupIdx: cInfo.idx >= 0 ? cInfo.idx : fallbackSlideGroup,
        isMaster: cInfo.isMaster,
        bgColor: cInfo.bgColor,
      });
      currentTextType = 1;
      i = atomEnd - 1;
    }
  }

  const embeddedImages = extractEmbeddedImagesFromBinaryPpt(
    picStream && picStream.length > 0 ? picStream : pptStream
  );

  if (atoms.length > 0) {
    // Group atoms strictly by slide container index (no artificial 8-line slide chopping!)
    const grouped = new Map<number, ExtractedPptTextAtom[]>();
    for (const atom of atoms) {
      const list = grouped.get(atom.slideGroupIdx) || [];
      list.push(atom);
      grouped.set(atom.slideGroupIdx, list);
    }

    const slides: BentangSlide[] = [];
    const sortedKeys = Array.from(grouped.keys()).sort((a, b) => a - b);

    sortedKeys.forEach((gKey) => {
      const groupAtoms = grouped.get(gKey) || [];
      let titleText = '';
      let subtitleText = '';
      const bodyParts: string[] = [];
      const bodyHtmlParts: string[] = [];
      const notesParts: string[] = [];
      let slideBgColor: string | undefined;
      let firstFontColor: string | undefined;
      let firstFontSizePt: number | undefined;
      let anyBold = false;
      let anyItalic = false;
      let anyUnderline = false;

      for (const atom of groupAtoms) {
        if (!slideBgColor && atom.bgColor) slideBgColor = atom.bgColor;
        const cleaned = atom.text.replace(/\r\n/g, '\n').trim();
        if (!cleaned) continue;

        if (atom.textType === 2) {
          if (!notesParts.includes(cleaned)) notesParts.push(cleaned);
          continue;
        }

        if (!firstFontColor && atom.colorHex) firstFontColor = atom.colorHex;
        if (!firstFontSizePt && atom.fontSizePt) firstFontSizePt = atom.fontSizePt;
        if (atom.bold) anyBold = true;
        if (atom.italic) anyItalic = true;
        if (atom.underline) anyUnderline = true;

        if (!titleText && (atom.textType === 0 || atom.textType === 6)) {
          titleText = cleaned;
        } else if (!subtitleText && atom.textType === 5) {
          subtitleText = cleaned;
        } else if (!titleText && bodyParts.length === 0) {
          titleText = cleaned;
        } else if (!bodyParts.includes(cleaned) && cleaned !== titleText) {
          bodyParts.push(cleaned);
          const styleSegs: string[] = [];
          if (atom.colorHex) styleSegs.push(`color: ${atom.colorHex}`);
          if (atom.fontSizePt) styleSegs.push(`font-size: ${atom.fontSizePt}pt`);
          let h = escapeHtml(cleaned).replace(/\n/g, '<br/>');
          if (atom.underline) h = `<u>${h}</u>`;
          if (atom.italic) h = `<em>${h}</em>`;
          if (atom.bold) h = `<strong>${h}</strong>`;
          bodyHtmlParts.push(
            `<p${styleSegs.length ? ` style="${styleSegs.join('; ')}"` : ''}>${h}</p>`
          );
        }
      }

      if (!titleText && !subtitleText && bodyParts.length === 0) return;

      const sIdx = slides.length;
      const img = embeddedImages[sIdx];
      const visualElements: BentangVisualElement[] = [];
      if (img) {
        visualElements.push({
          id: `bin-img-${sIdx}`,
          kind: 'image',
          xPct: 52,
          yPct: 22,
          wPct: 43,
          hPct: 65,
          zIndex: 10,
          imageDataUrl: img,
          objectFit: 'contain',
          animation: 'fadeIn',
          animationDurationMs: 650,
          animationDelayMs: 150,
          animationOrder: 1,
        });
      }

      const resolvedTheme = inferSlideThemeFromBgHex(slideBgColor);
      slides.push({
        id: `slide-${sIdx + 1}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        slideNumber: sIdx + 1,
        layout: img ? 'media-split' : 'title-body',
        theme: resolvedTheme,
        pageColor: slideBgColor,
        fontColor: firstFontColor,
        fontSizePt: firstFontSizePt,
        Bold: anyBold || undefined,
        Italic: anyItalic || undefined,
        Underline: anyUnderline || undefined,
        title: (titleText || `Slaid ${sIdx + 1}`).split('\n')[0].slice(0, 140),
        subtitle:
          subtitleText ||
          (titleText.includes('\n') ? titleText.split('\n').slice(1).join(' · ') : ''),
        bodyText: bodyParts.join('\n\n'),
        bodyHtml: bodyHtmlParts.join('') || '<p></p>',
        speakerNotes: notesParts.join(' '),
        imageDataUrl: img,
        visualElements: visualElements.length > 0 ? visualElements : undefined,
        transition: 'fade',
        transitionDurationMs: 500,
        defaultElementAnimation: 'fadeIn',
      });
    });

    if (slides.length > 0 && embeddedImages.length > slides.length) {
      slides[0].extraImages = embeddedImages.slice(slides.length);
    }

    if (slides.length > 0) {
      return slides;
    }
  }

  // Fallback scan strictly on pptStream
  const fallbackChunks: string[] = [];
  for (const startOffset of [0, 1]) {
    let run = '';
    for (let i = startOffset; i + 1 < pptStream.length; i += 2) {
      const code = pptStream[i] | (pptStream[i + 1] << 8);
      if (
        (code >= 32 && code <= 126) ||
        code === 10 ||
        code === 13 ||
        (code >= 160 && code <= 383)
      ) {
        run += String.fromCharCode(code);
      } else {
        if (run.trim().length >= 5) fallbackChunks.push(run.trim());
        run = '';
      }
    }
    if (run.trim().length >= 5) fallbackChunks.push(run.trim());
  }

  const cleanLines: string[] = [];
  for (const chunk of fallbackChunks) {
    for (const line of chunk.split(/[\r\n]+/)) {
      const t = line.trim();
      if (t.length < 3 || noiseRegex.test(t) || !/[a-zA-Z0-9]{2,}/.test(t)) continue;
      const alphaCount = (t.match(/[a-zA-Z0-9\s.,:;!?()/-]/g) || []).length;
      if (alphaCount / t.length < 0.8) continue;
      if (!cleanLines.includes(t)) cleanLines.push(t);
    }
  }

  const fallbackSlides: BentangSlide[] = [];
  if (cleanLines.length === 0) {
    fallbackSlides.push({
      id: `slide-1-${Date.now()}`,
      slideNumber: 1,
      layout: embeddedImages[0] ? 'media-split' : 'title-body',
      theme: 'putih',
      title: cleanTitle,
      subtitle: '',
      bodyText: '',
      bodyHtml: '<p></p>',
      speakerNotes: '',
      imageDataUrl: embeddedImages[0],
      extraImages: embeddedImages.slice(1),
      transition: 'fade',
      transitionDurationMs: 500,
      defaultElementAnimation: 'fadeIn',
    });
  } else {
    const linesPerSlide = 8;
    for (let i = 0; i < cleanLines.length; i += linesPerSlide) {
      const group = cleanLines.slice(i, i + linesPerSlide);
      const sNum = fallbackSlides.length + 1;
      const head = group[0] || `Slaid ${sNum}`;
      const rest = group.slice(1);
      fallbackSlides.push({
        id: `slide-${sNum}-${Date.now()}`,
        slideNumber: sNum,
        layout: embeddedImages[sNum - 1] ? 'media-split' : 'title-body',
        theme: 'putih',
        title: head.slice(0, 120),
        subtitle: '',
        bodyText: rest.map((l) => `• ${l}`).join('\n') || head,
        bodyHtml:
          rest.map((l) => `<p>• ${escapeHtml(l)}</p>`).join('') ||
          `<p>${escapeHtml(head)}</p>`,
        speakerNotes: '',
        imageDataUrl: embeddedImages[sNum - 1],
        transition: 'fade',
        transitionDurationMs: 500,
        defaultElementAnimation: 'fadeIn',
      });
    }
  }

  return fallbackSlides;
}

function inferSlideThemeFromBgHex(hex?: string): SlideThemeVariant {
  if (!hex) return 'putih';
  const clean = hex.replace(/^#/, '');
  if (clean.length !== 6) return 'putih';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (lum < 0.38) {
    return b > r + 20 ? 'navy' : 'hitam';
  }
  if (lum < 0.72) return 'kelabu';
  return 'putih';
}

/**
 * Helper to adjust hex color luminance via OpenXML lumMod / lumOff / tint / shade
 */
function adjustHexLuminance(
  hex: string,
  lumMod?: number,
  lumOff?: number,
  tint?: number,
  shade?: number
): string {
  const clean = hex.replace(/^#/, '');
  if (clean.length !== 6) return `#${clean}`;
  let r = parseInt(clean.slice(0, 2), 16);
  let g = parseInt(clean.slice(2, 4), 16);
  let b = parseInt(clean.slice(4, 6), 16);

  if (lumMod !== undefined || lumOff !== undefined) {
    const mod = lumMod ?? 1;
    const off = lumOff ?? 0;
    r = Math.round(Math.min(255, Math.max(0, r * mod + 255 * off)));
    g = Math.round(Math.min(255, Math.max(0, g * mod + 255 * off)));
    b = Math.round(Math.min(255, Math.max(0, b * mod + 255 * off)));
  }
  if (tint !== undefined) {
    r = Math.round(r + (255 - r) * (1 - tint));
    g = Math.round(g + (255 - g) * (1 - tint));
    b = Math.round(b + (255 - b) * (1 - tint));
  }
  if (shade !== undefined) {
    r = Math.round(r * shade);
    g = Math.round(g * shade);
    b = Math.round(b * shade);
  }
  const toHex = (n: number) =>
    Math.min(255, Math.max(0, n)).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Extract color from an OpenXML node (<a:solidFill>, <a:rPr>, <a:ln>, <p:bgPr>, etc.)
 */
function extractColorFromXmlNode(
  node: Element | null | undefined,
  themeColors: Record<string, string>
): string | undefined {
  if (!node) return undefined;
  const children = Array.from(node.getElementsByTagName('*'));
  const all = [node, ...children];

  for (const el of all) {
    const tag = getLocalTag(el);
    let baseHex: string | undefined;

    if (tag === 'srgbClr') {
      const val = getXmlAttr(el, 'val');
      if (val && /^[0-9a-fA-F]{6}$/.test(val)) {
        baseHex = `#${val.toUpperCase()}`;
      }
    } else if (tag === 'sysClr') {
      const lastClr = getXmlAttr(el, 'lastClr');
      const val = getXmlAttr(el, 'val') || '';
      if (lastClr && /^[0-9a-fA-F]{6}$/.test(lastClr)) {
        baseHex = `#${lastClr.toUpperCase()}`;
      } else if (/windowText|black/i.test(val)) {
        baseHex = '#0A0A0A';
      } else if (/window|white/i.test(val)) {
        baseHex = '#FFFFFF';
      }
    } else if (tag === 'schemeClr') {
      const val = (getXmlAttr(el, 'val') || '').toLowerCase();
      if (val && themeColors[val]) {
        baseHex = themeColors[val];
      }
    } else if (tag === 'prstClr') {
      const val = (getXmlAttr(el, 'val') || '').toLowerCase();
      const presetMap: Record<string, string> = {
        black: '#0A0A0A',
        white: '#FFFFFF',
        red: '#DC2626',
        blue: '#1D4ED8',
        navy: '#0B1D3A',
        green: '#15803D',
        yellow: '#FACC15',
        orange: '#EA580C',
        gray: '#64748B',
        grey: '#64748B',
        lightgray: '#E2E8F0',
        darkgray: '#334155',
      };
      if (presetMap[val]) baseHex = presetMap[val];
    }

    if (baseHex) {
      let lumMod: number | undefined;
      let lumOff: number | undefined;
      let tint: number | undefined;
      let shade: number | undefined;
      for (let i = 0; i < el.children.length; i++) {
        const modEl = el.children[i];
        const mTag = getLocalTag(modEl);
        const mVal = Number(getXmlAttr(modEl, 'val') || '0');
        if (mVal > 0) {
          if (mTag === 'lumMod') lumMod = mVal / 100000;
          else if (mTag === 'lumOff') lumOff = mVal / 100000;
          else if (mTag === 'tint') tint = mVal / 100000;
          else if (mTag === 'shade') shade = mVal / 100000;
        }
      }
      return adjustHexLuminance(baseHex, lumMod, lumOff, tint, shade);
    }
  }
  return undefined;
}

/**
 * Extract CSS linear-gradient from <a:gradFill>
 */
function extractGradientFromXmlNode(
  gradFillEl: Element,
  themeColors: Record<string, string>
): { gradientCss?: string; firstColor?: string } {
  const gsNodes = Array.from(gradFillEl.getElementsByTagName('*')).filter(
    (el) => getLocalTag(el) === 'gs'
  );
  if (gsNodes.length === 0) return {};

  const stops: { pos: number; color: string }[] = [];
  for (const gs of gsNodes) {
    const posRaw = Number(getXmlAttr(gs, 'pos') || '0');
    const posPct = Math.min(100, Math.max(0, Math.round(posRaw / 1000)));
    const clr = extractColorFromXmlNode(gs, themeColors);
    if (clr) {
      stops.push({ pos: posPct, color: clr });
    }
  }

  if (stops.length === 0) return {};
  if (stops.length === 1) {
    return { firstColor: stops[0].color };
  }

  stops.sort((a, b) => a.pos - b.pos);
  const linEl = Array.from(gradFillEl.getElementsByTagName('*')).find(
    (el) => getLocalTag(el) === 'lin'
  );
  let angleDeg = 135;
  if (linEl) {
    const angRaw = Number(getXmlAttr(linEl, 'ang') || '0');
    if (!isNaN(angRaw)) {
      angleDeg = Math.round((angRaw / 60000 + 90) % 360);
    }
  }

  const stopStr = stops.map((s) => `${s.color} ${s.pos}%`).join(', ');
  return {
    gradientCss: `linear-gradient(${angleDeg}deg, ${stopStr})`,
    firstColor: stops[0].color,
  };
}

/**
 * Parse Presentation Slide Transition (<p:transition>) from slide XML
 */
function parseSlideTransitionFromXml(xmlDoc: Document): {
  transition: SlideTransitionType;
  transitionDurationMs: number;
} {
  const transNode = Array.from(xmlDoc.getElementsByTagName('*')).find(
    (el) => getLocalTag(el) === 'transition'
  );
  if (!transNode) {
    return { transition: 'fade', transitionDurationMs: 550 };
  }

  const spd = (getXmlAttr(transNode, 'spd') || 'med').toLowerCase();
  const durAttr = Number(getXmlAttr(transNode, 'dur') || '0');
  let durationMs =
    durAttr > 0
      ? Math.min(2500, Math.max(250, durAttr))
      : spd === 'fast'
      ? 350
      : spd === 'slow'
      ? 950
      : 600;

  const childTags = Array.from(transNode.children).map((c) =>
    getLocalTag(c).toLowerCase()
  );

  let transition: SlideTransitionType = 'fade';
  if (childTags.some((t) => t.includes('push') || t.includes('comb'))) {
    transition = 'push';
  } else if (
    childTags.some(
      (t) => t.includes('wipe') || t.includes('blinds') || t.includes('wheel')
    )
  ) {
    transition = 'wipe';
  } else if (
    childTags.some(
      (t) => t.includes('zoom') || t.includes('warp') || t.includes('morph')
    )
  ) {
    transition = 'zoom';
  } else if (childTags.some((t) => t.includes('split') || t.includes('cut'))) {
    transition = 'split';
  } else if (
    childTags.some(
      (t) =>
        t.includes('flip') ||
        t.includes('rotate') ||
        t.includes('cube') ||
        t.includes('prism') ||
        t.includes('ferris')
    )
  ) {
    transition = 'flip';
  } else if (
    childTags.some((t) => t.includes('cover') || t.includes('pull'))
  ) {
    transition = 'cover';
  } else if (
    childTags.some(
      (t) =>
        t.includes('fade') ||
        t.includes('dissolve') ||
        t.includes('newsflash') ||
        t.includes('vortex')
    )
  ) {
    transition = 'fade';
  }

  return { transition, transitionDurationMs: durationMs };
}

/**
 * Parse Presentation Element Animations (<p:timing>) from slide XML
 * Returns a map from spid -> { animation, durationMs, delayMs, order }
 */
function parseSlideAnimationsFromXml(xmlDoc: Document): {
  bySpid: Record<
    string,
    {
      animation: SlideElementAnimationType;
      durationMs: number;
      delayMs: number;
      order: number;
    }
  >;
  defaultAnimation: SlideElementAnimationType;
} {
  const bySpid: Record<
    string,
    {
      animation: SlideElementAnimationType;
      durationMs: number;
      delayMs: number;
      order: number;
    }
  > = {};

  const timingNode = Array.from(xmlDoc.getElementsByTagName('*')).find(
    (el) => getLocalTag(el) === 'timing'
  );
  if (!timingNode) {
    return { bySpid, defaultAnimation: 'fadeIn' };
  }

  const allTimingEls = Array.from(timingNode.getElementsByTagName('*'));
  let orderCounter = 0;

  // 1. Inspect <p:cTn presetClass="entr|emph|path" presetID="..." presetSubtype="...">
  const cTnNodes = allTimingEls.filter((el) => getLocalTag(el) === 'cTn');
  for (const cTn of cTnNodes) {
    const presetClass = (getXmlAttr(cTn, 'presetClass') || '').toLowerCase();
    const presetId = Number(getXmlAttr(cTn, 'presetID') || '0');
    const presetSubtype = Number(getXmlAttr(cTn, 'presetSubtype') || '0');

    // Find target spTgt inside this cTn
    const spTgt = Array.from(cTn.getElementsByTagName('*')).find(
      (el) => getLocalTag(el) === 'spTgt'
    );
    const spid = spTgt ? getXmlAttr(spTgt, 'spid') : null;
    if (!spid || bySpid[spid]) continue;

    // Look for animEffect filter inside this cTn
    const animEffect = Array.from(cTn.getElementsByTagName('*')).find(
      (el) => getLocalTag(el) === 'animEffect'
    );
    const filter = (
      animEffect ? getXmlAttr(animEffect, 'filter') || '' : ''
    ).toLowerCase();
    const hasAnimScale = Array.from(cTn.getElementsByTagName('*')).some(
      (el) => getLocalTag(el) === 'animScale'
    );
    const hasAnimMotion = Array.from(cTn.getElementsByTagName('*')).some(
      (el) => getLocalTag(el) === 'animMotion'
    );
    const hasAnimRot = Array.from(cTn.getElementsByTagName('*')).some(
      (el) => getLocalTag(el) === 'animRot'
    );

    if (
      !presetClass &&
      !filter &&
      !hasAnimScale &&
      !hasAnimMotion &&
      !hasAnimRot
    ) {
      continue;
    }

    let animType: SlideElementAnimationType = 'fadeIn';
    if (filter.includes('wipe') || presetId === 22) {
      animType = 'wipeIn';
    } else if (
      filter.includes('fly') ||
      hasAnimMotion ||
      presetId === 2 ||
      presetId === 42
    ) {
      if (presetSubtype === 8) animType = 'flyInLeft';
      else if (presetSubtype === 2) animType = 'flyInRight';
      else animType = 'flyInUp';
    } else if (
      hasAnimScale ||
      filter.includes('zoom') ||
      filter.includes('box') ||
      presetId === 23 ||
      presetId === 53
    ) {
      animType = 'zoomIn';
    } else if (presetId === 26 || presetId === 37 || filter.includes('bounce')) {
      animType = 'bounceIn';
    } else if (hasAnimRot || presetId === 8 || presetClass === 'emph') {
      animType = hasAnimRot ? 'spin' : 'pulse';
    } else if (presetId === 47 || presetId === 12) {
      animType = 'floatIn';
    } else {
      animType = 'fadeIn';
    }

    orderCounter++;
    bySpid[spid] = {
      animation: animType,
      durationMs: 700,
      delayMs: (orderCounter - 1) * 160,
      order: orderCounter,
    };
  }

  // 2. Also inspect any remaining <p:spTgt spid="..."/> in timing tree or <p:bldLst>
  const spTgts = allTimingEls.filter((el) => getLocalTag(el) === 'spTgt');
  for (const tgt of spTgts) {
    const spid = getXmlAttr(tgt, 'spid');
    if (spid && !bySpid[spid]) {
      orderCounter++;
      bySpid[spid] = {
        animation: 'flyInUp',
        durationMs: 650,
        delayMs: (orderCounter - 1) * 160,
        order: orderCounter,
      };
    }
  }

  const firstAnim = Object.values(bySpid)[0]?.animation || 'fadeIn';
  return { bySpid, defaultAnimation: firstAnim };
}

/**
 * Parse an uploaded .pptx, .ppsx, or .ppt file into BentangSlide[]
 * Full support for:
 * - All images in ppt/media/* (including Slide, SlideLayout, SlideMaster, SmartArt, and Background images)
 * - 2D Positioned Visual Elements (Pictures, Shapes, Colored Cards, Banners, Text Boxes, Group Shapes)
 * - Theme colors (ppt/theme/theme1.xml), Gradients, Background Fills
 * - Presentation Slide Transitions (<p:transition>) & Element Animations (<p:timing>)
 * - Tables, Charts, SmartArt, Speaker Notes, and Video/Audio media clips
 */
export async function parsePresentationFileToBentang(
  file: File
): Promise<{
  title: string;
  format: 'pptx' | 'ppt' | 'pot' | 'potx' | 'ppsx';
  slides: BentangSlide[];
}> {
  const lowerName = file.name.toLowerCase();
  const format: 'pptx' | 'ppt' | 'pot' | 'potx' | 'ppsx' = lowerName.endsWith('.ppsx') || lowerName.endsWith('.pps')
    ? 'ppsx'
    : lowerName.endsWith('.potx') || lowerName.endsWith('.potm')
    ? 'potx'
    : lowerName.endsWith('.pot')
    ? 'pot'
    : lowerName.endsWith('.ppt')
    ? 'ppt'
    : 'pptx';
  const cleanTitle =
    file.name.replace(/\.(pptx|ppsx|pps|ppt|pptm|potx|potm|pot|bentang\.json|json)$/i, '') || 'Pembentangan Diimport';

  if (lowerName.endsWith('.json')) {
    try {
      const jsonText = await file.text();
      const parsed = JSON.parse(jsonText);
      const rawSlides = Array.isArray(parsed?.slides)
        ? parsed.slides
        : Array.isArray(parsed?.work?.slides)
        ? parsed.work.slides
        : null;
      if (rawSlides && rawSlides.length > 0) {
        return {
          title: parsed?.title || parsed?.work?.title || cleanTitle,
          format: 'pptx',
          slides: rawSlides as BentangSlide[],
        };
      }
    } catch {
      // fall through
    }
  }

  const arrayBuffer = await file.arrayBuffer();

  // 1. Try OpenXML ZIP parsing (.pptx / .potx / .ppsx / zipped .pot/.ppt)
  try {
    const zip = await JSZip.loadAsync(arrayBuffer);

    // Build case-insensitive file lookup map inside the ZIP
    const zipKeyMap: Record<string, string> = {};
    Object.keys(zip.files).forEach((k) => {
      const norm = k.replace(/^\/+/, '').replace(/\\/g, '/');
      zipKeyMap[norm.toLowerCase()] = k;
    });

    const getZipFile = (targetPath: string) => {
      if (!targetPath) return null;
      let clean = targetPath.replace(/^\/+/, '').replace(/\\/g, '/');
      try {
        clean = decodeURIComponent(clean);
      } catch {
        // ignore malformed URI encoding
      }
      const exact = zip.file(clean);
      if (exact) return exact;
      const mapped = zipKeyMap[clean.toLowerCase()];
      return mapped ? zip.file(mapped) : null;
    };

    const resolveRelativeZipPath = (baseDir: string, target: string): string => {
      let cleanTarget = target.trim().replace(/\\/g, '/');
      try {
        cleanTarget = decodeURIComponent(cleanTarget);
      } catch {
        // ignore
      }
      if (cleanTarget.startsWith('/')) return cleanTarget.replace(/^\/+/, '');
      const parts = baseDir.split('/').filter(Boolean);
      for (const seg of cleanTarget.split('/')) {
        if (!seg || seg === '.') continue;
        if (seg === '..') parts.pop();
        else parts.push(seg);
      }
      return parts.join('/');
    };

    // Determine slide EMU dimensions and ordered slide paths from ppt/presentation.xml
    let slideWidthEmu = 12192000;
    let slideHeightEmu = 6858000;
    let orderedSlidePaths: string[] = [];

    const presFile = getZipFile('ppt/presentation.xml');
    const presRelsFile = getZipFile('ppt/_rels/presentation.xml.rels');

    if (presFile) {
      try {
        const presXml = await presFile.async('string');
        const presDoc = new DOMParser().parseFromString(
          presXml,
          'application/xml'
        );
        const sldSzNode = Array.from(presDoc.getElementsByTagName('*')).find(
          (el) => getLocalTag(el) === 'sldSz'
        );
        if (sldSzNode) {
          const cx = Number(getXmlAttr(sldSzNode, 'cx') || '0');
          const cy = Number(getXmlAttr(sldSzNode, 'cy') || '0');
          if (cx > 100000 && cy > 100000) {
            slideWidthEmu = cx;
            slideHeightEmu = cy;
          }
        }

        if (presRelsFile) {
          const presRelsXml = await presRelsFile.async('string');
          const relsDoc = new DOMParser().parseFromString(
            presRelsXml,
            'application/xml'
          );
          const rIdToTarget: Record<string, string> = {};
          Array.from(relsDoc.getElementsByTagName('*')).forEach((el) => {
            if (getLocalTag(el) === 'Relationship') {
              const id = el.getAttribute('Id');
              const target = el.getAttribute('Target');
              if (id && target) {
                const resolved = resolveRelativeZipPath('ppt', target);
                rIdToTarget[id] = resolved;
              }
            }
          });

          const sldIdNodes = Array.from(presDoc.getElementsByTagName('*')).filter(
            (el) => getLocalTag(el) === 'sldId'
          );
          for (const sldIdNode of sldIdNodes) {
            const rId = getXmlAttr(sldIdNode, 'id');
            if (rId && rIdToTarget[rId] && getZipFile(rIdToTarget[rId])) {
              orderedSlidePaths.push(rIdToTarget[rId]);
            }
          }
        }
      } catch {
        // fallback below
      }
    }

    if (orderedSlidePaths.length === 0) {
      orderedSlidePaths = Object.keys(zip.files)
        .filter((p) =>
          /^ppt\/slides\/slide\d+\.xml$/i.test(
            p.replace(/^\/+/, '').replace(/\\/g, '/')
          )
        )
        .sort((a, b) => {
          const numA = parseInt(a.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
          const numB = parseInt(b.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
          return numA - numB;
        });
    }

    // For .potx / .potm templates that contain 0 concrete slides, parse slideLayouts (or slideMasters) directly!
    let isTemplateLayoutFallback = false;
    if (orderedSlidePaths.length === 0) {
      const layoutPaths = Object.keys(zip.files)
        .filter((p) =>
          /^ppt\/slideLayouts\/slideLayout\d+\.xml$/i.test(
            p.replace(/^\/+/, '').replace(/\\/g, '/')
          )
        )
        .sort((a, b) => {
          const numA = parseInt(a.match(/slideLayout(\d+)\.xml/i)?.[1] || '0', 10);
          const numB = parseInt(b.match(/slideLayout(\d+)\.xml/i)?.[1] || '0', 10);
          return numA - numB;
        });
      if (layoutPaths.length > 0) {
        orderedSlidePaths = layoutPaths;
        isTemplateLayoutFallback = true;
      } else {
        const masterPaths = Object.keys(zip.files)
          .filter((p) =>
            /^ppt\/slideMasters\/slideMaster\d+\.xml$/i.test(
              p.replace(/^\/+/, '').replace(/\\/g, '/')
            )
          )
          .sort();
        if (masterPaths.length > 0) {
          orderedSlidePaths = masterPaths;
          isTemplateLayoutFallback = true;
        }
      }
    }

    if (orderedSlidePaths.length > 0) {
      // Parse Presentation Theme Colors & Fonts from ppt/theme/theme1.xml (or any theme*.xml)
      const themeColors: Record<string, string> = {
        dk1: '#0A0A0A',
        lt1: '#FFFFFF',
        dk2: '#0B1D3A',
        lt2: '#F1F5F9',
        accent1: '#0B1D3A',
        accent2: '#1E40AF',
        accent3: '#0369A1',
        accent4: '#0F766E',
        accent5: '#4338CA',
        accent6: '#B45309',
        hlink: '#1D4ED8',
        folhlink: '#4338CA',
        tx1: '#0A0A0A',
        tx2: '#0B1D3A',
        bg1: '#FFFFFF',
        bg2: '#F1F5F9',
      };
      let majorFontName = 'Plus Jakarta Sans';
      let minorFontName = 'Plus Jakarta Sans';

      const themePath = Object.keys(zip.files).find((p) =>
        /ppt\/theme\/theme\d*\.xml$/i.test(p.replace(/^\/+/, ''))
      );
      if (themePath) {
        const tf = zip.file(themePath);
        if (tf) {
          try {
            const themeXml = await tf.async('string');
            const themeDoc = new DOMParser().parseFromString(
              themeXml,
              'application/xml'
            );
            const clrScheme = Array.from(
              themeDoc.getElementsByTagName('*')
            ).find((el) => getLocalTag(el) === 'clrScheme');
            if (clrScheme) {
              Array.from(clrScheme.children).forEach((ch) => {
                const slotName = getLocalTag(ch).toLowerCase();
                const hex = extractColorFromXmlNode(ch, themeColors);
                if (hex) {
                  themeColors[slotName] = hex;
                }
              });
              themeColors.tx1 = themeColors.dk1 || '#0A0A0A';
              themeColors.tx2 = themeColors.dk2 || '#0B1D3A';
              themeColors.bg1 = themeColors.lt1 || '#FFFFFF';
              themeColors.bg2 = themeColors.lt2 || '#F1F5F9';
            }
            const fontScheme = Array.from(themeDoc.getElementsByTagName('*')).find(
              (el) => getLocalTag(el) === 'fontScheme'
            );
            if (fontScheme) {
              const maj = Array.from(fontScheme.getElementsByTagName('*')).find(
                (el) => getLocalTag(el) === 'majorFont'
              );
              const min = Array.from(fontScheme.getElementsByTagName('*')).find(
                (el) => getLocalTag(el) === 'minorFont'
              );
              const majLat = maj && Array.from(maj.children).find((c) => getLocalTag(c) === 'latin');
              const minLat = min && Array.from(min.children).find((c) => getLocalTag(c) === 'latin');
              const majTf = majLat && getXmlAttr(majLat, 'typeface');
              const minTf = minLat && getXmlAttr(minLat, 'typeface');
              if (majTf) majorFontName = majTf;
              if (minTf) minorFontName = minTf;
            }
          } catch {
            // ignore theme parse error
          }
        }
      }

      // Preload ALL media files (images, SVGs, GIFs, videos, audio) from anywhere in the ZIP
      const mediaDataUrls: Record<string, string> = {};
      const mediaClipLookup: Record<string, BentangMediaClip> = {};

      const allZipPaths = Object.keys(zip.files);
      for (const zPath of allZipPaths) {
        const zEntry = zip.file(zPath);
        if (!zEntry || zEntry.dir) continue;
        const cleanZ = zPath.replace(/^\/+/, '').replace(/\\/g, '/');
        const lowerZ = cleanZ.toLowerCase();

        // Consider any file in media/ or embeddings/ or any file with an image/video/audio extension
        const isLikelyMedia =
          lowerZ.includes('/media/') ||
          lowerZ.startsWith('media/') ||
          /\.(png|jpe?g|jfif|gif|webp|svg|bmp|dib|tif|tiff|ico|avif|emf|wmf|mp4|webm|mov|mp3|wav|ogg|m4a)$/i.test(
            lowerZ
          );
        if (!isLikelyMedia) continue;

        try {
          const rawBytes = await zEntry.async('uint8array');
          if (rawBytes.length === 0) continue;

          const detected = detectMediaMimeType(cleanZ, rawBytes);
          const baseName = cleanZ.split('/').pop() || cleanZ;
          const baseNameLower = baseName.toLowerCase();
          const stemLower = baseNameLower.replace(/\.[^.]+$/, '');

          if (detected && detected.category === 'image') {
            const b64 = uint8ToBase64(rawBytes);
            const dataUrl = `data:${detected.mime};base64,${b64}`;
            mediaDataUrls[cleanZ] = dataUrl;
            mediaDataUrls[lowerZ] = dataUrl;
            mediaDataUrls[baseName] = dataUrl;
            mediaDataUrls[baseNameLower] = dataUrl;
            if (!mediaDataUrls[stemLower]) {
              mediaDataUrls[stemLower] = dataUrl;
            }
          } else if (
            detected &&
            (detected.category === 'video' || detected.category === 'audio')
          ) {
            const b64 = uint8ToBase64(rawBytes);
            const dataUrl = `data:${detected.mime};base64,${b64}`;
            const clip: BentangMediaClip = {
              id: `clip-${baseNameLower}`,
              name: baseName,
              mimeType: detected.mime,
              dataUrl,
              kind: detected.category,
            };
            mediaClipLookup[cleanZ] = clip;
            mediaClipLookup[lowerZ] = clip;
            mediaClipLookup[baseNameLower] = clip;
          } else if (/\.(emf|wmf)$/i.test(lowerZ)) {
            // Try extracting embedded PNG/JPEG bitmap inside EMF/WMF metafile
            const innerImgs = extractEmbeddedImagesFromBinaryPpt(rawBytes);
            if (innerImgs.length > 0) {
              mediaDataUrls[cleanZ] = innerImgs[0];
              mediaDataUrls[lowerZ] = innerImgs[0];
              mediaDataUrls[baseName] = innerImgs[0];
              mediaDataUrls[baseNameLower] = innerImgs[0];
            }
          }
        } catch {
          // ignore unreadable media entry
        }
      }

      const resolveMediaDataUrl = (targetPath: string): string | undefined => {
        if (!targetPath) return undefined;
        if (targetPath.startsWith('data:image/')) return targetPath;
        const clean = targetPath.replace(/^\/+/, '').replace(/\\/g, '/');
        const lower = clean.toLowerCase();
        const base = lower.split('/').pop() || lower;
        const stem = base.replace(/\.[^.]+$/, '');
        return (
          mediaDataUrls[clean] ||
          mediaDataUrls[lower] ||
          mediaDataUrls[base] ||
          mediaDataUrls[stem]
        );
      };

      const parseRels = async (
        relsPath: string,
        sourceDir = 'ppt/slides'
      ): Promise<Record<string, { targetPath: string; type: string; dataUrl?: string; mediaClip?: BentangMediaClip }>> => {
        const map: Record<
          string,
          {
            targetPath: string;
            type: string;
            dataUrl?: string;
            mediaClip?: BentangMediaClip;
          }
        > = {};
        const rf = getZipFile(relsPath);
        if (!rf) return map;
        try {
          const xmlStr = await rf.async('string');
          const doc = new DOMParser().parseFromString(xmlStr, 'application/xml');
          const rels = Array.from(doc.getElementsByTagName('*')).filter(
            (el) => getLocalTag(el) === 'Relationship'
          );
          for (const rel of rels) {
            const id = rel.getAttribute('Id');
            const target = rel.getAttribute('Target');
            const type = rel.getAttribute('Type') || '';
            if (id && target) {
              const normalized = resolveRelativeZipPath(sourceDir, target);
              const dataUrl = resolveMediaDataUrl(normalized);
              const lowerNorm = normalized.toLowerCase();
              const baseNorm = lowerNorm.split('/').pop() || lowerNorm;
              const mediaClip =
                mediaClipLookup[normalized] ||
                mediaClipLookup[lowerNorm] ||
                mediaClipLookup[baseNorm];
              map[id] = {
                targetPath: normalized,
                type,
                dataUrl,
                mediaClip,
              };
            }
          }
        } catch {
          // ignore
        }
        return map;
      };

      const resolveTypeface = (rawTf: string | null | undefined): string | undefined => {
        if (!rawTf) return undefined;
        if (rawTf === '+mj-lt') return majorFontName;
        if (rawTf === '+mn-lt') return minorFontName;
        if (rawTf.startsWith('+')) return minorFontName;
        return rawTf;
      };

      // Extract richly formatted paragraphs from any XML element containing <a:p> or <a:t>
      const extractParagraphsFromElement = (
        container: Element,
        masterFallback?: { fontSizePt?: number; textColor?: string; fontFamily?: string; bold?: boolean }
      ): {
        plainLines: string[];
        htmlLines: string[];
        firstFontColor?: string;
        firstFontSizePt?: number;
        firstFontFamily?: string;
        firstAlign?: 'left' | 'center' | 'right';
        verticalAlign?: 'top' | 'middle' | 'bottom';
        isBold?: boolean;
        isItalic?: boolean;
        isUnderline?: boolean;
      } => {
        const plainLines: string[] = [];
        const htmlLines: string[] = [];
        let firstFontColor: string | undefined;
        let firstFontSizePt: number | undefined;
        let firstFontFamily: string | undefined;
        let firstAlign: 'left' | 'center' | 'right' | undefined;
        let verticalAlign: 'top' | 'middle' | 'bottom' | undefined;
        let anyBold = false;
        let anyItalic = false;
        let anyUnderline = false;

        // Read <a:bodyPr anchor="t|ctr|b"> inside container if present
        const bodyPr = Array.from(container.getElementsByTagName('*')).find(
          (el) => getLocalTag(el) === 'bodyPr'
        );
        if (bodyPr) {
          const anchor = (getXmlAttr(bodyPr, 'anchor') || '').toLowerCase();
          if (anchor === 't') verticalAlign = 'top';
          else if (anchor === 'ctr') verticalAlign = 'middle';
          else if (anchor === 'b') verticalAlign = 'bottom';
        }

        // Read <a:lstStyle> inside txBody for level-0 default run styling
        const lstStyle = Array.from(container.getElementsByTagName('*')).find(
          (el) => getLocalTag(el) === 'lstStyle'
        );
        const lvlDefaultStyle: Record<
          number,
          { color?: string; fontSizePt?: number; fontFamily?: string; bold?: boolean }
        > = {};
        if (lstStyle) {
          for (let l = 1; l <= 5; l++) {
            const lvlNode = Array.from(lstStyle.children).find(
              (c) => getLocalTag(c) === `lvl${l}pPr`
            );
            if (lvlNode) {
              const defRPr = Array.from(lvlNode.children).find(
                (c) => getLocalTag(c) === 'defRPr'
              );
              if (defRPr) {
                const szRaw = Number(getXmlAttr(defRPr, 'sz') || '0');
                const latEl = Array.from(defRPr.children).find(
                  (c) => getLocalTag(c) === 'latin'
                );
                lvlDefaultStyle[l - 1] = {
                  color: extractColorFromXmlNode(defRPr, themeColors),
                  fontSizePt: szRaw > 0 ? Math.round(szRaw / 100) : undefined,
                  fontFamily: resolveTypeface(latEl ? getXmlAttr(latEl, 'typeface') : undefined),
                  bold: getXmlAttr(defRPr, 'b') === '1' || getXmlAttr(defRPr, 'b') === 'true',
                };
              }
            }
          }
        }

        const pNodes = Array.from(container.getElementsByTagName('*')).filter(
          (el) => getLocalTag(el) === 'p'
        );

        if (pNodes.length === 0) {
          const tNodes = Array.from(container.getElementsByTagName('*')).filter(
            (el) => getLocalTag(el) === 't'
          );
          const combined = tNodes
            .map((t) => t.textContent || '')
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
          if (combined) {
            plainLines.push(combined);
            htmlLines.push(`<p>${escapeHtml(combined)}</p>`);
          }
          return { plainLines, htmlLines, verticalAlign };
        }

        const autoNumCounters = new Map<number, number>();

        for (const pNode of pNodes) {
          // Avoid duplicate <a:p> inside <mc:Fallback> if <mc:Choice> already has text
          const parentAlt = (() => {
            let curr: Element | null = pNode.parentElement;
            while (curr && curr !== container) {
              if (getLocalTag(curr) === 'Fallback') return curr;
              curr = curr.parentElement;
            }
            return null;
          })();
          if (parentAlt && parentAlt.parentElement) {
            const hasChoiceText = Array.from(parentAlt.parentElement.children).some(
              (c) =>
                getLocalTag(c) === 'Choice' &&
                (c.textContent || '').trim().length > 0
            );
            if (hasChoiceText) continue;
          }

          let linePlain = '';
          let lineHtml = '';

          const pPr = Array.from(pNode.children).find(
            (c) => getLocalTag(c) === 'pPr'
          );
          const lvl = Number((pPr && getXmlAttr(pPr, 'lvl')) || '0') || 0;
          const pAlignAttr = pPr ? (getXmlAttr(pPr, 'algn') || '').toLowerCase() : '';
          const pAlign: 'left' | 'center' | 'right' | 'justify' | undefined =
            pAlignAttr === 'ctr'
              ? 'center'
              : pAlignAttr === 'r'
              ? 'right'
              : pAlignAttr === 'just'
              ? 'justify'
              : pAlignAttr === 'l'
              ? 'left'
              : undefined;

          if (pAlign && !firstAlign && pAlign !== 'justify') {
            firstAlign = pAlign;
          }

          // Bullet / AutoNumber markers inside <a:pPr>
          let bulletPrefixHtml = '';
          let bulletPrefixPlain = '';
          if (pPr) {
            const hasBuNone = Array.from(pPr.children).some(
              (c) => getLocalTag(c) === 'buNone'
            );
            if (!hasBuNone) {
              const buCharEl = Array.from(pPr.children).find(
                (c) => getLocalTag(c) === 'buChar'
              );
              const buAutoEl = Array.from(pPr.children).find(
                (c) => getLocalTag(c) === 'buAutoNum'
              );
              if (buAutoEl) {
                const startAt = Number(getXmlAttr(buAutoEl, 'startAt') || '1') || 1;
                const nextNum = (autoNumCounters.get(lvl) ?? startAt - 1) + 1;
                autoNumCounters.set(lvl, nextNum);
                const buType = (getXmlAttr(buAutoEl, 'type') || '').toLowerCase();
                let label = `${nextNum}.`;
                if (buType.includes('alphalc')) {
                  label = `${String.fromCharCode(97 + ((nextNum - 1) % 26))}.`;
                } else if (buType.includes('alphauc')) {
                  label = `${String.fromCharCode(65 + ((nextNum - 1) % 26))}.`;
                }
                bulletPrefixPlain = `${label} `;
                bulletPrefixHtml = `<span style="margin-right: 0.35em;">${escapeHtml(label)}</span>`;
              } else if (buCharEl) {
                const ch = getXmlAttr(buCharEl, 'char') || '•';
                bulletPrefixPlain = `${ch} `;
                bulletPrefixHtml = `<span style="margin-right: 0.35em;">${escapeHtml(ch)}</span>`;
              }
            }
          }

          const lvlDefaults = lvlDefaultStyle[lvl] || lvlDefaultStyle[0] || {};
          const pDefRPr = pPr
            ? Array.from(pPr.children).find((c) => getLocalTag(c) === 'defRPr')
            : undefined;
          const pDefClr = pDefRPr ? extractColorFromXmlNode(pDefRPr, themeColors) : undefined;
          const pDefSzRaw = pDefRPr ? Number(getXmlAttr(pDefRPr, 'sz') || '0') : 0;
          const pDefSz = pDefSzRaw > 0 ? Math.round(pDefSzRaw / 100) : undefined;

          const collectRuns = (node: Element) => {
            for (let i = 0; i < node.children.length; i++) {
              const ch = node.children[i];
              const tag = getLocalTag(ch);
              if (tag === 'r' || tag === 'fld') {
                let runTxt = '';
                let isBold = Boolean(lvlDefaults.bold ?? masterFallback?.bold);
                let isItalic = false;
                let isUnderline = false;
                let isStrike = false;
                let baseline = 0;
                let runColor: string | undefined = pDefClr || lvlDefaults.color || masterFallback?.textColor;
                let runHighlight: string | undefined;
                let runSzPt: number | undefined = pDefSz || lvlDefaults.fontSizePt || masterFallback?.fontSizePt;
                let runFont: string | undefined = lvlDefaults.fontFamily || masterFallback?.fontFamily;

                for (let j = 0; j < ch.children.length; j++) {
                  const sub = ch.children[j];
                  const subTag = getLocalTag(sub);
                  if (subTag === 'rPr') {
                    const bAttr = getXmlAttr(sub, 'b');
                    if (bAttr === '1' || bAttr === 'true') {
                      isBold = true;
                      anyBold = true;
                    } else if (bAttr === '0' || bAttr === 'false') {
                      isBold = false;
                    }
                    if (getXmlAttr(sub, 'i') === '1' || getXmlAttr(sub, 'i') === 'true') {
                      isItalic = true;
                      anyItalic = true;
                    }
                    const uVal = getXmlAttr(sub, 'u');
                    if (uVal && uVal !== 'none' && uVal !== '0') {
                      isUnderline = true;
                      anyUnderline = true;
                    }
                    const sVal = getXmlAttr(sub, 'strike');
                    if (sVal && sVal !== 'noStrike' && sVal !== 'none' && sVal !== '0') {
                      isStrike = true;
                    }
                    const baseRaw = Number(getXmlAttr(sub, 'baseline') || '0');
                    if (!Number.isNaN(baseRaw) && baseRaw !== 0) baseline = baseRaw;

                    const szVal = Number(getXmlAttr(sub, 'sz') || '0');
                    if (szVal > 0) {
                      runSzPt = Math.round((szVal / 100) * 10) / 10;
                      if (!firstFontSizePt) firstFontSizePt = Math.round(szVal / 100);
                    }
                    const latEl = Array.from(sub.children).find((c) => getLocalTag(c) === 'latin');
                    if (latEl) {
                      const tf = resolveTypeface(getXmlAttr(latEl, 'typeface'));
                      if (tf) {
                        runFont = tf;
                        if (!firstFontFamily) firstFontFamily = tf;
                      }
                    }
                    const hlEl = Array.from(sub.children).find((c) => getLocalTag(c) === 'highlight');
                    if (hlEl) {
                      runHighlight = extractColorFromXmlNode(hlEl, themeColors);
                    }
                    // Extract solidFill / gradFill text color (ignoring highlight child)
                    const solidEl = Array.from(sub.children).find((c) => getLocalTag(c) === 'solidFill');
                    const rClr = solidEl
                      ? extractColorFromXmlNode(solidEl, themeColors)
                      : extractColorFromXmlNode(sub, themeColors);
                    if (rClr) {
                      runColor = rClr;
                      if (!firstFontColor) firstFontColor = rClr;
                    }
                  } else if (subTag === 't') {
                    runTxt += sub.textContent || '';
                  }
                }

                if (!runTxt) {
                  const deepT = Array.from(ch.getElementsByTagName('*')).filter(
                    (el) => getLocalTag(el) === 't'
                  );
                  runTxt = deepT.map((t) => t.textContent || '').join('');
                }

                if (runTxt) {
                  linePlain += runTxt;
                  let formatted = escapeHtml(runTxt);
                  if (baseline > 0) formatted = `<sup>${formatted}</sup>`;
                  else if (baseline < 0) formatted = `<sub>${formatted}</sub>`;
                  if (isStrike) formatted = `<s>${formatted}</s>`;
                  if (isUnderline) formatted = `<u>${formatted}</u>`;
                  if (isItalic) formatted = `<em>${formatted}</em>`;
                  if (isBold) formatted = `<strong>${formatted}</strong>`;

                  const runStyles: string[] = [];
                  if (runColor) runStyles.push(`color: ${runColor}`);
                  if (runSzPt) runStyles.push(`font-size: ${runSzPt}pt`);
                  if (runFont) runStyles.push(`font-family: '${runFont.replace(/'/g, '')}', sans-serif`);
                  if (runHighlight) runStyles.push(`background-color: ${runHighlight}`);
                  const ptAttr = runSzPt ? ` data-pt="${runSzPt}"` : '';

                  if (runStyles.length > 0 || ptAttr) {
                    lineHtml += `<span${ptAttr} style="${runStyles.join('; ')}">${formatted}</span>`;
                  } else {
                    lineHtml += formatted;
                  }
                }
              } else if (tag === 't') {
                const txt = ch.textContent || '';
                linePlain += txt;
                lineHtml += escapeHtml(txt);
              } else if (tag === 'br') {
                linePlain += '\n';
                lineHtml += '<br/>';
              } else if (
                tag !== 'pPr' &&
                tag !== 'endParaRPr' &&
                ch.children.length > 0
              ) {
                collectRuns(ch);
              }
            }
          };

          collectRuns(pNode);

          const trimmedPlain = (bulletPrefixPlain + linePlain).replace(/[ \t]+/g, ' ').trim();
          const trimmedHtml = lineHtml.trim();
          if (trimmedPlain) {
            plainLines.push(trimmedPlain);
            const pStyles: string[] = [];
            if (pAlign) pStyles.push(`text-align: ${pAlign}`);
            if (lvl > 0) pStyles.push(`padding-left: ${lvl * 16}px`);
            const pStyleAttr = pStyles.length ? ` style="${pStyles.join('; ')}"` : '';
            htmlLines.push(
              `<p${pStyleAttr}>${bulletPrefixHtml}${trimmedHtml || escapeHtml(trimmedPlain)}</p>`
            );
          }
        }

        if (!firstFontColor && masterFallback?.textColor) firstFontColor = masterFallback.textColor;
        if (!firstFontSizePt && masterFallback?.fontSizePt) firstFontSizePt = masterFallback.fontSizePt;
        if (!firstFontFamily && masterFallback?.fontFamily) firstFontFamily = masterFallback.fontFamily;

        return {
          plainLines,
          htmlLines,
          firstFontColor,
          firstFontSizePt,
          firstFontFamily,
          firstAlign,
          verticalAlign,
          isBold: anyBold,
          isItalic: anyItalic,
          isUnderline: anyUnderline,
        };
      };

      // Extract background (<p:bg>, including <p:bgPr> and <p:bgRef>) from slide, slideLayout, or slideMaster
      const extractSlideBackground = (
        doc: Document,
        relsMap: Record<string, { targetPath: string; type: string; dataUrl?: string }>
      ): {
        backgroundImageUrl?: string;
        backgroundGradient?: string;
        backgroundColor?: string;
      } => {
        const bgNode = Array.from(doc.getElementsByTagName('*')).find(
          (el) => getLocalTag(el) === 'bg'
        );
        if (!bgNode) return {};

        // 1. Check <a:blipFill> inside <p:bg>
        const blipNodes = Array.from(bgNode.getElementsByTagName('*')).filter(
          (el) => getLocalTag(el) === 'blip' || getLocalTag(el) === 'svgBlip'
        );
        for (const blip of blipNodes) {
          const rId =
            getXmlAttr(blip, 'embed') ||
            getXmlAttr(blip, 'link') ||
            getXmlAttr(blip, 'id');
          if (rId && relsMap[rId]?.dataUrl) {
            return { backgroundImageUrl: relsMap[rId].dataUrl };
          }
        }

        // 2. Check <a:gradFill> inside <p:bg>
        const gradFill = Array.from(bgNode.getElementsByTagName('*')).find(
          (el) => getLocalTag(el) === 'gradFill'
        );
        if (gradFill) {
          const { gradientCss, firstColor } = extractGradientFromXmlNode(
            gradFill,
            themeColors
          );
          if (gradientCss || firstColor) {
            return {
              backgroundGradient: gradientCss,
              backgroundColor: firstColor,
            };
          }
        }

        // 3. Check <a:solidFill> or <p:bgRef> inside <p:bg>
        const bgRefNode = Array.from(bgNode.children).find(
          (el) => getLocalTag(el) === 'bgRef'
        );
        if (bgRefNode) {
          const refClr = extractColorFromXmlNode(bgRefNode, themeColors);
          if (refClr) return { backgroundColor: refClr };
          const refIdx = Number(getXmlAttr(bgRefNode, 'idx') || '0');
          if (refIdx === 1001 || refIdx === 1) return { backgroundColor: themeColors.bg1 };
          if (refIdx === 1002 || refIdx === 2) return { backgroundColor: themeColors.bg2 };
          if (refIdx === 1003 || refIdx === 3) return { backgroundColor: themeColors.dk1 };
          if (refIdx === 1004 || refIdx === 4) return { backgroundColor: themeColors.dk2 };
        }

        const solidColor = extractColorFromXmlNode(bgNode, themeColors);
        if (solidColor) {
          return { backgroundColor: solidColor };
        }
        return {};
      };

      // Extract positioned visual elements (<p:pic>, <p:sp>, <p:grpSp>) from any <p:spTree>
      interface GroupTransform {
        parentX: number;
        parentY: number;
        parentW: number;
        parentH: number;
        chX: number;
        chY: number;
        chW: number;
        chH: number;
      }

      const mapEmuToSlidePct = (
        x: number,
        y: number,
        w: number,
        h: number,
        grpStack: GroupTransform[]
      ): { xPct: number; yPct: number; wPct: number; hPct: number } => {
        let curX = x;
        let curY = y;
        let curW = w;
        let curH = h;
        for (let i = grpStack.length - 1; i >= 0; i--) {
          const g = grpStack[i];
          if (g.chW > 0 && g.chH > 0) {
            const scaleX = g.parentW / g.chW;
            const scaleY = g.parentH / g.chH;
            curX = g.parentX + (curX - g.chX) * scaleX;
            curY = g.parentY + (curY - g.chY) * scaleY;
            curW = curW * scaleX;
            curH = curH * scaleY;
          }
        }
        const xPct = Math.max(
          0,
          Math.min(96, Number(((curX / slideWidthEmu) * 100).toFixed(2)))
        );
        const yPct = Math.max(
          0,
          Math.min(96, Number(((curY / slideHeightEmu) * 100).toFixed(2)))
        );
        const wPct = Math.max(
          4,
          Math.min(100 - xPct, Number(((curW / slideWidthEmu) * 100).toFixed(2)))
        );
        const hPct = Math.max(
          4,
          Math.min(100 - yPct, Number(((curH / slideHeightEmu) * 100).toFixed(2)))
        );
        return { xPct, yPct, wPct, hPct };
      };

      const readXfrmBox = (
        el: Element
      ): {
        x: number;
        y: number;
        w: number;
        h: number;
        rotDeg: number;
      } | null => {
        const xfrm = Array.from(el.getElementsByTagName('*')).find(
          (n) => getLocalTag(n) === 'xfrm'
        );
        if (!xfrm) return null;
        const off = Array.from(xfrm.children).find(
          (n) => getLocalTag(n) === 'off'
        );
        const ext = Array.from(xfrm.children).find(
          (n) => getLocalTag(n) === 'ext'
        );
        if (!off || !ext) return null;
        const x = Number(getXmlAttr(off, 'x') || '0');
        const y = Number(getXmlAttr(off, 'y') || '0');
        const w = Number(getXmlAttr(ext, 'cx') || '0');
        const h = Number(getXmlAttr(ext, 'cy') || '0');
        const rotRaw = Number(getXmlAttr(xfrm, 'rot') || '0');
        const rotDeg = rotRaw ? Math.round(rotRaw / 60000) : 0;
        if (w <= 0 || h <= 0) return null;
        return { x, y, w, h, rotDeg };
      };

      const parsedSlides: BentangSlide[] = [];

      for (let idx = 0; idx < orderedSlidePaths.length; idx++) {
        const sPath = orderedSlidePaths[idx];
        const sf = getZipFile(sPath);
        if (!sf) continue;

        const cleanSPath = sPath.replace(/^\/+/, '').replace(/\\/g, '/');
        const slideFileName = cleanSPath.split('/').pop()!;
        const slideDir =
          cleanSPath.split('/').slice(0, -1).join('/') || 'ppt/slides';
        const slideRelsMap = await parseRels(
          `${slideDir}/_rels/${slideFileName}.rels`,
          slideDir
        );

        const xmlStr = await sf.async('string');
        const xmlDoc = new DOMParser().parseFromString(xmlStr, 'application/xml');

        // Also locate linked slideLayout and slideMaster for background & decorative images
        let layoutDoc: Document | null = null;
        let layoutRelsMap: Record<
          string,
          { targetPath: string; type: string; dataUrl?: string }
        > = {};
        let masterDoc: Document | null = null;
        let masterRelsMap: Record<
          string,
          { targetPath: string; type: string; dataUrl?: string }
        > = {};

        const layoutRel = Object.values(slideRelsMap).find((r) =>
          /slideLayout/i.test(r.type) || /slideLayouts\/slideLayout\d+\.xml$/i.test(r.targetPath)
        );
        if (layoutRel) {
          const lf = getZipFile(layoutRel.targetPath);
          if (lf) {
            try {
              const lXml = await lf.async('string');
              layoutDoc = new DOMParser().parseFromString(lXml, 'application/xml');
              const lFile = layoutRel.targetPath.split('/').pop()!;
              const lDir =
                layoutRel.targetPath.split('/').slice(0, -1).join('/') ||
                'ppt/slideLayouts';
              layoutRelsMap = await parseRels(
                `${lDir}/_rels/${lFile}.rels`,
                lDir
              );

              const masterRel = Object.values(layoutRelsMap).find((r) =>
                /slideMaster/i.test(r.type) ||
                /slideMasters\/slideMaster\d+\.xml$/i.test(r.targetPath)
              );
              if (masterRel) {
                const mf = getZipFile(masterRel.targetPath);
                if (mf) {
                  const mXml = await mf.async('string');
                  masterDoc = new DOMParser().parseFromString(
                    mXml,
                    'application/xml'
                  );
                  const mFile = masterRel.targetPath.split('/').pop()!;
                  const mDir =
                    masterRel.targetPath.split('/').slice(0, -1).join('/') ||
                    'ppt/slideMasters';
                  masterRelsMap = await parseRels(
                    `${mDir}/_rels/${mFile}.rels`,
                    mDir
                  );
                }
              }
            } catch {
              // ignore layout/master parse errors
            }
          }
        }

        // Resolve Slide Background (Slide -> SlideLayout -> SlideMaster)
        const slideBg = extractSlideBackground(xmlDoc, slideRelsMap);
        const layoutBg = layoutDoc
          ? extractSlideBackground(layoutDoc, layoutRelsMap)
          : {};
        const masterBg = masterDoc
          ? extractSlideBackground(masterDoc, masterRelsMap)
          : {};

        const finalBackgroundImageUrl =
          slideBg.backgroundImageUrl ||
          layoutBg.backgroundImageUrl ||
          masterBg.backgroundImageUrl;
        const finalBackgroundGradient =
          slideBg.backgroundGradient ||
          layoutBg.backgroundGradient ||
          masterBg.backgroundGradient;
        const finalPageColor =
          slideBg.backgroundColor ||
          layoutBg.backgroundColor ||
          masterBg.backgroundColor;

        // Parse Slide Transitions & Element Animations from slide XML
        const { transition, transitionDurationMs } =
          parseSlideTransitionFromXml(xmlDoc);
        const { bySpid: animBySpid, defaultAnimation } =
          parseSlideAnimationsFromXml(xmlDoc);

        let slideTitle = '';
        let slideSubtitle = '';
        const bodyPlainLines: string[] = [];
        const bodyHtmlParagraphs: string[] = [];
        const rightColPlainLines: string[] = [];
        const allTables: string[][][] = [];
        const slideImages: string[] = [];
        const smartArtItems: string[] = [];
        const visualElements: BentangVisualElement[] = [];
        const slideMediaClips: BentangMediaClip[] = [];

        // Collect media clips referenced in slideRelsMap
        for (const rel of Object.values(slideRelsMap)) {
          if (
            rel.mediaClip &&
            !slideMediaClips.some((c) => c.id === rel.mediaClip!.id)
          ) {
            slideMediaClips.push(rel.mediaClip);
          }
        }

        let zOrderCounter = 1;
        const seenVisualImgPos = new Set<string>();
        const seenShapeTextSet = new Set<string>();

        const addUniqueSlideImage = (dataUrl: string | undefined) => {
          if (dataUrl && dataUrl.startsWith('data:image/')) {
            if (!slideImages.includes(dataUrl)) {
              slideImages.push(dataUrl);
            }
          }
        };

        // Resolve Slide Master txStyles defaults (titleStyle / bodyStyle / otherStyle)
        const masterDefaults = {
          title: {} as { fontSizePt?: number; textColor?: string; fontFamily?: string; bold?: boolean },
          body: {} as { fontSizePt?: number; textColor?: string; fontFamily?: string; bold?: boolean },
          other: {} as { fontSizePt?: number; textColor?: string; fontFamily?: string; bold?: boolean },
        };
        if (masterDoc) {
          const readTxStyle = (styleEl: Element | undefined) => {
            if (!styleEl) return {};
            const lvl1 = Array.from(styleEl.children).find((c) => getLocalTag(c) === 'lvl1pPr');
            const defRPr = lvl1 && Array.from(lvl1.children).find((c) => getLocalTag(c) === 'defRPr');
            if (!defRPr) return {};
            const szRaw = Number(getXmlAttr(defRPr, 'sz') || '0');
            const latEl = Array.from(defRPr.children).find((c) => getLocalTag(c) === 'latin');
            return {
              textColor: extractColorFromXmlNode(defRPr, themeColors),
              fontSizePt: szRaw > 0 ? Math.round(szRaw / 100) : undefined,
              fontFamily: resolveTypeface(latEl ? getXmlAttr(latEl, 'typeface') : undefined),
              bold: getXmlAttr(defRPr, 'b') === '1' || getXmlAttr(defRPr, 'b') === 'true',
            };
          };
          const txStyles = Array.from(masterDoc.getElementsByTagName('*')).find(
            (el) => getLocalTag(el) === 'txStyles'
          );
          if (txStyles) {
            masterDefaults.title = readTxStyle(
              Array.from(txStyles.children).find((c) => getLocalTag(c) === 'titleStyle')
            );
            masterDefaults.body = readTxStyle(
              Array.from(txStyles.children).find((c) => getLocalTag(c) === 'bodyStyle')
            );
            masterDefaults.other = readTxStyle(
              Array.from(txStyles.children).find((c) => getLocalTag(c) === 'otherStyle')
            );
          }
        }

        // Helper to extract visual elements (images, shapes, textboxes) from Layout/Master or Slide
        const walkShapeTree = (
          treeNode: Element,
          relsMap: Record<string, { targetPath: string; type: string; dataUrl?: string }>,
          grpStack: GroupTransform[],
          isMasterOrLayout: boolean
        ) => {
          for (let i = 0; i < treeNode.children.length; i++) {
            const child = treeNode.children[i];
            const tag = getLocalTag(child);

            if (tag === 'AlternateContent') {
              const choice = Array.from(child.children).find(
                (c) => getLocalTag(c) === 'Choice'
              );
              const fallback = Array.from(child.children).find(
                (c) => getLocalTag(c) === 'Fallback'
              );
              if (fallback) {
                walkShapeTree(fallback, relsMap, grpStack, isMasterOrLayout);
              } else if (choice) {
                walkShapeTree(choice, relsMap, grpStack, isMasterOrLayout);
              }
              continue;
            }

            if (tag === 'grpSp') {
              const grpSpPr = Array.from(child.children).find(
                (c) => getLocalTag(c) === 'grpSpPr'
              );
              const nextStack = [...grpStack];
              if (grpSpPr) {
                const xfrm = Array.from(grpSpPr.children).find(
                  (c) => getLocalTag(c) === 'xfrm'
                );
                if (xfrm) {
                  const off = Array.from(xfrm.children).find(
                    (c) => getLocalTag(c) === 'off'
                  );
                  const ext = Array.from(xfrm.children).find(
                    (c) => getLocalTag(c) === 'ext'
                  );
                  const chOff = Array.from(xfrm.children).find(
                    (c) => getLocalTag(c) === 'chOff'
                  );
                  const chExt = Array.from(xfrm.children).find(
                    (c) => getLocalTag(c) === 'chExt'
                  );
                  if (off && ext && chOff && chExt) {
                    nextStack.push({
                      parentX: Number(getXmlAttr(off, 'x') || '0'),
                      parentY: Number(getXmlAttr(off, 'y') || '0'),
                      parentW: Number(getXmlAttr(ext, 'cx') || '0'),
                      parentH: Number(getXmlAttr(ext, 'cy') || '0'),
                      chX: Number(getXmlAttr(chOff, 'x') || '0'),
                      chY: Number(getXmlAttr(chOff, 'y') || '0'),
                      chW: Number(getXmlAttr(chExt, 'cx') || '0'),
                      chH: Number(getXmlAttr(chExt, 'cy') || '0'),
                    });
                  }
                }
              }
              walkShapeTree(child, relsMap, nextStack, isMasterOrLayout);
              continue;
            }

            // Picture element (<p:pic>)
            if (tag === 'pic') {
              const cNvPr = Array.from(child.getElementsByTagName('*')).find(
                (el) => getLocalTag(el) === 'cNvPr'
              );
              const spid = cNvPr ? getXmlAttr(cNvPr, 'id') || undefined : undefined;
              const picName = cNvPr ? getXmlAttr(cNvPr, 'name') || 'Gambar Slaid' : 'Gambar Slaid';

              const blips = Array.from(child.getElementsByTagName('*')).filter(
                (el) =>
                  getLocalTag(el) === 'blip' ||
                  getLocalTag(el) === 'svgBlip' ||
                  getLocalTag(el) === 'imagedata'
              );
              let imgDataUrl: string | undefined;
              for (const b of blips) {
                const rId =
                  getXmlAttr(b, 'embed') ||
                  getXmlAttr(b, 'link') ||
                  getXmlAttr(b, 'id');
                if (rId && relsMap[rId]?.dataUrl) {
                  imgDataUrl = relsMap[rId].dataUrl;
                  if (!imgDataUrl.startsWith('data:image/svg')) break;
                }
              }

              if (imgDataUrl) {
                addUniqueSlideImage(imgDataUrl);
                const box = readXfrmBox(child);
                const coords = box
                  ? mapEmuToSlidePct(box.x, box.y, box.w, box.h, grpStack)
                  : {
                      xPct: 50,
                      yPct: 18,
                      wPct: 44,
                      hPct: 62,
                    };
                const posKey = `${imgDataUrl.slice(0, 64)}:${Math.round(coords.xPct)}:${Math.round(coords.yPct)}`;
                if (!seenVisualImgPos.has(posKey)) {
                  seenVisualImgPos.add(posKey);
                  zOrderCounter++;
                  const animInfo = spid ? animBySpid[spid] : undefined;
                  visualElements.push({
                    id: `ve-img-${idx}-${zOrderCounter}`,
                    spid,
                    name: picName,
                    kind: 'image',
                    xPct: coords.xPct,
                    yPct: coords.yPct,
                    wPct: coords.wPct,
                    hPct: coords.hPct,
                    rotation: box?.rotDeg || 0,
                    zIndex: isMasterOrLayout ? zOrderCounter : zOrderCounter + 20,
                    imageDataUrl: imgDataUrl,
                    objectFit: 'contain',
                    animation:
                      animInfo?.animation ||
                      (isMasterOrLayout ? 'fadeIn' : 'zoomIn'),
                    animationDurationMs: animInfo?.durationMs || 650,
                    animationDelayMs:
                      animInfo?.delayMs ??
                      Math.min(1200, (zOrderCounter - 1) * 140),
                    animationOrder: animInfo?.order || zOrderCounter,
                  });
                }
              }
              continue;
            }

            // Shape or TextBox (<p:sp>)
            if (tag === 'sp') {
              const phNode = Array.from(child.getElementsByTagName('*')).find(
                (el) => getLocalTag(el) === 'ph'
              );
              const phType = phNode
                ? (getXmlAttr(phNode, 'type') || '').toLowerCase()
                : '';

              // Skip master/layout placeholder templates unless parsing a .potx template layout directly
              if (isMasterOrLayout && phNode && !isTemplateLayoutFallback) {
                continue;
              }
              if (phType === 'sldnum' || phType === 'dt' || phType === 'ftr') {
                continue;
              }

              const cNvPr = Array.from(child.getElementsByTagName('*')).find(
                (el) => getLocalTag(el) === 'cNvPr'
              );
              const spid = cNvPr ? getXmlAttr(cNvPr, 'id') || undefined : undefined;
              const spName = cNvPr ? getXmlAttr(cNvPr, 'name') || 'Bentuk Slaid' : 'Bentuk Slaid';

              const spPr = Array.from(child.children).find(
                (c) => getLocalTag(c) === 'spPr'
              );

              let shapeImgUrl: string | undefined;
              if (spPr) {
                const spBlips = Array.from(spPr.getElementsByTagName('*')).filter(
                  (el) => getLocalTag(el) === 'blip' || getLocalTag(el) === 'svgBlip'
                );
                for (const b of spBlips) {
                  const rId =
                    getXmlAttr(b, 'embed') ||
                    getXmlAttr(b, 'link') ||
                    getXmlAttr(b, 'id');
                  if (rId && relsMap[rId]?.dataUrl) {
                    shapeImgUrl = relsMap[rId].dataUrl;
                    break;
                  }
                }
              }

              if (shapeImgUrl) {
                addUniqueSlideImage(shapeImgUrl);
              }

              // Extract shape geometry, fill color (spPr + p:style fillRef), gradient, border
              let shapeType: BentangVisualElement['shapeType'] = 'rect';
              let fillColor: string | undefined;
              let fillGradient: string | undefined;
              let borderColor: string | undefined;
              let borderWidth = 0;

              if (spPr) {
                const prstGeom = Array.from(spPr.children).find(
                  (c) => getLocalTag(c) === 'prstGeom'
                );
                const prst = (
                  prstGeom ? getXmlAttr(prstGeom, 'prst') || '' : ''
                ).toLowerCase();
                if (prst.includes('round') || prst.includes('flowchartalternateprocess')) {
                  shapeType = 'roundRect';
                } else if (
                  prst.includes('ellipse') ||
                  prst.includes('oval') ||
                  prst.includes('circle') ||
                  prst.includes('donut')
                ) {
                  shapeType = 'ellipse';
                } else if (prst.includes('arrow') || prst.includes('chevron')) {
                  shapeType = 'arrow';
                } else if (prst.includes('diamond') || prst.includes('rhombus')) {
                  shapeType = 'diamond';
                } else if (prst.includes('callout')) {
                  shapeType = 'callout';
                } else if (prst.includes('ribbon') || prst.includes('banner')) {
                  shapeType = 'banner';
                } else if (prst.includes('line')) {
                  shapeType = 'line';
                }

                const hasNoFill = Array.from(spPr.children).some(
                  (c) => getLocalTag(c) === 'noFill'
                );
                if (!hasNoFill) {
                  const solidFill = Array.from(spPr.children).find(
                    (c) => getLocalTag(c) === 'solidFill'
                  );
                  if (solidFill) {
                    fillColor = extractColorFromXmlNode(solidFill, themeColors);
                  }
                  const gradFill = Array.from(spPr.children).find(
                    (c) => getLocalTag(c) === 'gradFill'
                  );
                  if (gradFill) {
                    const gRes = extractGradientFromXmlNode(
                      gradFill,
                      themeColors
                    );
                    fillGradient = gRes.gradientCss;
                    if (!fillColor) fillColor = gRes.firstColor;
                  }
                }

                // Fallback to <p:style><a:fillRef> if shape had no explicit spPr fill
                if (!hasNoFill && !fillColor && !fillGradient) {
                  const styleEl = Array.from(child.children).find(
                    (c) => getLocalTag(c) === 'style'
                  );
                  const fillRefEl =
                    styleEl &&
                    Array.from(styleEl.children).find((c) => getLocalTag(c) === 'fillRef');
                  if (fillRefEl && getXmlAttr(fillRefEl, 'idx') !== '0') {
                    fillColor = extractColorFromXmlNode(fillRefEl, themeColors);
                  }
                }

                const lnNode = Array.from(spPr.children).find(
                  (c) => getLocalTag(c) === 'ln'
                );
                if (lnNode) {
                  const lnNoFill = Array.from(lnNode.children).some(
                    (c) => getLocalTag(c) === 'noFill'
                  );
                  if (!lnNoFill) {
                    borderColor = extractColorFromXmlNode(lnNode, themeColors);
                    const wEmu = Number(getXmlAttr(lnNode, 'w') || '12700');
                    borderWidth = Math.max(1, Math.min(6, Math.round(wEmu / 12700)));
                  }
                }
              }

              const roleFallback =
                phType === 'title' || phType === 'ctrtitle'
                  ? masterDefaults.title
                  : phNode
                  ? masterDefaults.body
                  : masterDefaults.other;

              const allowTextExtract = !isMasterOrLayout || isTemplateLayoutFallback;
              const textExtracted = allowTextExtract
                ? extractParagraphsFromElement(child, roleFallback)
                : { plainLines: [], htmlLines: [] };

              const fullPlain = textExtracted.plainLines.join('\n').trim();
              const fullHtml = textExtracted.htmlLines.join('');

              // Populate structured slide fields (Title, Subtitle, Body, RightColumn)
              if (allowTextExtract && fullPlain) {
                const phIdx = phNode ? getXmlAttr(phNode, 'idx') || '' : '';
                const dedupKey = `${phType}:${fullPlain}`;
                if (!seenShapeTextSet.has(dedupKey)) {
                  seenShapeTextSet.add(dedupKey);

                  if (
                    !slideTitle &&
                    (phType === 'title' || phType === 'ctrtitle')
                  ) {
                    slideTitle = textExtracted.plainLines.join(' ');
                  } else if (
                    !slideSubtitle &&
                    (phType === 'subtitle' ||
                      (idx === 0 &&
                        !slideSubtitle &&
                        slideTitle &&
                        bodyPlainLines.length === 0 &&
                        textExtracted.plainLines.length <= 2))
                  ) {
                    slideSubtitle = textExtracted.plainLines.join(' ');
                  } else {
                    const isSecondColumnPlaceholder =
                      (phType === 'body' || phType === 'obj') &&
                      (phIdx === '2' || phIdx === '3') &&
                      bodyPlainLines.length > 0;

                    if (isSecondColumnPlaceholder) {
                      for (const pLine of textExtracted.plainLines) {
                        rightColPlainLines.push(pLine);
                      }
                    } else {
                      for (let pIdx = 0; pIdx < textExtracted.plainLines.length; pIdx++) {
                        bodyPlainLines.push(textExtracted.plainLines[pIdx]);
                        bodyHtmlParagraphs.push(
                          textExtracted.htmlLines[pIdx] ||
                            `<p>${escapeHtml(textExtracted.plainLines[pIdx])}</p>`
                        );
                      }
                    }
                  }
                }
              }

              // Inherit placeholder coordinates from slideLayout if slide <p:spPr> omits xfrm
              let box = readXfrmBox(child);
              if (!box && phNode && layoutDoc) {
                const matchLayoutSp = Array.from(
                  layoutDoc.getElementsByTagName('*')
                ).find((el) => {
                  if (getLocalTag(el) !== 'sp') return false;
                  const lPh = Array.from(el.getElementsByTagName('*')).find(
                    (n) => getLocalTag(n) === 'ph'
                  );
                  if (!lPh) return false;
                  const lType = (getXmlAttr(lPh, 'type') || '').toLowerCase();
                  const lIdx = getXmlAttr(lPh, 'idx') || '';
                  return (phType && lType === phType) || (lIdx && lIdx === (getXmlAttr(phNode, 'idx') || ''));
                });
                if (matchLayoutSp) {
                  box = readXfrmBox(matchLayoutSp);
                }
              }

              if (
                box &&
                (shapeImgUrl ||
                  fillColor ||
                  fillGradient ||
                  borderColor ||
                  fullPlain)
              ) {
                const coords = mapEmuToSlidePct(
                  box.x,
                  box.y,
                  box.w,
                  box.h,
                  grpStack
                );
                zOrderCounter++;
                const animInfo = spid ? animBySpid[spid] : undefined;

                visualElements.push({
                  id: `ve-sp-${idx}-${zOrderCounter}`,
                  spid,
                  name: spName,
                  kind: shapeImgUrl
                    ? 'image'
                    : fillColor || fillGradient || borderColor
                    ? 'shape'
                    : 'textbox',
                  xPct: coords.xPct,
                  yPct: coords.yPct,
                  wPct: coords.wPct,
                  hPct: coords.hPct,
                  rotation: box.rotDeg,
                  zIndex: isMasterOrLayout ? zOrderCounter : zOrderCounter + 20,
                  imageDataUrl: shapeImgUrl,
                  objectFit: 'contain',
                  shapeType,
                  fillColor,
                  fillGradient,
                  borderColor,
                  borderWidth,
                  text: fullPlain || undefined,
                  html: fullHtml || undefined,
                  textColor: textExtracted.firstFontColor,
                  fontSizePt: textExtracted.firstFontSizePt,
                  fontFamily: textExtracted.firstFontFamily,
                  verticalAlign: textExtracted.verticalAlign,
                  bold: textExtracted.isBold,
                  italic: textExtracted.isItalic,
                  underline: textExtracted.isUnderline,
                  textAlign: textExtracted.firstAlign || 'left',
                  animation:
                    animInfo?.animation ||
                    (isMasterOrLayout ? 'fadeIn' : 'flyInUp'),
                  animationDurationMs: animInfo?.durationMs || 600,
                  animationDelayMs:
                    animInfo?.delayMs ??
                    Math.min(1200, (zOrderCounter - 1) * 130),
                  animationOrder: animInfo?.order || zOrderCounter,
                });
              }
            }
          }
        };

        // 1. Walk SlideMaster and SlideLayout non-placeholder graphics/images first (back layer)
        if (masterDoc) {
          const masterSpTree = Array.from(
            masterDoc.getElementsByTagName('*')
          ).find((el) => getLocalTag(el) === 'spTree');
          if (masterSpTree) {
            walkShapeTree(masterSpTree, masterRelsMap, [], true);
          }
        }
        if (layoutDoc) {
          const layoutSpTree = Array.from(
            layoutDoc.getElementsByTagName('*')
          ).find((el) => getLocalTag(el) === 'spTree');
          if (layoutSpTree) {
            walkShapeTree(layoutSpTree, layoutRelsMap, [], true);
          }
        }

        // 2. Walk main Slide <p:spTree>
        const slideSpTree = Array.from(xmlDoc.getElementsByTagName('*')).find(
          (el) => getLocalTag(el) === 'spTree'
        );
        if (slideSpTree) {
          walkShapeTree(slideSpTree, slideRelsMap, [], false);
        }

        // 3. Also scan ALL <p:sp> in slide XML that might not have been direct children of spTree (e.g., inside graphicFrame or SmartArt fallback)
        const allElements = Array.from(xmlDoc.getElementsByTagName('*'));
        const spNodes = allElements.filter((el) => getLocalTag(el) === 'sp');
        for (const sp of spNodes) {
          if (hasAncestorTag(sp, ['tc', 'tbl'])) continue;
          const phNode = Array.from(sp.getElementsByTagName('*')).find(
            (el) => getLocalTag(el) === 'ph'
          );
          const phType = phNode
            ? (getXmlAttr(phNode, 'type') || '').toLowerCase()
            : '';
          if (phType === 'sldnum' || phType === 'dt' || phType === 'ftr') {
            continue;
          }
          const { plainLines, htmlLines } = extractParagraphsFromElement(sp);
          if (plainLines.length === 0) continue;
          const fullPlain = plainLines.join('\n').trim();
          if (!fullPlain) continue;
          const dedupKey = `${phType}:${fullPlain}`;
          if (seenShapeTextSet.has(dedupKey)) continue;
          seenShapeTextSet.add(dedupKey);

          if (!slideTitle && (phType === 'title' || phType === 'ctrtitle')) {
            slideTitle = plainLines.join(' ');
          } else {
            for (let pIdx = 0; pIdx < plainLines.length; pIdx++) {
              const pPlain = plainLines[pIdx];
              const pHtml = htmlLines[pIdx] || escapeHtml(pPlain);
              bodyPlainLines.push(pPlain);
              bodyHtmlParagraphs.push(`<p>${pHtml}</p>`);
            }
          }
        }

        // 4. Inspect SmartArt Diagrams & Charts linked via slideRelsMap
        const processedTargets = new Set<string>();
        for (const relEntry of Object.values(slideRelsMap)) {
          const target = relEntry.targetPath;
          if (processedTargets.has(target)) continue;
          processedTargets.add(target);

          if (/diagrams\/(data|drawing)\d+\.xml$/i.test(target)) {
            const diagFile = getZipFile(target);
            if (diagFile) {
              try {
                const diagXml = await diagFile.async('string');
                const diagDoc = new DOMParser().parseFromString(
                  diagXml,
                  'application/xml'
                );
                // Parse SmartArt's own .rels for images inside SmartArt!
                const dFileName = target.split('/').pop()!;
                const dDir =
                  target.split('/').slice(0, -1).join('/') || 'ppt/diagrams';
                const diagRelsMap = await parseRels(
                  `${dDir}/_rels/${dFileName}.rels`,
                  dDir
                );
                for (const dRel of Object.values(diagRelsMap)) {
                  if (dRel.dataUrl) {
                    addUniqueSlideImage(dRel.dataUrl);
                  }
                }
                const diagBlips = Array.from(
                  diagDoc.getElementsByTagName('*')
                ).filter(
                  (el) =>
                    getLocalTag(el) === 'blip' || getLocalTag(el) === 'svgBlip'
                );
                for (const b of diagBlips) {
                  const rId =
                    getXmlAttr(b, 'embed') ||
                    getXmlAttr(b, 'link') ||
                    getXmlAttr(b, 'id');
                  const dUrl =
                    (rId && diagRelsMap[rId]?.dataUrl) ||
                    (rId && slideRelsMap[rId]?.dataUrl);
                  if (dUrl) addUniqueSlideImage(dUrl);
                }

                const { plainLines } = extractParagraphsFromElement(
                  diagDoc.documentElement
                );
                for (const item of plainLines) {
                  const cleanItem = item.trim();
                  if (
                    cleanItem &&
                    !smartArtItems.includes(cleanItem) &&
                    cleanItem !== slideTitle
                  ) {
                    smartArtItems.push(cleanItem);
                  }
                }
              } catch {
                // ignore
              }
            }
          }

          // Inspect Charts linked via rels (ppt/charts/chart*.xml)
          if (/charts\/chart\d+\.xml$/i.test(target)) {
            const chartFile = getZipFile(target);
            if (chartFile) {
              try {
                const chartXml = await chartFile.async('string');
                const chartDoc = new DOMParser().parseFromString(
                  chartXml,
                  'application/xml'
                );
                const chartEls = Array.from(chartDoc.getElementsByTagName('*'));
                const serNodes = chartEls.filter((el) => getLocalTag(el) === 'ser');
                if (serNodes.length > 0) {
                  const categories: string[] = [];
                  const seriesRows: { name: string; vals: string[] }[] = [];

                  serNodes.forEach((ser, sIdx) => {
                    const serEls = Array.from(ser.getElementsByTagName('*'));
                    const txNode = serEls.find((el) => getLocalTag(el) === 'tx');
                    const vNodesInTx = txNode
                      ? Array.from(txNode.getElementsByTagName('*')).filter(
                          (el) => getLocalTag(el) === 'v' || getLocalTag(el) === 't'
                        )
                      : [];
                    const serName =
                      vNodesInTx.map((v) => v.textContent || '').join(' ').trim() ||
                      `Siri ${sIdx + 1}`;

                    const catNode = serEls.find((el) => getLocalTag(el) === 'cat');
                    if (catNode && categories.length === 0) {
                      const ptNodes = Array.from(
                        catNode.getElementsByTagName('*')
                      ).filter((el) => getLocalTag(el) === 'pt');
                      ptNodes.forEach((pt) => {
                        const v = (pt.textContent || '').trim();
                        if (v) categories.push(v);
                      });
                    }

                    const valNode = serEls.find((el) => getLocalTag(el) === 'val');
                    const vals: string[] = [];
                    if (valNode) {
                      const ptNodes = Array.from(
                        valNode.getElementsByTagName('*')
                      ).filter((el) => getLocalTag(el) === 'pt');
                      ptNodes.forEach((pt) => {
                        vals.push((pt.textContent || '').trim());
                      });
                    }
                    if (vals.length > 0) {
                      seriesRows.push({ name: serName, vals });
                    }
                  });

                  if (seriesRows.length > 0) {
                    const colCount = Math.max(
                      categories.length,
                      ...seriesRows.map((s) => s.vals.length)
                    );
                    const headerRow = [
                      'Kategori / Siri',
                      ...Array.from(
                        { length: colCount },
                        (_, cIdx) => categories[cIdx] || `Data ${cIdx + 1}`
                      ),
                    ];
                    const chartTable: string[][] = [
                      headerRow,
                      ...seriesRows.map((sr) => [
                        sr.name,
                        ...Array.from(
                          { length: colCount },
                          (_, cIdx) => sr.vals[cIdx] || '0'
                        ),
                      ]),
                    ];
                    allTables.push(chartTable);
                  }
                }
              } catch {
                // ignore
              }
            }
          }
        }

        if (smartArtItems.length > 0) {
          for (const sa of smartArtItems) {
            if (!bodyPlainLines.some((b) => b.includes(sa))) {
              bodyPlainLines.push(`• ${sa}`);
              bodyHtmlParagraphs.push(`<p>• ${escapeHtml(sa)}</p>`);
            }
          }
        }

        // 5. Inspect ALL tables (<a:tbl>) with position, cell fills, borders, col widths & row heights
        let primaryTablePosX: number | undefined;
        let primaryTablePosY: number | undefined;
        let primaryTableWidthPct: number | undefined;
        const primaryTableCellColors: Record<string, string> = {};
        const primaryTableCellBorders: Record<
          string,
          { borderTop?: string; borderRight?: string; borderBottom?: string; borderLeft?: string }
        > = {};
        const primaryTableColWidths: Record<number, number> = {};
        const primaryTableRowHeights: Record<number, number> = {};

        const tblNodes = allElements.filter((el) => getLocalTag(el) === 'tbl');
        tblNodes.forEach((tblNode, tblIdx) => {
          const rows: string[][] = [];
          const trNodes = Array.from(tblNode.children).filter(
            (el) => getLocalTag(el) === 'tr'
          );

          if (tblIdx === 0) {
            // Read table graphicFrame transform coordinates
            let gFrame: Element | null = tblNode.parentElement;
            while (gFrame && getLocalTag(gFrame) !== 'graphicFrame') {
              gFrame = gFrame.parentElement;
            }
            if (gFrame) {
              const tBox = readXfrmBox(gFrame);
              if (tBox) {
                const coords = mapEmuToSlidePct(tBox.x, tBox.y, tBox.w, tBox.h, []);
                primaryTablePosX = coords.xPct;
                primaryTablePosY = coords.yPct;
                primaryTableWidthPct = coords.wPct;
              }
            }
            // Read <a:tblGrid><a:gridCol w="..."/>
            const tblGrid = Array.from(tblNode.children).find(
              (c) => getLocalTag(c) === 'tblGrid'
            );
            if (tblGrid) {
              const gCols = Array.from(tblGrid.children).filter(
                (c) => getLocalTag(c) === 'gridCol'
              );
              const totalW = gCols.reduce((s, c) => s + (Number(getXmlAttr(c, 'w') || '0') || 1), 0);
              if (totalW > 0) {
                gCols.forEach((gc, cIdx) => {
                  const wEmu = Number(getXmlAttr(gc, 'w') || '0');
                  if (wEmu > 0) {
                    primaryTableColWidths[cIdx] = Math.max(48, Math.round((wEmu / totalW) * 760));
                  }
                });
              }
            }
          }

          trNodes.forEach((tr, rIdx) => {
            if (tblIdx === 0) {
              const hEmu = Number(getXmlAttr(tr, 'h') || '0');
              if (hEmu > 0) {
                primaryTableRowHeights[rIdx] = Math.max(24, Math.round(hEmu / 9525));
              }
            }
            const tcNodes = Array.from(tr.children).filter(
              (el) => getLocalTag(el) === 'tc'
            );
            const rowCells = tcNodes.map((tc, cIdx) => {
              if (tblIdx === 0) {
                const tcPr = Array.from(tc.children).find(
                  (c) => getLocalTag(c) === 'tcPr'
                );
                if (tcPr) {
                  const solidFill = Array.from(tcPr.children).find(
                    (c) => getLocalTag(c) === 'solidFill'
                  );
                  if (solidFill) {
                    const fillClr = extractColorFromXmlNode(solidFill, themeColors);
                    if (fillClr) {
                      primaryTableCellColors[`${rIdx}-${cIdx}`] = fillClr;
                    }
                  }
                  const parseLn = (lnTag: string): string | undefined => {
                    const lnEl = Array.from(tcPr.children).find(
                      (c) => getLocalTag(c) === lnTag
                    );
                    if (!lnEl) return undefined;
                    if (Array.from(lnEl.children).some((c) => getLocalTag(c) === 'noFill')) {
                      return 'none';
                    }
                    const lClr = extractColorFromXmlNode(lnEl, themeColors);
                    if (!lClr) return undefined;
                    const wEmu = Number(getXmlAttr(lnEl, 'w') || '12700');
                    const px = Math.max(1, Math.min(4, Math.round(wEmu / 12700)));
                    return `${px}px solid ${lClr}`;
                  };
                  const bTop = parseLn('lnT');
                  const bRight = parseLn('lnR');
                  const bBottom = parseLn('lnB');
                  const bLeft = parseLn('lnL');
                  if (bTop || bRight || bBottom || bLeft) {
                    primaryTableCellBorders[`${rIdx}-${cIdx}`] = {
                      ...(bTop ? { borderTop: bTop } : {}),
                      ...(bRight ? { borderRight: bRight } : {}),
                      ...(bBottom ? { borderBottom: bBottom } : {}),
                      ...(bLeft ? { borderLeft: bLeft } : {}),
                    };
                  }
                }
              }
              const { plainLines } = extractParagraphsFromElement(tc);
              return plainLines.join(' ').trim();
            });
            if (rowCells.some((c) => c !== '') || trNodes.length <= 12) {
              rows.push(rowCells);
            }
          });
          if (rows.length > 0) {
            allTables.push(rows);
          }
        });

        // 6. Fallback text scan if no text was extracted from <p:sp>
        if (!slideTitle && bodyPlainLines.length === 0) {
          const allTNodes = allElements.filter(
            (el) => getLocalTag(el) === 't' && !hasAncestorTag(el, ['tbl', 'tc'])
          );
          for (const tNode of allTNodes) {
            const txt = (tNode.textContent || '').trim();
            if (txt && !bodyPlainLines.includes(txt)) {
              bodyPlainLines.push(txt);
              bodyHtmlParagraphs.push(`<p>${escapeHtml(txt)}</p>`);
            }
          }
        }

        if (!slideTitle && bodyPlainLines.length > 0) {
          const firstPlain = bodyPlainLines[0].replace(/^•\s*/, '').trim();
          if (firstPlain.length <= 140) {
            slideTitle = firstPlain;
            bodyPlainLines.shift();
            bodyHtmlParagraphs.shift();
          }
        }

        // 7. Catch-all image scan across the entire slide XML and its relsMap so NO image is ever missed
        const imageElements = allElements.filter((el) => {
          const tag = getLocalTag(el);
          return (
            tag === 'blip' ||
            tag === 'svgBlip' ||
            tag === 'imagedata' ||
            tag === 'fill'
          );
        });
        for (const imgEl of imageElements) {
          const rId =
            getXmlAttr(imgEl, 'embed') ||
            getXmlAttr(imgEl, 'link') ||
            getXmlAttr(imgEl, 'id');
          if (rId && slideRelsMap[rId]?.dataUrl) {
            addUniqueSlideImage(slideRelsMap[rId].dataUrl);
          }
        }

        for (const relVal of Object.values(slideRelsMap)) {
          if (relVal.dataUrl) {
            addUniqueSlideImage(relVal.dataUrl);
          }
        }

        // Ensure every image in slideImages is also represented in visualElements if not already placed
        slideImages.forEach((imgUrl, imgIdx) => {
          const alreadyInVisual = visualElements.some(
            (ve) => ve.imageDataUrl === imgUrl
          );
          if (
            !alreadyInVisual &&
            imgUrl !== finalBackgroundImageUrl
          ) {
            zOrderCounter++;
            visualElements.push({
              id: `ve-fallback-img-${idx}-${imgIdx}`,
              name: `Gambar Slaid ${imgIdx + 1}`,
              kind: 'image',
              xPct: Math.min(60, 48 + (imgIdx % 2) * 24),
              yPct: Math.min(60, 18 + Math.floor(imgIdx / 2) * 28),
              wPct: slideImages.length === 1 ? 46 : 24,
              hPct: slideImages.length === 1 ? 64 : 34,
              zIndex: zOrderCounter + 20,
              imageDataUrl: imgUrl,
              objectFit: 'contain',
              animation: 'zoomIn',
              animationDurationMs: 650,
              animationDelayMs: imgIdx * 160,
              animationOrder: zOrderCounter,
            });
          }
        });

        // 8. Inspect speaker notes if linked in slideRelsMap
        let speakerNotes = '';
        for (const relVal of Object.values(slideRelsMap)) {
          if (/notesSlides\/notesSlide\d+\.xml$/i.test(relVal.targetPath)) {
            const nf = getZipFile(relVal.targetPath);
            if (nf) {
              try {
                const nXml = await nf.async('string');
                const nDoc = new DOMParser().parseFromString(
                  nXml,
                  'application/xml'
                );
                const { plainLines: noteParas } = extractParagraphsFromElement(
                  nDoc.documentElement
                );
                const filteredNotes = noteParas.filter(
                  (p) => p && !/^\d+$/.test(p.trim())
                );
                if (filteredNotes.length > 0) {
                  speakerNotes = filteredNotes.join(' ');
                }
              } catch {
                // ignore
              }
            }
          }
        }

        const primaryTable = allTables[0];
        const extraTables = allTables.length > 1 ? allTables.slice(1) : undefined;
        const primaryImage = slideImages[0] || finalBackgroundImageUrl;
        const extraImages =
          slideImages.length > 1 ? slideImages.slice(1) : undefined;

        const layout: SlideLayoutType =
          rightColPlainLines.length > 0
            ? 'two-column'
            : primaryImage
            ? 'media-split'
            : visualElements.some((ve) => ve.kind === 'textbox' || (ve.kind === 'shape' && ve.text))
            ? 'blank'
            : 'title-body';

        const finalBodyText = bodyPlainLines.join('\n');
        const resolvedSlideTheme = inferSlideThemeFromBgHex(finalPageColor);

        parsedSlides.push({
          id: `slide-${idx + 1}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          slideNumber: idx + 1,
          layout,
          theme: resolvedSlideTheme,
          title: slideTitle || (isTemplateLayoutFallback ? `Susun Atur ${idx + 1}` : `Slaid ${idx + 1}`),
          subtitle: slideSubtitle || '',
          bodyText: finalBodyText,
          bodyHtml: bodyHtmlParagraphs.join('') || '<p></p>',
          rightColumnText:
            rightColPlainLines.length > 0
              ? rightColPlainLines.join('\n')
              : undefined,
          speakerNotes,
          imageDataUrl: primaryImage,
          extraImages,
          imageCaption: primaryImage ? `Imej Slaid ${idx + 1}` : undefined,
          backgroundImageUrl: finalBackgroundImageUrl,
          backgroundGradient: finalBackgroundGradient,
          pageColor: finalPageColor,
          visualElements:
            visualElements.length > 0 ? visualElements : undefined,
          mediaClips:
            slideMediaClips.length > 0 ? slideMediaClips : undefined,
          transition,
          transitionDurationMs,
          defaultElementAnimation: defaultAnimation || 'fadeIn',
          tableData: primaryTable,
          tablePosX: primaryTablePosX,
          tablePosY: primaryTablePosY,
          tableWidthPct: primaryTableWidthPct,
          tableCellColors: Object.keys(primaryTableCellColors).length > 0 ? primaryTableCellColors : undefined,
          tableCellBorders: Object.keys(primaryTableCellBorders).length > 0 ? primaryTableCellBorders : undefined,
          tableColWidths: Object.keys(primaryTableColWidths).length > 0 ? primaryTableColWidths : undefined,
          tableRowHeights: Object.keys(primaryTableRowHeights).length > 0 ? primaryTableRowHeights : undefined,
          extraTables,
          smartArtItems: smartArtItems.length > 0 ? smartArtItems : undefined,
          textAlign: 'left',
        });
      }

      if (parsedSlides.length > 0) {
        return {
          title: cleanTitle,
          format,
          slides: parsedSlides,
        };
      }
    }
  } catch {
    // Fall through to HTML/XML or Binary OLE2 .ppt parser
  }

  // 2. Check if the .ppt file is actually an HTML / XML presentation export
  try {
    const textPreview = new TextDecoder('utf-8', { fatal: false }).decode(
      arrayBuffer.slice(0, 2048)
    );
    if (
      /^\s*(?:<\?xml|<!DOCTYPE|<html|<p:presentation|<pkg:package)/i.test(
        textPreview
      )
    ) {
      const fullText = new TextDecoder('utf-8', { fatal: false }).decode(
        arrayBuffer
      );
      const doc = new DOMParser().parseFromString(fullText, 'text/html');
      const paragraphs = Array.from(
        doc.querySelectorAll('h1, h2, h3, p, li, div.slide')
      )
        .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
        .filter((t) => t.length >= 2);

      if (paragraphs.length > 0) {
        const htmlSlides: BentangSlide[] = [];
        for (let i = 0; i < paragraphs.length; i += 6) {
          const chunk = paragraphs.slice(i, i + 6);
          const sNum = htmlSlides.length + 1;
          htmlSlides.push({
            id: `slide-${sNum}-${Date.now()}`,
            slideNumber: sNum,
            layout: 'title-body',
            theme: 'putih',
            title: chunk[0] || `Slaid ${sNum}`,
            subtitle: '',
            bodyText: chunk
              .slice(1)
              .map((l) => `• ${l}`)
              .join('\n'),
            bodyHtml: chunk
              .slice(1)
              .map((l) => `<p>• ${escapeHtml(l)}</p>`)
              .join(''),
            speakerNotes: '',
            transition: 'fade',
            transitionDurationMs: 500,
            defaultElementAnimation: 'fadeIn',
          });
        }
        if (htmlSlides.length > 0) {
          return {
            title: cleanTitle,
            format,
            slides: htmlSlides,
          };
        }
      }
    }
  } catch {
    // Fall through to binary .ppt record parser
  }

  // 3. Parse Legacy Binary Presentation 97-2003 (.ppt) records & embedded images
  const bytes = new Uint8Array(arrayBuffer);
  const binarySlides = parseBinaryPptRecords(bytes, cleanTitle);

  return {
    title: cleanTitle,
    format,
    slides: binarySlides,
  };
}

/**
 * Convert CSS color/opacity to DrawingML solidFill XML
 */
function buildDrawingMlSolidFillXml(
  hex6: string | null | undefined,
  opacity?: number
): string {
  if (!hex6) return '<a:noFill/>';
  const alphaXml =
    opacity !== undefined && opacity < 0.99
      ? `<a:alpha val="${Math.max(1000, Math.min(100000, Math.round(opacity * 100000)))}"/>`
      : '';
  return `<a:solidFill><a:srgbClr val="${hex6}">${alphaXml}</a:srgbClr></a:solidFill>`;
}

/**
 * Convert CSS linear-gradient(...) to DrawingML <a:gradFill> XML
 */
function buildDrawingMlGradFillXml(
  gradCss: string | null | undefined
): string | null {
  const parsed = parseCssLinearGradient(gradCss);
  if (!parsed) return null;
  // CSS 0deg = bottom-to-top; DrawingML 0deg = left-to-right (clockwise)
  const dmlDeg = (parsed.angleDeg + 270) % 360;
  const ang = Math.round(dmlDeg * 60000);
  const stopsXml = parsed.stops
    .map(
      (s) =>
        `<a:gs pos="${Math.max(0, Math.min(100000, Math.round(s.posPct * 1000)))}"><a:srgbClr val="${s.hex6}"/></a:gs>`
    )
    .join('');
  return `<a:gradFill><a:gsLst>${stopsXml}</a:gsLst><a:lin ang="${ang}" scaled="1"/></a:gradFill>`;
}

function mapBentangShapeTypeToPrst(shapeType?: BentangVisualElement['shapeType']): string {
  switch (shapeType) {
    case 'roundRect':
      return 'roundRect';
    case 'ellipse':
      return 'ellipse';
    case 'line':
      return 'line';
    case 'arrow':
      return 'rightArrow';
    case 'diamond':
      return 'diamond';
    case 'banner':
      return 'ribbon';
    case 'callout':
      return 'wedgeRoundRectCallout';
    default:
      return 'rect';
  }
}

interface PptRunDefaults {
  fontName: string;
  fontSizePt: number;
  colorHex: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  align?: 'l' | 'ctr' | 'r' | 'just';
}

function mapTextAlignToDml(align?: string | null): 'l' | 'ctr' | 'r' | 'just' {
  const a = (align || '').trim().toLowerCase();
  if (a === 'center') return 'ctr';
  if (a === 'right' || a === 'end') return 'r';
  if (a === 'justify') return 'just';
  return 'l';
}

/**
 * Convert HTML or plain text into rich DrawingML <a:p> paragraphs preserving bold, italic, underline,
 * strike, text colors, highlights, font family, font size, alignment, lists, and line breaks.
 * Also collects inline <img>/<svg> data URLs so callers can embed them as slide pictures.
 */
function buildDrawingMlParagraphsFromHtml(
  rawHtmlOrText: string,
  defaults: PptRunDefaults,
  collectedInlineSources?: Array<{ src?: string; svgEl?: Element }>
): string {
  const input = (rawHtmlOrText || '').trim();
  if (!input) {
    return `<a:p><a:pPr algn="${defaults.align || 'l'}"/><a:endParaRPr lang="ms-MY" sz="${Math.round(
      defaults.fontSizePt * 100
    )}"/></a:p>`;
  }

  const looksLikeHtml = /<[a-z][\s\S]*>/i.test(input);
  if (!looksLikeHtml || typeof document === 'undefined') {
    const lines = input.split(/\r?\n/);
    return lines
      .map((line) => {
        const rPr = `<a:rPr lang="ms-MY" sz="${Math.round(
          defaults.fontSizePt * 100
        )}"${defaults.bold ? ' b="1"' : ''}${defaults.italic ? ' i="1"' : ''}${
          defaults.underline ? ' u="sng"' : ''
        }${defaults.strike ? ' strike="sngStrike"' : ''} dirty="0"><a:solidFill><a:srgbClr val="${
          defaults.colorHex
        }"/></a:solidFill><a:latin typeface="${escapeXml(
          defaults.fontName
        )}"/></a:rPr>`;
        return `<a:p><a:pPr algn="${defaults.align || 'l'}"/><a:r>${rPr}<a:t>${escapeXml(
          line
        )}</a:t></a:r></a:p>`;
      })
      .join('');
  }

  const container = document.createElement('div');
  container.innerHTML = input;
  const paragraphs: string[] = [];

  const renderInlineRuns = (
    node: Node,
    ctx: PptRunDefaults
  ): string[] => {
    const runs: string[] = [];
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = (node.textContent || '').replace(/\r?\n/g, ' ');
      if (txt) {
        const rPr = `<a:rPr lang="ms-MY" sz="${Math.max(
          700,
          Math.min(9600, Math.round(ctx.fontSizePt * 100))
        )}"${ctx.bold ? ' b="1"' : ''}${ctx.italic ? ' i="1"' : ''}${
          ctx.underline ? ' u="sng"' : ''
        }${ctx.strike ? ' strike="sngStrike"' : ''} dirty="0"><a:solidFill><a:srgbClr val="${
          ctx.colorHex
        }"/></a:solidFill><a:latin typeface="${escapeXml(
          ctx.fontName
        )}"/></a:rPr>`;
        runs.push(`<a:r>${rPr}<a:t>${escapeXml(txt)}</a:t></a:r>`);
      }
      return runs;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return runs;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === 'br') {
      runs.push(`<a:br><a:rPr lang="ms-MY" sz="${Math.round(ctx.fontSizePt * 100)}"/></a:br>`);
      return runs;
    }
    if (tag === 'img') {
      const src = el.getAttribute('src');
      if (src && collectedInlineSources) {
        collectedInlineSources.push({ src });
      }
      return runs;
    }
    if (tag === 'svg') {
      if (collectedInlineSources) {
        collectedInlineSources.push({ svgEl: el });
      }
      return runs;
    }

    const next: PptRunDefaults = { ...ctx };
    if (tag === 'strong' || tag === 'b') next.bold = true;
    if (tag === 'em' || tag === 'i') next.italic = true;
    if (tag === 'u' || tag === 'ins') next.underline = true;
    if (tag === 's' || tag === 'del' || tag === 'strike') next.strike = true;

    const st = el.style;
    if (st) {
      if (st.fontWeight) {
        const fw = st.fontWeight.toLowerCase();
        if (fw === 'bold' || fw === 'bolder' || parseInt(fw, 10) >= 600) next.bold = true;
        else if (fw === 'normal' || parseInt(fw, 10) <= 400) next.bold = false;
      }
      if (st.fontStyle === 'italic') next.italic = true;
      if (st.textDecoration?.includes('underline') || st.textDecorationLine?.includes('underline')) {
        next.underline = true;
      }
      if (st.textDecoration?.includes('line-through') || st.textDecorationLine?.includes('line-through')) {
        next.strike = true;
      }
      const c = normalizeCssColorToHex6(st.color || el.getAttribute('color'));
      if (c) next.colorHex = c;
      if (st.fontFamily) next.fontName = resolveOfficeFontName(st.fontFamily, next.fontName);
      if (st.fontSize) {
        const ptM = st.fontSize.match(/([\d.]+)pt/i);
        const pxM = st.fontSize.match(/([\d.]+)px/i);
        if (ptM) next.fontSizePt = parseFloat(ptM[1]);
        else if (pxM) next.fontSizePt = parseFloat(pxM[1]) * 0.75;
      }
    }

    const bgHex = normalizeCssColorToHex6(st?.backgroundColor);
    for (const ch of Array.from(el.childNodes)) {
      const childRuns = renderInlineRuns(ch, next);
      if (bgHex) {
        runs.push(
          ...childRuns.map((r) =>
            r.replace(
              '</a:rPr>',
              `<a:highlight><a:srgbClr val="${bgHex}"/></a:highlight></a:rPr>`
            )
          )
        );
      } else {
        runs.push(...childRuns);
      }
    }
    return runs;
  };

  const walkBlocks = (parent: Element, ctx: PptRunDefaults) => {
    let inlineAcc: string[] = [];
    const flush = (algn: 'l' | 'ctr' | 'r' | 'just' = ctx.align || 'l') => {
      if (inlineAcc.length === 0) return;
      paragraphs.push(`<a:p><a:pPr algn="${algn}"/>${inlineAcc.join('')}</a:p>`);
      inlineAcc = [];
    };

    for (const node of Array.from(parent.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) {
        const t = (node.textContent || '').trim();
        if (t) inlineAcc.push(...renderInlineRuns(node, ctx));
        continue;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      const el = node as HTMLElement;
      const tag = el.tagName.toLowerCase();

      if (tag === 'ul' || tag === 'ol') {
        flush();
        const lis = Array.from(el.children).filter(
          (c) => c.tagName.toLowerCase() === 'li'
        ) as HTMLElement[];
        lis.forEach((li, i) => {
          const prefix = tag === 'ol' ? `${i + 1}. ` : '• ';
          const algn = li.style.textAlign ? mapTextAlignToDml(li.style.textAlign) : ctx.align || 'l';
          const prefixRun = `<a:r><a:rPr lang="ms-MY" sz="${Math.round(
            ctx.fontSizePt * 100
          )}"${tag === 'ol' ? ' b="1"' : ''} dirty="0"><a:solidFill><a:srgbClr val="${
            ctx.colorHex
          }"/></a:solidFill><a:latin typeface="${escapeXml(
            ctx.fontName
          )}"/></a:rPr><a:t>${escapeXml(prefix)}</a:t></a:r>`;
          const liRuns = renderInlineRuns(li, ctx);
          paragraphs.push(`<a:p><a:pPr algn="${algn}"/>${prefixRun}${liRuns.join('')}</a:p>`);
        });
        continue;
      }

      if (['p', 'div', 'h1', 'h2', 'h3', 'h4', 'blockquote', 'section'].includes(tag)) {
        flush();
        const blockCtx: PptRunDefaults = {
          ...ctx,
          bold: ['h1', 'h2', 'h3', 'h4'].includes(tag) ? true : ctx.bold,
          fontSizePt:
            tag === 'h1'
              ? Math.max(ctx.fontSizePt, 28)
              : tag === 'h2'
              ? Math.max(ctx.fontSizePt, 22)
              : ctx.fontSizePt,
          colorHex: normalizeCssColorToHex6(el.style.color) || ctx.colorHex,
          align: el.style.textAlign ? mapTextAlignToDml(el.style.textAlign) : ctx.align,
        };
        const hasChildBlocks = Array.from(el.children).some((c) =>
          ['p', 'div', 'ul', 'ol', 'h1', 'h2', 'h3', 'h4'].includes(
            c.tagName.toLowerCase()
          )
        );
        if (hasChildBlocks) {
          walkBlocks(el, blockCtx);
        } else {
          const runs = renderInlineRuns(el, blockCtx);
          if (runs.length > 0) {
            paragraphs.push(
              `<a:p><a:pPr algn="${blockCtx.align || 'l'}"/>${runs.join('')}</a:p>`
            );
          }
        }
        continue;
      }

      inlineAcc.push(...renderInlineRuns(el, ctx));
    }
    flush();
  };

  walkBlocks(container, defaults);

  if (paragraphs.length === 0) {
    return `<a:p><a:pPr algn="${defaults.align || 'l'}"/><a:endParaRPr lang="ms-MY" sz="${Math.round(
      defaults.fontSizePt * 100
    )}"/></a:p>`;
  }
  return paragraphs.join('');
}

function buildDmlTableBorderXml(
  sideTag: 'lnL' | 'lnR' | 'lnT' | 'lnB',
  cssBorder: string | undefined,
  defaultColorHex: string
): string {
  if (cssBorder !== undefined) {
    const low = cssBorder.trim().toLowerCase();
    if (!low || low === 'none' || low === '0' || low.startsWith('0px')) {
      return `<a:${sideTag} w="0"><a:noFill/></a:${sideTag}>`;
    }
    const pxM = low.match(/([\d.]+)px/);
    const wEmu = Math.max(6350, Math.round((pxM ? parseFloat(pxM[1]) : 1) * 12700));
    const rgbM = low.match(/rgba?\([^)]+\)/);
    const hexM = low.match(/#[0-9a-f]{3,8}/i);
    let col = defaultColorHex;
    if (rgbM) col = normalizeCssColorToHex6(rgbM[0]) || col;
    else if (hexM) col = normalizeCssColorToHex6(hexM[0]) || col;
    return `<a:${sideTag} w="${wEmu}"><a:solidFill><a:srgbClr val="${col}"/></a:solidFill></a:${sideTag}>`;
  }
  return `<a:${sideTag} w="12700"><a:solidFill><a:srgbClr val="${defaultColorHex}"/></a:solidFill></a:${sideTag}>`;
}

/**
 * Export Bentang presentation to a full-fidelity OpenXML .pptx / .ppsx / .ppt package using JSZip.
 * Preserves slide themes, pageColor, gradients, background images, exact margins & orientation,
 * rich text formatting, ALL visualElements (logos, icons, images, shapes, textboxes, TextArt),
 * styled tables (cell colors, borders, column widths, row heights), freehand drawings, paint layers,
 * arrows, speaker notes, and slide transitions!
 */
export async function downloadBentangAsPptx(
  work: SavedBentangWork,
  extension: 'pptx' | 'ppsx' | 'ppt' = 'pptx'
): Promise<void> {
  const zip = new JSZip();
  const slides = work.slides.length > 0 ? work.slides : [];

  const isPortrait = work.orientation === 'portrait';
  const is43 = work.aspectRatio === '4:3';
  const baseW = is43 ? 9144000 : 12192000;
  const baseH = 6858000;
  const slideW = isPortrait ? baseH : baseW;
  const slideH = isPortrait ? baseW : baseH;

  // Map margins (mm) onto slide EMU coordinates proportionally
  const margins = work.margins || { top: 18, bottom: 18, left: 22, right: 22 };
  const refMmW = isPortrait ? 210 : 297;
  const refMmH = isPortrait ? 297 : 210;
  const mLeftEmu = Math.round((Math.min(65, Math.max(6, margins.left)) / refMmW) * slideW);
  const mRightEmu = Math.round((Math.min(65, Math.max(6, margins.right)) / refMmW) * slideW);
  const mTopEmu = Math.round((Math.min(60, Math.max(6, margins.top)) / refMmH) * slideH);
  const mBottomEmu = Math.round((Math.min(60, Math.max(6, margins.bottom)) / refMmH) * slideH);
  const usableW = Math.max(Math.round(slideW * 0.4), slideW - mLeftEmu - mRightEmu);
  const usableH = Math.max(Math.round(slideH * 0.4), slideH - mTopEmu - mBottomEmu);

  const mainMime =
    extension === 'ppsx'
      ? 'application/vnd.openxmlformats-officedocument.presentationml.slideshow.main+xml'
      : 'application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml';

  // Standard minimal Theme, SlideMaster & SlideLayout so presentation viewers open cleanly with zero repair prompts
  zip.file(
    'ppt/theme/theme1.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Pejabat Theme">
  <a:themeElements>
    <a:clrScheme name="Pejabat">
      <a:dk1><a:srgbClr val="0A0A0A"/></a:dk1>
      <a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>
      <a:dk2><a:srgbClr val="0B1D3A"/></a:dk2>
      <a:lt2><a:srgbClr val="F1F5F9"/></a:lt2>
      <a:accent1><a:srgbClr val="2563EB"/></a:accent1>
      <a:accent2><a:srgbClr val="0D9488"/></a:accent2>
      <a:accent3><a:srgbClr val="D97706"/></a:accent3>
      <a:accent4><a:srgbClr val="DC2626"/></a:accent4>
      <a:accent5><a:srgbClr val="7C3AED"/></a:accent5>
      <a:accent6><a:srgbClr val="059669"/></a:accent6>
      <a:hlink><a:srgbClr val="2563EB"/></a:hlink>
      <a:folHlink><a:srgbClr val="7C3AED"/></a:folHlink>
    </a:clrScheme>
    <a:fontScheme name="Pejabat">
      <a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont>
      <a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont>
    </a:fontScheme>
    <a:fmtScheme name="Pejabat">
      <a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst>
      <a:lnStyleLst><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="25400"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst>
      <a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>
      <a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst>
    </a:fmtScheme>
  </a:themeElements>
</a:theme>`
  );

  zip.file(
    'ppt/slideMasters/slideMaster1.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr/>
    </p:spTree>
  </p:cSld>
  <p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
  <p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>
</p:sldMaster>`
  );

  zip.file(
    'ppt/slideMasters/_rels/slideMaster1.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>
</Relationships>`
  );

  zip.file(
    'ppt/slideLayouts/slideLayout1.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank" preserve="1">
  <p:cSld name="Blank">
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr/>
    </p:spTree>
  </p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sldLayout>`
  );

  zip.file(
    'ppt/slideLayouts/_rels/slideLayout1.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>
</Relationships>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`
  );

  const sldIdList = slides
    .map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 2}"/>`)
    .join('\n    ');

  zip.file(
    'ppt/presentation.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>
  <p:sldIdLst>
    ${sldIdList}
  </p:sldIdLst>
  <p:sldSz cx="${slideW}" cy="${slideH}"/>
  <p:notesSz cx="${slideH}" cy="${slideW}"/>
</p:presentation>`
  );

  const presRels = [
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>`,
    ...slides.map(
      (_, i) =>
        `<Relationship Id="rId${
          i + 2
        }" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${
          i + 1
        }.xml"/>`
    ),
  ].join('\n  ');

  zip.file(
    'ppt/_rels/presentation.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${presRels}
</Relationships>`
  );

  let mediaCounter = 0;
  const noteOverrides: string[] = [];

  for (let idx = 0; idx < slides.length; idx++) {
    const sl = slides[idx];
    let shapeIdCounter = 10;
    const nextShapeId = () => ++shapeIdCounter;

    const slideRelEntries: string[] = [
      `<Relationship Id="rIdLayout" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>`,
    ];
    const spTreeItems: string[] = [];

    const addMediaFile = (
      base64: string,
      ext: 'png' | 'jpg'
    ): string => {
      mediaCounter++;
      const mediaFileName = `image${mediaCounter}.${ext}`;
      zip.file(`ppt/media/${mediaFileName}`, base64, { base64: true });
      const rId = `rIdImg${mediaCounter}`;
      slideRelEntries.push(
        `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/${mediaFileName}"/>`
      );
      return rId;
    };

    const pushPicXml = (
      rId: string,
      name: string,
      x: number,
      y: number,
      cx: number,
      cy: number,
      rotationDeg?: number,
      opacity?: number
    ) => {
      const id = nextShapeId();
      const rotAttr =
        rotationDeg && Math.abs(rotationDeg) > 0.05
          ? ` rot="${Math.round(rotationDeg * 60000)}"`
          : '';
      const alphaTag =
        opacity !== undefined && opacity < 0.99
          ? `<a:alphaModFix amt="${Math.max(1000, Math.min(100000, Math.round(opacity * 100000)))}"/>`
          : '';
      spTreeItems.push(`<p:pic>
        <p:nvPicPr>
          <p:cNvPr id="${id}" name="${escapeXml(name)}"/>
          <p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr>
          <p:nvPr/>
        </p:nvPicPr>
        <p:blipFill>
          <a:blip r:embed="${rId}">${alphaTag}</a:blip>
          <a:stretch><a:fillRect/></a:stretch>
        </p:blipFill>
        <p:spPr>
          <a:xfrm${rotAttr}><a:off x="${Math.round(x)}" y="${Math.round(y)}"/><a:ext cx="${Math.max(9525, Math.round(cx))}" cy="${Math.max(9525, Math.round(cy))}"/></a:xfrm>
          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
        </p:spPr>
      </p:pic>`);
    };

    // 1. Slide Background (<p:bg>) — backgroundImageUrl, backgroundGradient, pageColor, or theme
    const themeBgHex =
      normalizeCssColorToHex6(sl.pageColor) ||
      (sl.theme === 'navy'
        ? '0B1D3A'
        : sl.theme === 'black' || sl.theme === 'hitam'
        ? '0A0A0A'
        : sl.theme === 'slate' || sl.theme === 'kelabu'
        ? 'F1F5F9'
        : 'FFFFFF');
    const isDarkSlide =
      themeBgHex === '0B1D3A' ||
      themeBgHex === '0A0A0A' ||
      (() => {
        const [r, g, b] = hex6ToRgbTuple(themeBgHex);
        return (r * 299 + g * 587 + b * 114) / 1000 < 128;
      })();
    const slideFontName = resolveOfficeFontName(sl.fontFamily, 'Calibri');
    const defaultTextHex =
      normalizeCssColorToHex6(sl.fontColor) || (isDarkSlide ? 'FFFFFF' : '0A0A0A');
    const defaultAlign = mapTextAlignToDml(sl.textAlign);

    let bgXml = `<p:bg><p:bgPr><a:solidFill><a:srgbClr val="${themeBgHex}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>`;
    if (sl.backgroundLayerVisible !== false) {
      if (sl.backgroundImageUrl) {
        const bgAsset = await rasterizeImageSourceToOfficeAsset(
          sl.backgroundImageUrl,
          1600
        );
        if (bgAsset) {
          const bgRId = addMediaFile(bgAsset.base64, bgAsset.ext);
          const bgAlpha =
            sl.backgroundTransparency && sl.backgroundTransparency > 0
              ? `<a:alphaModFix amt="${Math.max(5000, Math.round((100 - sl.backgroundTransparency) * 1000))}"/>`
              : '';
          bgXml = `<p:bg><p:bgPr><a:blipFill dpi="0" rotWithShape="1"><a:blip r:embed="${bgRId}">${bgAlpha}</a:blip><a:stretch><a:fillRect/></a:stretch></a:blipFill><a:effectLst/></p:bgPr></p:bg>`;
        }
      } else if (sl.backgroundGradient) {
        const gradXml = buildDrawingMlGradFillXml(sl.backgroundGradient);
        if (gradXml) {
          bgXml = `<p:bg><p:bgPr>${gradXml}<a:effectLst/></p:bgPr></p:bg>`;
        }
      }
    }

    // 2. Title, Subtitle, Body & Second Column positioned within exact margins
    const hasCustomTitle = Boolean(
      (sl.titleHtml && sl.titleHtml.trim()) ||
        (sl.title && sl.title.trim() && !/^Slaid\s+\d+$/i.test(sl.title.trim()))
    );
    const hasSubtitle = Boolean(
      (sl.subtitleHtml && sl.subtitleHtml.trim()) ||
        (sl.subtitle && sl.subtitle.trim())
    );
    const hasBody = Boolean(
      (sl.bodyHtml && sl.bodyHtml.trim()) || (sl.bodyText && sl.bodyText.trim())
    );
    const hasSecondCol = Boolean(
      (sl.secondColumnHtml && sl.secondColumnHtml.trim()) ||
        (sl.rightColumnText && sl.rightColumnText.trim())
    );

    const inlineMediaQueue: Array<{ src?: string; svgEl?: Element }> = [];
    let cursorY = mTopEmu;

    if (hasCustomTitle) {
      const titleH = Math.round(usableH * 0.17);
      const titleParas = buildDrawingMlParagraphsFromHtml(
        sl.titleHtml || sl.title,
        {
          fontName: slideFontName,
          fontSizePt: 28,
          colorHex: defaultTextHex,
          bold: true,
          align: sl.layout === 'title' ? 'ctr' : defaultAlign,
        },
        inlineMediaQueue
      );
      const titleY = sl.layout === 'title' ? Math.round(slideH * 0.28) : cursorY;
      spTreeItems.push(`<p:sp>
        <p:nvSpPr><p:cNvPr id="${nextShapeId()}" name="Title"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="${mLeftEmu}" y="${titleY}"/><a:ext cx="${usableW}" cy="${titleH}"/></a:xfrm>
          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
          <a:noFill/>
        </p:spPr>
        <p:txBody><a:bodyPr wrap="square" lIns="45720" tIns="22860" rIns="45720" bIns="22860"/><a:lstStyle/>${titleParas}</p:txBody>
      </p:sp>`);
      cursorY = titleY + titleH + Math.round(usableH * 0.02);
    }

    if (hasSubtitle) {
      const subH = Math.round(usableH * 0.11);
      const subParas = buildDrawingMlParagraphsFromHtml(
        sl.subtitleHtml || sl.subtitle,
        {
          fontName: slideFontName,
          fontSizePt: 17,
          colorHex: isDarkSlide ? 'CBD5E1' : '334155',
          align: sl.layout === 'title' ? 'ctr' : defaultAlign,
        },
        inlineMediaQueue
      );
      spTreeItems.push(`<p:sp>
        <p:nvSpPr><p:cNvPr id="${nextShapeId()}" name="Subtitle"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="${mLeftEmu}" y="${cursorY}"/><a:ext cx="${usableW}" cy="${subH}"/></a:xfrm>
          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
          <a:noFill/>
        </p:spPr>
        <p:txBody><a:bodyPr wrap="square" lIns="45720" tIns="22860" rIns="45720" bIns="22860"/><a:lstStyle/>${subParas}</p:txBody>
      </p:sp>`);
      cursorY += subH + Math.round(usableH * 0.025);
    }

    const bodyAvailH = Math.max(
      Math.round(usableH * 0.25),
      slideH - mBottomEmu - cursorY
    );
    const bodyBasePt = sl.fontSizePt ? Math.max(10, Math.min(48, sl.fontSizePt)) : 16;

    if (hasBody) {
      const bodyW =
        sl.layout === 'two-column' && hasSecondCol
          ? Math.round(usableW * 0.48)
          : sl.imageDataUrl && (!sl.visualElements || sl.visualElements.length === 0)
          ? Math.round(usableW * 0.56)
          : usableW;
      const bodyParas = buildDrawingMlParagraphsFromHtml(
        sl.bodyHtml || sl.bodyText || '',
        {
          fontName: slideFontName,
          fontSizePt: bodyBasePt,
          colorHex: defaultTextHex,
          bold: sl.Bold,
          italic: sl.Italic,
          underline: sl.Underline,
          strike: sl.Strike,
          align: defaultAlign,
        },
        inlineMediaQueue
      );
      spTreeItems.push(`<p:sp>
        <p:nvSpPr><p:cNvPr id="${nextShapeId()}" name="Body"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="${mLeftEmu}" y="${cursorY}"/><a:ext cx="${bodyW}" cy="${bodyAvailH}"/></a:xfrm>
          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
          <a:noFill/>
        </p:spPr>
        <p:txBody><a:bodyPr wrap="square" lIns="45720" tIns="22860" rIns="45720" bIns="22860"/><a:lstStyle/>${bodyParas}</p:txBody>
      </p:sp>`);
    }

    if (hasSecondCol) {
      const col2X = mLeftEmu + Math.round(usableW * 0.52);
      const col2W = Math.round(usableW * 0.48);
      const col2Paras = buildDrawingMlParagraphsFromHtml(
        sl.secondColumnHtml || sl.rightColumnText || '',
        {
          fontName: slideFontName,
          fontSizePt: bodyBasePt,
          colorHex: defaultTextHex,
          align: defaultAlign,
        },
        inlineMediaQueue
      );
      spTreeItems.push(`<p:sp>
        <p:nvSpPr><p:cNvPr id="${nextShapeId()}" name="SecondColumn"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="${col2X}" y="${cursorY}"/><a:ext cx="${col2W}" cy="${bodyAvailH}"/></a:xfrm>
          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
          <a:noFill/>
        </p:spPr>
        <p:txBody><a:bodyPr wrap="square" lIns="45720" tIns="22860" rIns="45720" bIns="22860"/><a:lstStyle/>${col2Paras}</p:txBody>
      </p:sp>`);
    }

    // 3. Render ALL visualElements sorted by zIndex (shapes, textboxes, images/logos/icons, TextArt)
    const visualEls = [...(sl.visualElements || [])]
      .filter((ve) => ve.visible !== false)
      .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
    const embeddedImageUrls = new Set<string>();

    for (const ve of visualEls) {
      const vx = Math.round((ve.xPct / 100) * slideW);
      const vy = Math.round((ve.yPct / 100) * slideH);
      const vw = Math.max(9525, Math.round((ve.wPct / 100) * slideW));
      const vh = Math.max(9525, Math.round((ve.hPct / 100) * slideH));

      if (ve.kind === 'image' && ve.imageDataUrl) {
        embeddedImageUrls.add(ve.imageDataUrl);
        const asset = await rasterizeImageSourceToOfficeAsset(ve.imageDataUrl, 1600);
        if (asset) {
          const rId = addMediaFile(asset.base64, asset.ext);
          pushPicXml(rId, ve.name || 'Imej', vx, vy, vw, vh, ve.rotation, ve.opacity);
        }
      } else if (ve.kind === 'textart') {
        const pxW = Math.max(180, Math.round((ve.wPct / 100) * 960));
        const pxH = Math.max(70, Math.round((ve.hPct / 100) * 540));
        const asset = await rasterizeTextArtToOfficeAsset(
          ve.text || 'Tajuk',
          ve.textArtPresetId || 'r1c1',
          pxW,
          pxH,
          ve.fillColor,
          ve.borderColor,
          ve.borderWidth,
          ve.opacity !== undefined ? Math.round((1 - ve.opacity) * 100) : 0
        );
        if (asset) {
          const rId = addMediaFile(asset.base64, asset.ext);
          pushPicXml(rId, ve.name || 'TextArt', vx, vy, vw, vh, ve.rotation, ve.opacity);
        }
      } else if (ve.kind === 'shape' || ve.kind === 'textbox') {
        const prst = mapBentangShapeTypeToPrst(ve.shapeType);
        const rotAttr =
          ve.rotation && Math.abs(ve.rotation) > 0.05
            ? ` rot="${Math.round(ve.rotation * 60000)}"`
            : '';
        const fillXml =
          (ve.fillGradient ? buildDrawingMlGradFillXml(ve.fillGradient) : null) ||
          buildDrawingMlSolidFillXml(normalizeCssColorToHex6(ve.fillColor), ve.opacity);

        const borderHex = normalizeCssColorToHex6(ve.borderColor);
        const lnXml =
          ve.borderWidth && ve.borderWidth > 0 && borderHex
            ? `<a:ln w="${Math.round(ve.borderWidth * 12700)}"><a:solidFill><a:srgbClr val="${borderHex}"/></a:solidFill></a:ln>`
            : ve.shapeType === 'line'
            ? `<a:ln w="25400"><a:solidFill><a:srgbClr val="${borderHex || defaultTextHex}"/></a:solidFill></a:ln>`
            : `<a:ln><a:noFill/></a:ln>`;

        const anchor =
          ve.verticalAlign === 'middle'
            ? 'ctr'
            : ve.verticalAlign === 'bottom'
            ? 'b'
            : 't';
        const txtHex = normalizeCssColorToHex6(ve.textColor) || defaultTextHex;
        const txtFont = resolveOfficeFontName(ve.fontFamily, slideFontName);
        const txtPt = ve.fontSizePt ? Math.max(8, Math.min(72, ve.fontSizePt)) : 14;
        const parasXml = buildDrawingMlParagraphsFromHtml(ve.html || ve.text || '', {
          fontName: txtFont,
          fontSizePt: txtPt,
          colorHex: txtHex,
          bold: ve.bold,
          italic: ve.italic,
          underline: ve.underline,
          align: mapTextAlignToDml(ve.textAlign),
        });

        spTreeItems.push(`<p:sp>
          <p:nvSpPr><p:cNvPr id="${nextShapeId()}" name="${escapeXml(
          ve.name || (ve.kind === 'textbox' ? 'TextBox' : 'Shape')
        )}"/><p:cNvSpPr${ve.kind === 'textbox' ? ' txBox="1"' : ''}/><p:nvPr/></p:nvSpPr>
          <p:spPr>
            <a:xfrm${rotAttr}><a:off x="${vx}" y="${vy}"/><a:ext cx="${vw}" cy="${vh}"/></a:xfrm>
            <a:prstGeom prst="${prst}"><a:avLst/></a:prstGeom>
            ${fillXml}
            ${lnXml}
          </p:spPr>
          <p:txBody><a:bodyPr wrap="square" anchor="${anchor}" lIns="63500" tIns="45720" rIns="63500" bIns="45720"/><a:lstStyle/>${parasXml}</p:txBody>
        </p:sp>`);
      }
    }

    // 4. Embed visible paint layers, freehand drawings, and arrows
    if (sl.slideLayers && sl.slideLayers.length > 0) {
      const sortedLayers = [...sl.slideLayers]
        .filter((l) => l.visible && l.dataUrl)
        .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
      for (const layer of sortedLayers) {
        const asset = await rasterizeImageSourceToOfficeAsset(layer.dataUrl, 1600);
        if (asset) {
          const rId = addMediaFile(asset.base64, asset.ext);
          const op = layer.opacityPct !== undefined ? 1 - layer.opacityPct / 100 : 1;
          pushPicXml(rId, layer.name || 'Lapisan', 0, 0, slideW, slideH, 0, op);
        }
      }
    }
    if (sl.drawingDataUrl) {
      const asset = await rasterizeImageSourceToOfficeAsset(sl.drawingDataUrl, 1600);
      if (asset) {
        const rId = addMediaFile(asset.base64, asset.ext);
        pushPicXml(rId, 'Lukisan_Slaid', 0, 0, slideW, slideH);
      }
    }
    if (sl.arrowItems && sl.arrowItems.length > 0) {
      for (const ar of sl.arrowItems) {
        const asset = await rasterizeArrowItemToOfficeAsset(ar);
        if (asset) {
          const rId = addMediaFile(asset.base64, asset.ext);
          const ax = Math.round(((ar.xPx || 60) / 960) * slideW);
          const ay = Math.round(((ar.yPx || 60) / 540) * slideH);
          const aw = Math.round(((ar.widthPx || 140) / 960) * slideW);
          const ah = Math.round(((ar.heightPx || 44) / 540) * slideH);
          pushPicXml(rId, ar.layerName || 'AnakPanah', ax, ay, aw, ah, ar.rotation);
        }
      }
    }

    // 5. Embed slide imageDataUrl, extraImages & inline HTML images (skip duplicates already in visualElements)
    const fallbackImgSources: Array<{ src?: string; svgEl?: Element }> = [
      ...inlineMediaQueue,
    ];
    if (sl.imageDataUrl && !embeddedImageUrls.has(sl.imageDataUrl)) {
      fallbackImgSources.push({ src: sl.imageDataUrl });
      embeddedImageUrls.add(sl.imageDataUrl);
    }
    if (sl.extraImages) {
      for (const u of sl.extraImages) {
        if (u && !embeddedImageUrls.has(u)) {
          fallbackImgSources.push({ src: u });
          embeddedImageUrls.add(u);
        }
      }
    }
    for (let iIdx = 0; iIdx < fallbackImgSources.length; iIdx++) {
      const item = fallbackImgSources[iIdx];
      const asset = item.svgEl
        ? await rasterizeSvgElementToOfficeAsset(item.svgEl, 120, 120)
        : item.src
        ? await rasterizeImageSourceToOfficeAsset(item.src, 1600)
        : null;
      if (!asset) continue;
      const rId = addMediaFile(asset.base64, asset.ext);
      const boxW = Math.round(usableW * 0.4);
      const boxH = Math.min(
        Math.round(usableH * 0.55),
        Math.round((boxW * asset.height) / Math.max(1, asset.width))
      );
      const offX = slideW - mRightEmu - boxW - (iIdx % 2) * 350000;
      const offY = mTopEmu + Math.round(usableH * 0.22) + Math.floor(iIdx / 2) * 1200000;
      pushPicXml(rId, `Imej_${iIdx + 1}`, offX, offY, boxW, boxH);
    }

    // 6. Styled Tables (primary tableData + extraTables) with tblGrid, cell colors & borders
    const appendTableGraphic = (
      tableRows: string[][],
      xPct: number,
      yPct: number,
      wPct: number,
      usePrimaryCellStyles: boolean,
      tableName: string
    ) => {
      if (!tableRows || tableRows.length === 0) return;
      const colCount = Math.max(1, ...tableRows.map((r) => r.length));
      const tblX = Math.round((xPct / 100) * slideW);
      const tblY = Math.round((yPct / 100) * slideH);
      const tblW = Math.max(914400, Math.round((wPct / 100) * slideW));

      // Compute column widths respecting tableColWidths when present
      let gridCols: number[] = [];
      if (usePrimaryCellStyles && sl.tableColWidths && Object.keys(sl.tableColWidths).length > 0) {
        const rawW = Array.from({ length: colCount }, (_, c) => sl.tableColWidths?.[c] || 120);
        const sumW = rawW.reduce((a, b) => a + b, 0) || 1;
        gridCols = rawW.map((w) => Math.max(300000, Math.round((w / sumW) * tblW)));
      } else {
        const eqW = Math.round(tblW / colCount);
        gridCols = Array.from({ length: colCount }, () => eqW);
      }

      const tblGridXml = `<a:tblGrid>${gridCols
        .map((w) => `<a:gridCol w="${w}"/>`)
        .join('')}</a:tblGrid>`;

      let totalTblH = 0;
      const defaultBorderHex = isDarkSlide ? '94A3B8' : '0A0A0A';

      const trXml = tableRows
        .map((row, rIdx) => {
          const rowPx = usePrimaryCellStyles ? sl.tableRowHeights?.[rIdx] : undefined;
          const rowH = rowPx && rowPx > 14 ? Math.round(rowPx * 9525) : 410000;
          totalTblH += rowH;
          const cellsXml = Array.from({ length: colCount }, (_, cIdx) => {
            const cellText = row[cIdx] ?? '';
            const customFillHex = usePrimaryCellStyles
              ? normalizeCssColorToHex6(sl.tableCellColors?.[`${rIdx}-${cIdx}`])
              : null;
            const cellBorder = usePrimaryCellStyles
              ? sl.tableCellBorders?.[`${rIdx}-${cIdx}`]
              : undefined;

            const fillHex =
              customFillHex ||
              (rIdx === 0
                ? isDarkSlide
                  ? '1E3A8A'
                  : '0B1D3A'
                : rIdx % 2 === 1
                ? isDarkSlide
                  ? '1E293B'
                  : 'FFFFFF'
                : isDarkSlide
                ? '0F172A'
                : 'F8FAFC');
            const [fr, fg, fb] = hex6ToRgbTuple(fillHex);
            const cellIsDark = (fr * 299 + fg * 587 + fb * 114) / 1000 < 130;
            const cellTextHex = cellIsDark ? 'FFFFFF' : '0A0A0A';

            const lnL = buildDmlTableBorderXml('lnL', cellBorder?.borderLeft, defaultBorderHex);
            const lnR = buildDmlTableBorderXml('lnR', cellBorder?.borderRight, defaultBorderHex);
            const lnT = buildDmlTableBorderXml('lnT', cellBorder?.borderTop, defaultBorderHex);
            const lnB = buildDmlTableBorderXml('lnB', cellBorder?.borderBottom, defaultBorderHex);

            return `<a:tc>
              <a:txBody>
                <a:bodyPr wrap="square" anchor="ctr"/>
                <a:lstStyle/>
                <a:p><a:pPr algn="${rIdx === 0 ? 'ctr' : 'l'}"/><a:r><a:rPr lang="ms-MY" sz="1200"${
              rIdx === 0 ? ' b="1"' : ''
            } dirty="0"><a:solidFill><a:srgbClr val="${cellTextHex}"/></a:solidFill><a:latin typeface="${escapeXml(
              slideFontName
            )}"/></a:rPr><a:t>${escapeXml(cellText)}</a:t></a:r></a:p>
              </a:txBody>
              <a:tcPr marL="76200" marR="76200" marT="45720" marB="45720" anchor="ctr">
                ${lnL}${lnR}${lnT}${lnB}
                <a:solidFill><a:srgbClr val="${fillHex}"/></a:solidFill>
              </a:tcPr>
            </a:tc>`;
          }).join('');
          return `<a:tr h="${rowH}">${cellsXml}</a:tr>`;
        })
        .join('');

      spTreeItems.push(`<p:graphicFrame>
        <p:nvGraphicFramePr>
          <p:cNvPr id="${nextShapeId()}" name="${escapeXml(tableName)}"/>
          <p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr>
          <p:nvPr/>
        </p:nvGraphicFramePr>
        <p:xfrm><a:off x="${tblX}" y="${tblY}"/><a:ext cx="${tblW}" cy="${Math.max(370840, totalTblH)}"/></p:xfrm>
        <a:graphic>
          <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table">
            <a:tbl>
              <a:tblPr firstRow="1" bandRow="1"/>
              ${tblGridXml}
              ${trXml}
            </a:tbl>
          </a:graphicData>
        </a:graphic>
      </p:graphicFrame>`);
    };

    if (sl.tableData && sl.tableData.length > 0) {
      const defY =
        sl.tablePosY !== undefined
          ? sl.tablePosY
          : hasBody
          ? 56
          : hasCustomTitle
          ? 28
          : 15;
      appendTableGraphic(
        sl.tableData,
        sl.tablePosX ?? 6,
        defY,
        sl.tableWidthPct ?? 88,
        true,
        'Table 1'
      );
    }
    if (sl.extraTables && sl.extraTables.length > 0) {
      sl.extraTables.forEach((et, etIdx) => {
        appendTableGraphic(
          et,
          6,
          Math.min(72, 24 + etIdx * 28),
          88,
          false,
          `Table ${etIdx + 2}`
        );
      });
    }

    // 7. Speaker notes part when present
    if (sl.speakerNotes && sl.speakerNotes.trim()) {
      const noteIdx = idx + 1;
      slideRelEntries.push(
        `<Relationship Id="rIdNotes" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../notesSlides/notesSlide${noteIdx}.xml"/>`
      );
      noteOverrides.push(
        `<Override PartName="/ppt/notesSlides/notesSlide${noteIdx}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/>`
      );
      zip.file(
        `ppt/notesSlides/notesSlide${noteIdx}.xml`,
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:notes xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr/>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Notes"/><p:cNvSpPr/><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr>
        <p:spPr/>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="ms-MY" sz="1200"/><a:t>${escapeXml(
          sl.speakerNotes.trim()
        )}</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:notes>`
      );
      zip.file(
        `ppt/notesSlides/_rels/notesSlide${noteIdx}.xml.rels`,
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="../slides/slide${noteIdx}.xml"/>
</Relationships>`
      );
    }

    zip.file(
      `ppt/slides/_rels/slide${idx + 1}.xml.rels`,
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${slideRelEntries.join('\n  ')}
</Relationships>`
    );

    const transType = sl.transition || 'fade';
    const transChildTag =
      transType === 'push'
        ? '<p:push/>'
        : transType === 'wipe'
        ? '<p:wipe/>'
        : transType === 'zoom'
        ? '<p:zoom/>'
        : transType === 'split'
        ? '<p:split/>'
        : transType === 'cover'
        ? '<p:cover/>'
        : '<p:fade/>';
    const transitionXml =
      transType !== 'none'
        ? `<p:transition spd="med">${transChildTag}</p:transition>`
        : '';

    const slideXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    ${bgXml}
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      ${spTreeItems.join('\n      ')}
    </p:spTree>
  </p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
  ${transitionXml}
</p:sld>`;

    zip.file(`ppt/slides/slide${idx + 1}.xml`, slideXml);
  }

  const slideContentTypes = slides
    .map(
      (_, i) =>
        `<Override PartName="/ppt/slides/slide${
          i + 1
        }.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`
    )
    .join('\n  ');

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Default Extension="jpg" ContentType="image/jpeg"/>
  <Default Extension="jpeg" ContentType="image/jpeg"/>
  <Default Extension="gif" ContentType="image/gif"/>
  <Default Extension="webp" ContentType="image/webp"/>
  <Override PartName="/ppt/presentation.xml" ContentType="${mainMime}"/>
  <Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>
  <Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>
  <Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>
  ${slideContentTypes}
  ${noteOverrides.join('\n  ')}
</Types>`
  );

  const cleanExt: 'pptx' | 'ppsx' | 'ppt' =
    extension === 'ppt' ? 'ppt' : extension === 'ppsx' ? 'ppsx' : 'pptx';
  const mime =
    cleanExt === 'ppt'
      ? 'application/vnd.ms-powerpoint'
      : cleanExt === 'ppsx'
      ? 'application/vnd.openxmlformats-officedocument.presentationml.slideshow'
      : 'application/vnd.openxmlformats-officedocument.presentationml.presentation';

  const zipBuffer = await zip.generateAsync({
    type: 'arraybuffer',
    mimeType: mime,
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
  const baseTitle =
    sanitizeFileName(work.title, 'Bentang_Pejabat').replace(
      /\.(zip|pptx|ppsx|ppt|potx|pot|pps|odp|pdf|key|json)$/i,
      ''
    ) || 'Bentang_Pejabat';
  const fileName = `${baseTitle}.${cleanExt}`;
  const presentationBlob = new Blob([zipBuffer], { type: mime });
  triggerReliableBlobDownload(presentationBlob, fileName, 15000);
}

/**
 * Print / Export Bentang Slide Deck as PDF with selectable Paper Size (A2, A3, A4, A5, A6, Letter, Legal, B4, B5)
 * Preserves slide background colors, themes, visualElements (shapes, textboxes, images), styled tables, drawings, and margins.
 */
export function exportBentangToPdf(
  work: SavedBentangWork,
  paperSize: PaperSizeFormat = 'a4',
  overrideOrientation?: 'portrait' | 'landscape'
): void {
  const orientation = overrideOrientation || work.orientation || 'landscape';
  const jsPdfFormat = resolveJsPdfFormat(paperSize);
  const doc = new jsPDF({
    orientation,
    unit: 'mm',
    format: jsPdfFormat,
  });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const scaleFactor = Math.max(0.55, Math.min(1.5, pageW / 297));
  const mLeft = (work.margins?.left ?? 18) * scaleFactor;
  const mRight = (work.margins?.right ?? 18) * scaleFactor;
  const mTop = (work.margins?.top ?? 16) * scaleFactor;

  work.slides.forEach((slide, idx) => {
    if (idx > 0) {
      doc.addPage(jsPdfFormat, orientation);
    }

    const customBgHex = normalizeCssColorToHex6(slide.pageColor);
    const bgHex =
      customBgHex ||
      (slide.theme === 'navy'
        ? '0B1D3A'
        : slide.theme === 'black' || slide.theme === 'hitam'
        ? '0A0A0A'
        : slide.theme === 'slate' || slide.theme === 'kelabu'
        ? 'F1F5F9'
        : 'FFFFFF');
    const [bgr, bgg, bgb] = hex6ToRgbTuple(bgHex);
    doc.setFillColor(bgr, bgg, bgb);
    doc.rect(0, 0, pageW, pageH, 'F');

    const isDark = (bgr * 299 + bgg * 587 + bgb * 114) / 1000 < 128;
    const txtHex = normalizeCssColorToHex6(slide.fontColor) || (isDark ? 'FFFFFF' : '0A0A0A');
    const [txr, txg, txb] = hex6ToRgbTuple(txtHex);
    doc.setTextColor(txr, txg, txb);

    if (slide.backgroundImageUrl && slide.backgroundImageUrl.startsWith('data:image/') && !slide.backgroundImageUrl.includes('svg')) {
      try {
        const fmt = slide.backgroundImageUrl.includes('image/png') ? 'PNG' : 'JPEG';
        doc.addImage(slide.backgroundImageUrl, fmt, 0, 0, pageW, pageH);
      } catch {
        // skip
      }
    }

    doc.setFillColor(
      isDark ? 255 : 11,
      isDark ? 255 : 29,
      isDark ? 255 : 58
    );
    doc.rect(mLeft, mTop, pageW - mLeft - mRight, 1.5 * scaleFactor, 'F');

    let cursorY = mTop + 8 * scaleFactor;
    if (slide.title && slide.title.trim() && !/^Slaid\s+\d+$/i.test(slide.title.trim())) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(Math.round(22 * scaleFactor));
      const titleLines = doc.splitTextToSize(
        slide.title,
        pageW - mLeft - mRight
      );
      doc.text(titleLines, mLeft, mTop + 14 * scaleFactor);
      cursorY = mTop + 14 * scaleFactor + titleLines.length * 9 * scaleFactor;
    }

    if (slide.subtitle) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(Math.round(13 * scaleFactor));
      const subLines = doc.splitTextToSize(
        slide.subtitle,
        pageW - mLeft - mRight
      );
      doc.text(subLines, mLeft, cursorY + 2 * scaleFactor);
      cursorY += subLines.length * 6 * scaleFactor + 6 * scaleFactor;
    } else {
      cursorY += 4 * scaleFactor;
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(Math.max(8, Math.round(12 * scaleFactor)));
    const bodyLines = stripHtmlToLines(slide.bodyText || slide.bodyHtml || '');
    for (const line of bodyLines) {
      if (cursorY > pageH - 28 * scaleFactor) break;
      const wrapped = doc.splitTextToSize(
        line,
        slide.imageDataUrl
          ? pageW - mLeft - mRight - 105 * scaleFactor
          : pageW - mLeft - mRight
      );
      doc.text(wrapped, mLeft, cursorY);
      cursorY += wrapped.length * 6 * scaleFactor + 2.5 * scaleFactor;
    }

    const col2Raw = slide.rightColumnText || slide.secondColumnHtml || '';
    if (slide.layout === 'two-column' && col2Raw) {
      let col2Y = mTop + 36 * scaleFactor;
      const col2Lines = stripHtmlToLines(col2Raw);
      for (const line of col2Lines) {
        if (col2Y > pageH - 28 * scaleFactor) break;
        const wrapped = doc.splitTextToSize(
          line,
          (pageW - mLeft - mRight - 8 * scaleFactor) / 2
        );
        doc.text(wrapped, pageW / 2 + 4 * scaleFactor, col2Y);
        col2Y += wrapped.length * 6 * scaleFactor + 2.5 * scaleFactor;
      }
    }

    // Render visualElements (images, shapes, textboxes) in zIndex order
    const visEls = [...(slide.visualElements || [])]
      .filter((ve) => ve.visible !== false)
      .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
    for (const ve of visEls) {
      const vx = (ve.xPct / 100) * pageW;
      const vy = (ve.yPct / 100) * pageH;
      const vw = (ve.wPct / 100) * pageW;
      const vh = (ve.hPct / 100) * pageH;
      if (ve.kind === 'image' && ve.imageDataUrl && ve.imageDataUrl.startsWith('data:image/') && !ve.imageDataUrl.includes('svg')) {
        try {
          const fmt = ve.imageDataUrl.includes('image/png') ? 'PNG' : 'JPEG';
          doc.addImage(ve.imageDataUrl, fmt, vx, vy, vw, vh);
        } catch {
          // skip
        }
      } else if (ve.kind === 'shape' || ve.kind === 'textbox') {
        const fillH = normalizeCssColorToHex6(ve.fillColor);
        const brdH = normalizeCssColorToHex6(ve.borderColor);
        if (fillH) {
          const [fr, fg, fb] = hex6ToRgbTuple(fillH);
          doc.setFillColor(fr, fg, fb);
        }
        if (brdH && ve.borderWidth) {
          const [dr, dg, db] = hex6ToRgbTuple(brdH);
          doc.setDrawColor(dr, dg, db);
          doc.setLineWidth(Math.max(0.2, ve.borderWidth * 0.25));
        }
        const styleMode = fillH && brdH && ve.borderWidth ? 'FD' : fillH ? 'F' : brdH && ve.borderWidth ? 'S' : '';
        if (styleMode) {
          if (ve.shapeType === 'ellipse') {
            doc.ellipse(vx + vw / 2, vy + vh / 2, vw / 2, vh / 2, styleMode);
          } else if (ve.shapeType === 'roundRect') {
            doc.roundedRect(vx, vy, vw, vh, 2.5, 2.5, styleMode);
          } else {
            doc.rect(vx, vy, vw, vh, styleMode);
          }
        }
        if (ve.text && ve.text.trim()) {
          const tcHex = normalizeCssColorToHex6(ve.textColor) || txtHex;
          const [cr, cg, cb] = hex6ToRgbTuple(tcHex);
          doc.setTextColor(cr, cg, cb);
          doc.setFont('helvetica', ve.bold ? 'bold' : 'normal');
          doc.setFontSize(Math.max(7, Math.round((ve.fontSizePt || 12) * 0.85 * scaleFactor)));
          const wrapped = doc.splitTextToSize(ve.text, Math.max(8, vw - 4));
          doc.text(wrapped, vx + 2, vy + 5);
          doc.setTextColor(txr, txg, txb);
        }
      }
    }

    if (slide.tableData && slide.tableData.length > 0) {
      const hasCustomPos =
        slide.tablePosY !== undefined || slide.tablePosX !== undefined;
      const pdfTableTop = hasCustomPos
        ? Math.max(
            mTop + 4 * scaleFactor,
            Math.min(pageH - 36 * scaleFactor, ((slide.tablePosY ?? 15) / 100) * pageH)
          )
        : Math.min(pageH - 40 * scaleFactor, cursorY + 3 * scaleFactor);
      const pdfTableLeft = hasCustomPos
        ? Math.max(mLeft, ((slide.tablePosX ?? 5) / 100) * pageW)
        : mLeft;
      const pdfTableRight = hasCustomPos
        ? Math.max(
            mRight,
            pageW -
              pdfTableLeft -
              ((slide.tableWidthPct ?? 90) / 100) * pageW
          )
        : mRight;
      const styledTableBody = slide.tableData.map((row, rIdx) =>
        row.map((cell, cIdx) => {
          const fillH = normalizeCssColorToHex6(
            slide.tableCellColors?.[`${rIdx}-${cIdx}`]
          );
          const cellStyles: Record<string, unknown> = {};
          if (fillH) {
            const rgb = hex6ToRgbTuple(fillH);
            cellStyles.fillColor = rgb;
            const darkCell = (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000 < 130;
            cellStyles.textColor = darkCell ? [255, 255, 255] : [10, 10, 10];
          } else if (rIdx === 0) {
            cellStyles.fillColor = isDark ? [30, 58, 138] : [11, 29, 58];
            cellStyles.textColor = [255, 255, 255];
            cellStyles.fontStyle = 'bold';
          } else {
            cellStyles.fillColor = isDark ? [30, 41, 59] : [255, 255, 255];
            cellStyles.textColor = isDark ? [255, 255, 255] : [10, 10, 10];
          }
          return { content: cell, styles: cellStyles };
        })
      );
      autoTable(doc, {
        startY: pdfTableTop,
        margin: { left: pdfTableLeft, right: pdfTableRight },
        body: styledTableBody as never,
        theme: 'grid',
        styles: {
          fontSize: Math.max(6.5, Math.round(9.5 * scaleFactor)),
          cellPadding: 2.5 * scaleFactor,
          lineColor: isDark ? [148, 163, 184] : [10, 10, 10],
          lineWidth: 0.25,
        },
      });
    }

    if (slide.imageDataUrl && slide.imageDataUrl.startsWith('data:image/') && !slide.imageDataUrl.includes('svg')) {
      try {
        const fmt = slide.imageDataUrl.includes('image/png') ? 'PNG' : 'JPEG';
        doc.addImage(
          slide.imageDataUrl,
          fmt,
          pageW - mRight - 98 * scaleFactor,
          mTop + 32 * scaleFactor,
          98 * scaleFactor,
          72 * scaleFactor
        );
      } catch {
        // skip unsupported image in PDF
      }
    }

    if (
      slide.drawingDataUrl &&
      slide.drawingDataUrl.startsWith('data:image/png')
    ) {
      try {
        doc.addImage(
          slide.drawingDataUrl,
          'PNG',
          mLeft,
          mTop + 4 * scaleFactor,
          pageW - mLeft - mRight,
          pageH - mTop - 20 * scaleFactor
        );
      } catch {
        // ignore
      }
    }

  });

  const pdfName = `${sanitizeFileName(
    work.title,
    'Bentang_Pejabat'
  )}_${paperSize.toUpperCase()}.pdf`;
  const pdfBlob = doc.output('blob');
  triggerReliableBlobDownload(
    new Blob([pdfBlob], { type: 'application/pdf' }),
    pdfName,
    15000
  );
}
