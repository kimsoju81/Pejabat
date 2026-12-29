import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, Move, Pencil, RotateCw, Trash2, X } from 'lucide-react';
import { LayerLarasAdjustments, LukisBlendMode } from '../types/pejabat';
import {
  LayerLarasDomWrapper,
  blendModeToCssMixBlend,
} from '../utils/layerLarasStyle';

export type TextArtCategoryId =
  | 'all'
  | '3d'
  | 'lengkung'
  | 'neon'
  | 'pelangi'
  | 'menegak';

export const TEXTART_CATEGORIES: Array<{ id: TextArtCategoryId; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: '3d', label: '3D & Metalik' },
  { id: 'lengkung', label: 'Lengkung & Ombak' },
  { id: 'neon', label: 'Neon & Glow' },
  { id: 'pelangi', label: 'Pelangi & Cerun' },
  { id: 'menegak', label: 'Menegak' },
];

export interface TextArtPresetMeta {
  id: string;
  row: number;
  col: number;
  label: string;
  categories: Array<Exclude<TextArtCategoryId, 'all'>>;
}

export const TEXTART_PRESETS: TextArtPresetMeta[] = [
  // Row 1
  { id: 'r1c1', row: 1, col: 1, label: 'Perak Metalik 3D Condong', categories: ['3d'] },
  { id: 'r1c2', row: 1, col: 2, label: 'Emas Bevel 3D Condong', categories: ['3d'] },
  { id: 'r1c3', row: 1, col: 3, label: 'Pelangi Melengkung Atas', categories: ['lengkung', 'pelangi'] },
  { id: 'r1c4', row: 1, col: 4, label: 'Oren Tebal Ekstrusi 3D', categories: ['3d'] },
  { id: 'r1c5', row: 1, col: 5, label: 'Hitam Melengkung Klasik', categories: ['lengkung'] },
  { id: 'r1c6', row: 1, col: 6, label: 'Teks Susun Menegak', categories: ['menegak'] },
  // Row 2
  { id: 'r2c1', row: 2, col: 1, label: 'Garis Putih Bayang Lembut', categories: ['neon', '3d'] },
  { id: 'r2c2', row: 2, col: 2, label: 'Dwiwarna Biru-Emas Garis', categories: ['pelangi', '3d'] },
  { id: 'r2c3', row: 2, col: 3, label: 'Ombak Biru Diraja', categories: ['lengkung'] },
  { id: 'r2c4', row: 2, col: 4, label: 'Neon Merah Jambu Bercahaya', categories: ['neon'] },
  { id: 'r2c5', row: 2, col: 5, label: 'Merah Tebal Bayang Hitam 3D', categories: ['3d'] },
  { id: 'r2c6', row: 2, col: 6, label: 'Blok Susun Padat', categories: ['menegak'] },
  // Row 3
  { id: 'r3c1', row: 3, col: 1, label: 'Kuning Cerah Garis Gelap', categories: ['3d'] },
  { id: 'r3c2', row: 3, col: 2, label: 'Neon Ungu Condong', categories: ['neon'] },
  { id: 'r3c3', row: 3, col: 3, label: 'Cahaya Hijau Lembut', categories: ['neon'] },
  { id: 'r3c4', row: 3, col: 4, label: 'Cerun Pelangi Bevel', categories: ['pelangi', '3d'] },
  { id: 'r3c5', row: 3, col: 5, label: 'Biru Teal Bayang 3D', categories: ['3d'] },
  { id: 'r3c6', row: 3, col: 6, label: 'Menegak Tinggi Mampat', categories: ['menegak'] },
  // Row 4
  { id: 'r4c1', row: 4, col: 1, label: 'Gangsa Metalik Berkilat', categories: ['3d'] },
  { id: 'r4c2', row: 4, col: 2, label: 'Jalur Pelangi Menegak', categories: ['pelangi'] },
  { id: 'r4c3', row: 4, col: 3, label: 'Blok Emas Condong 3D', categories: ['3d'] },
  { id: 'r4c4', row: 4, col: 4, label: 'Sian Terang Ekstrusi 3D', categories: ['3d', 'neon', 'lengkung'] },
  { id: 'r4c5', row: 4, col: 5, label: 'Kuning Limau Bertekstur', categories: ['3d', 'neon'] },
  { id: 'r4c6', row: 4, col: 6, label: 'Berus Pelangi Pepenjuru', categories: ['pelangi'] },
  // Row 5
  { id: 'r5c1', row: 5, col: 1, label: 'Garis Perak Krom Condong', categories: ['3d'] },
  { id: 'r5c2', row: 5, col: 2, label: 'Hijau Rimba Tebal', categories: ['3d'] },
  { id: 'r5c3', row: 5, col: 3, label: 'Kelabu Perspektif Melengkung', categories: ['lengkung'] },
  { id: 'r5c4', row: 5, col: 4, label: 'Blok Oren-Merah Condong 3D', categories: ['3d', 'pelangi'] },
  { id: 'r5c5', row: 5, col: 5, label: 'Batu Karang Garis Bayang', categories: ['3d'] },
  { id: 'r5c6', row: 5, col: 6, label: 'Berus Ungu-Oren Bercahaya', categories: ['neon', 'pelangi'] },
];

interface TextArtSvgProps {
  presetId: string;
  text: string;
  className?: string;
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  opacityPct?: number;
}

export const TextArtSvg: React.FC<TextArtSvgProps> = ({
  presetId,
  text,
  className = 'w-full h-full',
  fillColor,
  strokeColor,
  strokeWidth,
  opacityPct = 0,
}) => {
  const uid = useId().replace(/:/g, '');
  const display = (text || 'Tajuk Anda').trim() || 'Tajuk Anda';
  const charLen = display.length;
  // Adaptive font size so longer phrases still look balanced in fixed 300x120 viewBox
  const baseFontSize =
    charLen <= 8
      ? 54
      : charLen <= 12
      ? 43
      : charLen <= 16
      ? 35
      : charLen <= 22
      ? 28
      : 22;

  const isVertical =
    presetId === 'r1c6' ||
    presetId === 'r2c6' ||
    presetId === 'r3c6';

  if (isVertical) {
    const compactChars = Array.from(display.replace(/\s+/g, ' ').slice(0, 10));
    const count = Math.max(1, compactChars.length);
    const viewH = Math.max(140, Math.min(260, count * 28 + 16));
    const stepY = (viewH - 20) / count;
    const vFontSize = Math.min(30, Math.max(20, stepY * 0.96));

    const opacityStyle = Math.max(0, Math.min(1, 1 - (opacityPct ?? 0) / 100));
    const overrideCss = [
      fillColor !== undefined
        ? `fill: ${fillColor === '' || fillColor === 'none' ? 'transparent' : fillColor} !important;`
        : '',
      strokeColor !== undefined
        ? `stroke: ${strokeColor === '' || strokeColor === 'none' ? 'transparent' : strokeColor} !important;`
        : '',
      strokeWidth !== undefined
        ? `stroke-width: ${strokeWidth}px !important; paint-order: stroke;`
        : '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <svg
        viewBox={`0 0 110 ${viewH}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ opacity: opacityStyle }}
        className={`ta-${uid} ${className}`}
        aria-label={display}
      >
        <defs>
          {overrideCss && <style>{`.ta-${uid} text { ${overrideCss} }`}</style>}
          <filter id={`vsh-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="1.8" dy="1.8" stdDeviation="1" floodColor="#1E293B" floodOpacity="0.6" />
          </filter>
        </defs>
        {compactChars.map((ch, idx) => {
          const yPos = 10 + idx * stepY + stepY * 0.72;
          if (presetId === 'r1c6') {
            return (
              <text
                key={idx}
                x="55"
                y={yPos}
                textAnchor="middle"
                fontFamily="Arial Black, Impact, sans-serif"
                fontWeight="900"
                fontSize={vFontSize}
                fill="#111827"
                filter={`url(#vsh-${uid})`}
              >
                {ch}
              </text>
            );
          }
          if (presetId === 'r2c6') {
            return (
              <g key={idx}>
                <text
                  x="57.5"
                  y={yPos + 2.2}
                  textAnchor="middle"
                  fontFamily="Impact, Arial Black, sans-serif"
                  fontWeight="900"
                  fontSize={vFontSize * 1.06}
                  fill="#94A3B8"
                >
                  {ch}
                </text>
                <text
                  x="55"
                  y={yPos}
                  textAnchor="middle"
                  fontFamily="Impact, Arial Black, sans-serif"
                  fontWeight="900"
                  fontSize={vFontSize * 1.06}
                  fill="#0A0A0A"
                  stroke="#FFFFFF"
                  strokeWidth="0.7"
                >
                  {ch}
                </text>
              </g>
            );
          }
          // r3c6 tall condensed vertical
          return (
            <text
              key={idx}
              x="55"
              y={yPos}
              textAnchor="middle"
              fontFamily="Times New Roman, Georgia, serif"
              fontWeight="900"
              fontSize={vFontSize * 1.05}
              fill="#0F172A"
              transform={`translate(55, ${yPos}) scale(0.88, 1.18) translate(-55, ${-yPos})`}
            >
              {ch}
            </text>
          );
        })}
      </svg>
    );
  }

  // Brush accent presets (r4c6 & r5c6) include expressive background brush strokes behind crisp retro lettering
  const hasBrushBackdrop = presetId === 'r4c6' || presetId === 'r5c6';

  // Arch / Wave SVG Path strings inside 300x120 viewBox
  const archPathId = `arch-${uid}`;
  const wavePathId = `wave-${uid}`;
  const isArchUp =
    presetId === 'r1c3' || presetId === 'r1c5' || presetId === 'r5c3';
  const isWave = presetId === 'r2c3' || presetId === 'r4c4';

  const getExtrusionLayers = (
    steps: number,
    dx: number,
    dy: number,
    color: string,
    skew = ''
  ) =>
    Array.from({ length: steps }, (_, i) => {
      const k = steps - i;
      return (
        <text
          key={`ext-${k}`}
          x={150 + k * dx}
          y={76 + k * dy}
          textAnchor="middle"
          fontFamily="Impact, Arial Black, sans-serif"
          fontWeight="900"
          fontSize={baseFontSize}
          fill={color}
          stroke={color}
          strokeWidth="1.5"
          transform={skew || undefined}
        >
          {display}
        </text>
      );
    });

  const opacityStyle = Math.max(0, Math.min(1, 1 - (opacityPct ?? 0) / 100));
  const overrideCss = [
    fillColor !== undefined
      ? `fill: ${fillColor === '' || fillColor === 'none' ? 'transparent' : fillColor} !important;`
      : '',
    strokeColor !== undefined
      ? `stroke: ${strokeColor === '' || strokeColor === 'none' ? 'transparent' : strokeColor} !important;`
      : '',
    strokeWidth !== undefined
      ? `stroke-width: ${strokeWidth}px !important; paint-order: stroke;`
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <svg
      viewBox="0 0 300 120"
      preserveAspectRatio="none"
      style={{ opacity: opacityStyle }}
      className={`ta-${uid} ${className}`}
      aria-label={display}
    >
      <defs>
        {overrideCss && <style>{`.ta-${uid} text { ${overrideCss} }`}</style>}
        <path id={archPathId} d="M 18,96 Q 150,24 282,96" fill="none" />
        <path
          id={wavePathId}
          d="M 16,74 Q 82,42 150,74 T 284,74"
          fill="none"
        />

        {/* Gradients */}
        <linearGradient id={`silver-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="38%" stopColor="#D1D5DB" />
          <stop offset="52%" stopColor="#6B7280" />
          <stop offset="72%" stopColor="#E5E7EB" />
          <stop offset="100%" stopColor="#4B5563" />
        </linearGradient>

        <linearGradient id={`gold-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="35%" stopColor="#FACC15" />
          <stop offset="65%" stopColor="#CA8A04" />
          <stop offset="100%" stopColor="#713F12" />
        </linearGradient>

        <linearGradient id={`rainbow-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="22%" stopColor="#F59E0B" />
          <stop offset="45%" stopColor="#22C55E" />
          <stop offset="68%" stopColor="#06B6D4" />
          <stop offset="85%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#9333EA" />
        </linearGradient>

        <linearGradient id={`rainbow-diag-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="25%" stopColor="#FACC15" />
          <stop offset="50%" stopColor="#16A34A" />
          <stop offset="75%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>

        <linearGradient id={`orange-gold-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="45%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>

        <linearGradient id={`blue-gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="54%" stopColor="#2563EB" />
          <stop offset="56%" stopColor="#C27838" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>

        <linearGradient id={`bronze-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFEDD5" />
          <stop offset="40%" stopColor="#D97706" />
          <stop offset="72%" stopColor="#78350F" />
          <stop offset="100%" stopColor="#FED7AA" />
        </linearGradient>

        <linearGradient id={`cyan-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="40%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>

        <linearGradient id={`coral-split-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="48%" stopColor="#F8FAFC" />
          <stop offset="54%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#BE123C" />
        </linearGradient>

        <linearGradient id={`purple-orange-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6D28D9" />
          <stop offset="45%" stopColor="#C026D3" />
          <stop offset="75%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#FACC15" />
        </linearGradient>

        <linearGradient id={`lime-tex-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ECFCCB" />
          <stop offset="35%" stopColor="#BEF264" />
          <stop offset="70%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#84CC16" />
        </linearGradient>

        <pattern
          id={`vstripes-${uid}`}
          width="18"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <rect width="6" height="12" fill="#EF4444" />
          <rect x="6" width="6" height="12" fill="#FACC15" />
          <rect x="12" width="6" height="12" fill="#3B82F6" />
          <rect x="3" y="4" width="12" height="4" fill="#22C55E" opacity="0.5" />
        </pattern>

        <pattern
          id={`speckle-${uid}`}
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
        >
          <rect width="10" height="10" fill={`url(#lime-tex-${uid})`} />
          <circle cx="2" cy="2" r="1.1" fill="#65A30D" opacity="0.45" />
          <circle cx="7" cy="6" r="1.3" fill="#CA8A04" opacity="0.4" />
          <circle cx="4" cy="9" r="0.9" fill="#FFFFFF" opacity="0.6" />
        </pattern>

        {/* Filters */}
        <filter id={`drop-soft-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="3" dy="3" stdDeviation="1.8" floodColor="#1E293B" floodOpacity="0.6" />
        </filter>
        <filter id={`pink-glow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="4.5" floodColor="#EC4899" floodOpacity="0.95" />
          <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="#F472B6" floodOpacity="0.95" />
        </filter>
        <filter id={`purple-glow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#A855F7" floodOpacity="0.95" />
          <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodColor="#581C87" floodOpacity="0.85" />
        </filter>
        <filter id={`green-glow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#22C55E" floodOpacity="0.95" />
          <feDropShadow dx="0" dy="0" stdDeviation="1.8" floodColor="#15803D" floodOpacity="0.85" />
        </filter>
      </defs>

      {/* Preset Specific Rendering */}
      {presetId === 'r1c1' && (
        <g transform="translate(150,65) skewY(-8) translate(-150,-65)">
          {getExtrusionLayers(7, -1.3, 1.1, '#475569')}
          <text
            x="150"
            y="76"
            textAnchor="middle"
            fontFamily="Impact, Arial Black, sans-serif"
            fontWeight="900"
            fontSize={baseFontSize}
            fill={`url(#silver-${uid})`}
            stroke="#1F2937"
            strokeWidth="1.4"
          >
            {display}
          </text>
        </g>
      )}

      {presetId === 'r1c2' && (
        <g transform="translate(150,65) skewY(-9) translate(-150,-65)">
          {getExtrusionLayers(7, 1.1, 1.3, '#713F12')}
          <text
            x="150"
            y="76"
            textAnchor="middle"
            fontFamily="Impact, Arial Black, sans-serif"
            fontWeight="900"
            fontSize={baseFontSize}
            fill={`url(#gold-${uid})`}
            stroke="#422006"
            strokeWidth="1.3"
          >
            {display}
          </text>
        </g>
      )}

      {isArchUp && presetId === 'r1c3' && (
        <g>
          <text
            fontFamily="Impact, Arial Black, sans-serif"
            fontWeight="900"
            fontSize={Math.round(baseFontSize * 0.9)}
            fill={`url(#rainbow-${uid})`}
            stroke="#0F172A"
            strokeWidth="1.2"
            filter={`url(#drop-soft-${uid})`}
          >
            <textPath href={`#${archPathId}`} startOffset="50%" textAnchor="middle">
              {display}
            </textPath>
          </text>
        </g>
      )}

      {presetId === 'r1c4' && (
        <g transform="translate(150,65) skewY(-6) translate(-150,-65)">
          {getExtrusionLayers(6, -1.1, 1.2, '#9A3412')}
          <text
            x="150"
            y="76"
            textAnchor="middle"
            fontFamily="Impact, Arial Black, sans-serif"
            fontWeight="900"
            fontSize={baseFontSize}
            fill={`url(#orange-gold-${uid})`}
            stroke="#7C2D12"
            strokeWidth="1.3"
          >
            {display}
          </text>
        </g>
      )}

      {isArchUp && presetId === 'r1c5' && (
        <text
          fontFamily="Arial Black, Impact, sans-serif"
          fontWeight="900"
          fontSize={Math.round(baseFontSize * 0.92)}
          fill="#0A0A0A"
        >
          <textPath href={`#${archPathId}`} startOffset="50%" textAnchor="middle">
            {display}
          </textPath>
        </text>
      )}

      {presetId === 'r2c1' && (
        <text
          x="150"
          y="76"
          textAnchor="middle"
          fontFamily="Arial Black, sans-serif"
          fontWeight="900"
          fontSize={baseFontSize}
          fill="#FFFFFF"
          stroke="#1E293B"
          strokeWidth="2.4"
          paintOrder="stroke"
          filter={`url(#drop-soft-${uid})`}
        >
          {display}
        </text>
      )}

      {presetId === 'r2c2' && (
        <text
          x="150"
          y="76"
          textAnchor="middle"
          fontFamily="Arial Black, sans-serif"
          fontWeight="900"
          fontSize={baseFontSize}
          fill={`url(#blue-gold-${uid})`}
          stroke="#0F172A"
          strokeWidth="1.8"
          paintOrder="stroke"
          filter={`url(#drop-soft-${uid})`}
        >
          {display}
        </text>
      )}

      {isWave && presetId === 'r2c3' && (
        <text
          fontFamily="Arial Black, Impact, sans-serif"
          fontWeight="900"
          fontSize={Math.round(baseFontSize * 0.94)}
          fill="#1D4ED8"
          stroke="#0F172A"
          strokeWidth="0.9"
          filter={`url(#drop-soft-${uid})`}
        >
          <textPath href={`#${wavePathId}`} startOffset="50%" textAnchor="middle">
            {display}
          </textPath>
        </text>
      )}

      {presetId === 'r2c4' && (
        <text
          x="150"
          y="76"
          textAnchor="middle"
          fontFamily="Arial Black, sans-serif"
          fontWeight="900"
          fontSize={baseFontSize}
          fill="#FDF2F8"
          stroke="#DB2777"
          strokeWidth="2.2"
          paintOrder="stroke"
          filter={`url(#pink-glow-${uid})`}
        >
          {display}
        </text>
      )}

      {presetId === 'r2c5' && (
        <g>
          {getExtrusionLayers(5, -1, 1.1, '#0A0A0A')}
          <text
            x="150"
            y="76"
            textAnchor="middle"
            fontFamily="Impact, Arial Black, sans-serif"
            fontWeight="900"
            fontSize={baseFontSize}
            fill="#DC2626"
            stroke="#0A0A0A"
            strokeWidth="2.2"
            paintOrder="stroke"
          >
            {display}
          </text>
        </g>
      )}

      {presetId === 'r3c1' && (
        <text
          x="150"
          y="76"
          textAnchor="middle"
          fontFamily="Arial Black, sans-serif"
          fontWeight="900"
          fontSize={baseFontSize}
          fill="#FACC15"
          stroke="#1E293B"
          strokeWidth="2.2"
          paintOrder="stroke"
          filter={`url(#drop-soft-${uid})`}
        >
          {display}
        </text>
      )}

      {presetId === 'r3c2' && (
        <g transform="translate(150,65) rotate(-6) translate(-150,-65)">
          <text
            x="150"
            y="76"
            textAnchor="middle"
            fontFamily="Impact, Arial Black, sans-serif"
            fontWeight="900"
            fontSize={baseFontSize}
            fill="#7E22CE"
            stroke="#F5D0FE"
            strokeWidth="1.5"
            filter={`url(#purple-glow-${uid})`}
          >
            {display}
          </text>
        </g>
      )}

      {presetId === 'r3c3' && (
        <text
          x="150"
          y="76"
          textAnchor="middle"
          fontFamily="Arial Black, sans-serif"
          fontWeight="900"
          fontSize={baseFontSize}
          fill="#ECFDF5"
          stroke="#15803D"
          strokeWidth="2.2"
          paintOrder="stroke"
          filter={`url(#green-glow-${uid})`}
        >
          {display}
        </text>
      )}

      {presetId === 'r3c4' && (
        <g>
          <text
            x="152"
            y="78"
            textAnchor="middle"
            fontFamily="Arial Black, sans-serif"
            fontWeight="900"
            fontSize={baseFontSize}
            fill="#0F172A"
            opacity="0.45"
          >
            {display}
          </text>
          <text
            x="150"
            y="76"
            textAnchor="middle"
            fontFamily="Arial Black, sans-serif"
            fontWeight="900"
            fontSize={baseFontSize}
            fill={`url(#rainbow-${uid})`}
            stroke="#0F172A"
            strokeWidth="1.6"
            paintOrder="stroke"
            filter={`url(#drop-soft-${uid})`}
          >
            {display}
          </text>
        </g>
      )}

      {presetId === 'r3c5' && (
        <g>
          {getExtrusionLayers(4, 1.1, 1.1, '#0F172A')}
          <text
            x="150"
            y="76"
            textAnchor="middle"
            fontFamily="Arial Black, sans-serif"
            fontWeight="900"
            fontSize={baseFontSize}
            fill="#3B7A8C"
            stroke="#0F172A"
            strokeWidth="1.8"
            paintOrder="stroke"
          >
            {display}
          </text>
        </g>
      )}

      {presetId === 'r4c1' && (
        <text
          x="150"
          y="76"
          textAnchor="middle"
          fontFamily="Georgia, Times New Roman, serif"
          fontWeight="900"
          fontSize={baseFontSize}
          fill={`url(#bronze-${uid})`}
          stroke="#431407"
          strokeWidth="1.6"
          paintOrder="stroke"
          filter={`url(#drop-soft-${uid})`}
        >
          {display}
        </text>
      )}

      {presetId === 'r4c2' && (
        <g>
          {getExtrusionLayers(3, 1, 1.2, '#1E293B')}
          <text
            x="150"
            y="76"
            textAnchor="middle"
            fontFamily="Impact, Arial Black, sans-serif"
            fontWeight="900"
            fontSize={baseFontSize}
            fill={`url(#vstripes-${uid})`}
            stroke="#0A0A0A"
            strokeWidth="2"
            paintOrder="stroke"
          >
            {display}
          </text>
        </g>
      )}

      {presetId === 'r4c3' && (
        <g transform="translate(150,65) skewX(-10) translate(-150,-65)">
          {getExtrusionLayers(5, 1, 1.2, '#78350F')}
          <text
            x="150"
            y="76"
            textAnchor="middle"
            fontFamily="Impact, Arial Black, sans-serif"
            fontWeight="900"
            fontSize={baseFontSize}
            fill={`url(#gold-${uid})`}
            stroke="#451A03"
            strokeWidth="1.5"
            paintOrder="stroke"
          >
            {display}
          </text>
        </g>
      )}

      {isWave && presetId === 'r4c4' && (
        <g>
          <text
            fontFamily="Impact, Arial Black, sans-serif"
            fontWeight="900"
            fontSize={Math.round(baseFontSize * 0.94)}
            fill="#1E3A8A"
            stroke="#1E3A8A"
            strokeWidth="3.5"
            transform="translate(3, 4)"
          >
            <textPath href={`#${wavePathId}`} startOffset="50%" textAnchor="middle">
              {display}
            </textPath>
          </text>
          <text
            fontFamily="Impact, Arial Black, sans-serif"
            fontWeight="900"
            fontSize={Math.round(baseFontSize * 0.94)}
            fill={`url(#cyan-${uid})`}
            stroke="#0369A1"
            strokeWidth="1.2"
          >
            <textPath href={`#${wavePathId}`} startOffset="50%" textAnchor="middle">
              {display}
            </textPath>
          </text>
        </g>
      )}

      {presetId === 'r4c5' && (
        <text
          x="150"
          y="76"
          textAnchor="middle"
          fontFamily="Impact, Arial Black, sans-serif"
          fontWeight="900"
          fontSize={baseFontSize}
          fill={`url(#speckle-${uid})`}
          stroke="#365314"
          strokeWidth="1.8"
          paintOrder="stroke"
          filter={`url(#drop-soft-${uid})`}
        >
          {display}
        </text>
      )}

      {hasBrushBackdrop && presetId === 'r4c6' && (
        <g>
          <g transform="rotate(-12 150 60)">
            <rect
              x="28"
              y="32"
              width="244"
              height="56"
              rx="18"
              fill={`url(#rainbow-diag-${uid})`}
              opacity="0.22"
            />
            <path
              d="M 26,64 Q 150,40 274,56"
              stroke={`url(#rainbow-diag-${uid})`}
              strokeWidth="16"
              strokeLinecap="round"
              opacity="0.28"
              fill="none"
            />
          </g>
          <text
            x="150"
            y="76"
            textAnchor="middle"
            fontFamily="Trebuchet MS, Arial Black, sans-serif"
            fontStyle="italic"
            fontWeight="900"
            fontSize={baseFontSize}
            fill={`url(#rainbow-diag-${uid})`}
            stroke="#0F172A"
            strokeWidth="1.6"
            paintOrder="stroke"
            filter={`url(#drop-soft-${uid})`}
          >
            {display}
          </text>
        </g>
      )}

      {presetId === 'r5c1' && (
        <g transform="translate(150,65) skewX(-8) translate(-150,-65)">
          <text
            x="150"
            y="76"
            textAnchor="middle"
            fontFamily="Arial Black, sans-serif"
            fontWeight="900"
            fontSize={baseFontSize}
            fill={`url(#silver-${uid})`}
            stroke="#0F172A"
            strokeWidth="1.8"
            paintOrder="stroke"
            filter={`url(#drop-soft-${uid})`}
          >
            {display}
          </text>
        </g>
      )}

      {presetId === 'r5c2' && (
        <text
          x="150"
          y="76"
          textAnchor="middle"
          fontFamily="Arial Black, sans-serif"
          fontWeight="900"
          fontSize={baseFontSize}
          fill="#14532D"
          stroke="#052E16"
          strokeWidth="1.4"
          filter={`url(#drop-soft-${uid})`}
        >
          {display}
        </text>
      )}

      {isArchUp && presetId === 'r5c3' && (
        <g>
          <text
            fontFamily="Impact, Arial Black, sans-serif"
            fontWeight="900"
            fontSize={Math.round(baseFontSize * 0.92)}
            fill="#94A3B8"
            stroke="#0F172A"
            strokeWidth="1.8"
            paintOrder="stroke"
            filter={`url(#drop-soft-${uid})`}
          >
            <textPath href={`#${archPathId}`} startOffset="50%" textAnchor="middle">
              {display}
            </textPath>
          </text>
        </g>
      )}

      {presetId === 'r5c4' && (
        <g transform="translate(150,65) skewY(-8) translate(-150,-65)">
          {getExtrusionLayers(8, -1.2, 1.3, '#C2410C')}
          <text
            x="150"
            y="76"
            textAnchor="middle"
            fontFamily="Impact, Arial Black, sans-serif"
            fontWeight="900"
            fontSize={baseFontSize}
            fill={`url(#orange-gold-${uid})`}
            stroke="#7C2D12"
            strokeWidth="1.5"
            paintOrder="stroke"
          >
            {display}
          </text>
        </g>
      )}

      {presetId === 'r5c5' && (
        <text
          x="150"
          y="76"
          textAnchor="middle"
          fontFamily="Arial Black, sans-serif"
          fontWeight="900"
          fontSize={baseFontSize}
          fill={`url(#coral-split-${uid})`}
          stroke="#1E293B"
          strokeWidth="1.8"
          paintOrder="stroke"
          filter={`url(#drop-soft-${uid})`}
        >
          {display}
        </text>
      )}

      {hasBrushBackdrop && presetId === 'r5c6' && (
        <g>
          <g transform="rotate(-10 150 60)">
            <path
              d="M 28,68 Q 140,36 272,54"
              stroke={`url(#purple-orange-${uid})`}
              strokeWidth="22"
              strokeLinecap="round"
              opacity="0.25"
              fill="none"
            />
          </g>
          <text
            x="150"
            y="76"
            textAnchor="middle"
            fontFamily="Trebuchet MS, Arial Black, sans-serif"
            fontStyle="italic"
            fontWeight="900"
            fontSize={baseFontSize}
            fill={`url(#purple-orange-${uid})`}
            stroke="#1E1B4B"
            strokeWidth="1.6"
            paintOrder="stroke"
            filter={`url(#drop-soft-${uid})`}
          >
            {display}
          </text>
        </g>
      )}
    </svg>
  );
};

interface TextArtStudioModalProps {
  isOpen: boolean;
  initialPresetId?: string;
  initialText?: string;
  onApply: (presetId: string) => void;
  onApplyWithText?: (presetId: string, customText: string, svgDataUrl: string) => void;
  onClose: () => void;
}

export const TextArtStudioModal: React.FC<TextArtStudioModalProps> = ({
  isOpen,
  initialPresetId = 'r1c1',
  initialText = 'Tajuk Anda',
  onApply,
  onApplyWithText,
  onClose,
}) => {
  const [selectedPreset, setSelectedPreset] = useState<string>(initialPresetId);
  const [customText, setCustomText] = useState<string>(initialText || 'Tajuk Anda');
  const [activeCategory, setActiveCategory] = useState<TextArtCategoryId>('all');
  const gridContainerRef = useRef<HTMLDivElement | null>(null);
  const hiddenSelectedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedPreset(initialPresetId || 'r1c1');
      setCustomText(initialText || 'Tajuk Anda');
      setActiveCategory('all');
    }
  }, [isOpen, initialPresetId, initialText]);

  if (!isOpen) return null;

  const filteredPresets =
    activeCategory === 'all'
      ? TEXTART_PRESETS
      : TEXTART_PRESETS.filter((p) => p.categories.includes(activeCategory));

  const isSelectedVisible = filteredPresets.some((p) => p.id === selectedPreset);

  const selectedPresetMeta = TEXTART_PRESETS.find((p) => p.id === selectedPreset);
  const previewText = (customText || 'Tajuk Anda').trim() || 'Tajuk Anda';

  const buildPresetSvgDataUrl = (presetId: string, textVal: string): string => {
    const cleanText = (textVal || 'Tajuk Anda').trim() || 'Tajuk Anda';
    const svgEl =
      (gridContainerRef.current?.querySelector(
        `[data-preset-id="${presetId}"] svg`
      ) as SVGSVGElement | null) ||
      (hiddenSelectedRef.current?.querySelector('svg') as SVGSVGElement | null);
    if (svgEl) {
      const clone = svgEl.cloneNode(true) as SVGSVGElement;
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', '600');
      clone.setAttribute('height', '240');
      const serialized = new XMLSerializer().serializeToString(clone);
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
    }
    const fallbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 120" width="600" height="240"><text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="Impact, Arial Black, sans-serif" font-weight="900" font-size="44" fill="#7C3AED" stroke="#FFFFFF" stroke-width="2">${cleanText
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(fallbackSvg)}`;
  };

  const handleConfirmPreset = (presetId: string) => {
    const cleanText = (customText || 'Tajuk Anda').trim() || 'Tajuk Anda';
    if (onApplyWithText) {
      const svgUrl = buildPresetSvgDataUrl(presetId, cleanText);
      onApplyWithText(presetId, cleanText, svgUrl);
    }
    onApply(presetId);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="TextArt Studio"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] sm:max-w-[560px] rounded-[24px] overflow-hidden bg-white border border-[#d8b4fe] shadow-[0_24px_60px_rgba(88,28,135,0.25)] flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar — Lukis Purple Theme */}
        <div className="bg-gradient-to-r from-[#581C87] via-[#7C3AED] to-[#9333EA] text-white px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white text-[#6D28D9] font-black text-xs shadow-xs shrink-0">
              TA
            </span>
            <h3 className="text-sm sm:text-base font-extrabold tracking-tight truncate">
              TextArt Studio
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup TextArt Studio"
            className="w-8 h-8 rounded-xl bg-white/15 text-white border border-white/30 flex items-center justify-center hover:bg-white hover:text-[#581C87] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top Input + Category Pill Tabs (Fixed) */}
        <div className="p-3.5 pb-2.5 bg-white border-b border-[#e9d5ff] space-y-2.5 shrink-0">
          <div className="flex items-center gap-2 rounded-xl bg-[#faf5ff] px-3 py-2 border border-[#e2d9f3] focus-within:border-[#7C3AED] focus-within:ring-2 focus-within:ring-[#7C3AED]/15 transition-all">
            <label
              htmlFor="textart-studio-input"
              className="text-xs font-extrabold text-[#581C87] shrink-0 flex items-center gap-1.5"
            >
              <Pencil className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Teks Anda</span>
            </label>
            <span className="w-px h-4 bg-[#d8b4fe] shrink-0" aria-hidden="true" />
            <input
              id="textart-studio-input"
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Taip teks di sini..."
              className="flex-1 min-w-0 bg-transparent text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          {/* Horizontal Pill Category Tabs */}
          <div
            role="tablist"
            aria-label="Kategori Gaya TextArt"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
          >
            {TEXTART_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#7C3AED] text-white border-[#7C3AED] shadow-xs'
                      : 'bg-[#faf5ff] text-[#6B21A8] border-[#e2d9f3] hover:bg-[#f3e8ff] hover:border-[#c084fc]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable 3-Column Uniform Card Grid */}
        <div className="p-3.5 flex-1 overflow-y-auto bg-[#faf5ff]/60 min-h-0">
          <div
            ref={gridContainerRef}
            className="grid grid-cols-3 gap-2.5"
          >
            {filteredPresets.map((preset) => {
              const isSelected = selectedPreset === preset.id;
              const isVertCard = preset.categories.includes('menegak');
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-preset-id={preset.id}
                  title={preset.label}
                  aria-label={preset.label}
                  onClick={() => setSelectedPreset(preset.id)}
                  onDoubleClick={() => handleConfirmPreset(preset.id)}
                  className={`relative h-20 sm:h-[86px] rounded-xl bg-white flex items-center justify-center overflow-hidden transition-all active:scale-[0.97] cursor-pointer ${
                    isVertCard ? 'py-1 px-2' : 'p-1.5'
                  } ${
                    isSelected
                      ? 'border-2 border-[#7C3AED] ring-2 ring-[#7C3AED]/15 shadow-[0_6px_16px_rgba(124,58,237,0.18)]'
                      : 'border border-[#e2d9f3] hover:border-[#a855f7] hover:shadow-xs'
                  }`}
                >
                  <TextArtSvg
                    presetId={preset.id}
                    text={
                      isVertCard
                        ? Array.from(previewText).slice(0, 6).join('')
                        : previewText
                    }
                    className={
                      isVertCard
                        ? 'w-full h-full pointer-events-none select-none scale-[1.08]'
                        : 'w-full h-full pointer-events-none select-none'
                    }
                  />
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#7C3AED] text-white flex items-center justify-center shadow-xs"
                    >
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {!isSelectedVisible && (
            <div ref={hiddenSelectedRef} className="sr-only" aria-hidden="true">
              <TextArtSvg presetId={selectedPreset} text={previewText} />
            </div>
          )}
        </div>

        {/* Sticky Bottom Action Footer */}
        <div className="sticky bottom-0 z-10 bg-white border-t border-[#e9d5ff] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold text-slate-400 leading-none">
              Gaya Dipilih
            </span>
            <span className="block text-xs font-extrabold text-[#581C87] truncate mt-0.5">
              {selectedPresetMeta?.label || selectedPreset}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-white text-slate-700 border border-slate-300 text-xs font-bold uppercase tracking-wide hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => handleConfirmPreset(selectedPreset)}
              className="min-h-[38px] px-5 py-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold uppercase tracking-wide shadow-[0_6px_14px_rgba(124,58,237,0.28)] transition-colors cursor-pointer"
            >
              Guna
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export interface TextArtRectBox {
  leftPx: number;
  topPx: number;
  widthPx: number;
  heightPx: number;
  rotation: number;
}

interface TextArtCanvasBoxProps {
  id: string;
  presetId: string;
  text: string;
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  opacityPct?: number;
  box: TextArtRectBox;
  isSelected: boolean;
  isEditingText: boolean;
  minWidthPx?: number;
  minHeightPx?: number;
  onSelect: () => void;
  onStartEditText: () => void;
  onStopEditText: () => void;
  onChangeText: (nextText: string) => void;
  onChangeBox: (nextBox: TextArtRectBox) => void;
  onDelete?: () => void;
  onDoubleTapGimbal?: () => void;
  zIndex?: number;
  locked?: boolean;
  animClassName?: string;
  animStyleVars?: React.CSSProperties;
  laras?: LayerLarasAdjustments;
  onLiveResizeChange?: (
    info: {
      box: TextArtRectBox;
      deltaWidthPx: number;
      deltaHeightPx: number;
      element: HTMLDivElement | null;
    } | null
  ) => void;
  hideBottomMicroControls?: boolean;
  blendMode?: LukisBlendMode;
  hideVisualContent?: boolean;
  passthroughPointerEvents?: boolean;
}

type ResizeHandleDir = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

export const TextArtCanvasBox: React.FC<TextArtCanvasBoxProps> = ({
  id: _id,
  presetId,
  text,
  fillColor,
  strokeColor,
  strokeWidth,
  opacityPct = 0,
  box,
  isSelected,
  isEditingText,
  minWidthPx = 90,
  minHeightPx = 46,
  onSelect,
  onStartEditText,
  onStopEditText,
  onChangeText,
  onChangeBox,
  onDelete,
  onDoubleTapGimbal,
  zIndex,
  locked = false,
  animClassName,
  animStyleVars,
  laras,
  onLiveResizeChange,
  hideBottomMicroControls = false,
  blendMode = 'normal',
  hideVisualContent = false,
  passthroughPointerEvents = false,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [liveAngleBadge, setLiveAngleBadge] = useState<number | null>(null);
  const badgeTimeoutRef = useRef<number | null>(null);
  const lastTapTimeRef = useRef<number>(0);

  useEffect(() => {
    if (isEditingText && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditingText]);

  useEffect(() => {
    return () => {
      if (badgeTimeoutRef.current !== null) {
        window.clearTimeout(badgeTimeoutRef.current);
      }
    };
  }, []);

  const flashAngleBadge = (deg: number) => {
    setLiveAngleBadge(deg);
    if (badgeTimeoutRef.current !== null) {
      window.clearTimeout(badgeTimeoutRef.current);
    }
    badgeTimeoutRef.current = window.setTimeout(() => {
      setLiveAngleBadge(null);
    }, 1400);
  };

  const boxRef = useRef(box);
  boxRef.current = box;
  const onChangeBoxRef = useRef(onChangeBox);
  onChangeBoxRef.current = onChangeBox;
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const onDoubleTapRef = useRef(onDoubleTapGimbal);
  onDoubleTapRef.current = onDoubleTapGimbal;
  const onStartEditTextRef = useRef(onStartEditText);
  onStartEditTextRef.current = onStartEditText;
  const onLiveResizeRef = useRef(onLiveResizeChange);
  onLiveResizeRef.current = onLiveResizeChange;

  const [liveResizeBadge, setLiveResizeBadge] = useState<{
    w: number;
    h: number;
    dir: string;
  } | null>(null);

  const updateLiveResizeBadge = (w: number, h: number, dir: string) => {
    const rw = Math.round(w);
    const rh = Math.round(h);
    setLiveResizeBadge((prev) =>
      prev && prev.w === rw && prev.h === rh && prev.dir === dir
        ? prev
        : { w: rw, h: rh, dir }
    );
  };

  useEffect(() => {
    if (!isSelected) setLiveResizeBadge(null);
  }, [isSelected]);

  useEffect(() => {
    const clearStuckBadge = () => {
      setLiveResizeBadge(null);
      onLiveResizeRef.current?.(null);
    };
    window.addEventListener('blur', clearStuckBadge);
    return () => window.removeEventListener('blur', clearStuckBadge);
  }, []);

  const getLiveBadgeOffsetClass = (dir: string): string => {
    switch (dir) {
      case 'nw':
      case 'n':
      case 'ne':
      case 's':
        return '-top-9 left-0';
      case 'e':
        return 'top-1/2 -right-28 -translate-y-1/2';
      case 'se':
        return '-bottom-9 right-0';
      case 'sw':
        return '-bottom-9 left-0';
      case 'w':
        return 'top-1/2 -left-28 -translate-y-1/2';
      default:
        return '-top-9 left-0';
    }
  };

  const getParentScale = () => {
    const parent = rootRef.current?.offsetParent as HTMLElement | null;
    if (!parent || !parent.offsetWidth) return 1;
    const rect = parent.getBoundingClientRect();
    const s = rect.width / parent.offsetWidth;
    return s > 0.05 ? s : 1;
  };

  // Multi-touch (1-finger move in all directions + 2-finger simultaneous pinch-in/pinch-out resize & move)
  useEffect(() => {
    const el = rootRef.current;
    if (!el || locked || isEditingText) return;

    let active = false;
    let lastTouchCount = 0;
    let startX = 0;
    let startY = 0;
    let startMidX = 0;
    let startMidY = 0;
    let startDist = 1;
    let startAngle = 0;
    let origBox = { ...boxRef.current };
    let movedAny = false;

    const syncBaseline = (touches: TouchList) => {
      origBox = { ...boxRef.current };
      lastTouchCount = touches.length;
      if (touches.length === 1) {
        startX = touches[0].clientX;
        startY = touches[0].clientY;
      } else if (touches.length >= 2) {
        const t0 = touches[0];
        const t1 = touches[1];
        startMidX = (t0.clientX + t1.clientX) / 2;
        startMidY = (t0.clientY + t1.clientY) / 2;
        startDist = Math.max(12, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
        startAngle = Math.atan2(t1.clientY - t0.clientY, t1.clientX - t0.clientX);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, input, [data-ta-handle]')) return;
      e.preventDefault();
      e.stopPropagation();
      onSelectRef.current();
      active = true;
      if (e.touches.length === 1) movedAny = false;
      else movedAny = true;
      syncBaseline(e.touches);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!active) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.touches.length !== lastTouchCount) {
        syncBaseline(e.touches);
      }
      const scale = getParentScale();
      if (e.touches.length === 1) {
        const t0 = e.touches[0];
        const rawDx = t0.clientX - startX;
        const rawDy = t0.clientY - startY;
        if (Math.hypot(rawDx, rawDy) >= 6) movedAny = true;
        const dx = rawDx / scale;
        const dy = rawDy / scale;
        onChangeBoxRef.current({
          ...boxRef.current,
          leftPx: Math.round(origBox.leftPx + dx),
          topPx: Math.round(origBox.topPx + dy),
        });
      } else if (e.touches.length >= 2) {
        movedAny = true;
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const curMidX = (t0.clientX + t1.clientX) / 2;
        const curMidY = (t0.clientY + t1.clientY) / 2;
        const curDist = Math.max(12, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
        const curAngle = Math.atan2(t1.clientY - t0.clientY, t1.clientX - t0.clientX);
        const angleDeltaDeg = ((curAngle - startAngle) * 180) / Math.PI;
        const nextRot = ((Math.round((origBox.rotation || 0) + angleDeltaDeg)) % 360 + 360) % 360;
        const ratio = Math.max(0.15, Math.min(8, curDist / startDist));
        const dx = (curMidX - startMidX) / scale;
        const dy = (curMidY - startMidY) / scale;
        const nextW = Math.max(minWidthPx, Math.round(origBox.widthPx * ratio));
        const nextH = Math.max(minHeightPx, Math.round(origBox.heightPx * ratio));
        const nextLeft = Math.round(origBox.leftPx + (origBox.widthPx - nextW) / 2 + dx);
        const nextTop = Math.round(origBox.topPx + (origBox.heightPx - nextH) / 2 + dy);
        const nextBox = {
          ...boxRef.current,
          leftPx: nextLeft,
          topPx: nextTop,
          widthPx: nextW,
          heightPx: nextH,
          rotation: nextRot,
        };
        onChangeBoxRef.current(nextBox);
        updateLiveResizeBadge(nextW, nextH, 'pinch');
        onLiveResizeRef.current?.({
          box: nextBox,
          deltaWidthPx: nextW - origBox.widthPx,
          deltaHeightPx: nextH - origBox.heightPx,
          element: rootRef.current,
        });
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!active) return;
      if (e.touches.length > 0) {
        if (e.touches.length < 2) setLiveResizeBadge(null);
        syncBaseline(e.touches);
        return;
      }
      active = false;
      lastTouchCount = 0;
      setLiveResizeBadge(null);
      onLiveResizeRef.current?.(null);
      if (!movedAny) {
        const now = Date.now();
        if (now - lastTapTimeRef.current < 320) {
          lastTapTimeRef.current = 0;
          onSelectRef.current();
          if (onDoubleTapRef.current) {
            onDoubleTapRef.current();
          } else {
            onStartEditTextRef.current();
          }
        } else {
          lastTapTimeRef.current = now;
        }
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchcancel', onTouchEnd);
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [locked, isEditingText, minWidthPx, minHeightPx]);

  // Drag-to-move (mouse / pen pointers; touch is handled by multi-touch listener above)
  const handleMovePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (locked || isEditingText) return;
    if ((e.target as HTMLElement).closest('button, input, [data-ta-handle]')) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    onSelect();

    const startX = e.clientX;
    const startY = e.clientY;
    const origLeft = box.leftPx;
    const origTop = box.topPx;
    const scale = getParentScale();

    const handleMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scale;
      const dy = (ev.clientY - startY) / scale;
      onChangeBox({
        ...boxRef.current,
        leftPx: Math.round(origLeft + dx),
        topPx: Math.round(origTop + dy),
      });
    };

    const handleUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < 6) {
        const now = Date.now();
        if (now - lastTapTimeRef.current < 320) {
          lastTapTimeRef.current = 0;
          onSelect();
          if (onDoubleTapGimbal) {
            onDoubleTapGimbal();
          } else {
            onStartEditText();
          }
        } else {
          lastTapTimeRef.current = now;
        }
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  // 8-handle resize (corners proportional / free smoothly, edges single-axis)
  const handleResizePointerDown = (
    dir: ResizeHandleDir,
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    onSelect();

    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { ...box };
    const scale = getParentScale();
    updateLiveResizeBadge(orig.widthPx, orig.heightPx, dir);

    const handleMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scale;
      const dy = (ev.clientY - startY) / scale;

      let nextLeft = orig.leftPx;
      let nextTop = orig.topPx;
      let nextW = orig.widthPx;
      let nextH = orig.heightPx;

      if (dir.includes('e')) {
        nextW = Math.max(minWidthPx, orig.widthPx + dx);
      }
      if (dir.includes('s')) {
        nextH = Math.max(minHeightPx, orig.heightPx + dy);
      }
      if (dir.includes('w')) {
        const proposedW = Math.max(minWidthPx, orig.widthPx - dx);
        nextLeft = orig.leftPx + (orig.widthPx - proposedW);
        nextW = proposedW;
      }
      if (dir.includes('n')) {
        const proposedH = Math.max(minHeightPx, orig.heightPx - dy);
        nextTop = orig.topPx + (orig.heightPx - proposedH);
        nextH = proposedH;
      }

      // Proportional scaling when Shift held or gentle corner lock when desired:
      // Corner handles allow smooth scaling naturally; if Shift is pressed, enforce aspect ratio.
      if (
        ev.shiftKey &&
        (dir === 'nw' || dir === 'ne' || dir === 'se' || dir === 'sw')
      ) {
        const aspect = Math.max(0.2, orig.widthPx / Math.max(1, orig.heightPx));
        nextH = Math.max(minHeightPx, Math.round(nextW / aspect));
        if (dir.includes('n')) {
          nextTop = orig.topPx + (orig.heightPx - nextH);
        }
      }

      const rw = Math.round(nextW);
      const rh = Math.round(nextH);
      const nextBox = {
        ...boxRef.current,
        leftPx: Math.round(nextLeft),
        topPx: Math.round(nextTop),
        widthPx: rw,
        heightPx: rh,
      };
      onChangeBox(nextBox);
      updateLiveResizeBadge(rw, rh, dir);
      onLiveResizeRef.current?.({
        box: nextBox,
        deltaWidthPx: rw - orig.widthPx,
        deltaHeightPx: rh - orig.heightPx,
        element: rootRef.current,
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      setLiveResizeBadge(null);
      onLiveResizeRef.current?.(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  // Smooth free-rotation via micro Rotate icon at bottom-center left
  const handleRotatePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onSelect();

    const startX = e.clientX;
    const startY = e.clientY;
    const elRect = rootRef.current?.getBoundingClientRect();
    const cx = elRect ? elRect.left + elRect.width / 2 : startX;
    const cy = elRect ? elRect.top + elRect.height / 2 : startY - 60;
    const origRot = ((box.rotation || 0) % 360 + 360) % 360;
    const startAngle = Math.atan2(startY - cy, startX - cx);
    let movedFar = false;

    const handleMove = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (dist > 3) {
        movedFar = true;
        const curAngle = Math.atan2(ev.clientY - cy, ev.clientX - cx);
        const deltaDeg = ((curAngle - startAngle) * 180) / Math.PI;
        const freeDeg = ((Math.round(origRot + deltaDeg)) % 360 + 360) % 360;
        onChangeBox({ ...boxRef.current, rotation: freeDeg });
      }
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      if (!movedFar) {
        const nextDeg = (origRot + 15) % 360;
        onChangeBox({ ...boxRef.current, rotation: nextDeg });
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  // Smooth drag-move via micro Move icon at bottom-center right
  const handleMicroMovePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onSelect();

    const startX = e.clientX;
    const startY = e.clientY;
    const origLeft = box.leftPx;
    const origTop = box.topPx;
    const scale = getParentScale();

    const handleMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scale;
      const dy = (ev.clientY - startY) / scale;
      onChangeBox({
        ...boxRef.current,
        leftPx: Math.round(origLeft + dx),
        topPx: Math.round(origTop + dy),
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const handlePositions: Array<{
    dir: ResizeHandleDir;
    cls: string;
    cursor: string;
  }> = [
    { dir: 'nw', cls: '-top-1.5 -left-1.5', cursor: 'nwse-resize' },
    { dir: 'n', cls: '-top-1.5 left-1/2 -translate-x-1/2', cursor: 'ns-resize' },
    { dir: 'ne', cls: '-top-1.5 -right-1.5', cursor: 'nesw-resize' },
    { dir: 'e', cls: 'top-1/2 -right-1.5 -translate-y-1/2', cursor: 'ew-resize' },
    { dir: 'se', cls: '-bottom-1.5 -right-1.5', cursor: 'nwse-resize' },
    { dir: 's', cls: '-bottom-1.5 left-1/2 -translate-x-1/2', cursor: 'ns-resize' },
    { dir: 'sw', cls: '-bottom-1.5 -left-1.5', cursor: 'nesw-resize' },
    { dir: 'w', cls: 'top-1/2 -left-1.5 -translate-y-1/2', cursor: 'ew-resize' },
  ];

  const currentDeg = ((box.rotation || 0) % 360 + 360) % 360;

  return (
    <div
      ref={rootRef}
      data-textart-box="true"
      data-layer-id={_id}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onSelect();
        if (onDoubleTapGimbal) {
          onDoubleTapGimbal();
        } else {
          onStartEditText();
        }
      }}
      onPointerDown={handleMovePointerDown}
      style={{
        left: `${box.leftPx}px`,
        top: `${box.topPx}px`,
        width: `${box.widthPx}px`,
        height: `${box.heightPx}px`,
        transform: `rotate(${currentDeg}deg)`,
        transformOrigin: 'center center',
        zIndex: zIndex !== undefined ? zIndex : undefined,
        mixBlendMode: !hideVisualContent
          ? blendModeToCssMixBlend(blendMode)
          : undefined,
      }}
      className={`absolute select-none touch-none ${
        locked || passthroughPointerEvents
          ? 'pointer-events-none'
          : isSelected
          ? 'pointer-events-auto cursor-move border-2 border-dashed border-[#3B71F6] shadow-[0_0_0_2px_rgba(59,113,246,0.2)]'
          : 'pointer-events-auto cursor-pointer hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#3B71F6]/60'
      } ${zIndex === undefined ? (isSelected ? 'z-40' : 'z-30') : ''}`}
    >
      {/* Pure SVG Retro TextArt Render */}
      <div
        style={{
          ...animStyleVars,
          ...(hideVisualContent ? { opacity: 0 } : {}),
        }}
        className={`w-full h-full ${animClassName || ''}`}
      >
        <LayerLarasDomWrapper id={_id || presetId} laras={laras} widthPx={box.widthPx} heightPx={box.heightPx}>
          <TextArtSvg
            presetId={presetId}
            text={text}
            fillColor={fillColor}
            strokeColor={strokeColor}
            strokeWidth={strokeWidth}
            opacityPct={opacityPct}
            className="w-full h-full"
          />
        </LayerLarasDomWrapper>
      </div>

      {/* Selection Handles & Micro Bottom-Center Rotate / Move Controls */}
      {isSelected && (
        <>
          {liveResizeBadge && (
            <div
              data-ta-handle="live-resize-badge"
              style={{
                transform: currentDeg ? `rotate(${-currentDeg}deg)` : undefined,
              }}
              className={`absolute ${getLiveBadgeOffsetClass(
                liveResizeBadge.dir
              )} bg-[#0f1c30] text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded-md shadow-[0_4px_12px_rgba(15,28,48,0.35)] border border-white/20 whitespace-nowrap pointer-events-none select-none z-[90]`}
            >
              {liveResizeBadge.w} × {liveResizeBadge.h} px
            </div>
          )}

          {!hideBottomMicroControls && (
            /* Bottom-center outside micro controls: (1) Rotate Icon on left, (2) Move Icon on right */
            <div
              data-ta-handle="micro-controls"
              className="absolute -bottom-7 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-50"
            >
              <button
                type="button"
                data-ta-handle="rotate-btn"
                onPointerDown={handleRotatePointerDown}
                onClick={(e) => e.stopPropagation()}
                title="Seret untuk putar teks secara bebas"
                aria-label="Putar TextArt"
                className="w-5 h-5 rounded-full bg-white border border-[#3B71F6] text-[#3B71F6] shadow-md flex items-center justify-center hover:bg-[#3B71F6] hover:text-white cursor-grab active:cursor-grabbing transition-colors touch-none"
              >
                <RotateCw className="w-2.5 h-2.5" />
              </button>
              <button
                type="button"
                data-ta-handle="move-btn"
                onPointerDown={handleMicroMovePointerDown}
                onClick={(e) => e.stopPropagation()}
                title="Seret untuk alih kedudukan teks"
                aria-label="Gerak TextArt"
                className="w-5 h-5 rounded-full bg-white border border-[#3B71F6] text-[#3B71F6] shadow-md flex items-center justify-center hover:bg-[#3B71F6] hover:text-white cursor-move transition-colors touch-none"
              >
                <Move className="w-2.5 h-2.5" />
              </button>
            </div>
          )}

          {hideBottomMicroControls && (
            /* Top-center reachable rotation stem & handle for Bentang */
            <div
              data-ta-handle="top-rotate-wrap"
              className="absolute -top-7 left-1/2 -translate-x-1/2 flex flex-col items-center z-50 pointer-events-auto"
            >
              <button
                type="button"
                data-ta-handle="rotate-btn"
                onPointerDown={handleRotatePointerDown}
                onClick={(e) => e.stopPropagation()}
                title={`Seret untuk putar bebas (${Math.round(currentDeg)}°)`}
                aria-label="Putar TextArt"
                className="w-5 h-5 rounded-full bg-white border-2 border-[#3B71F6] text-[#3B71F6] shadow-md flex items-center justify-center hover:bg-[#3B71F6] hover:text-white cursor-grab active:cursor-grabbing transition-colors touch-none"
              >
                <RotateCw className="w-2.5 h-2.5" />
              </button>
              <div className="w-0.5 h-2 bg-[#3B71F6]/80 pointer-events-none" />
            </div>
          )}

          {/* Compact Edit / Delete mini actions at top-right outer corner */}
          <div
            data-ta-handle="actions"
            className="absolute -top-7 right-0 flex items-center gap-1 z-50"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onStartEditText();
              }}
              title="Sunting Teks TextArt"
              className="h-5 px-1.5 rounded-md bg-white text-[#040D54] border border-indigo-300 text-[10px] font-black flex items-center gap-0.5 hover:bg-[#3B71F6] hover:text-white"
            >
              <Pencil className="w-2.5 h-2.5" />
              <span>Teks</span>
            </button>
            {onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                title="Padam TextArt"
                className="h-5 w-5 rounded-md bg-white text-rose-600 border border-rose-200 flex items-center justify-center hover:bg-rose-600 hover:text-white"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Resize Handles (4 corners in Bentang mode, 8 handles elsewhere) */}
          {(hideBottomMicroControls
            ? handlePositions.filter((h) => h.dir.length === 2)
            : handlePositions
          ).map((h) => (
            <div
              key={h.dir}
              data-ta-handle={`resize-${h.dir}`}
              onPointerDown={(e) => handleResizePointerDown(h.dir, e)}
              onClick={(e) => e.stopPropagation()}
              style={{ cursor: h.cursor }}
              className={`absolute ${h.cls} w-3 h-3 rounded-sm bg-white border-2 border-[#3B71F6] z-50 touch-none hover:bg-[#3B71F6]`}
            />
          ))}
        </>
      )}

      {/* Inline Text Editing Input Box */}
      {isSelected && isEditingText && (
        <div
          data-ta-handle="inline-editor"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            // Keep inline input upright if element is rotated
            transform: currentDeg ? `rotate(${-currentDeg}deg)` : undefined,
          }}
          className="absolute -bottom-11 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-1 rounded-xl bg-white border border-indigo-200 shadow-[0_10px_28px_rgba(4,13,84,0.22)] p-1.5 min-w-[220px]"
        >
          <input
            ref={inputRef}
            type="text"
            value={text}
            onChange={(e) => onChangeText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === 'Escape') {
                e.preventDefault();
                onStopEditText();
              }
            }}
            placeholder="Tajuk Anda..."
            className="flex-1 min-w-[155px] px-2.5 py-0.5 text-xs font-bold text-[#040D54] bg-[#EEF2FF]/60 rounded-lg border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-[#3B71F6]"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStopEditText();
            }}
            title="Selesai Sunting Teks"
            className="px-2.5 py-1 rounded-lg bg-[#3B71F6] text-white text-[10px] font-black flex items-center gap-0.5 hover:bg-[#2952C2]"
          >
            <Check className="w-3 h-3" />
            <span>OK</span>
          </button>
        </div>
      )}
    </div>
  );
};
