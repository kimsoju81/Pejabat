import React, { useEffect, useRef, useState } from 'react';
import { Check, Eraser, ExternalLink, PenTool, RotateCcw, X } from 'lucide-react';
import {
  LukisTandaBadgeStyle,
  LukisTandaLinkType,
} from '../types/pejabat';

export interface TandaLinkConfig {
  id: LukisTandaLinkType;
  label: string;
  defaultBadgeText: string;
  brandBg: string;
  brandFg: string;
  accentBorder: string;
  inputLabel: string;
  inputPlaceholder: string;
  helperText: string;
}

export const TANDA_LINK_META: Record<LukisTandaLinkType, TandaLinkConfig> = {
  waze: {
    id: 'waze',
    label: 'Waze',
    defaultBadgeText: 'Lokasi Waze',
    brandBg: '#33CCFF',
    brandFg: '#0F172A',
    accentBorder: '#0284C7',
    inputLabel: 'Pautan Waze atau Nama Lokasi / Koordinat',
    inputPlaceholder: 'https://waze.com/ul/... atau Dewan Seri Melati',
    helperText: 'Masukkan pautan kongsi Waze atau taip nama lokasi/alamat majlis.',
  },
  whatsapp: {
    id: 'whatsapp',
    label: 'WhatsApp',
    defaultBadgeText: 'WhatsApp Kami',
    brandBg: '#25D366',
    brandFg: '#FFFFFF',
    accentBorder: '#15803D',
    inputLabel: 'Nombor Telefon atau Pautan WhatsApp',
    inputPlaceholder: '012-3456789 atau https://wa.me/60123456789',
    helperText: 'Nombor telefon Malaysia bermula 0 akan diformat automatik ke wa.me/60.',
  },
  facebook: {
    id: 'facebook',
    label: 'Facebook',
    defaultBadgeText: 'Facebook Rasmi',
    brandBg: '#1877F2',
    brandFg: '#FFFFFF',
    accentBorder: '#1D4ED8',
    inputLabel: 'Pautan Halaman / Profil Facebook',
    inputPlaceholder: 'https://facebook.com/namapage atau namapage',
    helperText: 'Masukkan pautan penuh Facebook atau nama pengguna halaman anda.',
  },
  googlemap: {
    id: 'googlemap',
    label: 'Google Map',
    defaultBadgeText: 'Google Map',
    brandBg: '#EA4335',
    brandFg: '#FFFFFF',
    accentBorder: '#B91C1C',
    inputLabel: 'Pautan Google Maps atau Alamat Lokasi',
    inputPlaceholder: 'https://maps.app.goo.gl/... atau Alamat Dewan',
    helperText: 'Masukkan pautan kongsi Google Maps atau taip alamat penuh lokasi.',
  },
  lamansawang: {
    id: 'lamansawang',
    label: 'Laman Sawang',
    defaultBadgeText: 'Laman Web',
    brandBg: '#0F1C30',
    brandFg: '#FFFFFF',
    accentBorder: '#000000',
    inputLabel: 'Alamat Laman Sawang (URL)',
    inputPlaceholder: 'https://contoh.com',
    helperText: 'Hanya pautan http:// atau https:// dibenarkan untuk keselamatan.',
  },
  telefon: {
    id: 'telefon',
    label: 'Telefon',
    defaultBadgeText: 'Hubungi Kami',
    brandBg: '#0D9488',
    brandFg: '#FFFFFF',
    accentBorder: '#0F766E',
    inputLabel: 'Nombor Telefon',
    inputPlaceholder: '012-3456789 atau +60123456789',
    helperText: 'Apabila ditekan, aplikasi panggilan telefon akan dibuka terus.',
  },
};

export const TANDA_LINK_ORDER: LukisTandaLinkType[] = [
  'waze',
  'whatsapp',
  'facebook',
  'googlemap',
  'lamansawang',
  'telefon',
];

const FORBIDDEN_SCHEME_RE = /^\s*(javascript|data|vbscript|file|blob):/i;

export function normalizeAndValidateTandaUrl(
  type: LukisTandaLinkType,
  rawInput: string,
  whatsappMessage?: string
): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: 'Sila masukkan pautan atau nombor telefon terlebih dahulu.' };
  }
  if (FORBIDDEN_SCHEME_RE.test(trimmed)) {
    return {
      ok: false,
      error: 'Format pautan tidak dibenarkan. Sila guna pautan http/https atau nombor sah.',
    };
  }

  const verifyHttpUrl = (candidate: string): { ok: true; url: string } | { ok: false; error: string } => {
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        return { ok: false, error: 'Hanya pautan http:// atau https:// dibenarkan.' };
      }
      if (!parsed.hostname || !parsed.hostname.includes('.')) {
        return { ok: false, error: 'Sila masukkan alamat pautan yang sah (contoh: https://contoh.com).' };
      }
      return { ok: true, url: parsed.toString() };
    } catch {
      return { ok: false, error: 'Pautan tidak sah. Sila semak semula ejaan URL.' };
    }
  };

  if (type === 'telefon') {
    const cleaned = trimmed.replace(/^tel:/i, '').replace(/[\s\-()]/g, '');
    if (!/^\+?[0-9]{6,18}$/.test(cleaned)) {
      return {
        ok: false,
        error: 'Nombor telefon tidak sah. Masukkan 6 hingga 18 digit (contoh: 0123456789).',
      };
    }
    return { ok: true, url: `tel:${cleaned}` };
  }

  if (type === 'whatsapp') {
    if (/^https?:\/\//i.test(trimmed)) {
      return verifyHttpUrl(trimmed);
    }
    if (/^(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\//i.test(trimmed)) {
      return verifyHttpUrl(`https://${trimmed}`);
    }
    const digitsOnly = trimmed.replace(/[^\d+]/g, '');
    let intlDigits = digitsOnly.replace(/^\+/, '');
    if (intlDigits.startsWith('0') && intlDigits.length >= 9 && intlDigits.length <= 12) {
      intlDigits = `6${intlDigits}`;
    }
    if (!/^[0-9]{8,16}$/.test(intlDigits)) {
      return {
        ok: false,
        error: 'Masukkan nombor telefon WhatsApp yang sah (contoh: 0123456789) atau pautan wa.me.',
      };
    }
    const msg = whatsappMessage?.trim();
    const base = `https://wa.me/${intlDigits}`;
    return {
      ok: true,
      url: msg ? `${base}?text=${encodeURIComponent(msg)}` : base,
    };
  }

  if (type === 'waze') {
    if (/^https?:\/\//i.test(trimmed)) {
      return verifyHttpUrl(trimmed);
    }
    if (/^(www\.)?(waze\.com|ul\.waze\.com)\//i.test(trimmed)) {
      return verifyHttpUrl(`https://${trimmed}`);
    }
    return {
      ok: true,
      url: `https://waze.com/ul?q=${encodeURIComponent(trimmed)}&navigate=yes`,
    };
  }

  if (type === 'googlemap') {
    if (/^https?:\/\//i.test(trimmed)) {
      return verifyHttpUrl(trimmed);
    }
    if (/^(www\.)?(maps\.google\.com|maps\.app\.goo\.gl|goo\.gl\/maps|google\.com\/maps)/i.test(trimmed)) {
      return verifyHttpUrl(`https://${trimmed}`);
    }
    return {
      ok: true,
      url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmed)}`,
    };
  }

  if (type === 'facebook') {
    if (/^https?:\/\//i.test(trimmed)) {
      return verifyHttpUrl(trimmed);
    }
    if (/^(www\.|m\.)?(facebook\.com|fb\.com|fb\.me)\//i.test(trimmed)) {
      return verifyHttpUrl(`https://${trimmed}`);
    }
    const handle = trimmed.replace(/^@/, '').replace(/\s+/g, '');
    if (!handle) {
      return { ok: false, error: 'Sila masukkan pautan atau nama halaman Facebook.' };
    }
    return verifyHttpUrl(`https://www.facebook.com/${encodeURIComponent(handle)}`);
  }

  // lamansawang
  if (/^https?:\/\//i.test(trimmed)) {
    return verifyHttpUrl(trimmed);
  }
  return verifyHttpUrl(`https://${trimmed}`);
}

export const TandaLinkIconSvg: React.FC<{
  type: LukisTandaLinkType;
  className?: string;
}> = ({ type, className = 'w-4 h-4' }) => {
  switch (type) {
    case 'waze':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12.5 3C7.8 3 4.2 6.3 4.2 10.6c0 1.4.4 2.7 1.1 3.8-.5.4-1.3.7-2.1.7-.4 0-.7.3-.7.7 0 1.7 1.9 3.1 4.1 3.2.4 1.1 1.4 1.9 2.6 1.9 1.3 0 2.3-.9 2.6-2h2.2c.3 1.1 1.3 2 2.6 2 1.5 0 2.7-1.2 2.7-2.7 0-.4-.1-.8-.2-1.1 1.7-1.4 2.7-3.6 2.7-6.1C21.8 6.4 17.7 3 12.5 3zm-2.3 6.2a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4zm5.2 0a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4zm-5.4 4.3c.7.9 1.8 1.4 3 1.4s2.3-.5 3-1.4c.3-.3.8-.4 1.1-.1.3.3.4.8.1 1.1-1 1.3-2.5 2-4.2 2s-3.2-.7-4.2-2c-.3-.3-.2-.8.1-1.1.3-.3.8-.2 1.1.1z" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.41 1.3-1.95 1.38-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.29-5.07-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.38.79-.38.2 0 .4.01.57.01.18.01.43-.07.67.51.24.59.82 2.04.9 2.19.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.39-.45.53-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.39 1.47.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.13.08.73-.16 1.41z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1C16.5 3 15.5 3 14.3 3c-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4z" />
        </svg>
      );
    case 'googlemap':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
        </svg>
      );
    case 'lamansawang':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M2.5 12h19" />
          <path d="M12 2.5a14.5 14.5 0 0 1 4 9.5 14.5 14.5 0 0 1-4 9.5 14.5 14.5 0 0 1-4-9.5 14.5 14.5 0 0 1 4-9.5z" />
        </svg>
      );
    case 'telefon':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1C10.61 21 3 13.39 3 4c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
        </svg>
      );
  }
};

function drawCanvasTandaGlyph(
  ctx: CanvasRenderingContext2D,
  type: LukisTandaLinkType,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 24;
  ctx.scale(s, s);
  ctx.translate(-12, -12);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  if (type === 'waze') {
    const p = new Path2D(
      'M12.5 3C7.8 3 4.2 6.3 4.2 10.6c0 1.4.4 2.7 1.1 3.8-.5.4-1.3.7-2.1.7-.4 0-.7.3-.7.7 0 1.7 1.9 3.1 4.1 3.2.4 1.1 1.4 1.9 2.6 1.9 1.3 0 2.3-.9 2.6-2h2.2c.3 1.1 1.3 2 2.6 2 1.5 0 2.7-1.2 2.7-2.7 0-.4-.1-.8-.2-1.1 1.7-1.4 2.7-3.6 2.7-6.1C21.8 6.4 17.7 3 12.5 3zm-2.3 6.2a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4zm5.2 0a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4zm-5.4 4.3c.7.9 1.8 1.4 3 1.4s2.3-.5 3-1.4c.3-.3.8-.4 1.1-.1.3.3.4.8.1 1.1-1 1.3-2.5 2-4.2 2s-3.2-.7-4.2-2c-.3-.3-.2-.8.1-1.1.3-.3.8-.2 1.1.1z'
    );
    ctx.fill(p);
  } else if (type === 'whatsapp') {
    const p = new Path2D(
      'M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.41 1.3-1.95 1.38-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.29-5.07-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.38.79-.38.2 0 .4.01.57.01.18.01.43-.07.67.51.24.59.82 2.04.9 2.19.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.39-.45.53-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.39 1.47.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.13.08.73-.16 1.41z'
    );
    ctx.fill(p);
  } else if (type === 'facebook') {
    const p = new Path2D(
      'M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1C16.5 3 15.5 3 14.3 3c-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4z'
    );
    ctx.fill(p);
  } else if (type === 'googlemap') {
    const p = new Path2D(
      'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z'
    );
    ctx.fill(p);
  } else if (type === 'lamansawang') {
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.arc(12, 12, 9.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2.8, 12);
    ctx.lineTo(21.2, 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(12, 12, 4.3, 9.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (type === 'telefon') {
    const p = new Path2D(
      'M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1C10.61 21 3 13.39 3 4c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z'
    );
    ctx.fill(p);
  }

  ctx.restore();
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function renderTandaBadgeToDataUrl(params: {
  type: LukisTandaLinkType;
  label: string;
  style: LukisTandaBadgeStyle;
}): { dataUrl: string; width: number; height: number } {
  const meta = TANDA_LINK_META[params.type];
  const displayText = (params.label || meta.defaultBadgeText).trim();
  const scale = 2;

  if (params.style === 'circle') {
    const dim = 148;
    const canvas = document.createElement('canvas');
    canvas.width = dim * scale;
    canvas.height = dim * scale;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(scale, scale);

    ctx.shadowColor = 'rgba(15, 28, 48, 0.22)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = meta.brandBg;
    ctx.beginPath();
    ctx.arc(dim / 2, dim / 2, 60, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    drawCanvasTandaGlyph(ctx, params.type, dim / 2, dim / 2, 62, meta.brandFg);
    return { dataUrl: canvas.toDataURL('image/png'), width: dim, height: dim };
  }

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d')!;
  mCtx.font = '700 28px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const textW = Math.ceil(mCtx.measureText(displayText).width);

  const h = 92;
  const w = Math.max(220, Math.min(540, 92 + textW + 34));
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);

  const isMinimal = params.style === 'minimal';
  const pad = 6;
  const innerW = w - pad * 2;
  const innerH = h - pad * 2;
  const radius = isMinimal ? 18 : innerH / 2;

  ctx.shadowColor = 'rgba(15, 28, 48, 0.18)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  drawRoundedRectPath(ctx, pad, pad, innerW, innerH, radius);
  ctx.fillStyle = isMinimal ? '#FFFFFF' : meta.brandBg;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3;
  ctx.strokeStyle = isMinimal ? '#000000' : meta.accentBorder;
  ctx.stroke();

  const iconCenterX = pad + 40;
  const iconCenterY = h / 2;
  if (isMinimal) {
    ctx.fillStyle = meta.brandBg;
    ctx.beginPath();
    ctx.arc(iconCenterX, iconCenterY, 24, 0, Math.PI * 2);
    ctx.fill();
    drawCanvasTandaGlyph(ctx, params.type, iconCenterX, iconCenterY, 28, meta.brandFg);
  } else {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.arc(iconCenterX, iconCenterY, 24, 0, Math.PI * 2);
    ctx.fill();
    drawCanvasTandaGlyph(ctx, params.type, iconCenterX, iconCenterY, 30, meta.brandFg);
  }

  ctx.font = '700 28px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillStyle = isMinimal ? '#000000' : meta.brandFg;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(displayText, pad + 76, h / 2 + 1, innerW - 94);

  return { dataUrl: canvas.toDataURL('image/png'), width: w, height: h };
}

interface LukisSignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmSignature: (dataUrl: string, width: number, height: number) => void;
}

const SIGNATURE_INKS = [
  { id: 'black', label: 'Hitam', hex: '#000000' },
  { id: 'navy', label: 'Biru Pejabat', hex: '#0F1C30' },
  { id: 'royal', label: 'Biru Dakwat', hex: '#1D4ED8' },
  { id: 'crimson', label: 'Merah', hex: '#B91C1C' },
  { id: 'gold', label: 'Emas', hex: '#A16207' },
];

export const LukisSignatureModal: React.FC<LukisSignatureModalProps> = ({
  isOpen,
  onClose,
  onConfirmSignature,
}) => {
  const padCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<
    Array<{ color: string; size: number; points: Array<{ x: number; y: number }> }>
  >([]);
  const activeStrokeRef = useRef<{
    color: string;
    size: number;
    points: Array<{ x: number; y: number }>;
  } | null>(null);
  const [inkColor, setInkColor] = useState<string>('#000000');
  const [penSize, setPenSize] = useState<number>(4);
  const [strokeCount, setStrokeCount] = useState<number>(0);

  const redrawPad = () => {
    const canvas = padCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const drawOne = (st: {
      color: string;
      size: number;
      points: Array<{ x: number; y: number }>;
    }) => {
      if (st.points.length === 0) return;
      ctx.save();
      ctx.strokeStyle = st.color;
      ctx.fillStyle = st.color;
      ctx.lineWidth = st.size * 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (st.points.length === 1) {
        ctx.beginPath();
        ctx.arc(st.points[0].x, st.points[0].y, st.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(st.points[0].x, st.points[0].y);
        for (let i = 1; i < st.points.length - 1; i++) {
          const midX = (st.points[i].x + st.points[i + 1].x) / 2;
          const midY = (st.points[i].y + st.points[i + 1].y) / 2;
          ctx.quadraticCurveTo(st.points[i].x, st.points[i].y, midX, midY);
        }
        const last = st.points[st.points.length - 1];
        ctx.lineTo(last.x, last.y);
        ctx.stroke();
      }
      ctx.restore();
    };

    for (const st of strokesRef.current) drawOne(st);
    if (activeStrokeRef.current) drawOne(activeStrokeRef.current);
  };

  useEffect(() => {
    if (isOpen) {
      strokesRef.current = [];
      activeStrokeRef.current = null;
      setStrokeCount(0);
      window.requestAnimationFrame(() => redrawPad());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = padCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    activeStrokeRef.current = { color: inkColor, size: penSize, points: [pt] };
    redrawPad();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeStrokeRef.current) return;
    e.preventDefault();
    const pt = getCanvasPoint(e);
    activeStrokeRef.current.points.push(pt);
    redrawPad();
  };

  const handlePointerUp = () => {
    if (!activeStrokeRef.current) return;
    strokesRef.current.push(activeStrokeRef.current);
    activeStrokeRef.current = null;
    setStrokeCount(strokesRef.current.length);
    redrawPad();
  };

  const handleClear = () => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    redrawPad();
  };

  const handleUndoStroke = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current.pop();
    setStrokeCount(strokesRef.current.length);
    redrawPad();
  };

  const handleConfirm = () => {
    const canvas = padCanvasRef.current;
    if (!canvas || strokesRef.current.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const data = ctx.getImageData(0, 0, w, h).data;
    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;
    let hasInk = false;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 12) {
          hasInk = true;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (!hasInk) return;

    const pad = 16;
    const sx = Math.max(0, minX - pad);
    const sy = Math.max(0, minY - pad);
    const sw = Math.min(w - sx, maxX - minX + 1 + pad * 2);
    const sh = Math.min(h - sy, maxY - minY + 1 + pad * 2);

    const out = document.createElement('canvas');
    out.width = sw;
    out.height = sh;
    const outCtx = out.getContext('2d');
    if (!outCtx) return;
    outCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);

    onConfirmSignature(
      out.toDataURL('image/png'),
      Math.max(80, Math.round(sw / 2)),
      Math.max(48, Math.round(sh / 2))
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ruang Tandatangan"
      onClick={onClose}
      className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-3"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] bg-[#ffffff] border-2 border-[#000000] rounded-2xl shadow-[0_20px_48px_rgba(15,28,48,0.28)] overflow-hidden text-[#000000]"
      >
        <div className="bg-[#E0F2FE] px-4 py-2.5 border-b-2 border-[#000000] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PenTool className="w-4 h-4 text-[#000000]" />
            <span className="text-sm font-bold">Tandatangan (Signature)</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tandatangan"
            className="w-7 h-7 rounded-lg bg-[#ffffff] border border-[#000000] hover:bg-[#0f1c30] hover:text-[#ffffff] flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 space-y-3">
          <p className="text-xs text-[#000000]/80">
            Lukis tandatangan anda di ruangan bawah. Latar belakang lutsinar akan dimasukkan ke kanvas.
          </p>

          <div className="relative rounded-xl border-2 border-dashed border-[#000000] bg-[#F8FAFC] overflow-hidden">
            <canvas
              ref={padCanvasRef}
              width={840}
              height={360}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ touchAction: 'none' }}
              className="w-full h-[180px] sm:h-[200px] block cursor-crosshair"
            />
            {strokeCount === 0 && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-semibold text-slate-400">
                  Turunkan tandatangan di sini
                </span>
              </div>
            )}
            <div className="pointer-events-none absolute left-5 right-5 bottom-8 border-b border-slate-300" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold">Dakwat:</span>
              {SIGNATURE_INKS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setInkColor(c.hex)}
                  title={c.label}
                  aria-label={`Warna dakwat ${c.label}`}
                  style={{ backgroundColor: c.hex }}
                  className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                    inkColor === c.hex
                      ? 'border-[#000000] scale-110 ring-2 ring-[#38BDF8]'
                      : 'border-slate-300'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold">Tebal:</span>
              <input
                type="range"
                min={2}
                max={10}
                step={1}
                value={penSize}
                onChange={(e) => setPenSize(Number(e.target.value))}
                className="w-24 accent-[#0f1c30] cursor-pointer"
              />
              <span className="text-xs font-bold tabular-nums w-8 text-right">
                {penSize}px
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#000000]/15">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleUndoStroke}
                disabled={strokeCount === 0}
                className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#DBEAFE] border border-[#000000] text-xs font-bold flex items-center gap-1 disabled:opacity-40 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Undur</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={strokeCount === 0}
                className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-red-50 border border-[#000000] text-xs font-bold flex items-center gap-1 disabled:opacity-40 cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Padam</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleConfirm}
              disabled={strokeCount === 0}
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#0f1c30] hover:bg-[#1e293b] text-[#ffffff] border-2 border-[#000000] text-xs font-bold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Masukkan Tandatangan</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface LukisHyperlinkModalProps {
  isOpen: boolean;
  linkType: LukisTandaLinkType;
  initialRawInput?: string;
  initialLabel?: string;
  initialStyle?: LukisTandaBadgeStyle;
  isEditing?: boolean;
  onClose: () => void;
  onConfirmHyperlink: (payload: {
    linkType: LukisTandaLinkType;
    url: string;
    rawInput: string;
    label: string;
    style: LukisTandaBadgeStyle;
    dataUrl: string;
    width: number;
    height: number;
  }) => void;
}

export const LukisHyperlinkModal: React.FC<LukisHyperlinkModalProps> = ({
  isOpen,
  linkType,
  initialRawInput = '',
  initialLabel = '',
  initialStyle = 'pill',
  isEditing = false,
  onClose,
  onConfirmHyperlink,
}) => {
  const meta = TANDA_LINK_META[linkType];
  const [rawInput, setRawInput] = useState<string>(initialRawInput);
  const [label, setLabel] = useState<string>(initialLabel || meta.defaultBadgeText);
  const [waMessage, setWaMessage] = useState<string>('');
  const [badgeStyle, setBadgeStyle] = useState<LukisTandaBadgeStyle>(initialStyle);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const m = TANDA_LINK_META[linkType];
      setRawInput(initialRawInput);
      setLabel(initialLabel || m.defaultBadgeText);
      setWaMessage('');
      setBadgeStyle(initialStyle);
      setErrorMsg(null);
    }
  }, [isOpen, linkType, initialRawInput, initialLabel, initialStyle]);

  if (!isOpen) return null;

  const previewResult = renderTandaBadgeToDataUrl({
    type: linkType,
    label: label.trim() || meta.defaultBadgeText,
    style: badgeStyle,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = normalizeAndValidateTandaUrl(
      linkType,
      rawInput,
      linkType === 'whatsapp' ? waMessage : undefined
    );
    if (!validation.ok) {
      setErrorMsg(validation.error);
      return;
    }
    const finalLabel = label.trim() || meta.defaultBadgeText;
    const badge = renderTandaBadgeToDataUrl({
      type: linkType,
      label: finalLabel,
      style: badgeStyle,
    });
    onConfirmHyperlink({
      linkType,
      url: validation.url,
      rawInput: rawInput.trim(),
      label: finalLabel,
      style: badgeStyle,
      dataUrl: badge.dataUrl,
      width: badge.width,
      height: badge.height,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Pautan ${meta.label}`}
      onClick={onClose}
      className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-3"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] bg-[#ffffff] border-2 border-[#000000] rounded-2xl shadow-[0_20px_48px_rgba(15,28,48,0.28)] overflow-hidden text-[#000000]"
      >
        <div className="bg-[#E0F2FE] px-4 py-2.5 border-b-2 border-[#000000] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              style={{ backgroundColor: meta.brandBg, color: meta.brandFg }}
              className="w-7 h-7 rounded-lg border border-[#000000] flex items-center justify-center shrink-0"
            >
              <TandaLinkIconSvg type={linkType} className="w-4 h-4" />
            </span>
            <span className="text-sm font-bold truncate">
              {isEditing ? `Sunting Pautan ${meta.label}` : `Butang Hyperlink ${meta.label}`}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog pautan"
            className="w-7 h-7 rounded-lg bg-[#ffffff] border border-[#000000] hover:bg-[#0f1c30] hover:text-[#ffffff] flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          {/* Live Preview */}
          <div className="rounded-xl bg-[#F8FAFC] border border-[#000000]/25 p-3 flex flex-col items-center justify-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-600">
              Pratonton Butang pada Kad / Poster
            </span>
            <img
              src={previewResult.dataUrl}
              alt={`Pratonton ${meta.label}`}
              className="max-h-[58px] w-auto object-contain select-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-[#000000]">
              {meta.inputLabel}
            </label>
            <input
              type="text"
              value={rawInput}
              onChange={(e) => {
                setRawInput(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder={meta.inputPlaceholder}
              autoFocus
              className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#ffffff] border-2 border-[#000000] text-xs font-medium text-[#000000] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
            />
            <p className="text-[11px] text-slate-600">{meta.helperText}</p>
          </div>

          {linkType === 'whatsapp' && (
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#000000]">
                Mesej Automatik WhatsApp (Pilihan)
              </label>
              <input
                type="text"
                value={waMessage}
                onChange={(e) => setWaMessage(e.target.value)}
                placeholder="Contoh: Assalamualaikum, saya sahkan kehadiran majlis."
                className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#ffffff] border border-[#000000] text-xs text-[#000000] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
              />
            </div>
          )}

          {badgeStyle !== 'circle' && (
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#000000]">
                Teks Label Butang
              </label>
              <input
                type="text"
                maxLength={32}
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder={meta.defaultBadgeText}
                className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#ffffff] border border-[#000000] text-xs font-medium text-[#000000] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
              />
            </div>
          )}

          <div className="space-y-1">
            <span className="block text-xs font-bold text-[#000000]">Gaya Butang</span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'pill', name: 'Pil Berwarna' },
                  { id: 'circle', name: 'Bulat Ikon' },
                  { id: 'minimal', name: 'Minimal Putih' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBadgeStyle(opt.id)}
                  className={`min-h-[36px] px-2 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    badgeStyle === opt.id
                      ? 'bg-[#0f1c30] text-[#ffffff] border-2 border-[#000000]'
                      : 'bg-[#F8FAFC] text-[#000000] border-[#000000] hover:bg-[#DBEAFE]'
                  }`}
                >
                  {opt.name}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="px-3 py-2 rounded-xl bg-red-50 border border-red-400 text-xs font-semibold text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#000000]/15">
            <span className="text-[10px] text-slate-600 flex items-center gap-1">
              <ExternalLink className="w-3 h-3 shrink-0" />
              <span>Boleh diklik di kanvas & fail PDF</span>
            </span>
            <button
              type="submit"
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#0f1c30] hover:bg-[#1e293b] text-[#ffffff] border-2 border-[#000000] text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Check className="w-4 h-4" />
              <span>{isEditing ? 'Simpan Perubahan' : 'Masukkan ke Kanvas'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export function isSafeTandaHref(url?: string): boolean {
  if (!url) return false;
  const t = url.trim();
  return /^https?:\/\//i.test(t) || /^tel:\+?[0-9]{5,20}$/i.test(t);
}

export interface TandaHyperlinkInsertPayload {
  linkType: LukisTandaLinkType;
  url: string;
  rawInput: string;
  label: string;
  style: LukisTandaBadgeStyle;
  dataUrl: string;
  width: number;
  height: number;
  editingTargetId?: string;
}

interface TandaStudioModalsProps {
  isMenuOpen: boolean;
  onCloseMenu: () => void;
  editingHyperlink?: {
    targetId: string;
    linkType: LukisTandaLinkType;
    initialRawInput?: string;
    initialLabel?: string;
    initialStyle?: LukisTandaBadgeStyle;
  } | null;
  onCloseEditHyperlink?: () => void;
  onInsertSignature: (dataUrl: string, width: number, height: number) => void;
  onInsertHyperlink: (payload: TandaHyperlinkInsertPayload) => void;
}

export const TandaStudioModals: React.FC<TandaStudioModalsProps> = ({
  isMenuOpen,
  onCloseMenu,
  editingHyperlink = null,
  onCloseEditHyperlink,
  onInsertSignature,
  onInsertHyperlink,
}) => {
  const [isSignatureOpen, setIsSignatureOpen] = useState<boolean>(false);
  const [creatingLinkType, setCreatingLinkType] =
    useState<LukisTandaLinkType | null>(null);

  const activeLinkType = editingHyperlink?.linkType || creatingLinkType;
  const isHyperlinkOpen = Boolean(editingHyperlink || creatingLinkType);

  return (
    <>
      {isMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu Tanda (Tandatangan dan Pautan)"
          onClick={onCloseMenu}
          className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-3"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] bg-[#ffffff] border-2 border-[#000000] rounded-2xl shadow-[0_20px_48px_rgba(15,28,48,0.28)] overflow-hidden text-[#000000]"
          >
            <div className="bg-[#E0F2FE] px-4 py-2.5 border-b-2 border-[#000000] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <PenTool className="w-4 h-4 text-[#000000] shrink-0" />
                <span className="text-sm font-bold truncate">
                  Tanda · Tandatangan &amp; Pautan
                </span>
              </div>
              <button
                type="button"
                onClick={onCloseMenu}
                aria-label="Tutup menu Tanda"
                className="w-7 h-7 rounded-lg bg-[#ffffff] border border-[#000000] hover:bg-[#0f1c30] hover:text-[#ffffff] flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 space-y-3">
              {/* Primary Signature Action */}
              <button
                type="button"
                onClick={() => {
                  onCloseMenu();
                  setIsSignatureOpen(true);
                }}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0f1c30] hover:bg-[#1e293b] text-[#ffffff] border-2 border-[#000000] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
              >
                <PenTool className="w-4 h-4 shrink-0" />
                <span>Tandatangan (Signature)</span>
              </button>

              {/* 6 Interactive Hyperlink Actions */}
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-[#000000]/75">
                  Pautan Interaktif (Kad Jemputan / Poster / Dokumen):
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {TANDA_LINK_ORDER.map((linkId) => {
                    const cfg = TANDA_LINK_META[linkId];
                    return (
                      <button
                        key={linkId}
                        type="button"
                        onClick={() => {
                          onCloseMenu();
                          setCreatingLinkType(linkId);
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#DBEAFE] text-[#000000] border border-[#000000] text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors text-left"
                      >
                        <span
                          style={{
                            backgroundColor: cfg.brandBg,
                            color: cfg.brandFg,
                          }}
                          className="w-7 h-7 rounded-lg border border-[#000000]/25 flex items-center justify-center shrink-0"
                        >
                          <TandaLinkIconSvg type={linkId} className="w-4 h-4" />
                        </span>
                        <span className="truncate">{cfg.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <LukisSignatureModal
        isOpen={isSignatureOpen}
        onClose={() => setIsSignatureOpen(false)}
        onConfirmSignature={(dataUrl, width, height) => {
          setIsSignatureOpen(false);
          onInsertSignature(dataUrl, width, height);
        }}
      />

      <LukisHyperlinkModal
        isOpen={isHyperlinkOpen}
        linkType={activeLinkType || 'waze'}
        initialRawInput={editingHyperlink?.initialRawInput}
        initialLabel={editingHyperlink?.initialLabel}
        initialStyle={editingHyperlink?.initialStyle}
        isEditing={Boolean(editingHyperlink)}
        onClose={() => {
          setCreatingLinkType(null);
          if (editingHyperlink && onCloseEditHyperlink) {
            onCloseEditHyperlink();
          }
        }}
        onConfirmHyperlink={(payload) => {
          const targetId = editingHyperlink?.targetId;
          setCreatingLinkType(null);
          if (editingHyperlink && onCloseEditHyperlink) {
            onCloseEditHyperlink();
          }
          onInsertHyperlink({
            ...payload,
            editingTargetId: targetId,
          });
        }}
      />
    </>
  );
};

