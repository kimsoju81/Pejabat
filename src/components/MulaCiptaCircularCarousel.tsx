import React, { useRef, useState } from 'react';
import { ActiveModule } from '../types/pejabat';
import {
  SuratCircularIcon,
  BentangCircularIcon,
  LembarCircularIcon,
  LukisCircularIcon,
  KolajCircularIcon,
  PdfCircularIcon,
  LayarCircularIcon,
  TemplatCircularIcon,
  LaciBoxIllustration,
} from './MainMenuScreen';

interface MulaCiptaItem {
  id: string;
  label: string;
  module: ActiveModule;
  colorClass: string;
  textColor: string;
  renderIcon: () => React.ReactNode;
}

// 5 Ikon Baris Atas: Surat, Lembar, Bentang, Lukis, Kolaj
const TOP_ROW_ITEMS: MulaCiptaItem[] = [
  {
    id: 'mc-surat',
    label: 'Surat',
    module: 'surat',
    colorClass: 'shadow-[0_6px_14px_rgba(59,113,246,0.28)]',
    textColor: 'text-[#1E40AF]',
    renderIcon: () => <SuratCircularIcon />,
  },
  {
    id: 'mc-lembar',
    label: 'Lembar',
    module: 'lembar',
    colorClass: 'shadow-[0_6px_14px_rgba(23,148,72,0.28)]',
    textColor: 'text-[#15803D]',
    renderIcon: () => <LembarCircularIcon />,
  },
  {
    id: 'mc-bentang',
    label: 'Bentang',
    module: 'bentang',
    colorClass: 'shadow-[0_6px_14px_rgba(250,85,0,0.28)]',
    textColor: 'text-[#EA580C]',
    renderIcon: () => <BentangCircularIcon />,
  },
  {
    id: 'mc-lukis',
    label: 'Lukis',
    module: 'lukis',
    colorClass: 'shadow-[0_6px_14px_rgba(234,66,245,0.28)]',
    textColor: 'text-[#A21CAF]',
    renderIcon: () => <LukisCircularIcon />,
  },
  {
    id: 'mc-kolaj',
    label: 'Kolaj',
    module: 'kolaj',
    colorClass: 'shadow-[0_6px_14px_rgba(219,39,119,0.34)]',
    textColor: 'text-[#BE185D]',
    renderIcon: () => <KolajCircularIcon />,
  },
];

// 5 Ikon Baris Bawah: PDF, Layar, Kad, Laci, Templat
const BOTTOM_ROW_ITEMS: MulaCiptaItem[] = [
  {
    id: 'mc-pdf',
    label: 'PDF',
    module: 'pdf',
    colorClass: 'shadow-[0_6px_14px_rgba(52,211,153,0.42)]',
    textColor: 'text-[#047857]',
    renderIcon: () => <PdfCircularIcon />,
  },
  {
    id: 'mc-layar',
    label: 'Layar',
    module: 'layar',
    colorClass:
      'bg-gradient-to-br from-[#F1F5F9] via-[#CBD5E1] to-[#94A3B8] shadow-[0_6px_14px_rgba(148,163,184,0.45)] ring-1 ring-white/80',
    textColor: 'text-[#475569]',
    renderIcon: () => <LayarCircularIcon />,
  },
  {
    id: 'mc-kad',
    label: 'Kad',
    module: 'kad',
    colorClass: 'shadow-[0_6px_14px_rgba(141,61,248,0.28)]',
    textColor: 'text-[#7E22CE]',
    renderIcon: () => <KadJemputanCircularIconDemo />,
  },
  {
    id: 'mc-laci',
    label: 'Laci',
    module: 'laci',
    colorClass:
      'bg-white shadow-[0_6px_14px_rgba(30,41,59,0.15)] flex items-center justify-center p-1.5',
    textColor: 'text-[#1E293B]',
    renderIcon: () => <LaciBoxIllustration />,
  },
  {
    id: 'mc-templat',
    label: 'Templat',
    module: 'templat',
    colorClass: 'shadow-[0_6px_14px_rgba(250,204,21,0.38)]',
    textColor: 'text-[#CA8A04]',
    renderIcon: () => <TemplatCircularIcon />,
  },
];

function KadJemputanCircularIconDemo() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
      <defs>
        <clipPath id="menu-clip-kad-demo">
          <circle cx="50" cy="50" r="50" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="50" fill="#8D3DF8" />
      <g clipPath="url(#menu-clip-kad-demo)">
        <polygon points="22,74 78,28 112,68 60,108" fill="#6320BF" opacity="0.52" />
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
        <path
          d="M50 53 C46 49.5 41.5 46.5 41.5 42.3 C41.5 39.2 43.9 37 46.7 37 C48.4 37 49.6 37.9 50 39.1 C50.4 37.9 51.6 37 53.3 37 C56.1 37 58.5 39.2 58.5 42.3 C58.5 46.5 54 49.5 50 53 Z"
          fill="#7C3AED"
        />
        <rect x="38" y="59" width="24" height="3.2" rx="1.6" fill="#A78BFA" />
        <rect x="42" y="65" width="16" height="2.6" rx="1.3" fill="#DDD6FE" />
      </g>
    </svg>
  );
}

interface MulaCiptaCircularCarouselProps {
  onSelectModule: (module: ActiveModule) => void;
}

export const MulaCiptaCircularCarousel: React.FC<MulaCiptaCircularCarouselProps> = ({
  onSelectModule,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [rubberOffsetX, setRubberOffsetX] = useState(0);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const movedRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    movedRef.current = false;
    startXRef.current = e.clientX;
    if (containerRef.current) {
      scrollLeftRef.current = containerRef.current.scrollLeft;
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !containerRef.current) return;
    const dx = e.clientX - startXRef.current;
    if (Math.abs(dx) > 6) {
      movedRef.current = true;
    }
    const el = containerRef.current;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll > 2) {
      el.scrollLeft = scrollLeftRef.current - dx;
      setRubberOffsetX(0);
    } else {
      // Smooth elastic horizontal swipe feedback even when all 4 columns fit on screen
      const damped = Math.max(-44, Math.min(44, dx * 0.35));
      setRubberOffsetX(damped);
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setRubberOffsetX(0);
    window.setTimeout(() => {
      movedRef.current = false;
    }, 40);
  };

  const renderIconButton = (item: MulaCiptaItem) => (
    <button
      key={item.id}
      type="button"
      onClick={() => {
        if (movedRef.current) return;
        onSelectModule(item.module);
      }}
      className="group flex flex-col items-center gap-2 shrink-0 p-1 focus:outline-none cursor-pointer"
    >
      <div
        className={`w-[68px] h-[68px] sm:w-[82px] sm:h-[82px] md:w-[92px] md:h-[92px] lg:w-[100px] lg:h-[100px] rounded-full transition-transform duration-150 group-hover:scale-105 group-active:scale-95 ${item.colorClass}`}
      >
        {item.renderIcon()}
      </div>
      <span
        className={`font-['DynaPuff'] pejabat-cursive-text text-sm sm:text-base md:text-lg lg:text-xl whitespace-nowrap ${item.textColor}`}
        style={{ textShadow: '0 1px 3px rgba(255,255,255,0.95)' }}
      >
        {item.label}
      </span>
    </button>
  );

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={(e) => {
        const el = containerRef.current;
        if (!el) return;
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          el.scrollLeft += e.deltaY;
        }
      }}
      className="w-full overflow-x-auto touch-pan-x scrollbar-none px-2 py-3 cursor-grab active:cursor-grabbing select-none"
    >
      <div
        className="w-full min-w-[350px] max-w-4xl mx-auto flex flex-col gap-5 sm:gap-6"
        style={{
          transform: rubberOffsetX !== 0 ? `translateX(${rubberOffsetX}px)` : undefined,
          transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Baris Atas: 5 Ikon (Surat, Lembar, Bentang, Lukis, Kolaj) */}
        <div className="grid grid-cols-5 items-start justify-items-center gap-1.5 sm:gap-5 md:gap-7">
          {TOP_ROW_ITEMS.map(renderIconButton)}
        </div>

        {/* Baris Bawah: 5 Ikon (PDF, Layar, Laci, Templat, Kalender) */}
        <div className="grid grid-cols-5 items-start justify-items-center gap-1.5 sm:gap-5 md:gap-7">
          {BOTTOM_ROW_ITEMS.map(renderIconButton)}
        </div>
      </div>
    </div>
  );
};
