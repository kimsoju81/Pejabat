export type PejabatToolThemeVariant = 'lukis' | 'layar' | 'bentang';

export interface PejabatToolThemeTokens {
  backdrop: string;
  shell: string;
  header: string;
  title: string;
  subtitle: string;
  stage: string;
  subBar: string;
  footerBar: string;
  cardSurface: string;
  closeBtn: string;
  secondaryBtn: string;
  primaryBtn: string;
  toolActiveBtn: string;
  toolInactiveBtn: string;
  toolDisabledBtn: string;
  segmentWrap: string;
  segmentActive: string;
  segmentInactive: string;
  segmentDivider: string;
  input: string;
  labelText: string;
  mutedText: string;
  accentText: string;
  checkbox: string;
  slider: string;
  tabContainer: string;
  tabActive: string;
  tabInactive: string;
  cropHandleCorner: string;
  cropHandleEdge: string;
  cropFrameBorder: string;
  canvasFrameBorder: string;
  floatingZoomBar: string;
}

export const PEJABAT_TOOL_THEMES: Record<
  PejabatToolThemeVariant,
  PejabatToolThemeTokens
> = {
  // Tema Warna Layer "Lukis": Putih (#FFFFFF) & Lavender-Fuchsia (#FDF4FF), Teks Indigo (#040D54), Aksen Magenta (#C026D3 / #581C87)
  lukis: {
    backdrop: 'bg-[#040D54]/55 backdrop-blur-[2px]',
    shell:
      'bg-[#FFFFFF] text-[#040D54] border-2 border-[#C026D3] rounded-2xl shadow-[0_18px_48px_rgba(88,28,135,0.28)]',
    header: 'bg-[#FDF4FF] border-b-2 border-fuchsia-200',
    title: 'text-[#040D54]',
    subtitle: 'text-[#581C87]/80',
    stage: 'bg-[#FDF4FF]',
    subBar: 'bg-[#FFFFFF] border-t border-fuchsia-200 text-[#040D54]',
    footerBar: 'bg-[#FDF4FF] border-t-2 border-fuchsia-200 text-[#040D54]',
    cardSurface: 'bg-[#FDF4FF] border-2 border-fuchsia-200 rounded-xl',
    closeBtn:
      'bg-[#FFFFFF] hover:bg-[#C026D3] hover:text-[#FFFFFF] text-[#040D54] border-2 border-fuchsia-200 hover:border-[#581C87] rounded-xl',
    secondaryBtn:
      'bg-[#FFFFFF] hover:bg-fuchsia-50 text-[#040D54] border-2 border-fuchsia-200 rounded-xl',
    primaryBtn:
      'bg-[#C026D3] hover:bg-[#A21CAF] text-[#FFFFFF] border-2 border-[#581C87] rounded-xl shadow-[0_4px_12px_rgba(192,38,211,0.32)]',
    toolActiveBtn:
      'bg-[#C026D3] text-[#FFFFFF] border-2 border-[#581C87] rounded-xl shadow-[0_3px_10px_rgba(192,38,211,0.34)] ring-2 ring-[#F0ABFC]/50',
    toolInactiveBtn:
      'bg-[#FFFFFF] text-[#040D54] border-2 border-fuchsia-200 hover:bg-fuchsia-50 rounded-xl',
    toolDisabledBtn:
      'bg-fuchsia-50/60 text-[#040D54]/35 border-2 border-fuchsia-200/70 rounded-xl cursor-not-allowed',
    segmentWrap: 'border-2 border-fuchsia-200 rounded-xl overflow-hidden',
    segmentActive: 'bg-[#C026D3] text-[#FFFFFF]',
    segmentInactive: 'bg-[#FFFFFF] text-[#040D54] hover:bg-fuchsia-50',
    segmentDivider: 'border-l border-fuchsia-200',
    input:
      'bg-[#FFFFFF] text-[#040D54] border-2 border-fuchsia-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C026D3] focus:border-[#C026D3]',
    labelText: 'text-[#040D54]',
    mutedText: 'text-[#581C87]/75',
    accentText: 'text-[#9333EA]',
    checkbox: 'accent-[#C026D3] border-fuchsia-300',
    slider: 'accent-[#C026D3]',
    tabContainer: 'bg-[#FFFFFF] border-b border-fuchsia-200',
    tabActive: 'border-[#C026D3] text-[#C026D3] bg-[#FDF4FF]',
    tabInactive:
      'border-transparent text-[#040D54]/65 hover:text-[#040D54] hover:bg-fuchsia-50/60',
    cropHandleCorner:
      'bg-[#C026D3] border-2 border-[#FFFFFF] shadow-[0_0_0_1px_#581C87]',
    cropHandleEdge: 'bg-[#FFFFFF] border-2 border-[#581C87]',
    cropFrameBorder: 'border-2 border-[#FFFFFF] shadow-[0_0_0_1.5px_#C026D3]',
    canvasFrameBorder: 'border-2 border-fuchsia-300',
    floatingZoomBar:
      'bg-[#FFFFFF] text-[#040D54] border-2 border-[#C026D3] rounded-xl shadow-lg',
  },

  // Tema Warna Layer "Layar": Silver Pastel (#FFFFFF / #F1F5F9 / #E2E8F0), Teks Slate (#1E293B), Aksen Silver Kelabu (#64748B / #475569)
  layar: {
    backdrop: 'bg-slate-900/45 backdrop-blur-[2px]',
    shell:
      'bg-[#FFFFFF] text-[#1E293B] border-2 border-[#94A3B8] rounded-2xl shadow-[0_18px_48px_rgba(71,85,105,0.24)]',
    header: 'bg-[#F1F5F9] border-b-2 border-[#CBD5E1]',
    title: 'text-[#1E293B]',
    subtitle: 'text-[#64748B]',
    stage: 'bg-[#F1F5F9]',
    subBar: 'bg-[#FFFFFF] border-t border-[#CBD5E1] text-[#1E293B]',
    footerBar: 'bg-[#F1F5F9] border-t-2 border-[#CBD5E1] text-[#1E293B]',
    cardSurface: 'bg-[#F8FAFC] border-2 border-[#CBD5E1] rounded-xl',
    closeBtn:
      'bg-[#FFFFFF] hover:bg-[#64748B] hover:text-[#FFFFFF] text-[#334155] border-2 border-[#CBD5E1] hover:border-[#475569] rounded-xl',
    secondaryBtn:
      'bg-[#FFFFFF] hover:bg-[#E2E8F0] text-[#1E293B] border-2 border-[#CBD5E1] rounded-xl',
    primaryBtn:
      'bg-[#64748B] hover:bg-[#475569] text-[#FFFFFF] border-2 border-[#334155] rounded-xl shadow-[0_4px_12px_rgba(100,116,139,0.28)]',
    toolActiveBtn:
      'bg-[#64748B] text-[#FFFFFF] border-2 border-[#334155] rounded-xl shadow-[0_3px_10px_rgba(100,116,139,0.3)] ring-2 ring-[#CBD5E1]',
    toolInactiveBtn:
      'bg-[#FFFFFF] text-[#1E293B] border-2 border-[#CBD5E1] hover:bg-[#F1F5F9] rounded-xl',
    toolDisabledBtn:
      'bg-[#F1F5F9]/70 text-[#94A3B8] border-2 border-[#E2E8F0] rounded-xl cursor-not-allowed',
    segmentWrap: 'border-2 border-[#CBD5E1] rounded-xl overflow-hidden',
    segmentActive: 'bg-[#64748B] text-[#FFFFFF]',
    segmentInactive: 'bg-[#FFFFFF] text-[#1E293B] hover:bg-[#F1F5F9]',
    segmentDivider: 'border-l border-[#CBD5E1]',
    input:
      'bg-[#FFFFFF] text-[#1E293B] border-2 border-[#CBD5E1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#64748B] focus:border-[#64748B]',
    labelText: 'text-[#1E293B]',
    mutedText: 'text-[#64748B]',
    accentText: 'text-[#475569]',
    checkbox: 'accent-[#64748B] border-[#94A3B8]',
    slider: 'accent-[#64748B]',
    tabContainer: 'bg-[#FFFFFF] border-b border-[#CBD5E1]',
    tabActive: 'border-[#64748B] text-[#334155] bg-[#F1F5F9]',
    tabInactive:
      'border-transparent text-[#64748B] hover:text-[#1E293B] hover:bg-[#F1F5F9]/70',
    cropHandleCorner:
      'bg-[#64748B] border-2 border-[#FFFFFF] shadow-[0_0_0_1px_#334155]',
    cropHandleEdge: 'bg-[#FFFFFF] border-2 border-[#475569]',
    cropFrameBorder: 'border-2 border-[#FFFFFF] shadow-[0_0_0_1.5px_#64748B]',
    canvasFrameBorder: 'border-2 border-[#94A3B8]',
    floatingZoomBar:
      'bg-[#FFFFFF] text-[#1E293B] border-2 border-[#94A3B8] rounded-xl shadow-lg',
  },

  // Tema Warna Modul "Bentang": Putih (#FFFFFF) & Oren Lembut (#FFF7ED), Teks Indigo (#040D54), Aksen Oren (#FA5500 / #7C2D12)
  bentang: {
    backdrop: 'bg-[#040D54]/55 backdrop-blur-[2px]',
    shell:
      'bg-[#FFFFFF] text-[#040D54] border-2 border-[#FA5500] rounded-2xl shadow-[0_18px_48px_rgba(124,45,18,0.28)]',
    header: 'bg-[#FFF7ED] border-b-2 border-orange-200',
    title: 'text-[#040D54]',
    subtitle: 'text-[#9A3412]/80',
    stage: 'bg-[#FFF7ED]',
    subBar: 'bg-[#FFFFFF] border-t border-orange-200 text-[#040D54]',
    footerBar: 'bg-[#FFF7ED] border-t-2 border-orange-200 text-[#040D54]',
    cardSurface: 'bg-[#FFF7ED] border-2 border-orange-200 rounded-xl',
    closeBtn:
      'bg-[#FFFFFF] hover:bg-[#FA5500] hover:text-[#FFFFFF] text-[#040D54] border-2 border-orange-200 hover:border-[#7C2D12] rounded-xl',
    secondaryBtn:
      'bg-[#FFFFFF] hover:bg-orange-50 text-[#040D54] border-2 border-orange-200 rounded-xl',
    primaryBtn:
      'bg-[#FA5500] hover:bg-[#C93F00] text-[#FFFFFF] border-2 border-[#7C2D12] rounded-xl shadow-[0_4px_12px_rgba(250,85,0,0.32)]',
    toolActiveBtn:
      'bg-[#FA5500] text-[#FFFFFF] border-2 border-[#7C2D12] rounded-xl shadow-[0_3px_10px_rgba(250,85,0,0.34)] ring-2 ring-orange-300/60',
    toolInactiveBtn:
      'bg-[#FFFFFF] text-[#040D54] border-2 border-orange-200 hover:bg-orange-50 rounded-xl',
    toolDisabledBtn:
      'bg-orange-50/60 text-[#040D54]/35 border-2 border-orange-200/70 rounded-xl cursor-not-allowed',
    segmentWrap: 'border-2 border-orange-200 rounded-xl overflow-hidden',
    segmentActive: 'bg-[#FA5500] text-[#FFFFFF]',
    segmentInactive: 'bg-[#FFFFFF] text-[#040D54] hover:bg-orange-50',
    segmentDivider: 'border-l border-orange-200',
    input:
      'bg-[#FFFFFF] text-[#040D54] border-2 border-orange-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FA5500] focus:border-[#FA5500]',
    labelText: 'text-[#040D54]',
    mutedText: 'text-[#9A3412]/75',
    accentText: 'text-[#C93F00]',
    checkbox: 'accent-[#FA5500] border-orange-300',
    slider: 'accent-[#FA5500]',
    tabContainer: 'bg-[#FFFFFF] border-b border-orange-200',
    tabActive: 'border-[#FA5500] text-[#FA5500] bg-[#FFF7ED]',
    tabInactive:
      'border-transparent text-[#040D54]/65 hover:text-[#040D54] hover:bg-orange-50/60',
    cropHandleCorner:
      'bg-[#FA5500] border-2 border-[#FFFFFF] shadow-[0_0_0_1px_#7C2D12]',
    cropHandleEdge: 'bg-[#FFFFFF] border-2 border-[#7C2D12]',
    cropFrameBorder: 'border-2 border-[#FFFFFF] shadow-[0_0_0_1.5px_#FA5500]',
    canvasFrameBorder: 'border-2 border-orange-300',
    floatingZoomBar:
      'bg-[#FFFFFF] text-[#040D54] border-2 border-[#FA5500] rounded-xl shadow-lg',
  },
};
