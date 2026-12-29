import React, { useRef, useEffect, useState } from 'react';
import {
  FileText,
  Presentation,
  Table,
  Layers,
  Clapperboard,
  LayoutTemplate,
  Heart,
  FolderOpen,
  Settings,
  FileCheck,
  Receipt,
  Award,
  BookOpen,
  ClipboardList,
  Coins,
  UserCheck,
  FileSpreadsheet,
  BarChart3,
  Users,
  Archive,
} from 'lucide-react';
import { ActiveModule } from '../types/pejabat';

interface CarouselItem {
  id: string;
  label: string;
  module: ActiveModule;
  bgColor: string;
  textColor: string;
  icon: React.ReactNode;
}

const CAROUSEL_20_ITEMS: CarouselItem[] = [
  { id: 'item-1', label: 'Surat', module: 'surat', bgColor: 'bg-blue-600', textColor: 'text-blue-700', icon: <FileText className="w-7 h-7 text-white" /> },
  { id: 'item-2', label: 'Bentang', module: 'bentang', bgColor: 'bg-orange-600', textColor: 'text-orange-600', icon: <Presentation className="w-7 h-7 text-white" /> },
  { id: 'item-3', label: 'Lembar', module: 'lembar', bgColor: 'bg-emerald-600', textColor: 'text-emerald-700', icon: <Table className="w-7 h-7 text-white" /> },
  { id: 'item-4', label: 'Lukis', module: 'lukis', bgColor: 'bg-fuchsia-600', textColor: 'text-fuchsia-700', icon: <Layers className="w-7 h-7 text-white" /> },
  { id: 'item-5', label: 'Layar', module: 'layar', bgColor: 'bg-slate-200', textColor: 'text-slate-700', icon: <Clapperboard className="w-7 h-7 text-slate-600" /> },
  { id: 'item-7', label: 'Kad', module: 'kad', bgColor: 'bg-purple-600', textColor: 'text-purple-700', icon: <Heart className="w-7 h-7 text-white" /> },
  { id: 'item-6', label: 'Templat', module: 'templat', bgColor: 'bg-amber-500', textColor: 'text-amber-600', icon: <LayoutTemplate className="w-7 h-7 text-white" /> },
  { id: 'item-8', label: 'Laci', module: 'laci', bgColor: 'bg-slate-700', textColor: 'text-slate-800', icon: <FolderOpen className="w-7 h-7 text-white" /> },
  { id: 'item-9', label: 'Kertas Kerja', module: 'surat', bgColor: 'bg-indigo-600', textColor: 'text-indigo-700', icon: <FileCheck className="w-7 h-7 text-white" /> },
  { id: 'item-10', label: 'Invoice', module: 'lembar', bgColor: 'bg-teal-600', textColor: 'text-teal-700', icon: <Receipt className="w-7 h-7 text-white" /> },
  { id: 'item-11', label: 'Sijil', module: 'bentang', bgColor: 'bg-amber-600', textColor: 'text-amber-700', icon: <Award className="w-7 h-7 text-white" /> },
  { id: 'item-12', label: 'Nota', module: 'surat', bgColor: 'bg-yellow-500', textColor: 'text-yellow-700', icon: <BookOpen className="w-7 h-7 text-white" /> },
  { id: 'item-13', label: 'Minit', module: 'surat', bgColor: 'bg-sky-600', textColor: 'text-sky-700', icon: <ClipboardList className="w-7 h-7 text-white" /> },
  { id: 'item-14', label: 'Bajet', module: 'lembar', bgColor: 'bg-emerald-700', textColor: 'text-emerald-800', icon: <Coins className="w-7 h-7 text-white" /> },
  { id: 'item-15', label: 'Resume', module: 'surat', bgColor: 'bg-rose-600', textColor: 'text-rose-700', icon: <UserCheck className="w-7 h-7 text-white" /> },
  { id: 'item-16', label: 'Borang', module: 'surat', bgColor: 'bg-cyan-600', textColor: 'text-cyan-700', icon: <FileSpreadsheet className="w-7 h-7 text-white" /> },
  { id: 'item-17', label: 'Carta', module: 'lembar', bgColor: 'bg-blue-500', textColor: 'text-blue-600', icon: <BarChart3 className="w-7 h-7 text-white" /> },
  { id: 'item-18', label: 'Direktori', module: 'laci', bgColor: 'bg-slate-600', textColor: 'text-slate-700', icon: <Users className="w-7 h-7 text-white" /> },
  { id: 'item-19', label: 'Arkib', module: 'laci', bgColor: 'bg-amber-700', textColor: 'text-amber-800', icon: <Archive className="w-7 h-7 text-white" /> },
  { id: 'item-20', label: 'Tetapan', module: 'tetapan', bgColor: 'bg-slate-800', textColor: 'text-slate-900', icon: <Settings className="w-7 h-7 text-white" /> },
];

interface InfiniteCircularCarouselProps {
  onSelectModule: (module: ActiveModule) => void;
}

export const InfiniteCircularCarousel: React.FC<InfiniteCircularCarouselProps> = ({
  onSelectModule,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  // Triple clone items for seamless infinite scroll loopback
  const tripleItems = [...CAROUSEL_20_ITEMS, ...CAROUSEL_20_ITEMS, ...CAROUSEL_20_ITEMS];

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    // Jump to middle set
    const itemWidth = 110; // approximate item width + gap
    el.scrollLeft = CAROUSEL_20_ITEMS.length * itemWidth;

    const handleScroll = () => {
      if (!el) return;
      const singleSetWidth = CAROUSEL_20_ITEMS.length * itemWidth;
      if (el.scrollLeft < singleSetWidth * 0.5) {
        el.scrollLeft += singleSetWidth;
      } else if (el.scrollLeft > singleSetWidth * 2.5) {
        el.scrollLeft -= singleSetWidth;
      }
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    startXRef.current = e.clientX;
    if (containerRef.current) {
      scrollLeftRef.current = containerRef.current.scrollLeft;
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !containerRef.current) return;
    const dx = e.clientX - startXRef.current;
    containerRef.current.scrollLeft = scrollLeftRef.current - dx;
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="w-full bg-white/95 rounded-[28px] shadow-[0_14px_38px_rgba(30,41,59,0.08)] p-5 sm:p-7 border border-white/80 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base sm:text-lg md:text-xl font-bold text-[#1e3a8a] tracking-tight">
          Navigasi Pantas (20 Ikon Pilihan)
        </h2>
        <span className="text-xs font-bold text-slate-500">
          Geser Kiri / Kanan (Infinite Loop)
        </span>
      </div>

      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="w-full overflow-x-auto scrollbar-none flex items-center gap-4 py-2 cursor-grab active:cursor-grabbing select-none"
        style={{ scrollBehavior: isDragging ? 'auto' : 'smooth' }}
      >
        {tripleItems.map((item, index) => (
          <button
            key={`${item.id}-${index}`}
            type="button"
            onClick={() => onSelectModule(item.module)}
            className="group flex flex-col items-center gap-2 shrink-0 p-1 focus:outline-none cursor-pointer"
          >
            <div
              className={`w-[72px] h-[72px] sm:w-[82px] sm:h-[82px] rounded-full ${item.bgColor} shadow-md flex items-center justify-center transition-transform duration-150 group-hover:scale-105 group-active:scale-95`}
            >
              {item.icon}
            </div>
            <span
              className={`text-xs sm:text-sm font-bold whitespace-nowrap ${item.textColor}`}
            >
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
