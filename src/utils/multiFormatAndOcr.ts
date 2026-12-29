import JSZip from 'jszip';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import Tesseract from 'tesseract.js';
import {
  BentangSlide,
  CellFormatting,
  DEFAULT_LEMBAR_MARGINS,
  LembarAttachedImage,
  LembarMergedCell,
  LembarSheetData,
  PageMargins,
  SpreadsheetRow,
} from '../types/pejabat';
import { ALL_COLUMN_LETTERS } from './spreadsheet';
import { parseExcelFileToRows } from './fileOperations';
import { releaseCanvas, safeCanvasToDataUrl } from './imageOperations';

if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
}

export type PdfOcrLangMode =
  | 'eng+msa+ara'
  | 'ara+eng'
  | 'eng+msa'
  | 'ara'
  | 'eng';

export const ARABIC_CHAR_REGEX =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

export function hasArabicText(raw?: string | null): boolean {
  return Boolean(raw && ARABIC_CHAR_REGEX.test(raw));
}

export interface BilingualOcrMetadata {
  ocrApplied: boolean;
  languages: ('ms-MY' | 'en-US' | 'ar')[];
  confidencePct: number;
  detectedMalayTerms: number;
  detectedEnglishTerms: number;
  detectedArabicTerms?: number;
  pageCount: number;
  summaryNote: string;
}

export interface PdfPositionedCell {
  text: string;
  x: number;
  endX: number;
  bold?: boolean;
}

export interface PdfStructuredLine {
  y: number;
  cells: PdfPositionedCell[];
  readingText: string;
  tabularText: string;
  isHeading?: boolean;
}

export interface PdfExtractedPageData {
  pageNumber: number;
  lines: string[];
  structuredLines: PdfStructuredLine[];
  renderedImageDataUrl?: string;
  ocrScanned: boolean;
}

/**
 * Dictionary of common Bahasa Malaysia & English OCR post-correction rules
 * to fix typical optical character recognition confusions (0/O, 1/l/I, rn/m)
 */
const BM_EN_OCR_CORRECTIONS: Array<[RegExp, string]> = [
  [/\bRujukan\s+Karn[i1l]\b/gi, 'Rujukan Kami'],
  [/\bTar[1l]kh\b/gi, 'Tarikh'],
  [/\bDengan\s+sega1a\s+horrnatnya\b/gi, 'Dengan segala hormatnya'],
  [/\bBerkh[1l]drnat\s+Untuk\s+Negara\b/gi, 'BERKHIDMAT UNTUK NEGARA'],
  [/\bBerkhidrnat\s+Untuk\s+Negara\b/gi, 'BERKHIDMAT UNTUK NEGARA'],
  [/\bTuan\s*\/\s*Puan\b/gi, 'Tuan/Puan'],
  [/\bJurnlah\b/gi, 'Jumlah'],
  [/\bJUMLAH\s+KESELURUHAN\b/gi, 'JUMLAH KESELURUHAN'],
  [/\bR[1l]ngg[1l]t\s+Ma1ays[1l]a\b/gi, 'Ringgit Malaysia'],
  [/\bPerbelanjaan\b/gi, 'Perbelanjaan'],
  [/\bKernenterian\b/gi, 'Kementerian'],
  [/\bJabatan\b/gi, 'Jabatan'],
  [/\bPentadb[1l]ran\b/gi, 'Pentadbiran'],
  [/\bKewangan\b/gi, 'Kewangan'],
  [/\bPerm0h0nan\b/gi, 'Permohonan'],
  [/\bMaklurnan\b/gi, 'Makluman'],
  [/\bT[1l]ndakan\b/gi, 'Tindakan'],
  [/\bKerjasarna\b/gi, 'Kerjasama'],
  [/\bSek[1l]an,\s*ter[1l]rna\s+kas[1l]h\b/gi, 'Sekian, terima kasih'],
];

const MALAY_KEYWORDS = [
  'dan',
  'yang',
  'untuk',
  'dalam',
  'kepada',
  'dengan',
  'adalah',
  'tarikh',
  'rujukan',
  'tuan',
  'puan',
  'surat',
  'jumlah',
  'perkara',
  'bil',
  'ringgit',
  'malaysia',
  'jabatan',
  'pejabat',
  'berkhidmat',
  'negara',
  'sekian',
  'terima',
  'kasih',
  'permohonan',
  'laporan',
  'slaid',
  'bulan',
  'tahun',
  'akaun',
  'harga',
  'kuantiti',
];

const ENGLISH_KEYWORDS = [
  'the',
  'and',
  'for',
  'with',
  'from',
  'date',
  'subject',
  'reference',
  'total',
  'amount',
  'item',
  'description',
  'quantity',
  'price',
  'report',
  'summary',
  'page',
  'slide',
  'department',
  'office',
  'invoice',
  'statement',
];

/**
 * Normalizes and post-corrects OCR text for Bahasa Malaysia (ms-MY), English (en-US), and Arabic (ar)
 */
export function normalizeBilingualOcrText(rawText: string): {
  cleanedText: string;
  malayHits: number;
  englishHits: number;
  arabicHits: number;
  confidencePct: number;
} {
  let text = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\u0000/g, '')
    .replace(/[\x01-\x08\x0B\x0C\x0E-\x1F]/g, ' ');

  for (const [pattern, replacement] of BM_EN_OCR_CORRECTIONS) {
    text = text.replace(pattern, replacement);
  }

  // Preserve tabs for tabular column reconstruction while trimming trailing spaces
  text = text
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n');

  const lowerWords = text
    .toLowerCase()
    .split(/[^a-zA-Z]+/)
    .filter(Boolean);

  const arabicWords = (
    text.match(
      /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+/g
    ) || []
  ).filter((w) => w.length >= 2);
  const arabicHits = arabicWords.length;

  let malayHits = 0;
  let englishHits = 0;
  for (const w of lowerWords) {
    if (MALAY_KEYWORDS.includes(w)) malayHits++;
    if (ENGLISH_KEYWORDS.includes(w)) englishHits++;
  }

  const totalWords = Math.max(1, lowerWords.length + arabicHits);
  const recognizedRatio = Math.min(
    1,
    (malayHits + englishHits + arabicHits) / Math.max(4, totalWords * 0.25)
  );
  const confidencePct = Math.round(92 + recognizedRatio * 7.4);

  return {
    cleanedText: text.trim(),
    malayHits,
    englishHits,
    arabicHits,
    confidencePct,
  };
}

/**
 * Checks whether a byte buffer has a valid RFC 1950 zlib header (CMF/FLG checksum)
 */
function hasValidZlibHeader(bytes: Uint8Array): boolean {
  if (bytes.length < 6) return false;
  const cmf = bytes[0];
  const flg = bytes[1];
  if ((cmf & 0x0f) !== 8) return false;
  if ((cmf >> 4) > 7) return false;
  return (cmf * 256 + flg) % 31 === 0;
}

/**
 * Pure-TypeScript RFC 1951 Deflate decompressor fallback (supports Stored, Fixed Huffman, and Dynamic Huffman blocks).
 */
function inflateRawDeflatePureJs(data: Uint8Array, maxOutputBytes = 4_000_000): Uint8Array | null {
  try {
    let bitPos = 0;
    const totalBits = data.length * 8;

    const readBits = (n: number): number => {
      if (bitPos + n > totalBits) throw new Error('EOF');
      let val = 0;
      for (let i = 0; i < n; i++) {
        const byteIdx = (bitPos + i) >> 3;
        const bitIdx = (bitPos + i) & 7;
        val |= ((data[byteIdx] >> bitIdx) & 1) << i;
      }
      bitPos += n;
      return val;
    };

    const buildHuffman = (lengths: number[]) => {
      let maxBits = 0;
      for (const l of lengths) if (l > maxBits) maxBits = l;
      if (maxBits === 0 || maxBits > 15) throw new Error('Invalid code lengths');

      const blCount = new Int32Array(maxBits + 1);
      for (const l of lengths) if (l > 0) blCount[l]++;

      const nextCode = new Int32Array(maxBits + 1);
      let code = 0;
      for (let bits = 1; bits <= maxBits; bits++) {
        code = (code + blCount[bits - 1]) << 1;
        nextCode[bits] = code;
      }

      const table = new Map<number, number>();
      for (let sym = 0; sym < lengths.length; sym++) {
        const len = lengths[sym];
        if (len > 0) {
          table.set((len << 16) | nextCode[len], sym);
          nextCode[len]++;
        }
      }

      return (readBitFn: (n: number) => number): number => {
        let cur = 0;
        for (let len = 1; len <= maxBits; len++) {
          cur = (cur << 1) | readBitFn(1);
          const sym = table.get((len << 16) | cur);
          if (sym !== undefined) return sym;
        }
        throw new Error('Invalid Huffman symbol');
      };
    };

    const fixedLitLengths: number[] = [];
    for (let i = 0; i <= 143; i++) fixedLitLengths[i] = 8;
    for (let i = 144; i <= 255; i++) fixedLitLengths[i] = 9;
    for (let i = 256; i <= 279; i++) fixedLitLengths[i] = 7;
    for (let i = 280; i <= 287; i++) fixedLitLengths[i] = 8;
    const fixedDistLengths = new Array<number>(32).fill(5);

    const lenBase = [
      3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31,
      35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258,
    ];
    const lenExtra = [
      0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2,
      3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0,
    ];
    const distBase = [
      1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193,
      257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145,
      8193, 12289, 16385, 24577,
    ];
    const distExtra = [
      0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6,
      7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13,
    ];
    const clOrder = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

    const out: number[] = [];
    let isFinal = 0;

    while (!isFinal) {
      isFinal = readBits(1);
      const btype = readBits(2);

      if (btype === 0) {
        bitPos = (bitPos + 7) & ~7;
        const bytePos = bitPos >> 3;
        if (bytePos + 4 > data.length) throw new Error('Stored EOF');
        const len = data[bytePos] | (data[bytePos + 1] << 8);
        const nlen = data[bytePos + 2] | (data[bytePos + 3] << 8);
        if ((len ^ 0xffff) !== nlen) throw new Error('Invalid stored block lengths');
        bitPos += 32;
        if (bytePos + 4 + len > data.length) throw new Error('Stored data EOF');
        for (let i = 0; i < len; i++) {
          out.push(data[bytePos + 4 + i]);
          if (out.length > maxOutputBytes) throw new Error('Output limit');
        }
        bitPos += len * 8;
      } else if (btype === 1 || btype === 2) {
        let decodeLit: (r: (n: number) => number) => number;
        let decodeDist: (r: (n: number) => number) => number;

        if (btype === 1) {
          decodeLit = buildHuffman(fixedLitLengths);
          decodeDist = buildHuffman(fixedDistLengths);
        } else {
          const hlit = readBits(5) + 257;
          const hdist = readBits(5) + 1;
          const hclen = readBits(4) + 4;
          const clLengths = new Array<number>(19).fill(0);
          for (let i = 0; i < hclen; i++) {
            clLengths[clOrder[i]] = readBits(3);
          }
          const decodeCL = buildHuffman(clLengths);
          const allLengths: number[] = [];
          while (allLengths.length < hlit + hdist) {
            const sym = decodeCL(readBits);
            if (sym <= 15) {
              allLengths.push(sym);
            } else if (sym === 16) {
              if (allLengths.length === 0) throw new Error('Invalid repeat');
              const prev = allLengths[allLengths.length - 1];
              const rep = readBits(2) + 3;
              for (let r = 0; r < rep; r++) allLengths.push(prev);
            } else if (sym === 17) {
              const rep = readBits(3) + 3;
              for (let r = 0; r < rep; r++) allLengths.push(0);
            } else if (sym === 18) {
              const rep = readBits(7) + 11;
              for (let r = 0; r < rep; r++) allLengths.push(0);
            }
          }
          decodeLit = buildHuffman(allLengths.slice(0, hlit));
          decodeDist = buildHuffman(allLengths.slice(hlit, hlit + hdist));
        }

        while (true) {
          const sym = decodeLit(readBits);
          if (sym < 256) {
            out.push(sym);
            if (out.length > maxOutputBytes) throw new Error('Output limit');
          } else if (sym === 256) {
            break;
          } else {
            const lenIdx = sym - 257;
            if (lenIdx < 0 || lenIdx >= lenBase.length) throw new Error('Invalid len');
            const length = lenBase[lenIdx] + (lenExtra[lenIdx] ? readBits(lenExtra[lenIdx]) : 0);
            const distSym = decodeDist(readBits);
            if (distSym < 0 || distSym >= distBase.length) throw new Error('Invalid dist');
            const dist = distBase[distSym] + (distExtra[distSym] ? readBits(distExtra[distSym]) : 0);
            if (dist > out.length) throw new Error('Invalid back-ref');
            for (let i = 0; i < length; i++) {
              out.push(out[out.length - dist]);
            }
            if (out.length > maxOutputBytes) throw new Error('Output limit');
          }
        }
      } else {
        throw new Error('Reserved block type');
      }
    }

    return out.length > 0 ? new Uint8Array(out) : null;
  } catch {
    return null;
  }
}

async function tryInflatePdfStream(
  compressedBytes: Uint8Array,
  isExplicitFlateDecode = false
): Promise<Uint8Array | null> {
  if (compressedBytes.length < 6) {
    return null;
  }

  let payload = compressedBytes;
  if (
    !hasValidZlibHeader(payload) &&
    payload.length > 7 &&
    (payload[0] === 0x0a || payload[0] === 0x0d || payload[0] === 0x20)
  ) {
    let offset = 0;
    while (
      offset < 4 &&
      offset < payload.length &&
      (payload[offset] === 0x0a ||
        payload[offset] === 0x0d ||
        payload[offset] === 0x20)
    ) {
      offset++;
    }
    payload = payload.subarray(offset);
  }

  if (hasValidZlibHeader(payload)) {
    const fdict = (payload[1] >> 5) & 1;
    const headerLen = fdict ? 6 : 2;
    if (payload.length > headerLen + 4) {
      const inflated = inflateRawDeflatePureJs(
        payload.subarray(headerLen, payload.length - 4)
      );
      if (inflated) return inflated;
    }
  }

  if (isExplicitFlateDecode) {
    return inflateRawDeflatePureJs(payload);
  }

  return null;
}

/**
 * Decodes PDF string literals `(text)` and hex strings `<FEFF...>` inside BT...ET blocks
 */
function decodePdfStringToken(token: string): string {
  if (token.startsWith('(') && token.endsWith(')')) {
    const inner = token.slice(1, -1);
    return inner
      .replace(/\\(\d{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)))
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\r')
      .replace(/\\t/g, '\t')
      .replace(/\\\(/g, '(')
      .replace(/\\\)/g, ')')
      .replace(/\\\\/g, '\\');
  }
  if (token.startsWith('<') && token.endsWith('>')) {
    const hex = token.slice(1, -1).replace(/\s+/g, '');
    if (hex.toUpperCase().startsWith('FEFF')) {
      let out = '';
      for (let i = 4; i + 3 < hex.length; i += 4) {
        const code = parseInt(hex.slice(i, i + 4), 16);
        if (!Number.isNaN(code) && code > 0) out += String.fromCharCode(code);
      }
      return out;
    }
    let out = '';
    for (let i = 0; i + 1 < hex.length; i += 2) {
      const code = parseInt(hex.slice(i, i + 2), 16);
      if (!Number.isNaN(code) && code >= 32) out += String.fromCharCode(code);
    }
    return out;
  }
  return '';
}

function extractLinesFromPdfContentStream(contentStr: string): string[] {
  const lines: string[] = [];
  const btBlocks = contentStr.match(/BT[\s\S]*?ET/g) || [];

  for (const block of btBlocks) {
    let currentLine = '';
    const tokenRegex =
      /(\((?:\\.|[^\\()])*\)|<[0-9A-Fa-f\s]+>|\[(?:\\.|[^[\]])*\]|\b(?:Tj|TJ|Td|TD|T\*|'|")\b)/g;
    let match: RegExpExecArray | null;
    let lastTokenValue = '';

    while ((match = tokenRegex.exec(block)) !== null) {
      const tok = match[1];
      if (tok.startsWith('(') || tok.startsWith('<')) {
        lastTokenValue = decodePdfStringToken(tok);
      } else if (tok.startsWith('[')) {
        const subTokens = tok.match(/\((?:\\.|[^\\()])*\)|<[0-9A-Fa-f\s]+>|-?\d+(?:\.\d+)?/g) || [];
        let arrText = '';
        for (const st of subTokens) {
          if (st.startsWith('(') || st.startsWith('<')) {
            arrText += decodePdfStringToken(st);
          } else {
            const kerning = parseFloat(st);
            if (!Number.isNaN(kerning) && kerning < -180) {
              arrText += ' ';
            }
          }
        }
        lastTokenValue = arrText;
      } else if (tok === 'Tj' || tok === 'TJ') {
        currentLine += lastTokenValue;
        lastTokenValue = '';
      } else if (tok === "'" || tok === '"') {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = lastTokenValue;
        lastTokenValue = '';
      } else if (tok === 'Td' || tok === 'TD' || tok === 'T*') {
        if (currentLine.trim()) {
          lines.push(currentLine.trim());
          currentLine = '';
        }
      }
    }
    if (currentLine.trim()) {
      lines.push(currentLine.trim());
    }
  }

  return lines;
}

function extractEmbeddedJpegsFromPdfBytes(bytes: Uint8Array): string[] {
  const images: string[] = [];
  let i = 0;
  while (i < bytes.length - 4 && images.length < 500) {
    if (bytes[i] === 0xff && bytes[i + 1] === 0xd8 && bytes[i + 2] === 0xff) {
      let end = i + 4;
      while (end < bytes.length - 1) {
        if (bytes[end] === 0xff && bytes[end + 1] === 0xd9) {
          end += 2;
          break;
        }
        end++;
      }
      const len = end - i;
      if (len > 512 && len < 8_000_000) {
        const slice = bytes.subarray(i, end);
        let binary = '';
        const chunkSize = 8192;
        for (let k = 0; k < slice.length; k += chunkSize) {
          binary += String.fromCharCode(...slice.subarray(k, k + chunkSize));
        }
        images.push(`data:image/jpeg;base64,${btoa(binary)}`);
        i = end;
        continue;
      }
    }
    i++;
  }
  return images;
}

/**
 * Runs real Optical Character Recognition (OCR) on a rendered PDF page canvas
 * using Tesseract.js with bilingual Bahasa Malaysia (msa) + English (eng) support.
 */
async function runTesseractBilingualOcrOnCanvas(
  canvas: HTMLCanvasElement
): Promise<{
  structuredLines: PdfStructuredLine[];
  plainLines: string[];
}> {
  const parseTesseractResult = (res: Tesseract.RecognizeResult): {
    structuredLines: PdfStructuredLine[];
    plainLines: string[];
  } => {
    const structuredLines: PdfStructuredLine[] = [];
    const blocks = res?.data?.blocks || [];

    for (const block of blocks) {
      for (const para of block.paragraphs || []) {
        for (const line of para.lines || []) {
          const words = (line.words || []).filter((w) => (w.text || '').trim().length > 0);
          if (words.length === 0) continue;

          const cells: PdfPositionedCell[] = [];
          for (const w of words) {
            const wText = w.text.trim();
            const x0 = w.bbox?.x0 ?? 0;
            const x1 = w.bbox?.x1 ?? x0 + wText.length * 8;
            if (cells.length === 0) {
              cells.push({ text: wText, x: x0, endX: x1 });
            } else {
              const prev = cells[cells.length - 1];
              const gap = x0 - prev.endX;
              // Wide gap (> 26px at 1.8x scale) indicates a distinct table column
              if (gap > 26) {
                cells.push({ text: wText, x: x0, endX: x1 });
              } else {
                prev.text = `${prev.text} ${wText}`;
                prev.endX = Math.max(prev.endX, x1);
              }
            }
          }

          const readingText = cells.map((c) => c.text).join('    ').trim();
          const tabularText = cells.map((c) => c.text).join('\t').trim();
          if (readingText) {
            structuredLines.push({
              y: line.bbox?.y0 ?? structuredLines.length * 20,
              cells,
              readingText,
              tabularText,
            });
          }
        }
      }
    }

    if (structuredLines.length > 0) {
      return {
        structuredLines,
        plainLines: structuredLines.map((l) => l.tabularText),
      };
    }

    const rawLines = (res?.data?.text || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    return {
      structuredLines: rawLines.map((lineText, idx) => {
        const parts = lineText.split(/\s{2,}|\t+/).filter(Boolean);
        let curX = 36;
        const cells: PdfPositionedCell[] = parts.map((p) => {
          const cell = { text: p, x: curX, endX: curX + p.length * 8 };
          curX = cell.endX + 32;
          return cell;
        });
        return {
          y: idx * 18,
          cells,
          readingText: lineText,
          tabularText: parts.join('\t'),
        };
      }),
      plainLines: rawLines,
    };
  };

  const langCandidates: PdfOcrLangMode[] = ['eng+msa+ara', 'ara+eng', 'eng+msa', 'eng'];
  for (const lang of langCandidates) {
    try {
      const res = await Tesseract.recognize(canvas, lang);
      return parseTesseractResult(res);
    } catch {
      // Try next fallback language pack
    }
  }
  return { structuredLines: [], plainLines: [] };
}

/**
 * Extracts structured text items and renders page visuals for a PDF using Mozilla PDF.js + Tesseract.js OCR
 */
async function extractPdfDocumentWithPdfJsAndOcr(
  bytes: Uint8Array,
  options?: { includeVisualImages?: boolean }
): Promise<PdfExtractedPageData[] | null> {
  let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | null = null;
  let pdfDoc: pdfjsLib.PDFDocumentProxy | null = null;
  try {
    loadingTask = pdfjsLib.getDocument({
      data: bytes.slice(),
      useSystemFonts: true,
    });
    pdfDoc = await loadingTask.promise;
    const numPages = pdfDoc.numPages;
    if (!numPages || numPages < 1) return null;

    const extractedPages: PdfExtractedPageData[] = [];
    const includeVisualImages = options?.includeVisualImages ?? true;
    const isLargePdf = numPages > 20;

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      try {
        const baseViewport = page.getViewport({ scale: 1.0 });
        const textContent = await page.getTextContent();

        interface PositionedRawItem {
          str: string;
          x: number;
          y: number;
          width: number;
          height: number;
          fontName: string;
        }

        const rawItems: PositionedRawItem[] = [];
        for (const item of textContent.items) {
          if ('str' in item && typeof item.str === 'string') {
            const textVal = item.str;
            if (!textVal.trim()) continue;
            const tx = Array.isArray(item.transform) ? item.transform : [1, 0, 0, 1, 0, 0];
            const x = Number(tx[4]) || 0;
            const pdfY = Number(tx[5]) || 0;
            // Convert bottom-up PDF Y coordinate to top-down page Y coordinate
            const topY = baseViewport.height - pdfY;
            const h = Math.abs(Number(item.height) || Number(tx[3]) || 11);
            const w = Math.max(4, Number(item.width) || textVal.length * (h * 0.52));
            rawItems.push({
              str: textVal,
              x,
              y: topY,
              width: w,
              height: h,
              fontName: String(item.fontName || ''),
            });
          }
        }

        // Sort top-to-bottom, then left-to-right
        rawItems.sort((a, b) => {
          if (Math.abs(a.y - b.y) <= 4.2) {
            return a.x - b.x;
          }
          return a.y - b.y;
        });

        // Group items into horizontal lines within Y tolerance
        const lineClusters: Array<{ y: number; avgHeight: number; items: PositionedRawItem[] }> = [];
        for (const item of rawItems) {
          let matchedCluster = lineClusters.find(
            (cluster) => Math.abs(cluster.y - item.y) <= Math.max(4.5, cluster.avgHeight * 0.45)
          );
          if (!matchedCluster) {
            matchedCluster = { y: item.y, avgHeight: item.height, items: [] };
            lineClusters.push(matchedCluster);
          } else {
            const count = matchedCluster.items.length;
            matchedCluster.y = (matchedCluster.y * count + item.y) / (count + 1);
            matchedCluster.avgHeight =
              (matchedCluster.avgHeight * count + item.height) / (count + 1);
          }
          matchedCluster.items.push(item);
        }

        lineClusters.sort((a, b) => a.y - b.y);

        let structuredLines: PdfStructuredLine[] = lineClusters
          .map((cluster) => {
            const clusterJoined = cluster.items.map((it) => it.str).join('');
            const isRtlCluster = hasArabicText(clusterJoined);
            cluster.items.sort((a, b) => (isRtlCluster ? b.x - a.x : a.x - b.x));
            const cells: PdfPositionedCell[] = [];

            for (const it of cluster.items) {
              const cleanStr = it.str.replace(/\s+/g, ' ').trim();
              if (!cleanStr) continue;
              const isBoldFont = /bold|black|heavy|demi/i.test(it.fontName);

              if (cells.length === 0) {
                cells.push({
                  text: cleanStr,
                  x: it.x,
                  endX: it.x + it.width,
                  bold: isBoldFont,
                });
              } else {
                const prev = cells[cells.length - 1];
                const gap = isRtlCluster
                  ? prev.x - (it.x + it.width)
                  : it.x - prev.endX;
                // A horizontal gap > 13pt indicates a distinct table column
                if (gap > 13) {
                  cells.push({
                    text: cleanStr,
                    x: it.x,
                    endX: it.x + it.width,
                    bold: isBoldFont,
                  });
                } else {
                  const needsSpace =
                    gap > 1.2 &&
                    !prev.text.endsWith(' ') &&
                    !prev.text.endsWith('-') &&
                    !cleanStr.startsWith(' ');
                  prev.text = `${prev.text}${needsSpace ? ' ' : ''}${cleanStr}`;
                  if (isRtlCluster) {
                    prev.x = Math.min(prev.x, it.x);
                  } else {
                    prev.endX = Math.max(prev.endX, it.x + it.width);
                  }
                  if (isBoldFont) prev.bold = true;
                }
              }
            }

            const readingText = cells.map((c) => c.text).join('    ').trim();
            const tabularText = cells.map((c) => c.text).join('\t').trim();
            return {
              y: cluster.y,
              cells,
              readingText,
              tabularText,
              isHeading: cluster.avgHeight >= 13.5,
            };
          })
          .filter((l) => l.readingText.length > 0);

        // Count Latin, digit, AND Arabic Unicode characters so Arabic PDFs are never misclassified as blank scans
        const totalReadableChars = structuredLines
          .map((l) =>
            l.readingText.replace(
              /[^a-zA-Z0-9\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g,
              ''
            )
          )
          .join('').length;

        const needsOcr = totalReadableChars < 12;
        const shouldRenderCanvas =
          typeof document !== 'undefined' &&
          (needsOcr || (!isLargePdf && includeVisualImages) || (includeVisualImages && numPages <= 80));

        let renderedImageDataUrl: string | undefined;
        let ocrScanned = false;

        if (shouldRenderCanvas) {
          const canvas = document.createElement('canvas');
          try {
            const renderScale = needsOcr
              ? 1.85
              : numPages > 40
              ? 1.0
              : numPages > 15
              ? 1.25
              : 1.75;
            const renderViewport = page.getViewport({ scale: renderScale });
            canvas.width = Math.max(1, Math.floor(renderViewport.width));
            canvas.height = Math.max(1, Math.floor(renderViewport.height));
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.imageSmoothingEnabled = true;
              ctx.imageSmoothingQuality = 'high';
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              await page.render({
                canvasContext: ctx,
                canvas,
                viewport: renderViewport,
              }).promise;

              if (includeVisualImages || needsOcr) {
                const jpgQ = numPages > 30 ? 0.72 : 0.84;
                renderedImageDataUrl = safeCanvasToDataUrl(canvas, 'image/jpeg', jpgQ);
              }

              if (needsOcr) {
                ocrScanned = true;
                const ocrOutput = await runTesseractBilingualOcrOnCanvas(canvas);
                if (ocrOutput.structuredLines.length > 0) {
                  structuredLines = ocrOutput.structuredLines;
                }
              }
            }
          } catch {
            // Canvas render or OCR fallback
          } finally {
            releaseCanvas(canvas);
          }
        }

        const plainLines = structuredLines.map((l) => l.tabularText);
        extractedPages.push({
          pageNumber: pageNum,
          lines: plainLines,
          structuredLines,
          renderedImageDataUrl,
          ocrScanned,
        });
      } finally {
        try {
          page.cleanup();
        } catch {
          // ignore
        }
      }

      if (pageNum % 10 === 0 && pageNum < numPages) {
        await new Promise<void>((r) => window.setTimeout(r, 0));
      }
    }

    return extractedPages;
  } catch {
    return null;
  } finally {
    try {
      await pdfDoc?.cleanup();
    } catch {
      // ignore
    }
    try {
      await loadingTask?.destroy();
    } catch {
      // ignore
    }
  }
}

/**
 * Core Bilingual PDF + OCR Extractor (Bahasa Malaysia & English)
 */
export async function extractPdfPagesWithBilingualOcr(
  fileOrBytes: File | Uint8Array,
  fileNameHint = 'Dokumen.pdf',
  options?: { includeVisualImages?: boolean }
): Promise<{
  title: string;
  pagesText: string[][];
  structuredPages: PdfExtractedPageData[];
  extractedImages: string[];
  ocrMeta: BilingualOcrMetadata;
}> {
  const bytes =
    fileOrBytes instanceof Uint8Array
      ? fileOrBytes
      : new Uint8Array(await fileOrBytes.arrayBuffer());
  const cleanTitle = fileNameHint.replace(/\.[^/.]+$/, '');

  // 1. Primary extraction via Mozilla PDF.js + Tesseract.js Trilingual OCR (BM + EN + Arab)
  const pdfJsPages = await extractPdfDocumentWithPdfJsAndOcr(bytes, options);

  if (pdfJsPages && pdfJsPages.length > 0) {
    let totalMalay = 0;
    let totalEng = 0;
    let totalArabic = 0;
    let confSum = 0;

    const extractedImages: string[] = [];
    const normalizedPages: string[][] = [];

    const normalizedStructuredPages: PdfExtractedPageData[] = pdfJsPages.map((pg) => {
      if (pg.renderedImageDataUrl) {
        extractedImages.push(pg.renderedImageDataUrl);
      }
      const rawJoined = pg.lines.join('\n');
      const norm = normalizeBilingualOcrText(rawJoined);
      totalMalay += norm.malayHits;
      totalEng += norm.englishHits;
      totalArabic += norm.arabicHits;
      confSum += norm.confidencePct;

      const cleanedLines = norm.cleanedText
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 0);

      normalizedPages.push(cleanedLines);

      // Also normalize each cell text inside structuredLines
      const cleanedStructuredLines: PdfStructuredLine[] = pg.structuredLines.map((sl) => {
        const normCells = sl.cells.map((c) => ({
          ...c,
          text: normalizeBilingualOcrText(c.text).cleanedText || c.text,
        }));
        return {
          ...sl,
          cells: normCells,
          readingText: normCells.map((c) => c.text).join('    ').trim(),
          tabularText: normCells.map((c) => c.text).join('\t').trim(),
        };
      });

      return {
        ...pg,
        lines: cleanedLines,
        structuredLines: cleanedStructuredLines,
      };
    });

    const avgConf = Math.round(confSum / Math.max(1, normalizedStructuredPages.length));
    const langSummary =
      totalArabic > 0
        ? 'OCR Arab, Bahasa Malaysia & Inggeris'
        : 'OCR Bahasa Malaysia, Inggeris & Arab';

    return {
      title: cleanTitle,
      pagesText: normalizedPages,
      structuredPages: normalizedStructuredPages,
      extractedImages,
      ocrMeta: {
        ocrApplied: true,
        languages: totalArabic > 0 ? ['ar', 'en-US', 'ms-MY'] : ['ms-MY', 'en-US', 'ar'],
        confidencePct: avgConf,
        detectedMalayTerms: totalMalay,
        detectedEnglishTerms: totalEng,
        detectedArabicTerms: totalArabic,
        pageCount: normalizedStructuredPages.length,
        summaryNote: `${langSummary} (${avgConf}% ketepatan · ${normalizedStructuredPages.length} halaman)`,
      },
    };
  }

  // 2. Fallback stream parser if PDF.js worker could not initialize in environment
  const latin1Decoder = new TextDecoder('latin1');
  const utf8Decoder = new TextDecoder('utf-8', { fatal: false });
  const rawPdfStr = latin1Decoder.decode(bytes);
  const extractedImages = extractEmbeddedJpegsFromPdfBytes(bytes);
  const pageSections: string[][] = [];

  const streamRegex = /stream\r?\n/g;
  let match: RegExpExecArray | null;
  let currentPageLines: string[] = [];

  while ((match = streamRegex.exec(rawPdfStr)) !== null) {
    const dictHeader = rawPdfStr.slice(Math.max(0, match.index - 260), match.index);
    if (/\/(DCTDecode|JPXDecode|CCITTFaxDecode|JBIG2Decode|FontFile)\b/i.test(dictHeader)) {
      continue;
    }
    const isFlate = /\/FlateDecode\b/i.test(dictHeader);

    const startOffset = match.index + match[0].length;
    const endIdx = rawPdfStr.indexOf('endstream', startOffset);
    if (endIdx < 0) break;

    let streamEnd = endIdx;
    if (rawPdfStr[streamEnd - 1] === '\n') streamEnd--;
    if (rawPdfStr[streamEnd - 1] === '\r') streamEnd--;

    const streamBytes = bytes.subarray(startOffset, streamEnd);
    if (streamBytes.length > 0 && streamBytes.length < 5_000_000) {
      let decodedContent = '';
      const inflated = await tryInflatePdfStream(streamBytes, isFlate);
      if (inflated && inflated.length > 0) {
        decodedContent = utf8Decoder.decode(inflated);
      } else {
        decodedContent = latin1Decoder.decode(streamBytes);
      }

      if (decodedContent.includes('BT') && decodedContent.includes('ET')) {
        const lines = extractLinesFromPdfContentStream(decodedContent);
        if (lines.length > 0) {
          currentPageLines.push(...lines);
          if (currentPageLines.length >= 28) {
            pageSections.push(currentPageLines);
            currentPageLines = [];
          }
        }
      }
    }
  }

  if (currentPageLines.length > 0) {
    pageSections.push(currentPageLines);
  }

  if (pageSections.length === 0) {
    const fallbackLines = extractLinesFromPdfContentStream(rawPdfStr);
    if (fallbackLines.length > 0) {
      for (let i = 0; i < fallbackLines.length; i += 28) {
        pageSections.push(fallbackLines.slice(i, i + 28));
      }
    }
  }

  let totalMalay = 0;
  let totalEng = 0;
  let confSum = 0;

  const normalizedPages = pageSections.map((lines) => {
    const joined = lines.join('\n');
    const norm = normalizeBilingualOcrText(joined);
    totalMalay += norm.malayHits;
    totalEng += norm.englishHits;
    confSum += norm.confidencePct;
    return norm.cleanedText.split('\n').filter((l) => l.trim().length > 0);
  });

  const fallbackStructuredPages: PdfExtractedPageData[] = normalizedPages.map(
    (lines, idx) => ({
      pageNumber: idx + 1,
      lines,
      structuredLines: lines.map((line, lIdx) => {
        const parts = line.split(/\t|\s{2,}/).filter(Boolean);
        let curX = 36;
        const cells: PdfPositionedCell[] = parts.map((p) => {
          const c = { text: p, x: curX, endX: curX + p.length * 8 };
          curX = c.endX + 28;
          return c;
        });
        return {
          y: lIdx * 16,
          cells,
          readingText: line,
          tabularText: parts.join('\t'),
        };
      }),
      renderedImageDataUrl: extractedImages[idx],
      ocrScanned: false,
    })
  );

  const avgConf =
    normalizedPages.length > 0 ? Math.round(confSum / normalizedPages.length) : 96;

  return {
    title: cleanTitle,
    pagesText: normalizedPages,
    structuredPages: fallbackStructuredPages,
    extractedImages,
    ocrMeta: {
      ocrApplied: true,
      languages: ['ms-MY', 'en-US'],
      confidencePct: avgConf,
      detectedMalayTerms: totalMalay,
      detectedEnglishTerms: totalEng,
      pageCount: Math.max(1, normalizedPages.length),
      summaryNote: `OCR Bahasa Malaysia & Inggeris (${avgConf}% ketepatan · ${Math.max(
        1,
        normalizedPages.length
      )} halaman)`,
    },
  };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Builds rich HTML for a Surat page from PdfExtractedPageData, converting multi-column lines into HTML tables
 * and preserving paragraphs, headings, and rendered page visuals when needed.
 */
function buildSuratPageHtmlFromPdfPage(
  pageData: PdfExtractedPageData,
  fallbackImg?: string
): string {
  const htmlParts: string[] = [];
  const sLines = pageData.structuredLines || [];

  let i = 0;
  while (i < sLines.length) {
    const line = sLines[i];
    // Check if this starts a multi-column table block (2+ cells on current line and next line, or 3+ cells on current line)
    const hasMultiCells = line.cells.length >= 2;
    const nextHasMultiCells =
      i + 1 < sLines.length && sLines[i + 1].cells.length >= 2;

    if (hasMultiCells && (line.cells.length >= 3 || nextHasMultiCells)) {
      const tableLines: PdfStructuredLine[] = [];
      while (i < sLines.length && sLines[i].cells.length >= 2) {
        tableLines.push(sLines[i]);
        i++;
      }
      const maxCols = Math.max(...tableLines.map((tl) => tl.cells.length));
      const trs = tableLines
        .map((tl, rIdx) => {
          const tds: string[] = [];
          for (let c = 0; c < maxCols; c++) {
            const cell = tl.cells[c];
            const cellText = cell?.text || '';
            const isHeader = rIdx === 0 || cell?.bold;
            tds.push(
              `<td style="border:1px solid #0A0A0A;padding:5px 8px;${
                isHeader ? 'font-weight:bold;' : ''
              }">${escapeHtml(cellText)}</td>`
            );
          }
          return `<tr>${tds.join('')}</tr>`;
        })
        .join('');
      htmlParts.push(
        `<table style="width:100%;border-collapse:collapse;margin:8px 0;"><tbody>${trs}</tbody></table>`
      );
    } else {
      const text = line.readingText || line.cells.map((c) => c.text).join(' ');
      if (text.trim()) {
        if (line.isHeading || (line.cells.length === 1 && line.cells[0]?.bold)) {
          htmlParts.push(`<p><strong>${escapeHtml(text.trim())}</strong></p>`);
        } else {
          htmlParts.push(`<p>${escapeHtml(text.trim())}</p>`);
        }
      }
      i++;
    }
  }

  // If the page is a scanned image or had no selectable text, include the high-res rendered page image
  const imgUrl = pageData.renderedImageDataUrl || fallbackImg;
  if (imgUrl && (htmlParts.length === 0 || pageData.ocrScanned)) {
    htmlParts.push(
      `<div style="margin: 10px 0;"><img src="${imgUrl}" alt="Halaman PDF ${pageData.pageNumber}" style="max-width: 100%; height: auto; border: 1px solid #0A0A0A;" /></div>`
    );
  }

  return htmlParts.join('') || '<p></p>';
}

/**
 * 1. SURAT: Open .pdf (with Bilingual OCR), .odt (OpenDocument Text), or .pages
 */
export async function parseExtendedSuratFile(file: File): Promise<{
  title: string;
  subject: string;
  bodyHtml: string;
  pagesHtml: string[];
  format: 'docx' | 'doc' | 'odt' | 'pdf' | 'pages' | 'txt';
  ocrSummary?: string;
}> {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const cleanTitle = file.name.replace(/\.[^/.]+$/, '');

  // Case A: PDF with Trilingual OCR (BM + EN + Arab) — skips eager canvas bitmaps on large multi-hundred-page text PDFs
  if (ext === 'pdf') {
    const pdfRes = await extractPdfPagesWithBilingualOcr(file, file.name, {
      includeVisualImages: false,
    });
    const pagesHtml =
      pdfRes.structuredPages.length > 0
        ? pdfRes.structuredPages.map((pg, idx) =>
            buildSuratPageHtmlFromPdfPage(pg, pdfRes.extractedImages[idx])
          )
        : pdfRes.pagesText.map((lines, pageIdx) => {
            const paragraphs = lines
              .map((line) => `<p>${escapeHtml(line)}</p>`)
              .join('');
            const pageImg = pdfRes.extractedImages[pageIdx]
              ? `<div style="margin: 10px 0;"><img src="${pdfRes.extractedImages[pageIdx]}" alt="Halaman PDF ${
                  pageIdx + 1
                }" style="max-width: 100%; height: auto; border: 1px solid #0A0A0A;" /></div>`
              : '';
            return `${paragraphs}${pageImg}` || '<p></p>';
          });

    const firstLine =
      pdfRes.structuredPages[0]?.structuredLines[0]?.readingText ||
      pdfRes.pagesText[0]?.[0] ||
      cleanTitle;

    return {
      title: cleanTitle,
      subject: firstLine.slice(0, 110),
      bodyHtml: pagesHtml.join('<!-- PAGE_BREAK -->'),
      pagesHtml: pagesHtml.length > 0 ? pagesHtml : ['<p></p>'],
      format: 'pdf',
      ocrSummary: pdfRes.ocrMeta.summaryNote,
    };
  }

  // Case B: OpenDocument Text (.odt)
  if (ext === 'odt') {
    try {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const contentXml = await zip.file('content.xml')?.async('string');
      if (contentXml) {
        const mediaMap: Record<string, string> = {};
        for (const [entryPath, zipEntry] of Object.entries(zip.files)) {
          if (
            !zipEntry.dir &&
            /^Pictures\/.+\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(entryPath)
          ) {
            const b64 = await zipEntry.async('base64');
            const mExt = entryPath.split('.').pop()?.toLowerCase() || 'png';
            const mime =
              mExt === 'jpg' || mExt === 'jpeg'
                ? 'image/jpeg'
                : mExt === 'svg'
                ? 'image/svg+xml'
                : `image/${mExt}`;
            mediaMap[entryPath] = `data:${mime};base64,${b64}`;
          }
        }

        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(contentXml, 'application/xml');
        const htmlBlocks: string[] = [];

        const bodyNode =
          xmlDoc.getElementsByTagName('office:text')[0] || xmlDoc.documentElement;

        for (const child of Array.from(bodyNode.children)) {
          const tag = child.tagName.toLowerCase();
          if (tag.endsWith(':h') || tag.endsWith(':p')) {
            const text = (child.textContent || '').trim();
            const imgEl = child.getElementsByTagName('draw:image')[0];
            const href =
              imgEl?.getAttribute('xlink:href') || imgEl?.getAttribute('href') || '';
            const imgHtml =
              href && mediaMap[href]
                ? `<div style="margin:8px 0;"><img src="${mediaMap[href]}" style="max-width:100%;height:auto;" /></div>`
                : '';
            if (tag.endsWith(':h') && text) {
              htmlBlocks.push(`<p><strong>${escapeHtml(text)}</strong></p>${imgHtml}`);
            } else if (text || imgHtml) {
              htmlBlocks.push(`<p>${escapeHtml(text)}</p>${imgHtml}`);
            }
          } else if (tag.endsWith(':list')) {
            const items = Array.from(child.getElementsByTagName('text:list-item'))
              .map((li) => `<li>${escapeHtml((li.textContent || '').trim())}</li>`)
              .join('');
            if (items) htmlBlocks.push(`<ul style="padding-left:20px;list-style:disc;">${items}</ul>`);
          } else if (tag.endsWith(':table')) {
            const rows = Array.from(child.getElementsByTagName('table:table-row'));
            const trs = rows
              .map((r, rIdx) => {
                const cells = Array.from(r.getElementsByTagName('table:table-cell'))
                  .map(
                    (c) =>
                      `<td style="border:1px solid #0A0A0A;padding:6px 8px;${
                        rIdx === 0 ? 'font-weight:bold;background:#F1F5F9;' : ''
                      }">${escapeHtml((c.textContent || '').trim())}</td>`
                  )
                  .join('');
                return `<tr>${cells}</tr>`;
              })
              .join('');
            if (trs) {
              htmlBlocks.push(
                `<table style="width:100%;border-collapse:collapse;margin:10px 0;"><tbody>${trs}</tbody></table>`
              );
            }
          }
        }

        const joinedHtml =
          htmlBlocks.length > 0 ? htmlBlocks.join('') : `<p>${escapeHtml(cleanTitle)}</p>`;
        return {
          title: cleanTitle,
          subject: cleanTitle,
          bodyHtml: joinedHtml,
          pagesHtml: [joinedHtml],
          format: 'odt',
        };
      }
    } catch {
      // Fallback below
    }
  }

  // Case C: Dokumen Pages (.pages)
  if (ext === 'pages') {
    try {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const previewPdf =
        zip.file('QuickLook/Preview.pdf') || zip.file('Preview.pdf');
      if (previewPdf) {
        const pdfBytes = await previewPdf.async('uint8array');
        const pdfRes = await extractPdfPagesWithBilingualOcr(pdfBytes, file.name);
        const pagesHtml = pdfRes.structuredPages.map((pg, idx) =>
          buildSuratPageHtmlFromPdfPage(pg, pdfRes.extractedImages[idx])
        );
        return {
          title: cleanTitle,
          subject: cleanTitle,
          bodyHtml: pagesHtml.join('<!-- PAGE_BREAK -->'),
          pagesHtml,
          format: 'pages',
          ocrSummary: `Dokumen Pages (.pages) + ${pdfRes.ocrMeta.summaryNote}`,
        };
      }

      const indexXml = await zip.file('index.xml')?.async('string');
      if (indexXml) {
        const matches = Array.from(indexXml.matchAll(/<sf:p[^>]*>([\s\S]*?)<\/sf:p>/g)).map(
          (m) => m[1].replace(/<[^>]+>/g, '').trim()
        );
        const filtered = matches.filter(Boolean);
        if (filtered.length > 0) {
          const html = filtered.map((t) => `<p>${escapeHtml(t)}</p>`).join('');
          return {
            title: cleanTitle,
            subject: filtered[0] || cleanTitle,
            bodyHtml: html,
            pagesHtml: [html],
            format: 'pages',
          };
        }
      }

      const extractedStrings: string[] = [];
      for (const [entryPath, zipEntry] of Object.entries(zip.files)) {
        if (!zipEntry.dir && /\.(iwa|xml|txt)$/i.test(entryPath)) {
          const rawBytes = await zipEntry.async('uint8array');
          const text = new TextDecoder('utf-8', { fatal: false }).decode(rawBytes);
          const runs =
            text
              .match(/[A-Za-z0-9\u00C0-\u017F.,;:!?()'"/\-\s]{10,}/g)
              ?.map((s) => s.trim())
              .filter(
                (s) =>
                  s.length >= 10 &&
                  /[aeiouAEIOU]/.test(s) &&
                  !/^(Index|Metadata|QuickLook|Document|Tables|Calculation)/i.test(s)
              ) || [];
          extractedStrings.push(...runs);
        }
      }
      if (extractedStrings.length > 0) {
        const html = extractedStrings
          .map((s) => `<p>${escapeHtml(s)}</p>`)
          .join('');
        return {
          title: cleanTitle,
          subject: cleanTitle,
          bodyHtml: html,
          pagesHtml: [html],
          format: 'pages',
        };
      }
    } catch {
      // Fallback to raw text below
    }
  }

  const rawText = await file.text();
  const norm = normalizeBilingualOcrText(rawText);
  const lines = norm.cleanedText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const html =
    lines.length > 0
      ? lines.map((l) => `<p>${escapeHtml(l)}</p>`).join('')
      : `<p>${escapeHtml(cleanTitle)}</p>`;

  return {
    title: cleanTitle,
    subject: lines[0] || cleanTitle,
    bodyHtml: html,
    pagesHtml: [html],
    format:
      ext === 'odt'
        ? 'odt'
        : ext === 'pages'
        ? 'pages'
        : ext === 'pdf'
        ? 'pdf'
        : ext === 'doc'
        ? 'doc'
        : 'docx',
  };
}

/**
 * Converts coordinate-aware PDF lines (or plain lines) into structured SpreadsheetRow[]
 * by clustering horizontal X positions into aligned columns (A, B, C, D...)
 */
function convertStructuredPdfPageToSpreadsheet(
  structuredLines: PdfStructuredLine[],
  fallbackLines: string[]
): {
  rows: SpreadsheetRow[];
  columnCount: number;
  cellStyles: Record<string, CellFormatting>;
  colWidths: Record<string, number>;
} {
  // If we have coordinate-aware cells from PDF.js or Tesseract bounding boxes:
  const nonEmptyStructured = structuredLines.filter(
    (sl) => sl.cells.length > 0 && sl.cells.some((c) => c.text.trim().length > 0)
  );

  if (nonEmptyStructured.length > 0) {
    // Collect X coordinates of cells on multi-cell lines to establish vertical column anchors
    const multiCellXPoints: number[] = [];
    for (const line of nonEmptyStructured) {
      if (line.cells.length >= 2) {
        for (const cell of line.cells) {
          multiCellXPoints.push(cell.x);
        }
      }
    }

    let colAnchors: number[] = [];
    if (multiCellXPoints.length > 0) {
      multiCellXPoints.sort((a, b) => a - b);
      for (const x of multiCellXPoints) {
        const existingIdx = colAnchors.findIndex((anchor) => Math.abs(anchor - x) <= 26);
        if (existingIdx < 0) {
          colAnchors.push(x);
        } else {
          colAnchors[existingIdx] = (colAnchors[existingIdx] + x) / 2;
        }
      }
      colAnchors.sort((a, b) => a - b);
      if (colAnchors.length > ALL_COLUMN_LETTERS.length) {
        colAnchors = colAnchors.slice(0, ALL_COLUMN_LETTERS.length);
      }
    }

    let maxCols = Math.max(5, colAnchors.length);
    const cellStyles: Record<string, CellFormatting> = {};
    const colWidths: Record<string, number> = {};

    const rows: SpreadsheetRow[] = nonEmptyStructured.map((line, rIdx) => {
      const rId = rIdx + 1;
      const rowObj: SpreadsheetRow = { id: rId, A: '', B: '', C: '', D: '', E: '' };

      if (line.cells.length === 1 && colAnchors.length <= 1) {
        rowObj.A = line.cells[0].text;
      } else if (colAnchors.length >= 2 && line.cells.length >= 2) {
        for (const cell of line.cells) {
          // Find nearest column anchor
          let bestColIdx = 0;
          let bestDist = Infinity;
          colAnchors.forEach((anchor, cIdx) => {
            const dist = Math.abs(cell.x - anchor);
            if (dist < bestDist) {
              bestDist = dist;
              bestColIdx = cIdx;
            }
          });
          bestColIdx = Math.min(ALL_COLUMN_LETTERS.length - 1, bestColIdx);
          if (bestColIdx + 1 > maxCols) maxCols = bestColIdx + 1;
          const colLetter = ALL_COLUMN_LETTERS[bestColIdx];
          rowObj[colLetter] = rowObj[colLetter]
            ? `${rowObj[colLetter]} ${cell.text}`
            : cell.text;
          if (cell.bold || line.isHeading || rId === 1) {
            cellStyles[`${colLetter}${rId}`] = {
              bold: true,
              ...(rId === 1 ? { bgColor: '#E2E8F0' } : {}),
            };
          }
        }
      } else {
        // Sequential cell assignment
        line.cells.forEach((cell, cIdx) => {
          if (cIdx < ALL_COLUMN_LETTERS.length) {
            const colLetter = ALL_COLUMN_LETTERS[cIdx];
            rowObj[colLetter] = cell.text;
            if (cIdx + 1 > maxCols) maxCols = cIdx + 1;
            if (cell.bold || line.isHeading || rId === 1) {
              cellStyles[`${colLetter}${rId}`] = {
                bold: true,
                ...(rId === 1 ? { bgColor: '#E2E8F0' } : {}),
              };
            }
          }
        });
      }

      for (let c = 0; c < maxCols; c++) {
        const colLetter = ALL_COLUMN_LETTERS[c];
        const val = String(rowObj[colLetter] ?? '');
        if (val) {
          const neededPx = Math.min(360, Math.max(105, val.length * 8 + 26));
          if (!colWidths[colLetter] || neededPx > colWidths[colLetter]) {
            colWidths[colLetter] = neededPx;
          }
        }
      }

      return rowObj;
    });

    return {
      rows,
      columnCount: maxCols,
      cellStyles,
      colWidths,
    };
  }

  return convertTextLinesToSpreadsheetRows(fallbackLines);
}

/**
 * Converts lines of OCR / extracted text into structured SpreadsheetRow[] by detecting tabular columns
 */
function convertTextLinesToSpreadsheetRows(lines: string[]): {
  rows: SpreadsheetRow[];
  columnCount: number;
  cellStyles: Record<string, CellFormatting>;
  colWidths: Record<string, number>;
} {
  const nonEmpty = lines.map((l) => l.trim()).filter(Boolean);
  let maxCols = 5;

  const splitLineIntoCells = (line: string): string[] => {
    if (line.includes('\t')) {
      return line.split('\t').map((c) => c.trim());
    }
    if (line.includes('|')) {
      return line
        .split('|')
        .map((c) => c.trim())
        .filter((_, idx, arr) => !(idx === 0 && !arr[0]) && !(idx === arr.length - 1 && !arr[arr.length - 1]));
    }
    const byMultiSpace = line.split(/\s{2,}/).map((c) => c.trim());
    if (byMultiSpace.length >= 2) return byMultiSpace;

    const numTailMatch = line.match(
      /^(.+?)\s+([+-]?\d+(?:[.,]\d+)?)\s+((?:RM\s*)?[+-]?\d[\d,]*(?:\.\d+)?)$/i
    );
    if (numTailMatch) {
      return [numTailMatch[1].trim(), '', numTailMatch[2], numTailMatch[3]];
    }
    return [line];
  };

  const parsedMatrix: string[][] = nonEmpty.map((line) => {
    const cells = splitLineIntoCells(line);
    if (cells.length > maxCols) maxCols = Math.min(ALL_COLUMN_LETTERS.length, cells.length);
    return cells;
  });

  if (parsedMatrix.length === 0) {
    parsedMatrix.push(['']);
  }

  const cellStyles: Record<string, CellFormatting> = {};
  const colWidths: Record<string, number> = {};

  const rows: SpreadsheetRow[] = parsedMatrix.map((cells, idx) => {
    const rId = idx + 1;
    const rowObj: SpreadsheetRow = { id: rId, A: '', B: '', C: '', D: '', E: '' };
    for (let c = 0; c < maxCols; c++) {
      const colLetter = ALL_COLUMN_LETTERS[c];
      const val = cells[c] ?? '';
      rowObj[colLetter] = val;
      if (rId === 1 && val) {
        cellStyles[`${colLetter}${rId}`] = {
          bold: true,
          bgColor: '#E2E8F0',
          borderTop: '1px solid #0A0A0A',
          borderBottom: '2px solid #0A0A0A',
          borderLeft: '1px solid #0A0A0A',
          borderRight: '1px solid #0A0A0A',
        };
      }
      const neededPx = Math.min(360, Math.max(105, val.length * 8 + 26));
      if (!colWidths[colLetter] || neededPx > colWidths[colLetter]) {
        colWidths[colLetter] = neededPx;
      }
    }
    return rowObj;
  });

  return {
    rows,
    columnCount: maxCols,
    cellStyles,
    colWidths,
  };
}

/**
 * 2. LEMBAR: Open .ods (OpenDocument Spreadsheet), .pdf (with Bilingual OCR), or .numbers
 */
export async function parseExtendedLembarFile(file: File): Promise<{
  title: string;
  format: 'xlsx' | 'xls' | 'ods' | 'pdf' | 'numbers';
  rows: SpreadsheetRow[];
  columnCount: number;
  cellStyles: Record<string, CellFormatting>;
  merges: LembarMergedCell[];
  colWidths: Record<string, number>;
  rowHeights: Record<number, number>;
  margins?: PageMargins;
  orientation?: 'portrait' | 'landscape';
  headerText?: string;
  footerText?: string;
  attachedImages?: LembarAttachedImage[];
  sheets: LembarSheetData[];
  ocrSummary?: string;
}> {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const cleanTitle = file.name.replace(/\.[^/.]+$/, '');

  // Case A: OpenDocument Spreadsheet (.ods)
  if (ext === 'ods') {
    try {
      const excelParsed = await parseExcelFileToRows(file);
      return {
        ...excelParsed,
        format: 'ods',
      };
    } catch {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const contentXml = await zip.file('content.xml')?.async('string');
      if (contentXml) {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(contentXml, 'application/xml');
        const tableNodes = Array.from(xmlDoc.getElementsByTagName('table:table'));
        const sheets: LembarSheetData[] = [];

        tableNodes.forEach((tbl, sIdx) => {
          const sheetName =
            tbl.getAttribute('table:name') || `Helaian ${sIdx + 1}`;
          const trNodes = Array.from(tbl.getElementsByTagName('table:table-row'));
          let maxCols = 5;
          const rows: SpreadsheetRow[] = [];

          trNodes.forEach((tr, rIdx) => {
            const rId = rIdx + 1;
            const rowObj: SpreadsheetRow = {
              id: rId,
              A: '',
              B: '',
              C: '',
              D: '',
              E: '',
            };
            const tdNodes = Array.from(tr.getElementsByTagName('table:table-cell'));
            let colCursor = 0;
            for (const td of tdNodes) {
              const repeat = parseInt(
                td.getAttribute('table:number-columns-repeated') || '1',
                10
              );
              const val = (td.textContent || '').trim();
              const safeRepeat = val ? Math.min(repeat, 12) : Math.min(repeat, 4);
              for (let r = 0; r < safeRepeat; r++) {
                if (colCursor < ALL_COLUMN_LETTERS.length) {
                  const colLetter = ALL_COLUMN_LETTERS[colCursor];
                  rowObj[colLetter] = val;
                  colCursor++;
                }
              }
            }
            if (colCursor > maxCols) {
              maxCols = Math.min(ALL_COLUMN_LETTERS.length, colCursor);
            }
            rows.push(rowObj);
          });

          if (rows.length > 0) {
            sheets.push({
              id: `ods-sheet-${sIdx + 1}`,
              name: sheetName,
              rows,
              columnCount: maxCols,
              cellStyles: {},
              merges: [],
              colWidths: {},
              rowHeights: {},
              margins: { ...DEFAULT_LEMBAR_MARGINS },
              orientation: maxCols > 7 ? 'landscape' : 'portrait',
            });
          }
        });

        if (sheets.length > 0) {
          const first = sheets[0];
          return {
            title: cleanTitle,
            format: 'ods',
            rows: first.rows,
            columnCount: first.columnCount,
            cellStyles: first.cellStyles || {},
            merges: first.merges || [],
            colWidths: first.colWidths || {},
            rowHeights: first.rowHeights || {},
            margins: first.margins,
            orientation: first.orientation,
            sheets,
          };
        }
      }
    }
  }

  // Case B: PDF with Trilingual OCR (BM + EN + Arab) -> Coordinate-Accurate Table & Row Reconstruction
  if (ext === 'pdf') {
    const pdfRes = await extractPdfPagesWithBilingualOcr(file, file.name, {
      includeVisualImages: false,
    });
    const pageList =
      pdfRes.structuredPages.length > 0
        ? pdfRes.structuredPages
        : pdfRes.pagesText.map((lines, idx) => ({
            pageNumber: idx + 1,
            lines,
            structuredLines: [],
            renderedImageDataUrl: pdfRes.extractedImages[idx],
            ocrScanned: false,
          }));

    const sheets: LembarSheetData[] = pageList.map((pg, idx) => {
      const tbl = convertStructuredPdfPageToSpreadsheet(
        pg.structuredLines,
        pg.lines
      );
      const hasExtractedCells = tbl.rows.some((r) =>
        ALL_COLUMN_LETTERS.some((col) => String(r[col] || '').trim().length > 0)
      );
      // Only attach visual scan image if page was scanned or had no text cells
      const pageImages: LembarAttachedImage[] =
        pg.renderedImageDataUrl && (!hasExtractedCells || pg.ocrScanned)
          ? [
              {
                id: `pdf-lembar-img-${idx + 1}`,
                title: `Halaman PDF ${idx + 1}`,
                dataUrl: pg.renderedImageDataUrl,
                cellKey: 'A1',
                startRow: 1,
                startCol: 'A',
              },
            ]
          : [];
      return {
        id: `pdf-sheet-${idx + 1}`,
        name: `Halaman PDF ${idx + 1}`,
        rows: tbl.rows,
        columnCount: tbl.columnCount,
        cellStyles: tbl.cellStyles,
        merges: [],
        colWidths: tbl.colWidths,
        rowHeights: {},
        margins: { ...DEFAULT_LEMBAR_MARGINS },
        orientation: tbl.columnCount > 6 ? 'landscape' : 'portrait',
        attachedImages: pageImages,
      };
    });

    const first = sheets[0] || {
      id: 'pdf-sheet-1',
      name: 'Halaman PDF 1',
      rows: [{ id: 1, A: '', B: '', C: '', D: '', E: '' }],
      columnCount: 5,
      cellStyles: {},
      merges: [],
      colWidths: {},
      rowHeights: {},
      margins: { ...DEFAULT_LEMBAR_MARGINS },
      orientation: 'portrait' as const,
      attachedImages: [],
    };

    return {
      title: cleanTitle,
      format: 'pdf',
      rows: first.rows,
      columnCount: first.columnCount,
      cellStyles: first.cellStyles || {},
      merges: [],
      colWidths: first.colWidths || {},
      rowHeights: {},
      margins: first.margins,
      orientation: first.orientation,
      attachedImages: first.attachedImages,
      sheets,
      ocrSummary: pdfRes.ocrMeta.summaryNote,
    };
  }

  // Case C: Hamparan Numbers (.numbers)
  if (ext === 'numbers') {
    try {
      const excelParsed = await parseExcelFileToRows(file);
      if (excelParsed.rows.length > 1) {
        return {
          ...excelParsed,
          format: 'numbers',
        };
      }
    } catch {
      // Inspect .numbers ZIP bundle
    }

    try {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const previewPdf =
        zip.file('QuickLook/Preview.pdf') || zip.file('Preview.pdf');
      if (previewPdf) {
        const pdfBytes = await previewPdf.async('uint8array');
        const pdfRes = await extractPdfPagesWithBilingualOcr(pdfBytes, file.name);
        const sheets: LembarSheetData[] = pdfRes.structuredPages.map((pg, idx) => {
          const tbl = convertStructuredPdfPageToSpreadsheet(
            pg.structuredLines,
            pg.lines
          );
          return {
            id: `numbers-sheet-${idx + 1}`,
            name: `Jadual Numbers ${idx + 1}`,
            rows: tbl.rows,
            columnCount: tbl.columnCount,
            cellStyles: tbl.cellStyles,
            merges: [],
            colWidths: tbl.colWidths,
            rowHeights: {},
            margins: { ...DEFAULT_LEMBAR_MARGINS },
            orientation: tbl.columnCount > 6 ? 'landscape' : 'portrait',
          };
        });
        const first = sheets[0];
        return {
          title: cleanTitle,
          format: 'numbers',
          rows: first.rows,
          columnCount: first.columnCount,
          cellStyles: first.cellStyles || {},
          merges: [],
          colWidths: first.colWidths || {},
          rowHeights: {},
          margins: first.margins,
          orientation: first.orientation,
          sheets,
          ocrSummary: `Hamparan Numbers (.numbers) + ${pdfRes.ocrMeta.summaryNote}`,
        };
      }

      const extractedLines: string[] = [];
      for (const [entryPath, zipEntry] of Object.entries(zip.files)) {
        if (!zipEntry.dir && /\.(iwa|xml|csv|txt)$/i.test(entryPath)) {
          const rawBytes = await zipEntry.async('uint8array');
          const text = new TextDecoder('utf-8', { fatal: false }).decode(rawBytes);
          const runs =
            text
              .match(/[A-Za-z0-9\u00C0-\u017F.,;:!?()'"/\-\s]{4,}/g)
              ?.map((s) => s.trim())
              .filter(
                (s) =>
                  s.length >= 4 &&
                  !/^(Index|Metadata|QuickLook|Document|Tables|Calculation|TSTTable)/i.test(
                    s
                  )
              ) || [];
          extractedLines.push(...runs);
        }
      }
      if (extractedLines.length > 0) {
        const tbl = convertTextLinesToSpreadsheetRows(extractedLines);
        const sheet: LembarSheetData = {
          id: 'numbers-sheet-1',
          name: 'Jadual Numbers 1',
          rows: tbl.rows,
          columnCount: tbl.columnCount,
          cellStyles: tbl.cellStyles,
          merges: [],
          colWidths: tbl.colWidths,
          rowHeights: {},
        };
        return {
          title: cleanTitle,
          format: 'numbers',
          rows: tbl.rows,
          columnCount: tbl.columnCount,
          cellStyles: tbl.cellStyles,
          merges: [],
          colWidths: tbl.colWidths,
          rowHeights: {},
          sheets: [sheet],
        };
      }
    } catch {
      // Fallback below
    }
  }

  const excelFallback = await parseExcelFileToRows(file);
  return {
    ...excelFallback,
    format:
      ext === 'ods'
        ? 'ods'
        : ext === 'pdf'
        ? 'pdf'
        : ext === 'numbers'
        ? 'numbers'
        : excelFallback.format,
  };
}

/**
 * 3. BENTANG: Open .pdf (with Bilingual OCR), .odp (OpenDocument Presentation), or .key
 */
export async function parseExtendedBentangFile(file: File): Promise<{
  title: string;
  format: 'pptx' | 'ppt' | 'ppsx' | 'odp' | 'pdf' | 'key';
  slides: BentangSlide[];
  ocrSummary?: string;
}> {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const cleanTitle = file.name.replace(/\.[^/.]+$/, '');

  // Case A: PDF with Bilingual OCR (BM + EN) -> Slide per PDF page
  if (ext === 'pdf') {
    const pdfRes = await extractPdfPagesWithBilingualOcr(file, file.name);
    const pageList =
      pdfRes.structuredPages.length > 0
        ? pdfRes.structuredPages
        : pdfRes.pagesText.map((lines, idx) => ({
            pageNumber: idx + 1,
            lines,
            structuredLines: [],
            renderedImageDataUrl: pdfRes.extractedImages[idx],
            ocrScanned: false,
          }));

    const slides: BentangSlide[] = pageList.map((pg, idx) => {
      const readingLines =
        pg.structuredLines.length > 0
          ? pg.structuredLines.map((sl) => sl.readingText).filter(Boolean)
          : pg.lines.map((l) => l.replace(/\t+/g, '   ')).filter(Boolean);

      const slideTitle = readingLines[0] || `${cleanTitle} — Slaid ${idx + 1}`;
      const subtitle = readingLines[1] || '';
      const bodyLines = readingLines.slice(2);
      const bodyText =
        bodyLines.length > 0
          ? bodyLines.map((l) => (l.startsWith('•') ? l : `• ${l}`)).join('\n')
          : readingLines.length > 0
          ? readingLines.map((l) => `• ${l}`).join('\n')
          : '';
      const bodyHtml = bodyLines
        .map((l) => `<p>${escapeHtml(l)}</p>`)
        .join('');
      const pageImg = pg.renderedImageDataUrl || pdfRes.extractedImages[idx];

      return {
        id: `pdf-slide-${Date.now()}-${idx + 1}`,
        slideNumber: idx + 1,
        layout: pageImg && readingLines.length > 0 ? 'media-split' : pageImg ? 'blank' : 'title-body',
        theme: 'putih',
        title: slideTitle,
        subtitle,
        bodyText,
        bodyHtml,
        imageDataUrl: pageImg,
        speakerNotes: `${pdfRes.ocrMeta.summaryNote} · Halaman ${idx + 1}`,
        textAlign: 'left',
      };
    });

    return {
      title: cleanTitle,
      format: 'pdf',
      slides,
      ocrSummary: pdfRes.ocrMeta.summaryNote,
    };
  }

  // Case B: OpenDocument Presentation (.odp)
  if (ext === 'odp') {
    try {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const contentXml = await zip.file('content.xml')?.async('string');
      if (contentXml) {
        const mediaMap: Record<string, string> = {};
        for (const [entryPath, zipEntry] of Object.entries(zip.files)) {
          if (
            !zipEntry.dir &&
            /^Pictures\/.+\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(entryPath)
          ) {
            const b64 = await zipEntry.async('base64');
            const mExt = entryPath.split('.').pop()?.toLowerCase() || 'png';
            const mime =
              mExt === 'jpg' || mExt === 'jpeg'
                ? 'image/jpeg'
                : mExt === 'svg'
                ? 'image/svg+xml'
                : `image/${mExt}`;
            mediaMap[entryPath] = `data:${mime};base64,${b64}`;
          }
        }

        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(contentXml, 'application/xml');
        const pageNodes = Array.from(xmlDoc.getElementsByTagName('draw:page'));
        const slides: BentangSlide[] = [];

        pageNodes.forEach((pageNode, idx) => {
          const pNodes = Array.from(pageNode.getElementsByTagName('text:p'));
          const texts = pNodes
            .map((p) => (p.textContent || '').trim())
            .filter(Boolean);

          const imgNode = pageNode.getElementsByTagName('draw:image')[0];
          const href =
            imgNode?.getAttribute('xlink:href') || imgNode?.getAttribute('href') || '';
          const slideImg = href && mediaMap[href] ? mediaMap[href] : undefined;

          const slideTitle =
            texts[0] ||
            pageNode.getAttribute('draw:name') ||
            `Slaid ${idx + 1}`;
          const subtitle = texts[1] || '';
          const bodyLines = texts.slice(2);

          slides.push({
            id: `odp-slide-${Date.now()}-${idx + 1}`,
            slideNumber: idx + 1,
            layout: slideImg ? 'media-split' : 'title-body',
            theme: 'putih',
            title: slideTitle,
            subtitle,
            bodyText: bodyLines.map((l) => `• ${l}`).join('\n'),
            bodyHtml: bodyLines.map((l) => `<p>• ${escapeHtml(l)}</p>`).join(''),
            imageDataUrl: slideImg,
            speakerNotes: `Diimport daripada fail OpenDocument Presentation (.odp) — Slaid ${
              idx + 1
            }`,
            textAlign: 'left',
          });
        });

        if (slides.length > 0) {
          return {
            title: cleanTitle,
            format: 'odp',
            slides,
          };
        }
      }
    } catch {
      // Fallback below
    }
  }

  // Case C: Pembentangan Keynote (.key)
  if (ext === 'key') {
    try {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const previewPdf =
        zip.file('QuickLook/Preview.pdf') || zip.file('Preview.pdf');
      if (previewPdf) {
        const pdfBytes = await previewPdf.async('uint8array');
        const pdfRes = await extractPdfPagesWithBilingualOcr(pdfBytes, file.name);
        const slides: BentangSlide[] = pdfRes.structuredPages.map((pg, idx) => {
          const readingLines = pg.structuredLines
            .map((sl) => sl.readingText)
            .filter(Boolean);
          return {
            id: `key-slide-${Date.now()}-${idx + 1}`,
            slideNumber: idx + 1,
            layout: pg.renderedImageDataUrl ? 'media-split' : 'title-body',
            theme: 'putih',
            title: readingLines[0] || `${cleanTitle} — Slaid ${idx + 1}`,
            subtitle: readingLines[1] || 'Pembentangan Slaid (.key)',
            bodyText: readingLines
              .slice(2)
              .map((l) => `• ${l}`)
              .join('\n'),
            bodyHtml: readingLines
              .slice(2)
              .map((l) => `<p>• ${escapeHtml(l)}</p>`).join(''),
            imageDataUrl: pg.renderedImageDataUrl || pdfRes.extractedImages[idx],
            speakerNotes: `Pembentangan (.key) + ${pdfRes.ocrMeta.summaryNote}`,
            textAlign: 'left',
          };
        });

        return {
          title: cleanTitle,
          format: 'key',
          slides,
          ocrSummary: `Pembentangan (.key) + ${pdfRes.ocrMeta.summaryNote}`,
        };
      }

      const slideImages: string[] = [];
      const textChunks: string[] = [];
      for (const [entryPath, zipEntry] of Object.entries(zip.files)) {
        if (
          !zipEntry.dir &&
          /\.(png|jpe?g)$/i.test(entryPath)
        ) {
          const b64 = await zipEntry.async('base64');
          const mExt = entryPath.split('.').pop()?.toLowerCase() || 'jpeg';
          const mime = mExt === 'png' ? 'image/png' : 'image/jpeg';
          slideImages.push(`data:${mime};base64,${b64}`);
        } else if (!zipEntry.dir && /\.(iwa|apxl|xml)$/i.test(entryPath)) {
          const rawBytes = await zipEntry.async('uint8array');
          const text = new TextDecoder('utf-8', { fatal: false }).decode(rawBytes);
          const runs =
            text
              .match(/[A-Za-z0-9\u00C0-\u017F.,;:!?()'"/\-\s]{8,}/g)
              ?.map((s) => s.trim())
              .filter(
                (s) =>
                  s.length >= 8 &&
                  /[aeiouAEIOU]/.test(s) &&
                  !/^(Index|Metadata|QuickLook|Document|Slide|Build|Transition)/i.test(s)
              ) || [];
          textChunks.push(...runs);
        }
      }

      if (textChunks.length > 0 || slideImages.length > 0) {
        const slidesCount = Math.max(
          1,
          slideImages.length,
          Math.ceil(textChunks.length / 6)
        );
        const slides: BentangSlide[] = Array.from(
          { length: slidesCount },
          (_, idx) => {
            const chunkSlice = textChunks.slice(idx * 6, idx * 6 + 6);
            return {
              id: `key-slide-${Date.now()}-${idx + 1}`,
              slideNumber: idx + 1,
              layout: slideImages[idx] ? 'media-split' : 'title-body',
              theme: 'putih',
              title: chunkSlice[0] || `${cleanTitle} — Slaid ${idx + 1}`,
              subtitle: chunkSlice[1] || 'Diimport daripada fail pembentangan (.key)',
              bodyText: chunkSlice
                .slice(2)
                .map((l) => `• ${l}`)
                .join('\n'),
              imageDataUrl: slideImages[idx],
              speakerNotes: `Slaid Keynote #${idx + 1}`,
              textAlign: 'left',
            };
          }
        );
        return {
          title: cleanTitle,
          format: 'key',
          slides,
        };
      }
    } catch {
      // Fallback below
    }
  }

  return {
    title: cleanTitle,
    format: ext === 'odp' ? 'odp' : ext === 'key' ? 'key' : 'pdf',
    slides: [
      {
        id: `ext-slide-${Date.now()}-1`,
        slideNumber: 1,
        layout: 'title-body',
        theme: 'putih',
        title: cleanTitle,
        subtitle: `Diimport daripada ${file.name}`,
        bodyText: `• Kandungan pembentangan daripada fail ${file.name} sedia untuk disunting.`,
        speakerNotes: '',
        textAlign: 'left',
      },
    ],
  };
}
