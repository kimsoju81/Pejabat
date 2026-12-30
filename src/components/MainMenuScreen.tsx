import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  Search,
  X,
  FileText,
  ChevronRight,
  ChevronUp,
  User,
  Settings,
  FileCheck2,
  HeartHandshake,
  LayoutGrid,
  Languages,
  Check,
} from 'lucide-react';
import {
  ActiveModule,
  SavedWork,
  UserProfile,
  TextScaleOption,
  MemoTask,
  INITIAL_USER_PROFILE,
} from '../types/pejabat';
import { MulaCiptaCircularCarousel } from './MulaCiptaCircularCarousel';
import { TetapanModule, TetapanTabId } from './TetapanModule';
import { PejabatPermissionsState } from './MandatoryPermissionsGate';
import { PWAInstallButton } from './PWAInstallButton';
import { useTranslation, AppLanguage } from '../i18n/I18nContext';

interface MainMenuScreenProps {
  savedWorks: SavedWork[];
  onSelectModule: (module: ActiveModule) => void;
  onOpenWork: (work: SavedWork) => void;
  userProfile?: UserProfile;
  onUpdateProfile?: (profile: UserProfile) => void;
  onClearLaciData?: () => void;
  onRunAutoBackup?: () => Promise<{ fileName: string; statusMessage: string }>;
  onResetAllData?: () => void;
  memoTasks?: MemoTask[];
  onAddMemoTask?: (
    task: Omit<MemoTask, 'id' | 'createdAt' | 'completed'>
  ) => void;
  onToggleMemoTask?: (id: string) => void;
  onDeleteMemoTask?: (id: string) => void;
  permissions?: PejabatPermissionsState;
  onUpdatePermissions?: (next: PejabatPermissionsState) => void;
  textScale?: TextScaleOption;
  onChangeTextScale?: (next: TextScaleOption) => void;
}

export function SuratCircularIcon() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
      <defs>
        <clipPath id="menu-clip-surat">
          <circle cx="50" cy="50" r="50" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="50" fill="#3B71F6" />
      <g clipPath="url(#menu-clip-surat)">
        <polygon points="31,74 69,36 105,72 67,110" fill="#2952C2" opacity="0.55" />
        <path
          d="M31 24 H57 L69 36 V74 A2 2 0 0 1 67 76 H33 A2 2 0 0 1 31 74 Z"
          fill="#7AA4FA"
        />
        <polygon points="57,24 57,36 69,36" fill="#B6CEFD" />
        <path
          d="M41 43 H56 V49 H46 V52 H56 V66 H41 V60 H51 V57 H41 Z"
          fill="#244AB0"
        />
      </g>
    </svg>
  );
}

export function BentangCircularIcon() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
      <defs>
        <clipPath id="menu-clip-bentang">
          <circle cx="50" cy="50" r="50" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="50" fill="#FA5500" />
      <g clipPath="url(#menu-clip-bentang)">
        <polygon points="24,62 76,30 110,64 60,114" fill="#C93F00" opacity="0.55" />
        <rect x="47" y="61" width="6" height="14" fill="#C93F00" />
        <path d="M48 67 L35 79 H41 L50 70 Z" fill="#C93F00" />
        <path d="M52 67 L65 79 H59 L50 70 Z" fill="#C93F00" />
        <rect x="21" y="29" width="58" height="5" rx="1.5" fill="#C93F00" />
        <rect x="24" y="34" width="52" height="30" rx="2" fill="#FFD1B3" />
        <path
          d="M30 40 H41 A4 4 0 0 1 45 44 V46 A3 3 0 0 1 43 49 A3 3 0 0 1 45 52 V54 A4 4 0 0 1 41 58 H30 Z M35 44 V47 H40 V44 Z M35 51 V54 H40 V51 Z"
          fill="#FA5500"
        />
        <rect x="52" y="40" width="12" height="9" rx="1" fill="#FA5500" />
        <rect x="59" y="38" width="10" height="7" rx="1" fill="#D94600" />
        <rect x="52" y="53" width="17" height="3" rx="1" fill="#FA5500" />
        <rect x="52" y="58" width="12" height="2.5" rx="1" fill="#FA5500" />
      </g>
    </svg>
  );
}

export function LembarCircularIcon() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
      <defs>
        <clipPath id="menu-clip-lembar">
          <circle cx="50" cy="50" r="50" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="50" fill="#179448" />
      <g clipPath="url(#menu-clip-lembar)">
        <polygon points="28,74 72,34 108,70 64,110" fill="#0F6B33" opacity="0.55" />
        <path
          d="M28 25 H58 L71 38 V73 A2 2 0 0 1 69 75 H30 A2 2 0 0 1 28 73 Z"
          fill="#1B8142"
        />
        <polygon points="58,25 58,38 71,38" fill="#52C47C" />
        <rect x="32" y="41" width="17" height="28" rx="1.5" fill="#B5F2CA" />
        <path d="M36 45 H40 V61 H46 V65 H36 Z" fill="#126D35" />
        <rect x="51" y="41" width="7" height="5.5" rx="0.8" fill="#B5F2CA" />
        <rect x="60" y="41" width="7" height="5.5" rx="0.8" fill="#B5F2CA" />
        <rect x="51" y="48.5" width="7" height="5.5" rx="0.8" fill="#B5F2CA" />
        <rect x="60" y="48.5" width="7" height="5.5" rx="0.8" fill="#B5F2CA" />
        <rect x="51" y="56" width="7" height="5.5" rx="0.8" fill="#B5F2CA" />
        <rect x="60" y="56" width="7" height="5.5" rx="0.8" fill="#B5F2CA" />
        <rect x="51" y="63.5" width="7" height="5.5" rx="0.8" fill="#B5F2CA" />
        <rect x="60" y="63.5" width="7" height="5.5" rx="0.8" fill="#B5F2CA" />
      </g>
    </svg>
  );
}

export function LukisCircularIcon() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
      <defs>
        <clipPath id="menu-clip-lukis">
          <circle cx="50" cy="50" r="50" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="50" fill="#EA42F5" />
      <g clipPath="url(#menu-clip-lukis)">
        <polygon points="24,68 78,24 114,60 60,108" fill="#B024BE" opacity="0.5" />
        <rect x="33" y="23" width="38" height="49" rx="3" fill="#CBD5E1" />
        <rect x="36" y="26" width="32" height="43" rx="1.5" fill="#F8FAFC" />
        <path
          d="M23 39 Q23 32 33 32 H51 Q57 32 57 39 V59 Q57 65 50 65 H32 Q23 65 23 56 Z"
          fill="#FACC15"
        />
        <rect x="27" y="36" width="7" height="7" rx="1.5" fill="#3B82F6" />
        <rect x="37" y="35" width="7" height="7" rx="1.5" fill="#22C55E" />
        <rect x="47" y="36" width="6" height="6" rx="1.5" fill="#EF4444" />
        <rect x="27" y="46" width="7" height="7" rx="1.5" fill="#06B6D4" />
        <rect x="35" y="55" width="7" height="5" rx="1.5" fill="#A855F7" />
        <circle cx="48" cy="55" r="3" fill="#451A03" />
        <g transform="rotate(42 62 42)">
          <rect x="59" y="16" width="6" height="24" rx="2" fill="#2563EB" />
          <rect x="59" y="38" width="6" height="6" fill="#94A3B8" />
          <path d="M59 44 H65 L63 52 Q62 54 60 52 Z" fill="#7C2D12" />
        </g>
      </g>
    </svg>
  );
}

export function KolajCircularIcon() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
      <defs>
        <clipPath id="menu-clip-kolaj">
          <circle cx="50" cy="50" r="50" />
        </clipPath>
        <linearGradient id="kolaj-magenta-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EC4899" />
          <stop offset="100%" stopColor="#BE185D" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill="url(#kolaj-magenta-bg)" />
      <g clipPath="url(#menu-clip-kolaj)">
        {/* Long diagonal shadow matching sibling Pejabat icons */}
        <polygon points="24,72 74,24 112,62 62,112" fill="#831843" opacity="0.48" />
        {/* Outer white collage frame */}
        <rect x="23" y="23" width="54" height="54" rx="8" fill="#FFFFFF" />
        {/* Top-left tall photo cell */}
        <rect x="27.5" y="27.5" width="21" height="27" rx="3" fill="#F472B6" />
        <polygon points="29,52 35.5,41 42,49 45.5,45 47.5,52" fill="#FFF1F2" />
        <circle cx="42.5" cy="34.5" r="3" fill="#FEF08A" />
        {/* Top-right wide photo cell */}
        <rect x="51.5" y="27.5" width="21" height="16" rx="3" fill="#DB2777" />
        <circle cx="58" cy="34" r="3" fill="#FDE047" />
        <polygon points="53,42 61,35 66,39 71,36 71.5,42" fill="#FCE7F3" />
        {/* Bottom-left small photo cell */}
        <rect x="27.5" y="57.5" width="21" height="15" rx="3" fill="#9D174D" />
        <polygon points="29.5,70.5 36.5,62 42,67.5 46.5,64 47.5,70.5" fill="#FBCFE8" />
        {/* Bottom-right tall photo cell */}
        <rect x="51.5" y="46.5" width="21" height="26" rx="3" fill="#F9A8D4" />
        <polygon points="53.5,69.5 60,57 66,65 69.5,61 71.5,69.5" fill="#FFFFFF" />
        <circle cx="65.5" cy="53" r="3" fill="#BE185D" />
      </g>
    </svg>
  );
}

export function PdfCircularIcon() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
      <defs>
        <clipPath id="menu-clip-pdf">
          <circle cx="50" cy="50" r="50" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="50" fill="#86EFAC" />
      <g clipPath="url(#menu-clip-pdf)">
        <polygon points="28,74 71,32 108,69 65,111" fill="#34D399" opacity="0.52" />
        <path
          d="M29 22 H58 L71 35 V75 A3 3 0 0 1 68 78 H32 A3 3 0 0 1 29 75 Z"
          fill="#FFFFFF"
        />
        <polygon points="58,22 58,35 71,35" fill="#A7F3D0" />
        <rect x="35" y="34" width="18" height="3.2" rx="1.6" fill="#BBF7D0" />
        <rect x="35" y="41" width="28" height="3.2" rx="1.6" fill="#D1FAE5" />
        <rect x="24" y="49" width="52" height="19" rx="4.5" fill="#059669" />
        <text
          x="50"
          y="63"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="Arial, sans-serif"
          fontWeight="900"
          fontSize="14.5"
          letterSpacing="1.2"
        >
          PDF
        </text>
      </g>
    </svg>
  );
}

export function LayarCircularIcon() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
      <defs>
        <clipPath id="menu-clip-layar">
          <circle cx="50" cy="50" r="50" />
        </clipPath>
        <linearGradient id="layar-silver-circle-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F1F5F9" />
          <stop offset="50%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill="url(#layar-silver-circle-bg)" />
      <g clipPath="url(#menu-clip-layar)">
        {/* Diagonal shadow matching sibling Pejabat icons */}
        <polygon points="22,68 78,28 112,62 58,108" fill="#64748B" opacity="0.34" />
        {/* Crisp white video frame */}
        <rect x="22" y="29" width="56" height="42" rx="6" fill="#FFFFFF" />
        {/* Silver-slate clapperboard header */}
        <path
          d="M22 35 A6 6 0 0 1 28 29 H72 A6 6 0 0 1 78 35 V42 H22 Z"
          fill="#64748B"
        />
        <path
          d="M34 29 L40 42 M49 29 L55 42 M64 29 L70 42"
          stroke="#F1F5F9"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Clean play triangle inside silver accent */}
        <circle cx="50" cy="56" r="9.5" fill="#E2E8F0" />
        <polygon points="47.5,51.5 47.5,60.5 55.5,56" fill="#475569" />
      </g>
    </svg>
  );
}

export function TemplatCircularIcon() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
      <defs>
        <clipPath id="menu-clip-templat">
          <circle cx="50" cy="50" r="50" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="50" fill="#FACC15" />
      <g clipPath="url(#menu-clip-templat)">
        {/* Long flat diagonal shadow matching sibling icons */}
        <polygon points="24,74 76,26 112,62 60,110" fill="#CA8A04" opacity="0.45" />
        {/* Main crisp template frame */}
        <rect x="24" y="24" width="52" height="52" rx="7" fill="#FFFFFF" />
        {/* Top banner block */}
        <rect x="30" y="30" width="40" height="14" rx="3" fill="#F59E0B" />
        <rect x="34" y="35" width="18" height="4" rx="2" fill="#FEF3C7" />
        {/* Bottom-left tall layout block */}
        <rect x="30" y="48" width="18" height="22" rx="3" fill="#FDE047" />
        {/* Bottom-right stacked grid blocks */}
        <rect x="52" y="48" width="18" height="9" rx="2.5" fill="#F97316" />
        <rect x="52" y="61" width="18" height="9" rx="2.5" fill="#FB923C" />
        {/* Crisp 4-point design sparkle badge */}
        <path
          d="M73 19 L75 25 L81 27 L75 29 L73 35 L71 29 L65 27 L71 25 Z"
          fill="#FFFFFF"
        />
      </g>
    </svg>
  );
}

export function KadJemputanCircularIcon() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
      <defs>
        <clipPath id="menu-clip-kad">
          <circle cx="50" cy="50" r="50" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="50" fill="#8D3DF8" />
      <g clipPath="url(#menu-clip-kad)">
        <polygon points="22,74 78,28 112,68 60,108" fill="#6320BF" opacity="0.52" />
        {/* Arch invitation card */}
        <path
          d="M27 72 V44 C27 30 37 21 50 21 C63 21 73 30 73 44 V72 C73 74.8 70.8 77 68 77 H32 C29.2 77 27 74.8 27 72 Z"
          fill="#FFFDF9"
        />
        <path
          d="M32 70 V45 C32 34 40 26.5 50 26.5 C60 26.5 68 34 68 45 V70"
          fill="none"
          stroke="#C4B5FD"
          strokeWidth="2.4"
        />
        {/* Heart / seal emblem */}
        <path
          d="M50 53 C46 49.5 41.5 46.5 41.5 42.3 C41.5 39.2 43.9 37 46.7 37 C48.4 37 49.6 37.9 50 39.1 C50.4 37.9 51.6 37 53.3 37 C56.1 37 58.5 39.2 58.5 42.3 C58.5 46.5 54 49.5 50 53 Z"
          fill="#7C3AED"
        />
        {/* Delicate invitation text lines */}
        <rect x="38" y="59" width="24" height="3.2" rx="1.6" fill="#A78BFA" />
        <rect x="42" y="65" width="16" height="2.6" rx="1.3" fill="#DDD6FE" />
      </g>
    </svg>
  );
}

export function LaciBoxIllustration() {
  return (
    <svg viewBox="0 0 96 80" className="w-11 h-10 sm:w-14 sm:h-12 md:w-16 md:h-14" aria-hidden="true">
      <path
        d="M20 26 L26 12 H70 L76 26 Z"
        fill="#64748B"
        stroke="#0F172A"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M25 26 V15 H42 L46 19 H68 V26 Z"
        fill="#F59E0B"
        stroke="#0F172A"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M22 33 V20 H40 L45 25 H72 V33 Z"
        fill="#FBBF24"
        stroke="#0F172A"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M20 39 V26 H40 L45 31 H75 V39 Z"
        fill="#FCD34D"
        stroke="#0F172A"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M15 39 H81 L76 66 A3 3 0 0 1 73 69 H23 A3 3 0 0 1 20 66 Z"
        fill="#94A3B8"
        stroke="#0F172A"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <rect
        x="22"
        y="44"
        width="52"
        height="20"
        rx="2"
        fill="#A8B5C9"
        stroke="#0F172A"
        strokeWidth="2.5"
      />
      <path
        d="M40 53 V57 H56 V53"
        fill="none"
        stroke="#0F172A"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TetapanGearIllustration() {
  return (
    <svg viewBox="0 0 96 80" className="w-9 h-8 sm:w-12 sm:h-10 md:w-14 md:h-12" aria-hidden="true">
      <g transform="translate(48,40)">
        <path
          d="M-6,-29 L6,-29 L8,-22 A23,23 0 0,1 14,-19 L20,-23 L29,-14 L25,-8 A23,23 0 0,1 28,-2 L35,0 L35,12 L28,14 A23,23 0 0,1 25,20 L29,26 L20,35 L14,31 A23,23 0 0,1 8,34 L6,41 L-6,41 L-8,34 A23,23 0 0,1 -14,31 L-20,35 L-29,26 L-25,20 A23,23 0 0,1 -28,14 L-35,12 L-35,0 L-28,-2 A23,23 0 0,1 -25,-8 L-29,-14 L-20,-23 L-14,-19 A23,23 0 0,1 -8,-22 Z"
          transform="translate(0,-6)"
          fill="#94A3B8"
          stroke="#0F172A"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle
          cx="0"
          cy="0"
          r="15"
          fill="#CBD5E1"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <circle
          cx="0"
          cy="0"
          r="8"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="3"
        />
      </g>
    </svg>
  );
}

// Koleksi Pantun Melayu Tradisional & Motivasi (tanpa nombor dalam kurungan)
const MALAY_PANTUNS_72: Array<{ r1: string; r2: string; r3: string; r4: string }> = [
  { r1: "Pulau Pandan jauh ke tengah,", r2: "Gunung Daik bercabang tiga,", r3: "Hancur badan dikandung tanah,", r4: "Budi yang baik dikenang juga." },
  { r1: "Anak burung anak merbah,", r2: "Terbang tinggi di atas dahan,", r3: "Belajarlah ilmu dengan tabah,", r4: "Untuk pedoman sepanjang zaman." },
  { r1: "Tanam serai di tepi telaga,", r2: "Tumbuh subur di hujung halaman,", r3: "Adat hidup berbudi bahasa,", r4: "Mulia di dunia disayang teman." },
  { r1: "Buah delima di dalam pasu,", r2: "Bunga melati harum semerbak,", r3: "Ilmu dituntut amal disatu,", r4: "Hidup berkat sentiasa muafakat." },
  { r1: "Anak dara memakai kebaya,", r2: "Pergi ke pekan membeli halia,", r3: "Hati gembira senyum ceria,", r4: "Rezeki melimpah hidup bahagia." },
  { r1: "Pohon ara di tepi muara,", r2: "Tempat perahu singgah nelayan,", r3: "Usaha tangga kejayaan juara,", r4: "Tekad bulat capai impian." },
  { r1: "Burung merpati terbang serumpun,", r2: "Hinggap sebentar di dahan ara,", r3: "Tadbir masa dengan tekun,", r4: "Pasti cemerlang di hari muka." },
  { r1: "Bunga cempaka harum di taman,", r2: "Kembang setaman di waktu pagi,", r3: "Adat bekerja penuh keikhlasan,", r4: "Hasil lumayan bertambah lagi." },
  { r1: "Anak rusa di padang luas,", r2: "Lari riang ke tepi kali,", r3: "Hati jujur minda berkelas,", r4: "Budi bahasa amalan sejati." },
  { r1: "Pergi ke dusun memetik manggis,", r2: "Buah rambutan manis rasanya,", r3: "Jangan bersedih jangan menangis,", r4: "Usaha gigih indah hasilnya." },
  { r1: "Pantai timur ombak berirama,", r2: "Nelayan turun ke laut tenang,", r3: "Usaha gigih penuh utama,", r4: "Kejayaan manis datang menjelang." },
  { r1: "Pisang emas dibawa belayar,", r2: "Masak sebiji di atas peti,", r3: "Hutang emas boleh dibayar,", r4: "Hutang budi dibawa mati." },
  { r1: "Berakit-rakit ke hulu,", r2: "Berenang-renang ke tepian,", r3: "Bersakit-sakit dahulu,", r4: "Bersenang-senang kemudian." },
  { r1: "Kalau ada sumur di ladang,", r2: "Boleh kita menumpang mandi,", r3: "Kalau ada umur yang panjang,", r4: "Boleh kita berjumpa lagi." },
  { r1: "Buah cempedak di luar pagar,", r2: "Ambil galah tolong jolokkan,", r3: "Kami budak baru belajar,", r4: "Kalau salah tolong tunjukkan." },
  { r1: "Pucuk pauh delima batu,", r2: "Anak sembilang di tapak tangan,", r3: "Biar jauh di negeri satu,", r4: "Hilang di mata di hati jangan." },
  { r1: "Kajang Pak Malau kajang berlipat,", r2: "Kajang hamba mengkuang layu,", r3: "Dagang Pak Malau dagang bertempat,", r4: "Dagang hamba musafir lalu." },
  { r1: "Sorong papan tarik papan,", r2: "Buah keranji dalam perahu,", r3: "Suruh makan saya makan,", r4: "Suruh mengaji saya tahu." },
  { r1: "Bunga melur kembang sekaki,", r2: "Mari disusun di dalam dulang,", r3: "Niat luhur kerja diberkati,", r4: "Rezeki halal datang berulang." },
  { r1: "Daun selasih di tepi perigi,", r2: "Dipetik dara di waktu senja,", r3: "Bangun awal di waktu pagi,", r4: "Semangat cekal menggalas kerja." },
  { r1: "Padi menguning di tengah bendang,", r2: "Ditiup bayu lembut beralun,", r3: "Tunduk berisi ilmu dipandang,", r4: "Sifat merendah tetap disantun." },
  { r1: "Bintang timur terang bercahaya,", r2: "Menyinari malam sunyi sekali,", r3: "Sabar dan tekun kunci berjaya,", r4: "Setiap cabaran ditempuh berani." },
  { r1: "Air pasang tenang di kuala,", r2: "Sampan berkayuh menuju pulau,", r3: "Kerja berjemaah ringan segala,", r4: "Muafakat utuh tiada galau." },
  { r1: "Terbang helang tinggi di awan,", r2: "Melihat bumi luas terbentang,", r3: "Hormat-menghormati sesama kawan,", r4: "Hidup harmoni sepanjang zaman." },
  { r1: "Bunga kenanga di atas bukit,", r2: "Harum semerbak ditiup angin,", r3: "Walau bermula sedikit-sedikit,", r4: "Lama-lama menjadi bukit." },
  { r1: "Indah nian tasik di desa,", r2: "Tempat berkumpul burung belibis,", r3: "Gunakan akal serta bijaksana,", r4: "Segala urusan berjalan manis." },
  { r1: "Kain songket tenunan Melayu,", r2: "Dipakai indah di hari raya,", r3: "Bekerja jujur tidak melulu,", r4: "Keberkatan hidup pasti terasa." },
  { r1: "Hujan turun membasahi bumi,", r2: "Tumbuh menghijau segala tanaman,", r3: "Jangan lupa bersyukur di hati,", r4: "Nikmat dikecap membawa aman." },
  { r1: "Pohon beringin rendang sekali,", r2: "Tempat berteduh kala mentari,", r3: "Ilmu dikongsi setiap hari,", r4: "Manfaat mengalir tidak terperi." },
  { r1: "Mentari pagi bersinar cerah,", r2: "Menyambut hari penuh harapan,", r3: "Jangan pernah berputus asa,", r4: "Langkah disusun menuju kejayaan." },
];

interface QuickFunctionMatch {
  module: ActiveModule;
  label: string;
  description: string;
  keywords: string[];
}

const APP_FUNCTION_MATCHES: QuickFunctionMatch[] = [
  {
    module: 'surat',
    label: 'Surat',
    description: 'Cipta dokumen surat rasmi, memo & laporan',
    keywords: ['surat', 'dokumen', 'taip', 'teks', 'docx', 'memo', 'laporan'],
  },
  {
    module: 'bentang',
    label: 'Bentang',
    description: 'Bina slaid pembentangan & kad visual',
    keywords: ['bentang', 'slaid', 'pembentangan', 'slide', 'pptx'],
  },
  {
    module: 'lembar',
    label: 'Lembar',
    description: 'Jadual data, akaun, formula & graf',
    keywords: ['lembar', 'jadual', 'spreadsheet', 'akaun', 'xlsx', 'bajet', 'kira'],
  },
  {
    module: 'lukis',
    label: 'Lukis',
    description: 'Kanvas lukisan, sunting foto & penapis warna',
    keywords: ['lukis', 'gambar', 'foto', 'kanvas', 'lakar', 'png'],
  },
  {
    module: 'kolaj',
    label: 'Kolaj',
    description: 'Gabung foto Peranti, Laci atau Kamera ke susun kolaj',
    keywords: ['kolaj', 'collage', 'foto', 'gambar', 'kamera', 'bento', 'susun'],
  },
  {
    module: 'pdf',
    label: 'PDF',
    description: 'Sunting, taip teks, bubuh gambar, lakar, cetak & simpan dokumen PDF',
    keywords: ['pdf', 'dokumen', 'borang', 'cetak', 'print', 'sunting', 'fail'],
  },
  {
    module: 'layar',
    label: 'Layar',
    description: 'Studio suntingan video & klip sinematik',
    keywords: ['layar', 'video', 'filem', 'sunting', 'clip', 'editor'],
  },
  {
    module: 'kad',
    label: 'Kad',
    description: 'Cipta kad jemputan digital interaktif HTML5 dengan peta, ucapan & muzik',
    keywords: ['kad', 'jemputan', 'kahwin', 'walimatulurus', 'majlis', 'undangan', 'html'],
  },
  {
    module: 'laci',
    label: 'Laci',
    description: 'Arkib fail tersimpan & dokumen tempatan',
    keywords: ['laci', 'fail', 'arkib', 'simpan', 'folder'],
  },
  {
    module: 'tetapan',
    label: 'Tetapan',
    description: 'Profil pengguna, saiz teks & kebenaran sistem',
    keywords: ['tetapan', 'profil', 'kebenaran', 'teks', 'setting'],
  },
  {
    module: 'templat',
    label: 'Templat',
    description: 'Pusat templat reka bentuk & unsur grafik moden',
    keywords: ['templat', 'unsur', 'design', 'grafik', 'elemen', 'poster', 'slaid'],
  },
];

const WORK_TYPE_LABELS: Record<SavedWork['type'], string> = {
  surat: 'Surat',
  lembar: 'Lembar',
  bentang: 'Bentang',
  lukis: 'Lukis',
  layar: 'Layar',
  pdf: 'PDF',
  kad: 'Kad',
};

export const MainMenuScreen: React.FC<MainMenuScreenProps> = ({
  savedWorks,
  onSelectModule,
  onOpenWork,
  userProfile = INITIAL_USER_PROFILE,
  onUpdateProfile = () => {},
  onClearLaciData,
  onRunAutoBackup,
  onResetAllData = () => {},
  memoTasks = [],
  onAddMemoTask = () => {},
  onToggleMemoTask = () => {},
  onDeleteMemoTask = () => {},
  permissions,
  onUpdatePermissions,
  textScale = 'Asal',
  onChangeTextScale,
}) => {
  const { language, setLanguage, t, tr } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [logoLoadError, setLogoLoadError] = useState(false);
  const [activeTopLayer, setActiveTopLayer] = useState<
    TetapanTabId | 'bahasa' | null
  >(null);
  const [isOthersMenuOpen, setIsOthersMenuOpen] = useState(false);
  const othersMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOthersMenuOpen) return;
    const handleClickOutside = (ev: MouseEvent) => {
      if (
        othersMenuRef.current &&
        !othersMenuRef.current.contains(ev.target as Node)
      ) {
        setIsOthersMenuOpen(false);
      }
    };
    const handleKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setIsOthersMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOthersMenuOpen]);
  
  const getRandomPantunIndex = (excludeIndex?: number) => {
    const total = MALAY_PANTUNS_72.length;
    if (total <= 1) return 0;
    let next = Math.floor(Math.random() * total);
    if (excludeIndex !== undefined && next === excludeIndex) {
      next = (next + 1 + Math.floor(Math.random() * (total - 1))) % total;
    }
    return next;
  };

  // Pantun widget state (random initial & random change every 10 seconds with smooth fade)
  const [pantunIndex, setPantunIndex] = useState(() =>
    Math.floor(Math.random() * MALAY_PANTUNS_72.length)
  );
  const [isPantunFading, setIsPantunFading] = useState(false);

  useEffect(() => {
    let fadeTimeout: number | undefined;
    const pantunTimer = window.setInterval(() => {
      setIsPantunFading(true);
      fadeTimeout = window.setTimeout(() => {
        setPantunIndex((prev) => getRandomPantunIndex(prev));
        setIsPantunFading(false);
      }, 300);
    }, 10000); // 10 seconds

    return () => {
      window.clearInterval(pantunTimer);
      if (fadeTimeout !== undefined) {
        window.clearTimeout(fadeTimeout);
      }
    };
  }, []);

  const currentPantun = MALAY_PANTUNS_72[pantunIndex];

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchingFunctions = useMemo(() => {
    if (!normalizedQuery) return [];
    return APP_FUNCTION_MATCHES.filter((item) => {
      const displayLabel = tr(item.label).toLowerCase();
      const displayDesc = tr(item.description).toLowerCase();
      return (
        item.label.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery) ||
        displayLabel.includes(normalizedQuery) ||
        displayDesc.includes(normalizedQuery) ||
        item.keywords.some((kw) => kw.includes(normalizedQuery))
      );
    });
  }, [normalizedQuery, tr]);

  const matchingWorks = useMemo(() => {
    if (!normalizedQuery) return [];
    return savedWorks
      .filter(
        (work) =>
          (work.title || 'Tanpa Tajuk').toLowerCase().includes(normalizedQuery) ||
          WORK_TYPE_LABELS[work.type].toLowerCase().includes(normalizedQuery) ||
          tr(WORK_TYPE_LABELS[work.type]).toLowerCase().includes(normalizedQuery) ||
          (work.fileFormat || '').toLowerCase().includes(normalizedQuery)
      )
      .slice(0, 5);
  }, [normalizedQuery, savedWorks, tr]);

  const isOthersActive =
    isOthersMenuOpen ||
    activeTopLayer === 'aturan' ||
    activeTopLayer === 'tnc' ||
    activeTopLayer === 'sumbangan' ||
    activeTopLayer === 'bahasa';

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-between select-none overflow-y-auto"
      style={{
        background:
          'linear-gradient(180deg, #7B9BFA 0%, #B4BFF9 20%, #EDF2FF 52%, #FCE7F3 80%, #FAD5CD 100%)',
      }}
    >
      {/* LAYER MODAL / PANEL APABILA PROFIL, TETAPAN, T&C, SUMBANGAN ATAU BAHASA DITEKAN */}
      {activeTopLayer !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            activeTopLayer === 'profil'
              ? t('menu.profileTitle')
              : activeTopLayer === 'aturan'
              ? t('menu.settingsTitle')
              : activeTopLayer === 'tnc'
              ? t('menu.tncTitle')
              : activeTopLayer === 'bahasa'
              ? t('menu.languageTitle')
              : t('menu.donationTitle')
          }
          onClick={() => setActiveTopLayer(null)}
          className="fixed inset-0 z-50 bg-[#040D54]/55 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${
              activeTopLayer === 'profil'
                ? 'max-w-xl bg-[#F4F1FD] border-[#D8CFF5]'
                : activeTopLayer === 'bahasa'
                ? 'max-w-lg bg-[#FFFDF5] border-amber-100'
                : 'max-w-4xl bg-[#FFFDF5] border-amber-100'
            } my-auto rounded-[28px] border shadow-[0_24px_60px_rgba(4,13,84,0.32)] overflow-hidden flex flex-col max-h-[90dvh]`}
          >
            {/* Layer Header */}
            <div
              className={`shrink-0 px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 ${
                activeTopLayer === 'profil'
                  ? 'bg-[#B4DACB] text-[#0F172A] border-b border-[#9ACBB8]'
                  : 'bg-[#040D54] text-white'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 ${
                    activeTopLayer === 'profil'
                      ? 'bg-[#E6F4EE] text-[#1E293B]'
                      : 'bg-white/15 font-mono text-amber-200'
                  }`}
                >
                  {t('menu.mainMenu')}
                </span>
                <h2 className="text-sm sm:text-base font-extrabold tracking-tight truncate">
                  {activeTopLayer === 'profil' && t('menu.profileTitle')}
                  {activeTopLayer === 'aturan' && t('menu.settingsTitle')}
                  {activeTopLayer === 'tnc' && t('menu.tncTitle')}
                  {activeTopLayer === 'sumbangan' && t('menu.donationTitle')}
                  {activeTopLayer === 'bahasa' && t('menu.languageTitle')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTopLayer(null)}
                aria-label={t('menu.closeLayer')}
                className={`min-h-[34px] px-3.5 py-1 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                  activeTopLayer === 'profil'
                    ? 'bg-[#E6F4EE] hover:bg-white text-[#0F172A]'
                    : 'bg-white/15 hover:bg-white/25 text-white'
                }`}
              >
                <X className="w-4 h-4" />
                <span>{t('menu.close')}</span>
              </button>
            </div>

            {/* Layer Body */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1">
              {activeTopLayer === 'bahasa' ? (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-base font-extrabold text-[#040D54] flex items-center gap-2">
                      <Languages className="w-5 h-5 text-[#3B71F6]" />
                      <span>{t('language.heading')}</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {t('language.subtitle')}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {(
                      [
                        {
                          code: 'ms' as AppLanguage,
                          titleKey: 'language.msTitle',
                          descKey: 'language.msDesc',
                          shortCode: 'MS',
                          isDefault: true,
                        },
                        {
                          code: 'en' as AppLanguage,
                          titleKey: 'language.enTitle',
                          descKey: 'language.enDesc',
                          shortCode: 'EN',
                          isDefault: false,
                        },
                      ] as const
                    ).map((opt) => {
                      const isCurrent = language === opt.code;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          onClick={() => setLanguage(opt.code)}
                          aria-pressed={isCurrent}
                          className={`w-full p-3.5 sm:p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                            isCurrent
                              ? 'bg-[#040D54] text-[#FFFDF5] border-[#040D54] shadow-[0_8px_22px_rgba(4,13,84,0.22)]'
                              : 'bg-white text-[#040D54] border-amber-200/80 hover:bg-[#F3EFE0]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              data-no-translate="true"
                              className={`w-10 h-10 rounded-xl font-mono text-xs font-black flex items-center justify-center shrink-0 ${
                                isCurrent
                                  ? 'bg-white/15 text-amber-200'
                                  : 'bg-[#F3EFE0] text-[#040D54]'
                              }`}
                            >
                              {opt.shortCode}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  data-no-translate="true"
                                  className="text-sm sm:text-base font-extrabold tracking-tight"
                                >
                                  {t(opt.titleKey)}
                                </span>
                                {opt.isDefault && (
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      isCurrent
                                        ? 'bg-white/15 text-amber-200'
                                        : 'bg-amber-100 text-amber-800'
                                    }`}
                                  >
                                    {t('language.defaultBadge')}
                                  </span>
                                )}
                              </div>
                              <p
                                className={`text-xs mt-0.5 ${
                                  isCurrent ? 'text-slate-200' : 'text-slate-500'
                                }`}
                              >
                                {t(opt.descKey)}
                              </p>
                            </div>
                          </div>

                          <div className="shrink-0 flex items-center gap-1.5">
                            {isCurrent && (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-200 text-[11px] font-extrabold inline-flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" />
                                <span>{t('language.activeBadge')}</span>
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-[11px] text-slate-500 text-center pt-1">
                    {t('language.savedNote')}
                  </p>
                </div>
              ) : (
                <TetapanModule
                  userProfile={userProfile}
                  onUpdateProfile={onUpdateProfile}
                  onClearLaciData={onClearLaciData}
                  onRunAutoBackup={onRunAutoBackup}
                  onResetAllData={onResetAllData}
                  memoTasks={memoTasks}
                  onAddMemoTask={onAddMemoTask}
                  onToggleMemoTask={onToggleMemoTask}
                  onDeleteMemoTask={onDeleteMemoTask}
                  permissions={permissions}
                  onUpdatePermissions={onUpdatePermissions}
                  textScale={textScale}
                  onChangeTextScale={onChangeTextScale}
                  initialTab={activeTopLayer}
                  onTabChange={(tab) => setActiveTopLayer(tab)}
                  hideTopTabBar={true}
                />
              )}
            </div>
          </div>
        </div>
      )}

      <div className="w-full flex-1 max-w-5xl mx-auto px-4 md:px-10 pt-6 sm:pt-8 space-y-6 md:space-y-8 pb-8">
        {/* Top Header: Pejabat Logo + Selamat datang ke Pejabat + PWA Install Button */}
        <header className="flex flex-wrap items-center justify-between gap-4 sm:gap-6 md:gap-7 px-1">
          <div className="flex items-center gap-4 sm:gap-6 md:gap-7">
            <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-[22px] md:rounded-[26px] overflow-hidden shadow-[0_8px_20px_rgba(4,13,84,0.22)] bg-[#040D54] shrink-0 flex items-center justify-center">
              {!logoLoadError ? (
                <img
                  src="./assets/aistudio/Kanvas_Lukis_Baharu_1c92800e.png"
                  alt="Logo Pejabat"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoLoadError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-white font-bold text-xs tracking-wider">
                  <FileText className="w-8 h-8 mb-1 text-amber-300" />
                  <span>PEJABAT</span>
                </div>
              )}
            </div>

            <h1 className="text-[24px] sm:text-[34px] md:text-[40px] lg:text-[46px] font-bold tracking-tight text-[#334155] leading-[1.15]">
              {t('menu.welcomePrefix')}
              <br />
              <span
                data-no-translate="true"
                className="font-['Pacifico'] pejabat-cursive-text text-[36px] sm:text-[46px] md:text-[54px] lg:text-[62px] font-normal inline-block pt-1 pb-1 text-[#1E40AF]"
                style={{ color: '#1E40AF' }}
              >
                Pejabat
              </span>
            </h1>
          </div>

          <PWAInstallButton variant="hero" />
        </header>

        {/* Rounded Search Bar */}
        <div className="relative">
          <div className="flex items-center gap-3 bg-white rounded-full px-4 sm:px-6 md:px-7 h-12 sm:h-14 md:h-15 shadow-[0_6px_20px_rgba(30,41,59,0.08)] border border-white/80 focus-within:ring-2 focus-within:ring-[#3B71F6]">
            <Search className="w-5 h-5 sm:w-6 sm:h-6 text-[#475569] shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('menu.searchPlaceholder')}
              aria-label={t('menu.searchAria')}
              className="w-full bg-transparent text-sm sm:text-base md:text-lg text-[#0F172A] placeholder:text-[#64748B] focus:outline-none"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t('menu.clearSearch')}
                className="min-w-[36px] min-h-[36px] rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Search Results Dropdown */}
          {normalizedQuery.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 z-30 bg-white rounded-2xl shadow-[0_18px_42px_rgba(15,23,42,0.16)] border border-slate-200 overflow-hidden max-h-80 overflow-y-auto">
              {matchingFunctions.length === 0 && matchingWorks.length === 0 ? (
                <div className="px-4 py-5 text-center text-sm text-slate-500">
                  Tiada dokumen atau fungsi ditemui untuk &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {matchingFunctions.map((fn) => (
                    <button
                      key={fn.module}
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        if (fn.module === 'tetapan') {
                          setActiveTopLayer('aturan');
                        } else {
                          onSelectModule(fn.module);
                        }
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900">
                          {fn.label}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {fn.description}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  ))}

                  {matchingWorks.map((work) => (
                    <button
                      key={work.id}
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        onOpenWork(work);
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="min-w-0">
                        <p
                          data-no-translate={work.title ? 'true' : undefined}
                          className="text-sm font-semibold text-slate-900 truncate"
                        >
                          {work.title || t('menu.untitledDoc')}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {tr(WORK_TYPE_LABELS[work.type])}
                          {work.fileFormat ? ` · .${work.fileFormat}` : ''} · {work.updatedAt}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Baris Ikon Modul — Leret ke Kiri dan Kanan Sahaja */}
        <div className="w-full py-1">
          <MulaCiptaCircularCarousel onSelectModule={onSelectModule} />
        </div>

        {/* Gen-Z Modern Pantun Widget (Updates randomly every 10 seconds with smooth fade, text centered, larger, no white box, with text outline/shadow) */}
        <div 
          onClick={() => {
            setIsPantunFading(true);
            window.setTimeout(() => {
              setPantunIndex((prev) => getRandomPantunIndex(prev));
              setIsPantunFading(false);
            }, 300);
          }}
          className="cursor-pointer text-center py-4 px-2 group transition-all"
        >
          <div
            data-no-translate="true"
            className={`space-y-1.5 sm:space-y-2 transition-opacity duration-300 ${isPantunFading ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}
          >
            <p 
              className="text-base sm:text-lg md:text-xl font-bold italic text-slate-900 tracking-wide"
              style={{ textShadow: '0 1px 3px rgba(255,255,255,1), 0 0 12px rgba(255,255,255,0.9), 0 2px 4px rgba(255,255,255,0.8)' }}
            >
              {currentPantun.r1}
            </p>
            <p 
              className="text-base sm:text-lg md:text-xl font-bold italic text-slate-900 tracking-wide"
              style={{ textShadow: '0 1px 3px rgba(255,255,255,1), 0 0 12px rgba(255,255,255,0.9), 0 2px 4px rgba(255,255,255,0.8)' }}
            >
              {currentPantun.r2}
            </p>
            <p 
              className="text-base sm:text-lg md:text-xl font-bold italic text-slate-900 tracking-wide"
              style={{ textShadow: '0 1px 3px rgba(255,255,255,1), 0 0 12px rgba(255,255,255,0.9), 0 2px 4px rgba(255,255,255,0.8)' }}
            >
              {currentPantun.r3}
            </p>
            <p 
              className="text-base sm:text-lg md:text-xl font-bold italic text-slate-900 tracking-wide"
              style={{ textShadow: '0 1px 3px rgba(255,255,255,1), 0 0 12px rgba(255,255,255,0.9), 0 2px 4px rgba(255,255,255,0.8)' }}
            >
              {currentPantun.r4}
            </p>
          </div>
        </div>
      </div>

      {/* PANEL PUTIH KRIM MEMANJANG DI BAWAH SEKALI MODUL MENU UTAMA (Lain-lain di kiri, Profil di kanan sekali) */}
      <nav
        aria-label="Bar Panel Putih Krim Bawah Menu Utama"
        className="w-full shrink-0 sticky bottom-0 bg-[#FFFDF5] shadow-[0_-4px_16px_rgba(15,23,42,0.08)] border-t border-amber-100/80 px-3 sm:px-8 py-2 z-40"
      >
        <div className="max-w-5xl mx-auto flex items-center justify-end gap-2 sm:gap-3">
          {/* Button "Lain-lain" di sebelah kiri button Profil — mengandungi Tetapan, T&C, Sumbangan dan Bahasa */}
          <div ref={othersMenuRef} className="relative">
            {isOthersMenuOpen && (
              <div
                role="menu"
                aria-label={t('menu.othersAria')}
                className="absolute bottom-full right-0 mb-2.5 w-48 sm:w-52 rounded-2xl bg-[#FFFDF5] border border-amber-200/80 shadow-[0_14px_36px_rgba(4,13,84,0.2)] p-1.5 space-y-1 z-50"
              >
                {(
                  [
                    {
                      id: 'aturan' as const,
                      label: t('menu.settings'),
                      icon: Settings,
                      badge: undefined as string | undefined,
                    },
                    {
                      id: 'tnc' as const,
                      label: t('menu.tnc'),
                      icon: FileCheck2,
                      badge: undefined as string | undefined,
                    },
                    {
                      id: 'sumbangan' as const,
                      label: t('menu.donation'),
                      icon: HeartHandshake,
                      badge: undefined as string | undefined,
                    },
                    {
                      id: 'bahasa' as const,
                      label: t('menu.language'),
                      icon: Languages,
                      badge: language.toUpperCase(),
                    },
                  ]
                ).map((item) => {
                  const Icon = item.icon;
                  const isItemActive = activeTopLayer === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsOthersMenuOpen(false);
                        setActiveTopLayer(item.id);
                      }}
                      className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-extrabold tracking-tight flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isItemActive
                          ? 'bg-[#040D54] text-[#FFFDF5]'
                          : 'text-[#040D54] hover:bg-[#F3EFE0]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge && (
                        <span
                          data-no-translate="true"
                          className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] font-black shrink-0 ${
                            isItemActive
                              ? 'bg-white/20 text-amber-200'
                              : 'bg-[#F3EFE0] text-[#040D54]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsOthersMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={isOthersMenuOpen}
              className={`min-h-[38px] px-3.5 sm:px-5 py-1.5 border-0 outline-none rounded-xl text-xs sm:text-sm font-extrabold tracking-tight inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                isOthersActive
                  ? 'bg-[#040D54] text-[#FFFDF5] shadow-xs'
                  : 'bg-transparent text-[#040D54] hover:bg-[#F3EFE0]'
              }`}
            >
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <span>{t('menu.others')}</span>
              <ChevronUp
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                  isOthersMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {/* Button "Profil" di sebelah kanan sekali */}
          <button
            type="button"
            onClick={() => {
              setIsOthersMenuOpen(false);
              setActiveTopLayer((prev) => (prev === 'profil' ? null : 'profil'));
            }}
            aria-expanded={activeTopLayer === 'profil'}
            className={`min-h-[38px] px-3.5 sm:px-5 py-1.5 border-0 outline-none rounded-xl text-xs sm:text-sm font-extrabold tracking-tight inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTopLayer === 'profil'
                ? 'bg-[#040D54] text-[#FFFDF5] shadow-xs'
                : 'bg-transparent text-[#040D54] hover:bg-[#F3EFE0]'
            }`}
          >
            <User className="w-4 h-4 shrink-0" />
            <span>{t('menu.profile')}</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
