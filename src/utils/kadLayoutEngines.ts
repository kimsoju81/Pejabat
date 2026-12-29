import {
  KadBorderStyle,
  KadLayoutVariant,
  KadSectionStyle,
} from '../types/pejabat';
import {
  KadMotifKey,
  buildKadDividerSvg,
  buildKadEmblemSvg,
} from './kadMotifsSvg';

export interface KadLayoutRenderContext {
  layoutVariant: KadLayoutVariant;
  borderStyle: KadBorderStyle;
  sectionStyle: KadSectionStyle;
  motifKey: KadMotifKey;
  accent: string;
  secondary: string;
  accentInk: string;
  accentSoft: string;
  accentBorder: string;
  bgPaper: string;
  cardBg: string;
  ink: string;
  inkMuted: string;
  isDark: boolean;
  isDisplayScript: boolean;
  arabicFont: string;
  titleText: string;
  shortPair: string;
  nameScaleClass: string;
  openingText: string;
  isOpeningRtl: boolean;
  dateDisplay: string;
  hijriDisplay: string;
  timeDisplay: string;
  venueName: string;
  venueAddress: string;
  greetingHeading: string;
  greetingCopy: string;
  parentsNames: string;
  namesBlockHtml: string;
  heroImageBlockCover: string;
  heroImageBlockMain: string;
  frameDecorHtml: string;
  cornerDecorSvg: string;
  scheduleItems: Array<{ time: string; activity: string }>;
  gallerySlidesHtml: string;
  galleryDotsHtml: string;
  showWishes: boolean;
  wishSectionTitle: string;
  wishPromptCopy: string;
  footerCopy: string;
  escapeHtml: (raw: string) => string;
  nl2brEscaped: (raw: string) => string;
}

const ICON_CALENDAR = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
const ICON_CLOCK = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`;
const ICON_PIN = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;

function getBorderStyleCss(
  borderStyle: KadBorderStyle,
  accent: string,
  secondary: string,
  accentBorder: string,
  isDark: boolean
): string {
  switch (borderStyle) {
    case 'brutal-offset':
      return `border: 3px solid #111111; border-radius: 10px; box-shadow: 6px 6px 0 #111111;`;
    case 'dome-arch':
      return `border: 2px solid ${accentBorder}; border-radius: 200px 200px 22px 22px; box-shadow: ${isDark ? '0 18px 42px rgba(0,0,0,0.4)' : 'inset 0 0 0 6px rgba(255,255,255,0.7), 0 14px 32px rgba(15,23,42,0.08)'};`;
    case 'double-gold':
      return `border: 2px solid ${accent}; outline: 1.5px solid ${secondary}; outline-offset: -8px; border-radius: 10px; box-shadow: ${isDark ? '0 18px 44px rgba(0,0,0,0.45)' : '0 14px 32px rgba(15,23,42,0.08)'};`;
    case 'songket-layered':
      return `border: 2px solid ${accent}; border-radius: 14px; box-shadow: 0 0 0 5px ${isDark ? 'rgba(212,175,55,0.12)' : 'rgba(153,27,27,0.08)'}, 0 18px 40px rgba(0,0,0,0.28);`;
    case 'polaroid-frame':
      return `border: 10px solid #ffffff; border-bottom-width: 24px; border-radius: 6px; box-shadow: 0 14px 34px rgba(124,58,237,0.16);`;
    case 'chamfered':
      return `border: 2px solid ${accent}; clip-path: polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px);`;
    case 'envelope-flap':
      return `border: 1.5px solid ${accentBorder}; border-radius: 20px; box-shadow: 0 16px 38px rgba(6,78,59,0.16);`;
    case 'sharp-editorial':
      return `border: 1px solid ${accentBorder}; border-radius: 4px; box-shadow: 0 4px 16px rgba(15,23,42,0.05);`;
    case 'hairline':
      return `border: 1px solid ${accentBorder}; border-radius: 6px; box-shadow: none;`;
    case 'borderless':
      return `border: 0; border-radius: 8px; box-shadow: none;`;
    case 'rounded-soft':
    default:
      return `border: 1.5px solid ${accentBorder}; border-radius: 24px; box-shadow: 0 12px 30px rgba(15,23,42,0.08);`;
  }
}

export function buildKadLayoutExtraCss(ctx: KadLayoutRenderContext): string {
  const heroBox = getBorderStyleCss(
    ctx.borderStyle,
    ctx.accent,
    ctx.secondary,
    ctx.accentBorder,
    ctx.isDark
  );
  const isBrutal = ctx.layoutVariant === 'poster-bold';
  const secLineColor = ctx.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.1)';

  return `
    /* Arabic / Khat calligraphy support */
    .khat-line {
      font-family: ${ctx.arabicFont};
      font-size: clamp(22px, 6.2vw, 30px);
      line-height: 1.65;
      color: var(--accent);
      direction: rtl;
      text-align: center;
      margin: 2px 0;
      font-weight: 700;
    }
    .khat-line.is-zen {
      font-size: clamp(26px, 7.2vw, 36px);
      letter-spacing: 0;
    }
    .motif-emblem {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 4px;
    }
    .motif-divider {
      display: flex;
      justify-content: center;
      align-items: center;
      margin: 6px auto 14px;
      opacity: 0.9;
    }
    .hero-box-styled {
      ${heroBox}
    }
    .detail-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--accent);
      flex-shrink: 0;
    }
    /* ================= 1. CLASSIC STACK ================= */
    .lv-classic-stack .hero-frame {
      margin: 20px 18px 10px;
      padding: ${ctx.borderStyle === 'dome-arch' ? '58px 28px 36px' : '42px 24px 32px'};
      background: var(--card-bg);
      ${heroBox}
    }
    .lv-classic-stack .sch-timeline {
      position: relative;
      margin: 12px auto 0;
      padding-left: 22px;
      text-align: left;
      max-width: 390px;
    }
    .lv-classic-stack .sch-timeline::before {
      content: '';
      position: absolute;
      left: 7px;
      top: 10px;
      bottom: 10px;
      width: 2px;
      background: var(--accent-border);
    }
    .lv-classic-stack .sch-tl-item {
      position: relative;
      padding: 10px 14px;
      margin-bottom: 10px;
      background: var(--card-bg);
      border: 1px solid var(--accent-border);
      border-radius: 12px;
    }
    .lv-classic-stack .sch-tl-item::before {
      content: '';
      position: absolute;
      left: -20px;
      top: 18px;
      width: 10px;
      height: 10px;
      border-radius: 999px;
      background: var(--accent);
      border: 2px solid var(--bg-paper);
    }
    /* ================= 2. EDITORIAL GRID ================= */
    .lv-editorial-grid .hero-frame {
      margin: 16px 16px 8px;
      padding: 36px 22px 28px;
      background: var(--card-bg);
      ${heroBox}
    }
    .ed-masthead {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding-bottom: 10px;
      margin-bottom: 12px;
      border-bottom: 1px solid var(--accent-border);
      font-size: 9.5px;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      font-weight: 700;
      color: var(--ink-muted);
    }
    .ed-info-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-top: 12px;
      text-align: center;
    }
    .ed-info-cell {
      background: var(--card-bg);
      border: 1px solid var(--accent-border);
      border-radius: 8px;
      padding: 12px 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
    }
    .ed-info-cell .info-val {
      font-size: 11.5px;
      line-height: 1.38;
    }
    .ed-venue-wide {
      margin-top: 8px;
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 12px;
      color: var(--ink);
    }
    .ed-sch-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 8px;
      margin-top: 10px;
      text-align: left;
    }
    .ed-sch-row {
      display: grid;
      grid-template-columns: 96px 1fr;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 8px;
      background: var(--card-bg);
      border: 1px solid ${secLineColor};
    }
    .ed-sch-pill {
      display: inline-block;
      background: var(--accent-soft);
      color: var(--accent);
      font-size: 10.5px;
      font-weight: 800;
      padding: 4px 8px;
      border-radius: 999px;
      text-align: center;
    }
    /* ================= 3. SPLIT CARD ================= */
    .lv-split-card .split-band {
      background: ${ctx.accent};
      color: ${ctx.accentInk};
      padding: 36px 20px 64px;
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .lv-split-card .split-band .khat-line,
    .lv-split-card .split-band .opening-text {
      color: ${ctx.isDark ? '#fef08a' : '#ffffff'};
    }
    .lv-split-card .split-overlap {
      position: relative;
      z-index: 2;
      margin: -46px 16px 8px;
      padding: 26px 20px 28px;
      background: var(--card-bg);
      ${heroBox}
      text-align: center;
    }
    .split-pair-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 10px;
      text-align: left;
    }
    .split-tile {
      background: var(--card-bg);
      border: 1px solid var(--accent-border);
      border-radius: 14px;
      padding: 13px 12px;
    }
    .split-tile-full {
      grid-column: span 2;
      background: var(--accent-soft);
    }
    /* ================= 4. POSTER BOLD ================= */
    .lv-poster-bold {
      background-image: radial-gradient(rgba(17,17,17,0.16) 1.4px, transparent 1.4px) !important;
      background-size: 16px 16px !important;
    }
    .lv-poster-bold .poster-top-ribbon {
      background: #111111;
      color: #facc15;
      padding: 8px 14px;
      font-size: 10.5px;
      font-weight: 900;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .lv-poster-bold .hero-frame {
      margin: 18px 16px 10px;
      padding: 28px 20px 26px;
      background: #ffffff;
      border: 3px solid #111111;
      border-radius: 12px;
      box-shadow: 7px 7px 0 #111111;
    }
    .poster-pill {
      display: inline-block;
      background: ${ctx.secondary};
      color: #111111;
      border: 2.5px solid #111111;
      box-shadow: 3px 3px 0 #111111;
      padding: 5px 14px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 900;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .poster-card {
      background: #ffffff;
      border: 3px solid #111111;
      border-radius: 10px;
      box-shadow: 5px 5px 0 #111111;
      padding: 16px;
      text-align: left;
      color: #111111;
    }
    .poster-sch-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      background: #ffffff;
      border: 2.5px solid #111111;
      box-shadow: 4px 4px 0 #111111;
      border-radius: 8px;
      color: #111111;
    }
    .poster-time-tag {
      background: ${ctx.accent};
      color: #ffffff;
      font-weight: 900;
      font-size: 10.5px;
      padding: 4px 9px;
      border: 2px solid #111111;
      border-radius: 6px;
      white-space: nowrap;
    }
    /* ================= 5. MINIMAL ZEN ================= */
    .lv-minimal-zen .hero-frame {
      margin: 28px 20px 14px;
      padding: 36px 20px 28px;
      background: transparent;
      border: 0;
      box-shadow: none;
    }
    .lv-minimal-zen .section {
      padding: 34px 26px;
      border-bottom: 1px solid ${secLineColor};
    }
    .zen-info-list {
      margin: 14px auto 0;
      max-width: 340px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .zen-info-item {
      padding-bottom: 12px;
      border-bottom: 1px solid ${secLineColor};
      text-align: center;
    }
    .zen-info-item:last-child { border-bottom: 0; }
    .zen-sch-list {
      margin: 14px auto 0;
      max-width: 360px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      text-align: center;
    }
    .zen-sch-item {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    /* ================= 6. FESTIVE BANNER ================= */
    .lv-festive-banner .fb-header {
      background: linear-gradient(155deg, ${ctx.accent} 0%, ${ctx.secondary} 145%);
      color: ${ctx.accentInk};
      padding: 34px 22px 48px;
      text-align: center;
      border-radius: 0 0 42px 42px;
      position: relative;
      overflow: hidden;
      box-shadow: 0 12px 26px rgba(15,23,42,0.16);
    }
    .lv-festive-banner .fb-header .khat-line,
    .lv-festive-banner .fb-header .opening-text,
    .lv-festive-banner .fb-header .hero-title,
    .lv-festive-banner .fb-header .hero-date {
      color: #ffffff;
    }
    .lv-festive-banner .fb-ribbon {
      display: inline-block;
      background: ${ctx.accent};
      color: ${ctx.accentInk};
      padding: 6px 18px;
      border-radius: 999px;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      margin-bottom: 12px;
      box-shadow: 0 6px 14px rgba(15,23,42,0.12);
    }
    .fb-card {
      background: var(--card-bg);
      border: 1.5px solid var(--accent-border);
      border-radius: 20px;
      padding: 18px;
      box-shadow: 0 8px 22px rgba(15,23,42,0.06);
      text-align: left;
    }
    .fb-envelope-cover {
      border-top: 8px solid ${ctx.secondary};
    }
    .cover-khat {
      font-family: ${ctx.arabicFont};
      font-size: clamp(19px, 5vw, 24px);
      line-height: 1.55;
      color: ${isBrutal ? '#111111' : 'var(--accent)'};
      direction: rtl;
      font-weight: 700;
    }
    .cover-card-split {
      padding: 0 !important;
      overflow: hidden !important;
    }
    .cover-split-top {
      width: 100%;
      background: ${ctx.accent};
      padding: 26px 20px 22px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      color: ${ctx.accentInk};
    }
    .cover-split-body {
      padding: 22px 24px 28px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      width: 100%;
    }
    .cover-card-banner {
      padding: 0 !important;
      overflow: hidden !important;
      border-radius: 26px !important;
    }
    .cover-banner-top {
      width: 100%;
      background: linear-gradient(155deg, ${ctx.accent} 0%, ${ctx.secondary} 140%);
      padding: 30px 20px 36px;
      border-radius: 0 0 50% 50% / 0 0 28px 28px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      color: #ffffff;
    }
    .cover-banner-body {
      padding: 18px 22px 28px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      width: 100%;
    }
    .cover-card-poster {
      border: 3.5px solid #111111 !important;
      border-radius: 12px !important;
      box-shadow: 9px 9px 0 #111111 !important;
      background: #ffffff !important;
    }
  `;
}

export function renderKadCoverHtml(ctx: KadLayoutRenderContext): string {
  const emblem = buildKadEmblemSvg(ctx.motifKey, ctx.accent, ctx.secondary, 54);
  const openingHtml = ctx.openingText
    ? ctx.isOpeningRtl
      ? `<div class="cover-khat">${ctx.escapeHtml(ctx.openingText)}</div>`
      : `<div style="font-size:11px;font-weight:700;letter-spacing:0.06em;color:var(--accent);">${ctx.escapeHtml(ctx.openingText)}</div>`
    : '';

  if (ctx.layoutVariant === 'split-card') {
    return `
      <div class="cover-card cover-card-split">
        <div class="cover-split-top">
          ${buildKadEmblemSvg(ctx.motifKey, ctx.isDark ? '#fef08a' : '#ffffff', ctx.secondary, 50)}
          <div style="font-size:10px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:${ctx.isDark ? '#fef08a' : '#ffffff'};">${ctx.escapeHtml(ctx.titleText)}</div>
        </div>
        <div class="cover-split-body">
          ${openingHtml}
          ${ctx.heroImageBlockCover}
          <div class="cover-couple${ctx.nameScaleClass}">${ctx.escapeHtml(ctx.shortPair)}</div>
          <div class="cover-date">${ctx.escapeHtml(ctx.dateDisplay)}</div>
          <button type="button" id="btn-open" class="btn-open" style="width:auto;height:44px;padding:0 28px;border-radius:999px;margin-top:6px;">OPEN</button>
        </div>
      </div>`;
  }

  if (ctx.layoutVariant === 'festive-banner') {
    return `
      <div class="cover-card cover-card-banner ${ctx.borderStyle === 'envelope-flap' ? 'fb-envelope-cover' : ''}">
        <div class="cover-banner-top">
          ${buildKadEmblemSvg(ctx.motifKey, '#ffffff', '#fef08a', 54)}
          <div style="font-size:10px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#ffffff;">${ctx.escapeHtml(ctx.titleText)}</div>
        </div>
        <div class="cover-banner-body">
          ${openingHtml}
          ${ctx.heroImageBlockCover}
          <div class="cover-couple${ctx.nameScaleClass}">${ctx.escapeHtml(ctx.shortPair)}</div>
          <div class="cover-date">${ctx.escapeHtml(ctx.dateDisplay)}</div>
          <button type="button" id="btn-open" class="btn-open" style="width:auto;height:46px;padding:0 30px;border-radius:999px;margin-top:6px;">BUKA KAD</button>
        </div>
      </div>`;
  }

  if (ctx.layoutVariant === 'poster-bold') {
    return `
      <div class="cover-card cover-card-poster">
        <div class="cover-inner">
          <div class="poster-pill">${ctx.escapeHtml(ctx.titleText)}</div>
          ${emblem}
          ${ctx.heroImageBlockCover}
          <div class="cover-text-group">
            <div class="cover-couple${ctx.nameScaleClass}" style="color:#111111;text-transform:uppercase;">${ctx.escapeHtml(ctx.shortPair)}</div>
            <div class="cover-date" style="color:#27272a;font-weight:800;">${ctx.escapeHtml(ctx.dateDisplay)}</div>
          </div>
          <button type="button" id="btn-open" class="btn-open" style="width:auto;height:48px;padding:0 30px;border-radius:10px;border:3px solid #111;box-shadow:5px 5px 0 #111;">OPEN →</button>
        </div>
      </div>`;
  }

  if (ctx.layoutVariant === 'editorial-grid') {
    return `
      <div class="cover-card hero-box-styled">
        <div class="cover-inner">
          <div class="ed-masthead"><span>JEMPUTAN</span><span>${ctx.escapeHtml(ctx.dateDisplay || '2026')}</span></div>
          ${emblem}
          ${openingHtml}
          <div class="cover-kicker">${ctx.escapeHtml(ctx.titleText)}</div>
          ${ctx.heroImageBlockCover}
          <div class="cover-couple${ctx.nameScaleClass}">${ctx.escapeHtml(ctx.shortPair)}</div>
          <button type="button" id="btn-open" class="btn-open" style="width:auto;height:44px;padding:0 28px;border-radius:6px;margin-top:6px;">BUKA JEMPUTAN</button>
        </div>
      </div>`;
  }

  if (ctx.layoutVariant === 'minimal-zen') {
    return `
      <div class="cover-card" style="background:var(--card-bg);border:1px solid var(--accent-border);border-radius:8px;box-shadow:0 10px 28px rgba(15,23,42,0.05);">
        <div class="cover-inner" style="gap:16px;">
          ${emblem}
          ${openingHtml}
          <div class="cover-kicker" style="letter-spacing:0.22em;">${ctx.escapeHtml(ctx.titleText)}</div>
          ${ctx.heroImageBlockCover}
          <div class="cover-couple${ctx.nameScaleClass}">${ctx.escapeHtml(ctx.shortPair)}</div>
          <div style="width:48px;height:1px;background:var(--accent);opacity:0.6;"></div>
          <div class="cover-date">${ctx.escapeHtml(ctx.dateDisplay)}</div>
          <button type="button" id="btn-open" class="btn-open" style="width:auto;height:42px;padding:0 28px;border-radius:999px;background:transparent;color:var(--accent);border:1.5px solid var(--accent);box-shadow:none;animation:none;">OPEN</button>
        </div>
      </div>`;
  }

  // classic-stack
  return `
    <div class="cover-card hero-box-styled">
      ${ctx.frameDecorHtml}
      <div class="cover-inner">
        ${emblem}
        ${openingHtml}
        <div class="cover-kicker">${ctx.escapeHtml(ctx.titleText)}</div>
        ${ctx.heroImageBlockCover}
        <div class="cover-text-group">
          <div class="cover-couple${ctx.nameScaleClass}">${ctx.escapeHtml(ctx.shortPair)}</div>
          <div class="cover-date">${ctx.escapeHtml(ctx.dateDisplay)}</div>
        </div>
        <button type="button" id="btn-open" class="btn-open">OPEN</button>
      </div>
    </div>`;
}

export function renderKadMainContentHtml(ctx: KadLayoutRenderContext): string {
  const esc = ctx.escapeHtml;
  const nl2br = ctx.nl2brEscaped;
  const divider = buildKadDividerSvg(ctx.motifKey, ctx.accent, ctx.secondary);
  const emblem = buildKadEmblemSvg(ctx.motifKey, ctx.accent, ctx.secondary, 58);

  const openingBlock = ctx.openingText
    ? ctx.isOpeningRtl
      ? `<div class="khat-line${ctx.layoutVariant === 'minimal-zen' ? ' is-zen' : ''} smart-text">${esc(ctx.openingText)}</div>`
      : `<div class="opening-text smart-text">${esc(ctx.openingText)}</div>`
    : '';

  const galleryBlock = `
    <section id="sec-gallery" class="section">
      ${ctx.layoutVariant === 'festive-banner' ? `<div class="fb-ribbon">Galeri Kenangan</div>` : ctx.layoutVariant === 'poster-bold' ? `<div class="poster-pill" style="margin-bottom:10px;">Galeri Kenangan</div>` : `<div class="kicker">Galeri Kenangan</div>`}
      <div class="slider-wrap">
        ${ctx.gallerySlidesHtml}
        <button type="button" class="slider-nav slider-prev" id="slide-prev" aria-label="Sebelum">&#8249;</button>
        <button type="button" class="slider-nav slider-next" id="slide-next" aria-label="Seterusnya">&#8250;</button>
      </div>
      <div class="slider-dots" id="slider-dots">${ctx.galleryDotsHtml}</div>
    </section>`;

  const wishesBlock = ctx.showWishes
    ? `<section id="sec-wish" class="section">
      ${ctx.layoutVariant === 'festive-banner' ? `<div class="fb-ribbon">${esc(ctx.wishSectionTitle)}</div>` : ctx.layoutVariant === 'poster-bold' ? `<div class="poster-pill" style="margin-bottom:10px;">${esc(ctx.wishSectionTitle)}</div>` : `<div class="kicker">${esc(ctx.wishSectionTitle)}</div>`}
      ${ctx.wishPromptCopy ? `<p class="copy">${esc(ctx.wishPromptCopy)}</p>` : ''}
      <div id="wishes-list" class="wishes-list"></div>
      <button type="button" class="btn-accent" data-open-modal="modal-wish">Tulis Ucapan</button>
    </section>`
    : '';

  const footerBlock = `
    <footer class="footer-sign">
      ${divider}
      ${ctx.footerCopy ? `<p>${esc(ctx.footerCopy)}</p>` : ''}
      <p style="margin-top:${ctx.footerCopy ? '6px' : '0'};font-weight:800;color:var(--accent);">${esc(ctx.shortPair)}</p>
    </footer>`;

  // === ENGINE 2: EDITORIAL GRID (3-col symmetrical info grid + pill timeline) ===
  if (ctx.layoutVariant === 'editorial-grid') {
    const schHtml = ctx.scheduleItems
      .map(
        (s) => `<div class="ed-sch-row"><div class="ed-sch-pill">${esc(s.time)}</div><div class="sch-act">${esc(s.activity)}</div></div>`
      )
      .join('');
    return `
      <main class="kad-shell lv-editorial-grid">
        ${ctx.cornerDecorSvg}
        <div class="hero-frame">
          ${ctx.frameDecorHtml}
          <div class="ed-masthead"><span>${esc(ctx.titleText)}</span><span>${esc(ctx.hijriDisplay || ctx.dateDisplay)}</span></div>
          <div class="motif-emblem">${emblem}</div>
          ${openingBlock}
          ${ctx.heroImageBlockMain}
          <h1 class="hero-title${ctx.nameScaleClass}">${esc(ctx.shortPair)}</h1>
          <div class="hero-date">${esc(ctx.dateDisplay)}</div>
        </div>
        <section class="section">
          ${ctx.greetingHeading ? `<div class="salam">${esc(ctx.greetingHeading)}</div>` : ''}
          ${ctx.greetingCopy ? `<p class="copy">${nl2br(ctx.greetingCopy)}</p>` : ''}
          ${ctx.parentsNames ? `<div class="parents-box">${nl2br(ctx.parentsNames)}</div>` : ''}
          ${ctx.namesBlockHtml}
        </section>
        <section class="section">
          <div class="kicker">Butiran Majlis</div>
          <div class="ed-info-grid">
            <div class="ed-info-cell">
              <span class="detail-icon">${ICON_CALENDAR}</span>
              <div class="info-label">Tarikh</div>
              <div class="info-val">${esc(ctx.dateDisplay || '-')}</div>
            </div>
            <div class="ed-info-cell">
              <span class="detail-icon">${ICON_CLOCK}</span>
              <div class="info-label">Masa</div>
              <div class="info-val">${esc(ctx.timeDisplay || '-')}</div>
            </div>
            <div class="ed-info-cell">
              <span class="detail-icon">${ICON_PIN}</span>
              <div class="info-label">Tempat</div>
              <div class="info-val">${esc(ctx.venueName || '-')}</div>
            </div>
          </div>
          ${ctx.venueAddress ? `<div class="ed-venue-wide">${nl2br(ctx.venueAddress)}</div>` : ''}
        </section>
        ${schHtml ? `<section class="section"><div class="kicker">Atur Cara</div><div class="ed-sch-grid">${schHtml}</div></section>` : ''}
        ${galleryBlock}
        ${wishesBlock}
        ${footerBlock}
      </main>`;
  }

  // === ENGINE 3: SPLIT CARD (overlapping layered card + dual-tile details) ===
  if (ctx.layoutVariant === 'split-card') {
    const schHtml = ctx.scheduleItems
      .map(
        (s) => `<div class="sch-row"><div class="sch-time">${esc(s.time)}</div><div class="sch-dot"></div><div class="sch-act">${esc(s.activity)}</div></div>`
      )
      .join('');
    return `
      <main class="kad-shell lv-split-card">
        <div class="split-band">
          ${ctx.cornerDecorSvg}
          <div class="motif-emblem">${buildKadEmblemSvg(ctx.motifKey, ctx.isDark ? '#fef08a' : '#ffffff', ctx.secondary, 62)}</div>
          ${openingBlock}
          <div style="font-size:11px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;margin-top:4px;opacity:0.95;">${esc(ctx.titleText)}</div>
        </div>
        <div class="split-overlap">
          ${ctx.heroImageBlockMain}
          <h1 class="hero-title${ctx.nameScaleClass}">${esc(ctx.shortPair)}</h1>
          <div class="hero-date">${esc(ctx.dateDisplay)}</div>
          ${ctx.hijriDisplay ? `<div class="hero-date" style="color:var(--accent);font-weight:700;margin-top:4px;">${esc(ctx.hijriDisplay)}</div>` : ''}
        </div>
        <section class="section">
          ${ctx.greetingHeading ? `<div class="salam">${esc(ctx.greetingHeading)}</div>` : ''}
          ${ctx.greetingCopy ? `<p class="copy">${nl2br(ctx.greetingCopy)}</p>` : ''}
          ${ctx.parentsNames ? `<div class="parents-box">${nl2br(ctx.parentsNames)}</div>` : ''}
          ${ctx.namesBlockHtml}
        </section>
        <section class="section">
          <div class="kicker">Info Majlis</div>
          <div class="split-pair-grid">
            <div class="split-tile">
              <div style="display:flex;align-items:center;gap:5px;margin-bottom:4px;"><span class="detail-icon">${ICON_CALENDAR}</span><span class="info-label">Tarikh</span></div>
              <div class="info-val">${esc(ctx.dateDisplay || '-')}</div>
            </div>
            <div class="split-tile">
              <div style="display:flex;align-items:center;gap:5px;margin-bottom:4px;"><span class="detail-icon">${ICON_CLOCK}</span><span class="info-label">Masa</span></div>
              <div class="info-val">${esc(ctx.timeDisplay || '-')}</div>
            </div>
            <div class="split-tile split-tile-full">
              <div style="display:flex;align-items:center;gap:5px;margin-bottom:4px;"><span class="detail-icon">${ICON_PIN}</span><span class="info-label">Lokasi</span></div>
              <div class="info-val">${esc(ctx.venueName || '-')}${ctx.venueAddress ? `<br/><span style="font-weight:400;color:var(--ink-muted);font-size:12px;">${nl2br(ctx.venueAddress)}</span>` : ''}</div>
            </div>
          </div>
        </section>
        ${schHtml ? `<section class="section"><div class="kicker">Atur Cara</div><div class="sch-list">${schHtml}</div></section>` : ''}
        ${galleryBlock}
        ${wishesBlock}
        ${footerBlock}
      </main>`;
  }

  // === ENGINE 4: POSTER BOLD (Neo-Brutalism thick borders & hard shadows) ===
  if (ctx.layoutVariant === 'poster-bold') {
    const schHtml = ctx.scheduleItems
      .map(
        (s) => `<div class="poster-sch-row"><span class="poster-time-tag">${esc(s.time)}</span><span class="sch-act" style="flex:1;text-align:left;color:#111111;font-weight:800;">${esc(s.activity)}</span></div>`
      )
      .join('');
    return `
      <main class="kad-shell lv-poster-bold">
        <div class="poster-top-ribbon"><span>★ ${esc(ctx.titleText)}</span><span>${esc(ctx.dateDisplay || 'SAVE THE DATE')}</span></div>
        <div class="hero-frame">
          <div class="poster-pill" style="margin-bottom:10px;">${esc(ctx.openingText || ctx.titleText)}</div>
          <div class="motif-emblem">${emblem}</div>
          ${ctx.heroImageBlockMain}
          <h1 class="hero-title${ctx.nameScaleClass}" style="color:#111111;text-transform:uppercase;">${esc(ctx.shortPair)}</h1>
          <div class="hero-date" style="color:#111111;font-weight:800;margin-top:6px;">${esc(ctx.dateDisplay)}</div>
        </div>
        <section class="section">
          ${ctx.greetingHeading ? `<div class="salam" style="color:#111111;font-weight:900;">${esc(ctx.greetingHeading)}</div>` : ''}
          ${ctx.greetingCopy ? `<p class="copy" style="color:#18181b;font-weight:600;">${nl2br(ctx.greetingCopy)}</p>` : ''}
          ${ctx.parentsNames ? `<div class="parents-box" style="background:#ffffff;border:2.5px solid #111;box-shadow:4px 4px 0 #111;color:#111;">${nl2br(ctx.parentsNames)}</div>` : ''}
        </section>
        <section class="section">
          <div class="poster-pill" style="margin-bottom:12px;">WHERE &amp; WHEN</div>
          <div class="poster-card">
            <div class="info-row" style="border-bottom:2px solid #111111;">
              <div class="info-label" style="color:${ctx.accent};">TARIKH</div>
              <div class="info-val" style="color:#111111;font-weight:800;">${esc(ctx.dateDisplay || '-')}</div>
            </div>
            <div class="info-row" style="border-bottom:2px solid #111111;">
              <div class="info-label" style="color:${ctx.accent};">MASA</div>
              <div class="info-val" style="color:#111111;font-weight:800;">${esc(ctx.timeDisplay || '-')}</div>
            </div>
            <div class="info-row">
              <div class="info-label" style="color:${ctx.accent};">LOKASI</div>
              <div class="info-val" style="color:#111111;font-weight:800;">${esc(ctx.venueName || '-')}${ctx.venueAddress ? `<br/><span style="font-weight:600;font-size:12px;">${nl2br(ctx.venueAddress)}</span>` : ''}</div>
            </div>
          </div>
        </section>
        ${schHtml ? `<section class="section"><div class="poster-pill" style="margin-bottom:12px;">RUNDOWN</div><div class="sch-list">${schHtml}</div></section>` : ''}
        ${galleryBlock}
        ${wishesBlock}
        ${footerBlock}
      </main>`;
  }

  // === ENGINE 5: MINIMAL ZEN (wide whitespace, hairline dividers, zero box clutter) ===
  if (ctx.layoutVariant === 'minimal-zen') {
    const schHtml = ctx.scheduleItems
      .map(
        (s) => `<div class="zen-sch-item"><div class="sch-time" style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;">${esc(s.time)}</div><div class="sch-act" style="font-weight:500;">${esc(s.activity)}</div></div>`
      )
      .join('');
    return `
      <main class="kad-shell lv-minimal-zen">
        <div class="hero-frame">
          <div class="motif-emblem" style="margin-bottom:10px;">${emblem}</div>
          ${openingBlock}
          <div class="kicker" style="margin-top:8px;letter-spacing:0.22em;">${esc(ctx.titleText)}</div>
          ${ctx.heroImageBlockMain}
          <h1 class="hero-title${ctx.nameScaleClass}" style="margin:8px 0 6px;">${esc(ctx.shortPair)}</h1>
          <div style="width:52px;height:1px;background:var(--accent);margin:8px auto;opacity:0.6;"></div>
          <div class="hero-date">${esc(ctx.dateDisplay)}${ctx.hijriDisplay ? ` · ${esc(ctx.hijriDisplay)}` : ''}</div>
        </div>
        <section class="section">
          ${ctx.greetingHeading ? `<div class="salam">${esc(ctx.greetingHeading)}</div>` : ''}
          ${ctx.greetingCopy ? `<p class="copy" style="max-width:340px;margin:0 auto;">${nl2br(ctx.greetingCopy)}</p>` : ''}
          ${ctx.parentsNames ? `<p class="copy" style="margin-top:16px;font-weight:600;color:var(--ink);">${nl2br(ctx.parentsNames)}</p>` : ''}
          ${ctx.namesBlockHtml ? `<div style="margin-top:14px;">${ctx.namesBlockHtml}</div>` : ''}
        </section>
        <section class="section">
          <div class="kicker" style="letter-spacing:0.22em;">Butiran</div>
          <div class="zen-info-list">
            <div class="zen-info-item"><div class="info-label">Tarikh</div><div class="info-val">${esc(ctx.dateDisplay || '-')}</div></div>
            <div class="zen-info-item"><div class="info-label">Masa</div><div class="info-val">${esc(ctx.timeDisplay || '-')}</div></div>
            <div class="zen-info-item"><div class="info-label">Lokasi</div><div class="info-val">${esc(ctx.venueName || '-')}${ctx.venueAddress ? `<br/><span style="font-weight:400;color:var(--ink-muted);font-size:12.5px;">${nl2br(ctx.venueAddress)}</span>` : ''}</div></div>
          </div>
        </section>
        ${schHtml ? `<section class="section"><div class="kicker" style="letter-spacing:0.22em;">Atur Cara</div><div class="zen-sch-list">${schHtml}</div></section>` : ''}
        ${galleryBlock}
        ${wishesBlock}
        ${footerBlock}
      </main>`;
  }

  // === ENGINE 6: FESTIVE BANNER (curved full-color header banner + pill ribbons) ===
  if (ctx.layoutVariant === 'festive-banner') {
    const schHtml = ctx.scheduleItems
      .map(
        (s) => `<div class="sch-row"><div class="sch-time">${esc(s.time)}</div><div class="sch-dot"></div><div class="sch-act">${esc(s.activity)}</div></div>`
      )
      .join('');
    return `
      <main class="kad-shell lv-festive-banner">
        <div class="fb-header">
          ${ctx.cornerDecorSvg}
          <div class="motif-emblem">${buildKadEmblemSvg(ctx.motifKey, '#ffffff', '#fef08a', 68)}</div>
          ${openingBlock}
          <div style="font-size:10.5px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;margin-top:6px;opacity:0.95;">${esc(ctx.titleText)}</div>
          <h1 class="hero-title${ctx.nameScaleClass}" style="margin-top:6px;">${esc(ctx.shortPair)}</h1>
          <div class="hero-date" style="margin-top:4px;opacity:0.95;">${esc(ctx.dateDisplay)}${ctx.hijriDisplay ? ` · ${esc(ctx.hijriDisplay)}` : ''}</div>
        </div>
        ${ctx.heroImageBlockMain ? `<div style="margin:-24px auto 0;position:relative;z-index:2;text-align:center;">${ctx.heroImageBlockMain}</div>` : ''}
        <section class="section">
          ${ctx.greetingHeading ? `<div class="salam">${esc(ctx.greetingHeading)}</div>` : ''}
          ${ctx.greetingCopy ? `<p class="copy">${nl2br(ctx.greetingCopy)}</p>` : ''}
          ${ctx.parentsNames ? `<div class="parents-box">${nl2br(ctx.parentsNames)}</div>` : ''}
          ${divider}
        </section>
        <section class="section">
          <div class="fb-ribbon">Butiran Majlis</div>
          <div class="fb-card">
            <div class="info-row">
              <div style="display:flex;align-items:center;gap:6px;"><span class="detail-icon">${ICON_CALENDAR}</span><span class="info-label">Tarikh</span></div>
              <div class="info-val">${esc(ctx.dateDisplay || '-')}${ctx.hijriDisplay ? ` (${esc(ctx.hijriDisplay)})` : ''}</div>
            </div>
            <div class="info-row">
              <div style="display:flex;align-items:center;gap:6px;"><span class="detail-icon">${ICON_CLOCK}</span><span class="info-label">Masa</span></div>
              <div class="info-val">${esc(ctx.timeDisplay || '-')}</div>
            </div>
            <div class="info-row">
              <div style="display:flex;align-items:center;gap:6px;"><span class="detail-icon">${ICON_PIN}</span><span class="info-label">Lokasi</span></div>
              <div class="info-val">${esc(ctx.venueName || '-')}${ctx.venueAddress ? `<br/><span style="font-weight:400;color:var(--ink-muted);font-size:12.5px;">${nl2br(ctx.venueAddress)}</span>` : ''}</div>
            </div>
          </div>
        </section>
        ${schHtml ? `<section class="section"><div class="fb-ribbon">Atur Cara</div><div class="sch-list">${schHtml}</div></section>` : ''}
        ${galleryBlock}
        ${wishesBlock}
        ${footerBlock}
      </main>`;
  }

  // === ENGINE 1: CLASSIC STACK (ornate frame + vertical timeline) ===
  const schTimelineHtml = ctx.scheduleItems
    .map(
      (s) => `<div class="sch-tl-item"><div class="sch-time">${esc(s.time)}</div><div class="sch-act" style="margin-top:2px;">${esc(s.activity)}</div></div>`
    )
    .join('');

  return `
    <main class="kad-shell lv-classic-stack">
      ${ctx.cornerDecorSvg}
      <div class="hero-frame">
        ${ctx.frameDecorHtml}
        <div class="motif-emblem">${emblem}</div>
        ${openingBlock}
        <div class="kicker">${esc(ctx.titleText)}</div>
        ${ctx.heroImageBlockMain}
        <h1 class="hero-title${ctx.nameScaleClass}">${esc(ctx.shortPair)}</h1>
        <div class="hero-date">${esc(ctx.dateDisplay)}</div>
        ${ctx.hijriDisplay ? `<div class="hero-date" style="color:var(--accent);font-weight:700;">${esc(ctx.hijriDisplay)}</div>` : ''}
      </div>
      <section class="section">
        ${divider}
        ${ctx.greetingHeading ? `<div class="salam">${esc(ctx.greetingHeading)}</div>` : ''}
        ${ctx.greetingCopy ? `<p class="copy">${nl2br(ctx.greetingCopy)}</p>` : ''}
        ${ctx.parentsNames ? `<div class="parents-box">${nl2br(ctx.parentsNames)}</div>` : ''}
        ${ctx.namesBlockHtml}
      </section>
      <section class="section">
        ${divider}
        <div class="kicker">Butiran Majlis</div>
        <div class="info-card">
          <div class="info-row">
            <div style="display:flex;align-items:center;gap:6px;"><span class="detail-icon">${ICON_CALENDAR}</span><span class="info-label">Tarikh</span></div>
            <div class="info-val">${esc(ctx.dateDisplay || '-')}${ctx.hijriDisplay ? ` (${esc(ctx.hijriDisplay)})` : ''}</div>
          </div>
          <div class="info-row">
            <div style="display:flex;align-items:center;gap:6px;"><span class="detail-icon">${ICON_CLOCK}</span><span class="info-label">Masa</span></div>
            <div class="info-val">${esc(ctx.timeDisplay || '-')}</div>
          </div>
          <div class="info-row">
            <div style="display:flex;align-items:center;gap:6px;"><span class="detail-icon">${ICON_PIN}</span><span class="info-label">Lokasi</span></div>
            <div class="info-val">${esc(ctx.venueName || '-')}${ctx.venueAddress ? `<br/><span style="font-weight:400;color:var(--ink-muted);font-size:13px;">${nl2br(ctx.venueAddress)}</span>` : ''}</div>
          </div>
        </div>
      </section>
      ${schTimelineHtml ? `<section class="section">${divider}<div class="kicker">Atur Cara Majlis</div><div class="sch-timeline">${schTimelineHtml}</div></section>` : ''}
      ${galleryBlock}
      ${wishesBlock}
      ${footerBlock}
    </main>`;
}
