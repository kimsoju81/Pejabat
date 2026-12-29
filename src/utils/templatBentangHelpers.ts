import {
  BentangAnimConfig,
  BentangAnimStyleId,
  BentangSlide,
  BentangVisualElement,
  DEFAULT_BENTANG_MARGINS,
  SavedBentangWork,
} from '../types/pejabat';

export function anim(
  style: BentangAnimStyleId,
  delayMs = 0,
  speed: BentangAnimConfig['speed'] = 'biasa',
  direction: BentangAnimConfig['direction'] = 'atas'
): BentangAnimConfig {
  return { style, mode: 'masuk', speed, direction, delayMs };
}

export function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildDonutArcPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startDeg: number,
  endDeg: number
): string {
  const rad = (d: number) => ((d - 90) * Math.PI) / 180;
  const x1 = cx + outerR * Math.cos(rad(startDeg));
  const y1 = cy + outerR * Math.sin(rad(startDeg));
  const x2 = cx + outerR * Math.cos(rad(endDeg));
  const y2 = cy + outerR * Math.sin(rad(endDeg));
  const x3 = cx + innerR * Math.cos(rad(endDeg));
  const y3 = cy + innerR * Math.sin(rad(endDeg));
  const x4 = cx + innerR * Math.cos(rad(startDeg));
  const y4 = cy + innerR * Math.sin(rad(startDeg));
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${outerR} ${outerR} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${innerR} ${innerR} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
}

export function makeShape(
  partial: Partial<BentangVisualElement> & {
    id: string;
    name: string;
    xPct: number;
    yPct: number;
    wPct: number;
    hPct: number;
  }
): BentangVisualElement {
  return {
    kind: 'shape',
    shapeType: 'rect',
    borderWidth: 0,
    zIndex: 15,
    ...partial,
  };
}

export function makeText(
  partial: Partial<BentangVisualElement> & {
    id: string;
    name: string;
    xPct: number;
    yPct: number;
    wPct: number;
    hPct: number;
    text: string;
  }
): BentangVisualElement {
  const fontPt = partial.fontSizePt ?? 11;
  const color = partial.textColor ?? '#0F172A';
  const weight = partial.bold ? 800 : 500;
  const align = partial.textAlign ?? 'left';
  const lineH = partial.lineHeight ?? 1.28;
  const italicCss = partial.italic ? 'font-style:italic;' : '';
  const underCss = partial.underline ? 'text-decoration:underline;' : '';
  const familyCss = partial.fontFamily ? `font-family:${partial.fontFamily};` : '';
  const letterSp = partial.letterSpacingPx
    ? `letter-spacing:${partial.letterSpacingPx}px;`
    : '';
  return {
    kind: 'textbox',
    zIndex: 45,
    verticalAlign: partial.verticalAlign ?? 'middle',
    textAlign: align,
    paddingTopPx: partial.paddingTopPx ?? 1,
    paddingRightPx: partial.paddingRightPx ?? 4,
    paddingBottomPx: partial.paddingBottomPx ?? 1,
    paddingLeftPx: partial.paddingLeftPx ?? 4,
    html: `<div style="font-size:${fontPt}pt;font-weight:${weight};line-height:${lineH};color:${color};text-align:${align};${italicCss}${underCss}${familyCss}${letterSp}">${escapeHtml(partial.text)}</div>`,
    ...partial,
  };
}

export function makeSlide(
  slideNumber: number,
  stamp: number,
  tmplId: string,
  pageColor: string,
  theme: BentangSlide['theme'],
  slideAnimConfig: BentangAnimConfig,
  speakerNotes: string,
  visualElements: BentangVisualElement[],
  extra?: Partial<BentangSlide>
): BentangSlide {
  return {
    id: `${tmplId}-s${slideNumber}-${stamp}`,
    slideNumber,
    layout: slideNumber === 1 ? 'title' : 'title-body',
    theme,
    pageColor,
    title: '',
    subtitle: '',
    bodyText: '',
    speakerNotes,
    visualElements,
    slideAnimConfig,
    ...extra,
  };
}

export function wrapDeck(
  stamp: number,
  title: string,
  subtitleNote: string,
  slides: BentangSlide[]
): SavedBentangWork {
  return {
    id: `bentang-tmpl-${stamp}`,
    type: 'bentang',
    title,
    fileFormat: 'pptx',
    updatedAt: subtitleNote,
    slides,
    activeSlideIndex: 0,
    aspectRatio: '16:9',
    orientation: 'landscape',
    margins: { ...DEFAULT_BENTANG_MARGINS },
    isBlankDeck: true,
  };
}
