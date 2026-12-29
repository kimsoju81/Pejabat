import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDown,
  ArrowUp,
  ListOrdered,
  Play,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import {
  BentangAnimCategory,
  BentangAnimConfig,
  BentangAnimDirection,
  BentangAnimMode,
  BentangAnimRepeat,
  BentangAnimSpeed,
  BentangAnimStartTrigger,
  BentangAnimStyleId,
} from '../types/pejabat';
import {
  BENTANG_ANIM_STYLE_LIST,
  getAnimSpeedDurationMs,
  getBentangAnimCategory,
  getBentangAnimLabel,
  getDefaultConfigForStyle,
  getSmartDirectionsForAnim,
  getSmartModesForAnim,
} from '../utils/bentangAnimStyles';

export interface BentangAnimTargetOption {
  id: string;
  label: string;
  config: BentangAnimConfig;
}

interface BentangAnimasiPanelProps {
  targets: BentangAnimTargetOption[];
  activeTargetId: string;
  onSelectTarget: (targetId: string) => void;
  activeConfig: BentangAnimConfig;
  onChangeConfig: (next: BentangAnimConfig) => void;
  onUpdateTargetConfig?: (targetId: string, next: BentangAnimConfig) => void;
  onReorderTarget?: (targetId: string, direction: 'up' | 'down') => void;
  onReplayAll: () => void;
  onApplySlideToAllSlides?: () => void;
  totalSlidesCount: number;
}

type CategoryTab = 'semua' | BentangAnimCategory;

const renderAnimStyleIcon = (styleId: BentangAnimStyleId): React.ReactNode => {
  const O = '#EA580C';
  const L = '#FB923C';
  const P = '#FDBA74';
  const D = '#9A3412';
  const S = '#475569';

  switch (styleId) {
    case 'tiada':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <circle cx="32" cy="20" r="11" fill="none" stroke={O} strokeWidth="2.2" />
          <line x1="24" y1="28" x2="40" y2="12" stroke={O} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    // === MASUK (14 icons) ===
    case 'muncul':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <path d="M19 11 H15 V29 H19 M45 11 H49 V29 H45" fill="none" stroke={L} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="23" y="10" width="18" height="20" rx="3" fill={O} />
        </svg>
      );
    case 'pudar':
    case 'lenyap':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="13" y="10" width="14" height="20" rx="2.5" fill={O} opacity="0.2" />
          <rect x="22" y="10" width="14" height="20" rx="2.5" fill={O} opacity="0.48" />
          <rect x="31" y="10" width="16" height="20" rx="2.5" fill={O} />
          <path d="M16 34 H46 M42 31 L46.5 34 L42 37" fill="none" stroke={D} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'terbang_masuk':
    case 'naik':
    case 'kuali':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="13" y="25" width="38" height="10" rx="2" fill="none" stroke={P} strokeWidth="1.4" strokeDasharray="3 2" />
          <rect x="22" y="6" width="20" height="15" rx="3" fill={O} />
          <path d="M32 33 V15 M27.5 19.5 L32 14.5 L36.5 19.5" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22 33 L22 26 M42 33 L42 26" stroke={L} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'terapung_masuk':
    case 'baselines':
    case 'drift':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <path d="M16 28 Q26 22 32 25 T48 20" fill="none" stroke={P} strokeWidth="2" strokeLinecap="round" />
          <rect x="22" y="6" width="20" height="14" rx="4" fill={O} opacity="0.92" />
          <path d="M32 34 V23 M28.5 26.5 L32 22.5 L35.5 26.5" fill="none" stroke={O} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'belah':
    case 'tiris':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="14" y="8" width="14" height="24" rx="2.5" fill={O} />
          <rect x="36" y="8" width="14" height="24" rx="2.5" fill={O} />
          <line x1="32" y1="6" x2="32" y2="34" stroke={D} strokeWidth="1.6" strokeDasharray="2.5 2.5" />
          <path d="M26 20 H18 M21 17 L17.5 20 L21 23 M38 20 H46 M43 17 L46.5 20 L43 23" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'sapu':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <path d="M16 9 H35 L27 31 H16 C14.5 31 13.5 30 13.5 28.5 V11.5 C13.5 10 14.5 9 16 9 Z" fill={O} />
          <path d="M35 9 H48 C49.5 9 50.5 10 50.5 11.5 V28.5 C50.5 30 49.5 31 48 31 H27 Z" fill={P} opacity="0.5" />
          <line x1="38" y1="5" x2="25" y2="35" stroke={D} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'bentuk':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <circle cx="32" cy="20" r="15" fill="none" stroke={P} strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx="32" cy="20" r="10.5" fill={L} opacity="0.45" />
          <circle cx="32" cy="20" r="6" fill={O} />
        </svg>
      );
    case 'roda':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <circle cx="32" cy="20" r="13" fill={P} opacity="0.35" stroke={L} strokeWidth="1.8" />
          <path d="M32 20 L32 7 A13 13 0 1 1 19 20 Z" fill={O} />
          <path d="M21 27 A13 13 0 0 1 19 20" fill="none" stroke={D} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'bar_rawak':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="13" y="7" width="32" height="5" rx="1.5" fill={O} />
          <rect x="13" y="14" width="20" height="5" rx="1.5" fill={O} opacity="0.72" />
          <rect x="13" y="21" width="38" height="5" rx="1.5" fill={O} />
          <rect x="13" y="28" width="26" height="5" rx="1.5" fill={O} opacity="0.55" />
        </svg>
      );
    case 'membesar_pusing':
    case 'pusing':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="15" y="22" width="8" height="8" rx="1.5" fill={P} opacity="0.85" />
          <rect x="33" y="10" width="15" height="15" rx="2.5" transform="rotate(14 40 17)" fill={O} />
          <path d="M19 19 C20 9 32 7 37 11" fill="none" stroke={D} strokeWidth="2" strokeLinecap="round" />
          <polyline points="33,12 38,11.5 37,6.5" fill="none" stroke={D} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'zoom_masuk':
    case 'sukses':
    case 'zum':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="14" y="6" width="36" height="28" rx="3" fill="none" stroke={P} strokeWidth="1.6" strokeDasharray="3 2" />
          <rect x="24" y="13" width="16" height="14" rx="2.5" fill={O} />
          <path d="M23 12 L17 7 M17 11 V7 H21 M41 12 L47 7 M43 7 H47 V11 M23 28 L17 33 M17 29 V33 H21 M41 28 L47 33 M43 33 H47 V29" fill="none" stroke={D} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'swivel':
    case 'balik':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <polygon points="18,9 30,13 30,27 18,31" fill={L} opacity="0.45" />
          <polygon points="34,13 46,9 46,31 34,27" fill={O} />
          <line x1="32" y1="5" x2="32" y2="35" stroke={D} strokeWidth="1.8" strokeDasharray="2 2" />
          <path d="M23 6 Q32 2 41 6" fill="none" stroke={O} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'pusing_pivot':
    case 'ayun':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="22" y="10" width="18" height="21" rx="2.5" transform="rotate(-18 22 31)" fill={O} />
          <circle cx="20" cy="31" r="3.5" fill={D} />
          <path d="M36 9 A18 18 0 0 1 46 25" fill="none" stroke={L} strokeWidth="1.8" strokeDasharray="3 2" strokeLinecap="round" />
          <polyline points="43,22 46,26 49,21" fill="none" stroke={D} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'lantun_masuk':
    case 'lantun':
    case 'pop':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <path d="M12 10 Q23 32 32 17 Q40 4 49 27" fill="none" stroke={L} strokeWidth="2.1" strokeDasharray="3 2" strokeLinecap="round" />
          <circle cx="49" cy="27" r="5" fill={O} />
          <line x1="11" y1="33" x2="53" y2="33" stroke={D} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    // === PENEKANAN (19 icons) ===
    case 'denyut':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <circle cx="32" cy="20" r="14" fill="none" stroke={P} strokeWidth="1.8" />
          <circle cx="32" cy="20" r="9.5" fill="none" stroke={L} strokeWidth="2" />
          <circle cx="32" cy="20" r="5.5" fill={O} />
        </svg>
      );
    case 'denyut_warna':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <circle cx="32" cy="20" r="14" fill="none" stroke="#38BDF8" strokeWidth="2" opacity="0.85" />
          <circle cx="32" cy="20" r="9.5" fill="none" stroke="#F59E0B" strokeWidth="2" />
          <rect x="27" y="15" width="10" height="10" rx="2.5" fill={O} />
        </svg>
      );
    case 'jongkang_jongket':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="17" y="13" width="30" height="11" rx="2.5" transform="rotate(-11 32 19)" fill={O} />
          <polygon points="27,34 32,26 37,34" fill={D} />
          <path d="M13 11 Q11 18 14 23 M51 14 Q53 21 50 26" fill="none" stroke={L} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'putar':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <path d="M21 15 A12 12 0 1 1 21 26" fill="none" stroke={O} strokeWidth="2.4" strokeLinecap="round" />
          <polyline points="17,17 21,13 26,17" fill="none" stroke={D} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="27" y="15" width="10" height="10" rx="2" fill={L} />
        </svg>
      );
    case 'membesar_kecut':
    case 'tarik':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="14" y="6" width="36" height="28" rx="3" fill={P} opacity="0.3" stroke={L} strokeWidth="1.6" strokeDasharray="3 2" />
          <rect x="24" y="13" width="16" height="14" rx="2.5" fill={O} />
          <path d="M18 20 H23 M20 17 L17.5 20 L20 23 M46 20 H41 M44 17 L46.5 20 L44 23" fill="none" stroke={D} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'kurang_tepu':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="14" y="9" width="18" height="22" rx="2" fill={O} />
          <rect x="32" y="9" width="18" height="22" rx="2" fill="#94A3B8" />
          <line x1="32" y1="7" x2="32" y2="33" stroke="#1E293B" strokeWidth="1.6" />
        </svg>
      );
    case 'gelapkan':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="15" y="9" width="18" height="22" rx="2.5" fill={O} />
          <rect x="31" y="9" width="18" height="22" rx="2.5" fill="#431407" />
          <path d="M40 14 A6 6 0 1 0 43 24 A4.5 4.5 0 1 1 40 14 Z" fill="#FDBA74" />
        </svg>
      );
    case 'cerahkan':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <circle cx="32" cy="20" r="8" fill="#FDE68A" stroke={O} strokeWidth="2.2" />
          <path d="M32 6 V9 M32 31 V34 M18 20 H21 M43 20 H46 M22 10 L24.5 12.5 M39.5 27.5 L42 30 M42 10 L39.5 12.5 M24.5 27.5 L22 30" stroke={O} strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
    case 'ketelusan':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="16" y="8" width="9" height="9" fill="#CBD5E1" />
          <rect x="25" y="8" width="9" height="9" fill="#F1F5F9" />
          <rect x="34" y="8" width="9" height="9" fill="#CBD5E1" />
          <rect x="16" y="17" width="9" height="9" fill="#F1F5F9" />
          <rect x="25" y="17" width="9" height="9" fill="#CBD5E1" />
          <rect x="34" y="17" width="9" height="9" fill="#F1F5F9" />
          <rect x="22" y="11" width="24" height="20" rx="3" fill={O} opacity="0.52" stroke={O} strokeWidth="1.8" />
        </svg>
      );
    case 'warna_objek':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="15" y="10" width="20" height="20" rx="4" fill={O} />
          <rect x="29" y="10" width="20" height="20" rx="4" fill="#0EA5E9" opacity="0.9" />
          <path d="M27 7 H37 M34 4.5 L37.5 7 L34 9.5" fill="none" stroke={D} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'warna_pelengkap':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <circle cx="26" cy="20" r="10" fill={O} />
          <circle cx="38" cy="20" r="10" fill="#0284C7" opacity="0.88" />
          <path d="M26 7 Q32 3 38 7" fill="none" stroke={S} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'warna_garis':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="18" y="8" width="28" height="24" rx="4" fill="#FFFFFF" stroke={O} strokeWidth="4" />
          <rect x="23" y="13" width="18" height="14" rx="2" fill="none" stroke="#0EA5E9" strokeWidth="1.6" />
        </svg>
      );
    case 'warna_isian':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="16" y="10" width="24" height="22" rx="3" fill={P} stroke={O} strokeWidth="2" />
          <path d="M18 22 H38 V29 C38 30 37 31 36 31 H20 C19 31 18 30 18 29 Z" fill={O} />
          <path d="M40 7 L49 16 L44 21 L35 12 Z" fill={D} />
          <path d="M35 16 Q32 20 34 24" fill="none" stroke={O} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'warna_berus':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="15" y="10" width="24" height="20" rx="3" fill="none" stroke="#94A3B8" strokeWidth="1.8" />
          <path d="M18 26 C24 18 30 14 38 14" fill="none" stroke={O} strokeWidth="5" strokeLinecap="round" />
          <path d="M39 13 L48 6 L51 9 L42 16 Z" fill={D} />
        </svg>
      );
    case 'warna_fon':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <text x="32" y="24" textAnchor="middle" fontSize="21" fontWeight="900" fontFamily="Arial, sans-serif" fill={O}>
            A
          </text>
          <rect x="18" y="29" width="14" height="4.5" rx="1.5" fill={O} />
          <rect x="32" y="29" width="14" height="4.5" rx="1.5" fill="#0EA5E9" />
        </svg>
      );
    case 'garis_bawah':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <text x="32" y="23" textAnchor="middle" fontSize="20" fontWeight="900" fontFamily="Arial, sans-serif" fill={S}>
            U
          </text>
          <rect x="16" y="28" width="32" height="4" rx="2" fill={O} />
        </svg>
      );
    case 'kilat_tebal':
    case 'kilat':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <text x="24" y="27" textAnchor="middle" fontSize="22" fontWeight="900" fontFamily="Arial, sans-serif" fill={D}>
            B
          </text>
          <polygon points="44,6 35,20 42,20 40,34 50,18 43,18" fill={O} />
        </svg>
      );
    case 'tunjuk_tebal':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <text x="21" y="27" textAnchor="middle" fontSize="19" fontWeight="400" fontFamily="Arial, sans-serif" fill="#94A3B8">
            T
          </text>
          <path d="M28 20 H34 M32 17.5 L34.5 20 L32 22.5" fill="none" stroke={L} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <text x="44" y="28" textAnchor="middle" fontSize="22" fontWeight="900" fontFamily="Arial, sans-serif" fill={O}>
            T
          </text>
        </svg>
      );
    case 'ombak':
    case 'gegar':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="14" y="13" width="9" height="10" rx="2" fill={L} />
          <rect x="27.5" y="8" width="9" height="10" rx="2" fill={O} />
          <rect x="41" y="14" width="9" height="10" rx="2" fill={L} />
          <path d="M11 31 Q21 25 32 31 T53 31" fill="none" stroke={D} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    // === KELUAR (13 icons) ===
    case 'hilang':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="21" y="9" width="22" height="22" rx="3" fill="none" stroke={L} strokeWidth="2" strokeDasharray="3 2.5" />
          <path d="M27 15 L37 25 M37 15 L27 25" stroke={O} strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );
    case 'pudar_keluar':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="15" y="10" width="16" height="20" rx="2.5" fill={O} />
          <rect x="26" y="10" width="14" height="20" rx="2.5" fill={O} opacity="0.45" />
          <rect x="37" y="10" width="14" height="20" rx="2.5" fill={O} opacity="0.18" />
          <path d="M18 34 H48 M44 31 L48.5 34 L44 37" fill="none" stroke={D} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'terbang_keluar':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="14" y="6" width="36" height="11" rx="2" fill="none" stroke={P} strokeWidth="1.5" strokeDasharray="3 2" />
          <rect x="22" y="19" width="20" height="15" rx="3" fill={O} />
          <path d="M32 10 V27 M27.5 23 L32 28 L36.5 23" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'terapung_keluar':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="22" y="19" width="20" height="14" rx="4" fill={O} opacity="0.85" />
          <path d="M16 14 Q26 9 32 12 T48 7" fill="none" stroke={P} strokeWidth="2" strokeLinecap="round" />
          <path d="M32 17 V7 M28.5 10.5 L32 6.5 L35.5 10.5" fill="none" stroke={D} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'belah_keluar':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="13" y="8" width="14" height="24" rx="2.5" fill={O} />
          <rect x="37" y="8" width="14" height="24" rx="2.5" fill={O} />
          <line x1="32" y1="6" x2="32" y2="34" stroke={D} strokeWidth="1.6" strokeDasharray="2.5 2.5" />
          <path d="M16 20 H25 M22 17 L25.5 20 L22 23 M48 20 H39 M42 17 L38.5 20 L42 23" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'sapu_keluar':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <path d="M16 9 H35 L27 31 H16 C14.5 31 13.5 30 13.5 28.5 V11.5 C13.5 10 14.5 9 16 9 Z" fill={P} opacity="0.35" stroke={L} strokeWidth="1.4" strokeDasharray="2.5 2" />
          <path d="M35 9 H48 C49.5 9 50.5 10 50.5 11.5 V28.5 C50.5 30 49.5 31 48 31 H27 Z" fill={O} />
          <line x1="38" y1="5" x2="25" y2="35" stroke={D} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'bentuk_keluar':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <circle cx="32" cy="20" r="15" fill="none" stroke={O} strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx="32" cy="20" r="9.5" fill="none" stroke={L} strokeWidth="1.8" />
          <circle cx="32" cy="20" r="4" fill={O} />
        </svg>
      );
    case 'roda_keluar':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <circle cx="32" cy="20" r="13" fill="none" stroke={P} strokeWidth="2" strokeDasharray="3 2" />
          <path d="M32 20 L32 7 A13 13 0 0 1 45 20 Z" fill={O} />
          <path d="M44 24 A13 13 0 0 1 32 33" fill="none" stroke={D} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'bar_rawak_keluar':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="13" y="7" width="36" height="5" rx="1.5" fill={O} opacity="0.25" />
          <rect x="26" y="14" width="23" height="5" rx="1.5" fill={O} opacity="0.7" />
          <rect x="13" y="21" width="36" height="5" rx="1.5" fill={O} opacity="0.32" />
          <rect x="30" y="28" width="19" height="5" rx="1.5" fill={O} />
        </svg>
      );
    case 'kecut_pusing':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="14" y="7" width="18" height="18" rx="2.5" fill="none" stroke={L} strokeWidth="1.8" strokeDasharray="3 2" />
          <rect x="35" y="20" width="9" height="9" rx="2" transform="rotate(24 39 24)" fill={O} />
          <path d="M34 10 C42 10 46 15 44 19" fill="none" stroke={D} strokeWidth="2" strokeLinecap="round" />
          <polyline points="40,17 44,20 47,16" fill="none" stroke={D} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'zum_keluar':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="14" y="6" width="36" height="28" rx="3" fill="none" stroke={L} strokeWidth="1.8" strokeDasharray="3 2" />
          <rect x="26" y="15" width="12" height="10" rx="2" fill={O} />
          <path d="M17 7 L23 12 M23 8.5 V12.5 H19 M47 7 L41 12 M45 12.5 H41 V8.5 M17 33 L23 28 M23 31.5 V27.5 H19 M47 33 L41 28 M45 27.5 H41 V31.5" fill="none" stroke={D} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'pusing_pivot_keluar':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="24" y="14" width="16" height="18" rx="2.5" transform="rotate(32 24 30)" fill={O} opacity="0.9" />
          <circle cx="22" cy="30" r="3.5" fill={D} />
          <path d="M29 7 A18 18 0 0 1 48 22" fill="none" stroke={L} strokeWidth="1.8" strokeDasharray="3 2" strokeLinecap="round" />
        </svg>
      );
    case 'lantun_keluar':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <line x1="11" y1="31" x2="39" y2="31" stroke={D} strokeWidth="2" strokeLinecap="round" />
          <path d="M13 26 Q22 8 31 26 Q39 36 49 34" fill="none" stroke={L} strokeWidth="2.1" strokeDasharray="3 2" strokeLinecap="round" />
          <circle cx="49" cy="32" r="4.5" fill={O} />
        </svg>
      );

    // === LALUAN ANIMASI (5 icons) ===
    case 'laluan_kanan':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <circle cx="15" cy="20" r="4.5" fill="#22C55E" />
          <line x1="19" y1="20" x2="46" y2="20" stroke={O} strokeWidth="2.2" strokeDasharray="3 2" />
          <polygon points="48,20 42,16 42,24" fill="#EF4444" />
        </svg>
      );
    case 'laluan_bawah':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <circle cx="32" cy="9" r="4.5" fill="#22C55E" />
          <line x1="32" y1="13" x2="32" y2="30" stroke={O} strokeWidth="2.2" strokeDasharray="3 2" />
          <polygon points="32,33 28,27 36,27" fill="#EF4444" />
        </svg>
      );
    case 'laluan_naik':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <circle cx="32" cy="31" r="4.5" fill="#22C55E" />
          <line x1="32" y1="27" x2="32" y2="10" stroke={O} strokeWidth="2.2" strokeDasharray="3 2" />
          <polygon points="32,7 28,13 36,13" fill="#EF4444" />
        </svg>
      );
    case 'laluan_lengkung':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <path d="M13 24 Q24 8 33 20 T51 16" fill="none" stroke={O} strokeWidth="2.2" strokeDasharray="3 2" />
          <circle cx="13" cy="24" r="4" fill="#22C55E" />
          <circle cx="51" cy="16" r="4" fill="#EF4444" />
        </svg>
      );
    case 'laluan_gelung':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <ellipse cx="32" cy="20" rx="14" ry="10" fill="none" stroke={O} strokeWidth="2.2" strokeDasharray="3 2" />
          <circle cx="18" cy="20" r="3.8" fill="#22C55E" />
          <polygon points="46,20 42,15 49,17" fill="#EF4444" />
        </svg>
      );

    // Legacy fallback icons (in case legacy ID is passed directly)
    case 'kabur':
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="18" y="8" width="28" height="24" rx="4" fill={P} opacity="0.45" />
          <rect x="22" y="11" width="20" height="18" rx="3" fill={O} opacity="0.72" />
        </svg>
      );
    case 'tectonik':
    default:
      return (
        <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
          <rect x="17" y="9" width="14" height="12" rx="2.5" fill={P} />
          <rect x="25" y="14" width="14" height="12" rx="2.5" fill={L} />
          <rect x="33" y="19" width="14" height="12" rx="2.5" fill={O} />
        </svg>
      );
  }
};

export const BentangAnimasiPanel: React.FC<BentangAnimasiPanelProps> = ({
  targets,
  activeTargetId,
  onSelectTarget,
  activeConfig,
  onChangeConfig,
  onUpdateTargetConfig,
  onReorderTarget,
  onReplayAll,
  onApplySlideToAllSlides,
  totalSlidesCount,
}) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isAnimPaneOpen, setIsAnimPaneOpen] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState<CategoryTab>('semua');
  const carouselRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const el = itemRefs.current[activeConfig.style];
    if (el) {
      el.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeConfig.style, activeTargetId, activeCategory]);

  const activeTarget =
    targets.find((t) => t.id === activeTargetId) || targets[0];

  const handleSelectStyle = (styleId: BentangAnimStyleId) => {
    const nextConfig = getDefaultConfigForStyle(styleId, activeConfig);
    onChangeConfig(nextConfig);
    if (styleId === 'tiada') {
      setIsSettingsOpen(false);
    }
    onReplayAll();
  };

  const handleOpenSettingsForStyle = (
    e: React.MouseEvent | React.PointerEvent,
    styleId: BentangAnimStyleId
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (activeConfig.style !== styleId) {
      const nextConfig = getDefaultConfigForStyle(styleId, activeConfig);
      onChangeConfig(nextConfig);
    }
    setIsSettingsOpen(true);
  };

  const scrollCarouselBy = (deltaX: number) => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollBy({ left: deltaX, behavior: 'smooth' });
  };

  const filteredItems = BENTANG_ANIM_STYLE_LIST.filter((item) => {
    if (item.id === 'tiada') return false;
    if (activeCategory === 'semua') return true;
    return item.category === activeCategory;
  });

  const smartModes = getSmartModesForAnim(activeConfig.style);
  const smartDirections = getSmartDirectionsForAnim(activeConfig.style);
  const activeStyleCat = getBentangAnimCategory(activeConfig.style);
  const resolvedModeValue: BentangAnimMode = smartModes.some(
    (m) => m.value === activeConfig.mode
  )
    ? activeConfig.mode
    : smartModes[0]?.value || 'masuk';
  const resolvedDirectionValue: BentangAnimDirection = smartDirections.some(
    (d) => d.value === activeConfig.direction
  )
    ? activeConfig.direction
    : smartDirections[0]?.value || 'bawah';

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className="relative space-y-2 select-none"
    >
      {/* Modal Tetapan Animasi (Portal ke document.body) */}
      {isSettingsOpen &&
        activeConfig.style !== 'tiada' &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={() => setIsSettingsOpen(false)}
            onPointerDown={(e) => e.stopPropagation()}
            className="fixed inset-0 z-[260] bg-[#040D54]/45 backdrop-blur-xs flex items-center justify-center p-4 select-none"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Tetapan Animasi"
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-[24px] bg-white/95 backdrop-blur-md border-2 border-[#FA5500] shadow-[0_24px_60px_rgba(4,13,84,0.32)] overflow-hidden"
            >
              <div className="bg-gradient-to-r from-[#9A3412] via-[#C93F00] to-[#FA5500] text-white px-4 py-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <SlidersHorizontal className="w-4 h-4 shrink-0" />
                  <span className="text-xs sm:text-sm font-extrabold truncate">
                    Tetapan: {getBentangAnimLabel(activeConfig.style)} (
                    {activeTarget?.label || 'Elemen'})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(false)}
                  aria-label="Tutup tetapan animasi"
                  className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-3">
                {/* 1. Cara Muncul */}
                <div className="space-y-1">
                  <label
                    htmlFor="bentang-anim-cara-muncul"
                    className="block text-xs font-extrabold text-[#040D54]"
                  >
                    Cara Muncul
                  </label>
                  <select
                    id="bentang-anim-cara-muncul"
                    value={resolvedModeValue}
                    onChange={(e) =>
                      onChangeConfig({
                        ...activeConfig,
                        mode: e.target.value as BentangAnimMode,
                      })
                    }
                    className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-orange-300 text-xs font-bold text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#FA5500]"
                  >
                    {smartModes.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Kelajuan */}
                <div className="space-y-1">
                  <label
                    htmlFor="bentang-anim-kelajuan"
                    className="block text-xs font-extrabold text-[#040D54]"
                  >
                    Kelajuan
                  </label>
                  <select
                    id="bentang-anim-kelajuan"
                    value={activeConfig.speed}
                    onChange={(e) =>
                      onChangeConfig({
                        ...activeConfig,
                        speed: e.target.value as BentangAnimSpeed,
                      })
                    }
                    className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-orange-300 text-xs font-bold text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#FA5500]"
                  >
                    <option value="perlahan">Perlahan (1.4s)</option>
                    <option value="biasa">Biasa (0.7s)</option>
                    <option value="laju">Laju (0.4s)</option>
                  </select>
                </div>

                {/* 3. Arah Pintar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="bentang-anim-arah"
                      className="block text-xs font-extrabold text-[#040D54]"
                    >
                      Arah
                    </label>
                    <span className="text-[10px] font-bold text-[#C93F00]">
                      {activeStyleCat === 'penekanan'
                        ? 'Dalam Slaid'
                        : activeStyleCat === 'keluar'
                        ? 'Dalam → Luar'
                        : 'Luar → Dalam'}
                    </span>
                  </div>
                  <select
                    id="bentang-anim-arah"
                    value={resolvedDirectionValue}
                    onChange={(e) =>
                      onChangeConfig({
                        ...activeConfig,
                        direction: e.target.value as BentangAnimDirection,
                      })
                    }
                    className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-orange-300 text-xs font-bold text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#FA5500]"
                  >
                    {smartDirections.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 4. Mula (Start), Durasi (s), Kelewatan (Delay) & Ulangan (Repeat) */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label
                      htmlFor="bentang-anim-mula"
                      className="block text-xs font-extrabold text-[#040D54]"
                    >
                      Mula (Start)
                    </label>
                    <select
                      id="bentang-anim-mula"
                      value={activeConfig.startTrigger || 'onClick'}
                      onChange={(e) =>
                        onChangeConfig({
                          ...activeConfig,
                          startTrigger: e.target.value as BentangAnimStartTrigger,
                        })
                      }
                      className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl bg-white border border-orange-300 text-xs font-bold text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#FA5500]"
                    >
                      <option value="onClick">Pada Klik</option>
                      <option value="withPrevious">Bersama Sebelumnya</option>
                      <option value="afterPrevious">Selepas Sebelumnya</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="bentang-anim-durasi"
                      className="block text-xs font-extrabold text-[#040D54]"
                    >
                      Durasi (saat)
                    </label>
                    <input
                      id="bentang-anim-durasi"
                      type="number"
                      min={0.25}
                      max={5}
                      step={0.1}
                      value={(
                        getAnimSpeedDurationMs(
                          activeConfig.speed,
                          activeConfig.mode,
                          activeConfig.durationMs
                        ) / 1000
                      ).toFixed(2)}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isNaN(val)) {
                          onChangeConfig({
                            ...activeConfig,
                            durationMs: Math.max(250, Math.min(5000, Math.round(val * 1000))),
                          });
                        }
                      }}
                      className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl bg-white border border-orange-300 text-xs font-bold text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#FA5500]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label
                      htmlFor="bentang-anim-kelewatan"
                      className="block text-xs font-extrabold text-[#040D54]"
                    >
                      Kelewatan (Delay)
                    </label>
                    <select
                      id="bentang-anim-kelewatan"
                      value={String(activeConfig.delayMs ?? 0)}
                      onChange={(e) =>
                        onChangeConfig({
                          ...activeConfig,
                          delayMs: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl bg-white border border-orange-300 text-xs font-bold text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#FA5500]"
                    >
                      <option value="0">0s (Serta-merta)</option>
                      <option value="200">0.2s</option>
                      <option value="500">0.5s</option>
                      <option value="1000">1.0s</option>
                      <option value="1500">1.5s</option>
                      <option value="2000">2.0s</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="bentang-anim-ulangan"
                      className="block text-xs font-extrabold text-[#040D54]"
                    >
                      Ulangan (Repeat)
                    </label>
                    <select
                      id="bentang-anim-ulangan"
                      value={activeConfig.repeat || '1'}
                      onChange={(e) =>
                        onChangeConfig({
                          ...activeConfig,
                          repeat: e.target.value as BentangAnimRepeat,
                        })
                      }
                      className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl bg-white border border-orange-300 text-xs font-bold text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#FA5500]"
                    >
                      <option value="1">Sekali (1×)</option>
                      <option value="2">2× Ulangan</option>
                      <option value="3">3× Ulangan</option>
                      <option value="infinite">Berterusan (Loop)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="px-4 py-2.5 bg-[#FFF7ED]/90 border-t border-orange-200 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onReplayAll();
                    setIsSettingsOpen(false);
                  }}
                  className="min-h-[34px] px-3.5 py-1 rounded-xl bg-[#040D54] hover:bg-[#1E293B] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Pratonton</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(false)}
                  className="min-h-[34px] px-4 py-1 rounded-xl bg-[#FA5500] hover:bg-[#C93F00] text-white text-xs font-bold cursor-pointer"
                >
                  Selesai
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Panel Animasi (Animation Pane Portal) */}
      {isAnimPaneOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={() => setIsAnimPaneOpen(false)}
            onPointerDown={(e) => e.stopPropagation()}
            className="fixed inset-0 z-[260] bg-[#040D54]/45 backdrop-blur-xs flex items-center justify-end p-2 sm:p-4 select-none"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Panel Animasi"
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[86vh] rounded-[24px] bg-white border-2 border-[#FA5500] shadow-[0_24px_60px_rgba(4,13,84,0.32)] overflow-hidden flex flex-col"
            >
              <div className="bg-gradient-to-r from-[#9A3412] via-[#C93F00] to-[#FA5500] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <ListOrdered className="w-4 h-4 shrink-0" />
                  <span className="text-sm font-extrabold truncate">
                    Panel Animasi ({targets.filter((t) => t.config.style !== 'tiada').length} Aktif)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAnimPaneOpen(false)}
                  aria-label="Tutup panel animasi"
                  className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 space-y-2 overflow-y-auto flex-1 bg-[#FFF7ED]/40">
                {targets.filter((t) => t.config.style !== 'tiada').length === 0 ? (
                  <div className="py-10 text-center text-xs font-semibold text-slate-500">
                    Tiada kesan animasi aktif pada objek slaid ini. Pilih elemen dan pilih kesan animasi di bar bawah.
                  </div>
                ) : (
                  targets
                    .filter((t) => t.config.style !== 'tiada')
                    .map((item, idx) => {
                      const isSel = item.id === activeTargetId;
                      const durS = (
                        getAnimSpeedDurationMs(
                          item.config.speed,
                          item.config.mode,
                          item.config.durationMs
                        ) / 1000
                      ).toFixed(2);
                      return (
                        <div
                          key={item.id}
                          onClick={() => onSelectTarget(item.id)}
                          className={`rounded-2xl border p-2.5 space-y-2 transition-colors cursor-pointer ${
                            isSel
                              ? 'bg-white border-[#FA5500] ring-2 ring-[#FA5500]/25 shadow-sm'
                              : 'bg-white/90 border-orange-200 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="w-6 h-6 rounded-lg bg-[#040D54] text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-extrabold text-[#040D54] truncate">
                                  {item.label}
                                </div>
                                <div className="text-[10px] font-bold text-[#C93F00]">
                                  {getBentangAnimLabel(item.config.style)} · {durS}s
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {onReorderTarget && item.id.startsWith('el:') && (
                                <>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onReorderTarget(item.id, 'up');
                                    }}
                                    title="Naikkan urutan"
                                    className="w-7 h-7 rounded-lg border border-orange-200 bg-orange-50 text-[#040D54] flex items-center justify-center cursor-pointer"
                                  >
                                    <ArrowUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onReorderTarget(item.id, 'down');
                                    }}
                                    title="Turunkan urutan"
                                    className="w-7 h-7 rounded-lg border border-orange-200 bg-orange-50 text-[#040D54] flex items-center justify-center cursor-pointer"
                                  >
                                    <ArrowDown className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const cleared = getDefaultConfigForStyle('tiada');
                                  if (onUpdateTargetConfig) {
                                    onUpdateTargetConfig(item.id, cleared);
                                  } else if (item.id === activeTargetId) {
                                    onChangeConfig(cleared);
                                  }
                                }}
                                title="Buang animasi"
                                className="w-7 h-7 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={item.config.startTrigger || 'onClick'}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => {
                                const next = {
                                  ...item.config,
                                  startTrigger: e.target.value as BentangAnimStartTrigger,
                                };
                                if (onUpdateTargetConfig) onUpdateTargetConfig(item.id, next);
                                else if (item.id === activeTargetId) onChangeConfig(next);
                              }}
                              aria-label="Mula animasi"
                              className="min-h-[30px] px-2 rounded-lg border border-orange-200 bg-orange-50/50 text-[11px] font-bold text-[#040D54]"
                            >
                              <option value="onClick">Mula: Pada Klik</option>
                              <option value="withPrevious">Bersama Sebelum</option>
                              <option value="afterPrevious">Selepas Sebelum</option>
                            </select>

                            <select
                              value={String(
                                getAnimSpeedDurationMs(
                                  item.config.speed,
                                  item.config.mode,
                                  item.config.durationMs
                                )
                              )}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => {
                                const next = {
                                  ...item.config,
                                  durationMs: Number(e.target.value) || 700,
                                };
                                if (onUpdateTargetConfig) onUpdateTargetConfig(item.id, next);
                                else if (item.id === activeTargetId) onChangeConfig(next);
                              }}
                              aria-label="Durasi animasi"
                              className="min-h-[30px] px-2 rounded-lg border border-orange-200 bg-orange-50/50 text-[11px] font-bold text-[#040D54]"
                            >
                              <option value="350">Durasi: 0.35s</option>
                              <option value="500">Durasi: 0.50s</option>
                              <option value="720">Durasi: 0.72s</option>
                              <option value="1000">Durasi: 1.00s</option>
                              <option value="1400">Durasi: 1.40s</option>
                              <option value="2000">Durasi: 2.00s</option>
                            </select>
                          </div>
                        </div>
                      );
                    })
                )}
              </div>

              <div className="px-4 py-2.5 bg-white border-t border-orange-200 flex items-center justify-between gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onReplayAll()}
                  className="min-h-[36px] px-4 py-1.5 rounded-xl bg-[#040D54] hover:bg-[#1E293B] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Main Semua</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsAnimPaneOpen(false)}
                  className="min-h-[36px] px-4 py-1.5 rounded-xl bg-[#FA5500] hover:bg-[#C93F00] text-white text-xs font-bold cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Baris 1: Pemilih Objek Slaid + Butang Pratonton, Panel Animasi & Pilihan Kesan */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 flex-1">
          {targets.map((t) => {
            const isTargetActive = t.id === activeTargetId;
            const styleLabel =
              t.config.style !== 'tiada'
                ? getBentangAnimLabel(t.config.style)
                : null;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTarget(t.id)}
                className={`min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-bold border whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isTargetActive
                    ? 'bg-[#FA5500] text-white border-[#C93F00] shadow-sm'
                    : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                }`}
              >
                <span>{t.label}</span>
                {styleLabel && (
                  <span
                    className={`text-[10px] font-mono ${
                      isTargetActive ? 'text-orange-100' : 'text-[#C93F00]'
                    }`}
                  >
                    · {styleLabel}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onReplayAll}
            style={{ flexDirection: 'column' }}
            title="Pratonton Animasi"
            className="min-w-[54px] px-2 py-1 rounded-xl bg-[#040D54] hover:bg-[#1E293B] text-white flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span className="text-[9px] font-extrabold leading-tight">Pratonton</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAnimPaneOpen(true)}
            style={{ flexDirection: 'column' }}
            title="Buka Panel Animasi"
            className="min-w-[60px] px-2 py-1 rounded-xl bg-white hover:bg-orange-50 text-[#040D54] border border-orange-200 flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer"
          >
            <ListOrdered className="w-3.5 h-3.5 text-[#FA5500]" />
            <span className="text-[9px] font-extrabold leading-tight">Panel</span>
          </button>
          {activeConfig.style !== 'tiada' && (
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              style={{ flexDirection: 'column' }}
              title="Pilihan Kesan & Masa"
              className="min-w-[58px] px-2 py-1 rounded-xl bg-white hover:bg-orange-50 text-[#040D54] border border-orange-200 flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#FA5500]" />
              <span className="text-[9px] font-extrabold leading-tight">Pilihan</span>
            </button>
          )}
          {onApplySlideToAllSlides && (
            <button
              type="button"
              onClick={onApplySlideToAllSlides}
              title={`Terapkan ke semua ${totalSlidesCount} slaid`}
              className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white hover:bg-orange-50 text-[#040D54] border border-orange-200 text-[10px] font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Semua Slaid
            </button>
          )}
        </div>
      </div>

      {/* Baris 2: Tab Kategori Kesan (Semua, Masuk, Penekanan, Keluar, Laluan) + Kawalan Pantas Mula & Durasi */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-0.5">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              { id: 'semua', label: 'Semua' },
              { id: 'masuk', label: 'Masuk' },
              { id: 'penekanan', label: 'Penekanan' },
              { id: 'keluar', label: 'Keluar' },
              { id: 'laluan', label: 'Laluan' },
            ] as const
          ).map((tab) => {
            const isCatActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`min-h-[28px] px-2.5 py-1 rounded-lg text-[11px] font-extrabold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isCatActive
                    ? 'bg-[#C93F00] text-white border-[#9A3412] shadow-xs'
                    : 'bg-white/90 text-[#040D54] border-orange-200 hover:bg-orange-50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeConfig.style !== 'tiada' && (
          <div className="flex items-center gap-1.5 overflow-x-auto shrink-0">
            <select
              value={activeConfig.startTrigger || 'onClick'}
              onChange={(e) =>
                onChangeConfig({
                  ...activeConfig,
                  startTrigger: e.target.value as BentangAnimStartTrigger,
                })
              }
              aria-label="Mula Animasi"
              className="min-h-[28px] px-2 rounded-lg border border-orange-200 bg-white text-[10px] font-bold text-[#040D54]"
            >
              <option value="onClick">Mula: Klik</option>
              <option value="withPrevious">Bersama Sebelum</option>
              <option value="afterPrevious">Selepas Sebelum</option>
            </select>

            <select
              value={String(
                getAnimSpeedDurationMs(
                  activeConfig.speed,
                  activeConfig.mode,
                  activeConfig.durationMs
                )
              )}
              onChange={(e) =>
                onChangeConfig({
                  ...activeConfig,
                  durationMs: Number(e.target.value) || 720,
                })
              }
              aria-label="Durasi Animasi"
              className="min-h-[28px] px-2 rounded-lg border border-orange-200 bg-white text-[10px] font-bold text-[#040D54]"
            >
              <option value="350">0.35s</option>
              <option value="500">0.50s</option>
              <option value="720">0.72s</option>
              <option value="1000">1.00s</option>
              <option value="1400">1.40s</option>
              <option value="2000">2.00s</option>
              <option value="3000">3.00s</option>
            </select>
          </div>
        )}
      </div>

      {/* Baris 3: Kotak "Tiada" + Trek Geser Mendatar (Anak Panah ‹ & › + Skrol Licin) */}
      <div
        className="relative rounded-2xl border border-slate-300/90 p-2 flex items-stretch gap-2 overflow-hidden"
        style={{
          backgroundColor: '#EAECEF',
          backgroundImage:
            'repeating-linear-gradient(135deg, rgba(255,255,255,0.42) 0px, rgba(255,255,255,0.42) 14px, rgba(203,213,225,0.22) 14px, rgba(203,213,225,0.22) 28px)',
        }}
      >
        {/* Kotak "Tiada" Tetap di Kiri */}
        {(() => {
          const isTiadaSelected = activeConfig.style === 'tiada';
          return (
            <div
              ref={(el) => {
                itemRefs.current['tiada'] = el;
              }}
              className="shrink-0 my-1"
            >
              <button
                type="button"
                onClick={() => handleSelectStyle('tiada')}
                title="Tiada Animasi"
                className={`w-[82px] sm:w-[90px] rounded-xl p-1.5 flex flex-col items-center gap-1 transition-all duration-150 cursor-pointer relative ${
                  isTiadaSelected
                    ? 'bg-white border-2 border-[#FA5500] ring-2 ring-[#FA5500]/45 shadow-[0_0_14px_rgba(250,85,0,0.35)] z-10'
                    : 'bg-white/90 hover:bg-white border border-slate-300 shadow-xs'
                }`}
              >
                <div className="relative w-full h-10 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center justify-center overflow-hidden">
                  {renderAnimStyleIcon('tiada')}
                </div>
                <span
                  className={`text-[11px] font-bold leading-tight whitespace-nowrap ${
                    isTiadaSelected ? 'text-[#C93F00]' : 'text-[#1E293B]'
                  }`}
                >
                  Tiada
                </span>
              </button>
            </div>
          );
        })()}

        {/* Anak Panah Kiri ‹ */}
        <button
          type="button"
          onClick={() => scrollCarouselBy(-260)}
          aria-label="Skrol trek animasi ke kiri"
          title="Skrol kiri"
          className="shrink-0 w-7 my-1 rounded-xl bg-white/95 hover:bg-white active:scale-95 border border-slate-300 text-[#040D54] font-extrabold text-lg flex items-center justify-center shadow-xs transition-all cursor-pointer"
        >
          ‹
        </button>

        {/* Trek Geser Kanan-ke-Kiri */}
        <div
          ref={carouselRef}
          style={{ scrollBehavior: 'smooth', touchAction: 'pan-x' }}
          className="flex-1 flex flex-nowrap items-center gap-2 overflow-x-auto snap-x py-1 px-0.5"
        >
          {filteredItems.map((item) => {
            const isSelected = activeConfig.style === item.id;
            return (
              <div
                key={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                className="snap-start shrink-0 relative"
              >
                <button
                  type="button"
                  onClick={() => handleSelectStyle(item.id)}
                  title={`${item.label} (${
                    item.category === 'masuk'
                      ? 'Masuk'
                      : item.category === 'penekanan'
                      ? 'Penekanan'
                      : 'Keluar'
                  })`}
                  className={`w-[94px] sm:w-[104px] rounded-xl p-1.5 flex flex-col items-center gap-1 transition-all duration-150 cursor-pointer relative ${
                    isSelected
                      ? 'bg-white border-2 border-[#FA5500] ring-2 ring-[#FA5500]/40 shadow-[0_0_14px_rgba(250,85,0,0.35)] z-10'
                      : 'bg-white/95 hover:bg-white border border-slate-300/90 shadow-xs'
                  }`}
                >
                  <div
                    className={`relative w-full h-10 rounded-lg flex items-center justify-center overflow-hidden border ${
                      isSelected
                        ? 'bg-[#FFF7ED] border-orange-300'
                        : 'bg-[#F8FAFC] border-slate-200'
                    }`}
                  >
                    {renderAnimStyleIcon(item.id)}
                  </div>

                  <span
                    className={`w-full text-center text-[11px] font-bold leading-tight truncate px-0.5 ${
                      isSelected ? 'text-[#C93F00]' : 'text-[#1E293B]'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>

                {/* Ikon / Butang Pelaras Tetapan pada Setiap Kad (stopPropagation) */}
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                  }}
                  onClick={(e) => handleOpenSettingsForStyle(e, item.id)}
                  title={`Tetapan: ${item.label}`}
                  aria-label={`Tetapan ${item.label}`}
                  className={`absolute top-2 right-2 z-20 w-5 h-5 rounded-md flex items-center justify-center shadow-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#FA5500] text-white hover:bg-[#C93F00]'
                      : 'bg-slate-800/65 text-white hover:bg-[#FA5500]'
                  }`}
                >
                  <SlidersHorizontal className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Anak Panah Kanan › */}
        <button
          type="button"
          onClick={() => scrollCarouselBy(260)}
          aria-label="Skrol trek animasi ke kanan"
          title="Skrol kanan"
          className="shrink-0 w-7 my-1 rounded-xl bg-white/95 hover:bg-white active:scale-95 border border-slate-300 text-[#040D54] font-extrabold text-lg flex items-center justify-center shadow-xs transition-all cursor-pointer"
        >
          ›
        </button>
      </div>
    </div>
  );
};
