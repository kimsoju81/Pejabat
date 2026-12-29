import {
  KadFontPairingId,
  KadFrameCategory,
  KadFrameLayout,
  KadFrameStyle,
  KadJemputanData,
  KadJemputanWishItem,
  KadOccasionPresetId,
  KadTemplateId,
  SavedKadJemputanWork,
} from '../types/pejabat';
import {
  DEFAULT_KAD_FRAME_CATEGORY,
  DEFAULT_KAD_FRAME_LAYOUT,
  KAD_FRAME_CATEGORIES,
  KAD_FRAME_LAYOUT_GROUPS,
  KAD_FRAME_LAYOUT_OPTIONS,
  KAD_FRAME_OPTIONS,
  KadFrameOption,
  buildKadFrameDecorHtml,
  buildKadFrameExtraCss,
  getFramesByCategory,
  getKadFrameCategoryOfStyle,
  getKadFrameLayoutGroupOfLayout,
  getKadFrameLayoutOption,
  getKadFrameOption,
  getLayoutsByGroup,
} from './kadFrames';

import {
  KAD_CATEGORY_TABS,
  KAD_FONT_PAIRINGS,
  KAD_TEMPLATES,
  KadCategoryTabMeta,
  KadFontPairingOption,
  KadTemplateCategoryLabel,
  KadTemplateDefinition,
  getKadFontPairingById,
  getKadTemplateById,
  getKadTemplatesByCategoryKey,
} from './kadTemplates28';
import {
  buildKadCornerDecorSvg,
  buildKadTemplateThumbnailSvg,
} from './kadMotifsSvg';
import {
  KadLayoutRenderContext,
  buildKadLayoutExtraCss,
  renderKadCoverHtml,
  renderKadMainContentHtml,
} from './kadLayoutEngines';

export {
  DEFAULT_KAD_FRAME_CATEGORY,
  DEFAULT_KAD_FRAME_LAYOUT,
  KAD_CATEGORY_TABS,
  KAD_FONT_PAIRINGS,
  KAD_FRAME_CATEGORIES,
  KAD_FRAME_LAYOUT_GROUPS,
  KAD_FRAME_LAYOUT_OPTIONS,
  KAD_FRAME_OPTIONS,
  KAD_TEMPLATES,
  buildKadTemplateThumbnailSvg,
  getFramesByCategory,
  getKadFontPairingById,
  getKadFrameCategoryOfStyle,
  getKadFrameLayoutGroupOfLayout,
  getKadFrameLayoutOption,
  getKadFrameOption,
  getKadTemplateById,
  getKadTemplatesByCategoryKey,
  getLayoutsByGroup,
};
export type {
  KadCategoryTabMeta,
  KadFontPairingOption,
  KadFrameOption,
  KadTemplateCategoryLabel,
  KadTemplateDefinition,
};

export const DEFAULT_KAD_ACCENT_COLOR = '#9c7834';
export const DEFAULT_KAD_BG_COLOR = '#faf6ee';
export const DEFAULT_KAD_TEMPLATE_ID: KadTemplateId = 'walimatulurus-klasik-khat';
export const DEFAULT_KAD_FRAME_STYLE: KadFrameStyle = 'arch';
export const DEFAULT_KAD_FONT_PAIRING: KadFontPairingId = 'khat-klasik';
export const DEFAULT_KAD_OCCASION_PRESET: KadOccasionPresetId = 'islam';
export const KAD_CLOUD_STUB_STORAGE_KEY = 'pejabat_kad_cloud_stub_v1';

export interface KadOccasionPresetOption {
  id: KadOccasionPresetId;
  label: string;
  openingText: string;
  salutationText: string;
  greetingText: string;
  clearSecondaryDate: boolean;
  wishSectionTitle: string;
  wishPromptText: string;
  wishEmptyText: string;
  wishModalTitle: string;
  wishFieldLabel: string;
  wishPlaceholder: string;
  footerText: string;
  defaultWishes: KadJemputanWishItem[];
}

const FESTIVE_WISHES: KadJemputanWishItem[] = [
  {
    id: 'w-1',
    sender: 'Keluarga & Sahabat',
    message: 'Selamat menyambut perayaan dengan penuh kegembiraan dan kemesraan!',
    createdAt: 'Baru sahaja',
  },
  {
    id: 'w-2',
    sender: 'Jiran & Rakan',
    message: 'Semoga sambutan ini membawa kesejahteraan dan kenangan indah bersama.',
    createdAt: 'Semalam',
  },
];

export const KAD_OCCASION_PRESETS: KadOccasionPresetOption[] = [
  {
    id: 'umum',
    label: 'Umum / Tiada Teks Agama (Lalai)',
    openingText: '',
    salutationText: 'Salam Sejahtera & Salam Hormat',
    greetingText:
      'Dengan sukacitanya kami menjemput Tuan/Puan/Encik/Cik sekeluarga untuk hadir memeriahkan majlis kami:',
    clearSecondaryDate: true,
    wishSectionTitle: 'UCAPAN & PESANAN',
    wishPromptText: 'Sampaikan ucapan dan pesanan anda buat kami.',
    wishEmptyText: 'Jadilah orang pertama yang menulis ucapan & pesanan.',
    wishModalTitle: 'Tulis Ucapan & Pesanan',
    wishFieldLabel: 'Ucapan & Pesanan',
    wishPlaceholder: 'Tahniah & semoga majlis berjalan lancar...',
    footerText: 'Kehadiran anda amat kami hargai. Terima kasih!',
    defaultWishes: [
      {
        id: 'w-1',
        sender: 'Keluarga Cikgu Farid',
        message: 'Tahniah! Semoga majlis berjalan lancar dan meriah.',
        createdAt: 'Baru sahaja',
      },
      {
        id: 'w-2',
        sender: 'Nurul & Rakan-rakan',
        message: 'Selamat maju jaya dan semoga sentiasa gembira.',
        createdAt: 'Semalam',
      },
    ],
  },
  {
    id: 'islam',
    label: 'Majlis Islam / Walimatulurus / Aidilfitri',
    openingText: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم',
    salutationText: 'Assalamualaikum W.B.T. & Salam Sejahtera',
    greetingText:
      "Dengan penuh kesyukuran, kami dengan segala hormatnya menjemput Dato'/Datin/Tuan/Puan/Encik/Cik ke majlis kami:",
    clearSecondaryDate: false,
    wishSectionTitle: 'UCAPAN & DOA',
    wishPromptText: 'Titipkan doa dan ucapan buat pasangan ini.',
    wishEmptyText: 'Jadilah orang pertama yang menulis ucapan & doa.',
    wishModalTitle: 'Tulis Ucapan & Doa',
    wishFieldLabel: 'Ucapan & Doa',
    wishPlaceholder: 'Tahniah & semoga sentiasa dalam keberkatan...',
    footerText: 'Kehadiran & doa restu anda amat kami hargai.',
    defaultWishes: [
      {
        id: 'w-1',
        sender: 'Keluarga Cikgu Farid',
        message: 'Tahniah! Semoga majlis berjalan lancar dan diberkati sentiasa.',
        createdAt: 'Baru sahaja',
      },
      {
        id: 'w-2',
        sender: 'Hidayah & Suami',
        message: 'Semoga sentiasa dilimpahi kebahagiaan, rahmat dan rezeki melimpah.',
        createdAt: 'Semalam',
      },
    ],
  },
  {
    id: 'krismas',
    label: 'Hari Krismas (Christmas)',
    openingText: 'Merry Christmas & Happy Holidays',
    salutationText: 'Salam Sejahtera & Seasons Greetings',
    greetingText:
      'Kami dengan penuh kegembiraan menjemput anda sekeluarga untuk bersama-sama meraikan sambutan Hari Krismas:',
    clearSecondaryDate: true,
    wishSectionTitle: 'UCAPAN PERAYAAN',
    wishPromptText: 'Kongsikan ucapan hangat sempena sambutan ini.',
    wishEmptyText: 'Jadilah orang pertama yang berkongsi ucapan perayaan.',
    wishModalTitle: 'Tulis Ucapan Perayaan',
    wishFieldLabel: 'Ucapan Perayaan',
    wishPlaceholder: 'Selamat menyambut Hari Krismas & musim perayaan...',
    footerText: 'Kehadiran anda sekeluarga amat kami alu-alukan. Terima kasih!',
    defaultWishes: FESTIVE_WISHES,
  },
  {
    id: 'deepavali',
    label: 'Deepavali (Festival of Lights)',
    openingText: 'Happy Deepavali • இனிய தீபாவளி நல்வாழ்த்துக்கள்',
    salutationText: 'Vanakkam & Salam Sejahtera',
    greetingText:
      'Dengan penuh kemesraan, kami menjemput anda sekeluarga untuk hadir memeriahkan Rumah Terbuka Deepavali kami:',
    clearSecondaryDate: true,
    wishSectionTitle: 'UCAPAN PERAYAAN',
    wishPromptText: 'Kongsikan ucapan hangat sempena sambutan ini.',
    wishEmptyText: 'Jadilah orang pertama yang berkongsi ucapan perayaan.',
    wishModalTitle: 'Tulis Ucapan Perayaan',
    wishFieldLabel: 'Ucapan Perayaan',
    wishPlaceholder: 'Selamat menyambut Deepavali yang penuh cahaya...',
    footerText: 'Kehadiran anda sekeluarga amat kami alu-alukan. Terima kasih!',
    defaultWishes: FESTIVE_WISHES,
  },
  {
    id: 'cny',
    label: 'Tahun Baru Cina (CNY)',
    openingText: 'Gong Xi Fa Cai • 恭喜发财',
    salutationText: 'Salam Sejahtera',
    greetingText:
      'Kami berbesar hati menjemput anda sekeluarga untuk hadir memeriahkan sambutan Tahun Baru Cina:',
    clearSecondaryDate: true,
    wishSectionTitle: 'UCAPAN PERAYAAN',
    wishPromptText: 'Kongsikan ucapan hangat sempena sambutan ini.',
    wishEmptyText: 'Jadilah orang pertama yang berkongsi ucapan perayaan.',
    wishModalTitle: 'Tulis Ucapan Perayaan',
    wishFieldLabel: 'Ucapan Perayaan',
    wishPlaceholder: 'Gong Xi Fa Cai! Semoga sejahtera & makmur...',
    footerText: 'Kehadiran anda sekeluarga amat kami alu-alukan. Terima kasih!',
    defaultWishes: FESTIVE_WISHES,
  },
  {
    id: 'kaamatan',
    label: 'Pesta Kaamatan (Sabah)',
    openingText: 'Kotobian Tadau Tagazo Do Kaamatan',
    salutationText: 'Kopivosian & Salam Sejahtera',
    greetingText:
      'Dengan penuh sukacita, kami menjemput anda sekeluarga untuk bersama-sama meraikan Pesta Kaamatan:',
    clearSecondaryDate: true,
    wishSectionTitle: 'UCAPAN PERAYAAN',
    wishPromptText: 'Kongsikan ucapan hangat sempena sambutan ini.',
    wishEmptyText: 'Jadilah orang pertama yang berkongsi ucapan perayaan.',
    wishModalTitle: 'Tulis Ucapan Perayaan',
    wishFieldLabel: 'Ucapan Perayaan',
    wishPlaceholder: 'Kotobian Tadau Tagazo Do Kaamatan!',
    footerText: 'Kehadiran anda sekeluarga amat kami alu-alukan. Terima kasih!',
    defaultWishes: FESTIVE_WISHES,
  },
  {
    id: 'gawai',
    label: 'Pesta Gawai (Sarawak)',
    openingText: 'Selamat Ari Gawai • Gayu Guru Gerai Nyamai',
    salutationText: 'Salam Sejahtera',
    greetingText:
      'Kami dengan berbesar hati menjemput anda sekeluarga untuk hadir memeriahkan sambutan Hari Gawai:',
    clearSecondaryDate: true,
    wishSectionTitle: 'UCAPAN PERAYAAN',
    wishPromptText: 'Kongsikan ucapan hangat sempena sambutan ini.',
    wishEmptyText: 'Jadilah orang pertama yang berkongsi ucapan perayaan.',
    wishModalTitle: 'Tulis Ucapan Perayaan',
    wishFieldLabel: 'Ucapan Perayaan',
    wishPlaceholder: 'Selamat Ari Gawai, Gayu Guru Gerai Nyamai!',
    footerText: 'Kehadiran anda sekeluarga amat kami alu-alukan. Terima kasih!',
    defaultWishes: FESTIVE_WISHES,
  },
  {
    id: 'hari-jadi',
    label: 'Hari Jadi / Ulang Tahun (Birthday)',
    openingText: 'Selamat Hari Jadi • Happy Birthday',
    salutationText: 'Hai Semua!',
    greetingText:
      'Jom bersama-sama hadir dan memeriahkan majlis sambutan hari jadi yang istimewa ini:',
    clearSecondaryDate: true,
    wishSectionTitle: 'UCAPAN HARI JADI',
    wishPromptText: 'Tinggalkan ucapan manis dan kenangan buat yang diraikan.',
    wishEmptyText: 'Jadilah orang pertama yang meninggalkan ucapan hari jadi.',
    wishModalTitle: 'Tulis Ucapan Hari Jadi',
    wishFieldLabel: 'Ucapan Hari Jadi',
    wishPlaceholder: 'Selamat hari jadi! Semoga sentiasa sihat & bahagia...',
    footerText: 'Jom meriahkan majlis bersama! Kehadiran anda sangat bermakna.',
    defaultWishes: [
      {
        id: 'w-1',
        sender: 'Keluarga & Rakan',
        message: 'Selamat hari jadi! Semoga sentiasa sihat, ceria dan bahagia.',
        createdAt: 'Baru sahaja',
      },
      {
        id: 'w-2',
        sender: 'Aina & Amir',
        message: 'Semoga segala impian tercapai tahun ini. Jumpa di majlis nanti!',
        createdAt: 'Semalam',
      },
    ],
  },
  {
    id: 'tersuai',
    label: 'Tersuai (Custom)',
    openingText: '',
    salutationText: '',
    greetingText: '',
    clearSecondaryDate: false,
    wishSectionTitle: 'UCAPAN & PESANAN',
    wishPromptText: 'Sampaikan ucapan dan pesanan anda buat kami.',
    wishEmptyText: 'Jadilah orang pertama yang menulis ucapan & pesanan.',
    wishModalTitle: 'Tulis Ucapan & Pesanan',
    wishFieldLabel: 'Ucapan & Pesanan',
    wishPlaceholder: 'Tulis ucapan atau pesanan anda di sini...',
    footerText: 'Kehadiran anda amat kami hargai. Terima kasih!',
    defaultWishes: [
      {
        id: 'w-1',
        sender: 'Keluarga Cikgu Farid',
        message: 'Tahniah! Semoga majlis berjalan lancar dan meriah.',
        createdAt: 'Baru sahaja',
      },
      {
        id: 'w-2',
        sender: 'Nurul & Rakan-rakan',
        message: 'Selamat maju jaya dan semoga sentiasa gembira.',
        createdAt: 'Semalam',
      },
    ],
  },
];

export function getKadOccasionPresetById(
  id?: string
): KadOccasionPresetOption {
  return (
    KAD_OCCASION_PRESETS.find((p) => p.id === id) || KAD_OCCASION_PRESETS[0]
  );
}

export type KadTemplateCategory = KadTemplateCategoryLabel;

export const KAD_TEMPLATE_CATEGORIES: KadTemplateCategory[] = [
  'Perkahwinan',
  'Perayaan Islam',
  'Perayaan Lain',
  'Hari Lahir & Ulang Tahun',
  'Kenduri Islamik',
];

export function getKadFrameById(id?: string): KadFrameOption {
  return getKadFrameOption(id);
}

/**
 * Compresses an uploaded image file into a compact base64 Data URL so drafts
 * and standalone downloaded HTML files stay fast and lightweight.
 */
export async function compressKadImageFileToDataUrl(
  file: File,
  maxDimension = 1080,
  quality = 0.82
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Sila pilih fail imej yang sah (.jpg, .png, .webp, .gif).');
  }
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca fail imej.'));
    reader.readAsDataURL(file);
  });

  // Preserve animated GIF / SVG or already tiny images directly
  if (
    file.type === 'image/gif' ||
    file.type === 'image/svg+xml' ||
    file.size < 180 * 1024
  ) {
    return rawDataUrl;
  }

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
      } catch {
        resolve(rawDataUrl);
      }
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export function buildKadSlug(shortCoupleName: string): string {
  const normalized = (shortCoupleName || 'acara')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, '-dan-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return normalized || 'acara';
}

export function createDefaultKadJemputanData(): KadJemputanData {
  const upcoming = new Date();
  upcoming.setDate(upcoming.getDate() + 30);
  const isoDate = upcoming.toISOString().slice(0, 10);
  const displayDate = upcoming.toLocaleDateString('ms-MY', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return {
    title: 'Walimatulurus',
    shortCoupleName: 'Aisyah & Daniel',
    parentsNames:
      'En. Ahmad bin Ismail & Pn. Hjh. Aminah binti Yusof\nserta\nEn. Razak bin Hassan & Pn. Noraini binti Othman',
    groomFullName: 'Muhammad Daniel Hakim bin Razak',
    brideFullName: 'Nur Aisyah Humaira binti Ahmad',
    occasionPreset: DEFAULT_KAD_OCCASION_PRESET,
    openingText: '',
    salutationText: 'Salam Sejahtera & Salam Hormat',
    greetingText:
      'Dengan sukacitanya kami menjemput Tuan/Puan/Encik/Cik sekeluarga untuk hadir memeriahkan majlis kami:',
    eventDate: isoDate,
    eventDateDisplay: displayDate,
    hijriDate: '',
    hideSecondaryDate: false,
    eventTime: '11:00 Pagi – 4:00 Petang',
    venueName: 'Dewan Seri Melati, Putrajaya',
    venueAddress: 'Presint 3, 62100 Wilayah Persekutuan Putrajaya',
    schedule: [
      { id: 'sch-1', time: '11:00 Pagi', activity: 'Ketibaan Tetamu & Jamuan Makan' },
      { id: 'sch-2', time: '12:30 Tengah Hari', activity: 'Ucapan Alu-aluan & Bacaan Doa' },
      { id: 'sch-3', time: '1:30 Petang', activity: 'Sesi Bergambar & Ramah Mesra' },
      { id: 'sch-4', time: '4:00 Petang', activity: 'Majlis Bersurai' },
    ],
    contacts: [
      { id: 'ct-1', name: 'En. Ahmad (Bapa)', role: 'Tuan Rumah', phone: '60123456789' },
      { id: 'ct-2', name: 'Pn. Aminah (Ibu)', role: 'Tuan Rumah', phone: '60198765432' },
    ],
    googleMapsUrl: 'https://maps.google.com/?q=Putrajaya',
    wazeUrl: 'https://waze.com/ul?q=Putrajaya',
    templateId: DEFAULT_KAD_TEMPLATE_ID,
    accentColor: DEFAULT_KAD_ACCENT_COLOR,
    backgroundColor: DEFAULT_KAD_BG_COLOR,
    heroImageUrl: '',
    hideHeroImage: false,
    frameCategory: DEFAULT_KAD_FRAME_CATEGORY,
    frameStyle: DEFAULT_KAD_FRAME_STYLE,
    frameLayout: DEFAULT_KAD_FRAME_LAYOUT,
    fontPairing: DEFAULT_KAD_FONT_PAIRING,
    galleryUrls: ['', '', ''],
    musicUrl: '',
    noMusic: false,
    showWishes: true,
    wishSectionTitle: 'UCAPAN & PESANAN',
    wishPromptText: 'Sampaikan ucapan dan pesanan anda buat kami.',
    footerText: 'Kehadiran anda amat kami hargai. Terima kasih!',
    wishes: [
      {
        id: 'w-1',
        sender: 'Keluarga Cikgu Farid',
        message: 'Tahniah! Semoga majlis berjalan lancar dan meriah.',
        createdAt: 'Baru sahaja',
      },
      {
        id: 'w-2',
        sender: 'Nurul & Rakan-rakan',
        message: 'Selamat maju jaya dan semoga sentiasa gembira.',
        createdAt: 'Semalam',
      },
    ],
    slug: 'aisyah-dan-daniel',
  };
}

export function buildKadDataFromTemplate(
  templateId: string
): KadJemputanData {
  const tpl = getKadTemplateById(templateId);
  const d = tpl.defaults;
  const upcoming = new Date();
  upcoming.setDate(upcoming.getDate() + 30);
  const isoDate = upcoming.toISOString().slice(0, 10);
  const displayDate = upcoming.toLocaleDateString('ms-MY', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return {
    title: d.eventTitle,
    shortCoupleName: d.shortCoupleName,
    parentsNames: d.parentsNames,
    groomFullName: d.groomFullName,
    brideFullName: d.brideFullName,
    occasionPreset: d.occasionPreset,
    openingText: d.openingText,
    salutationText: d.salutationText,
    greetingText: d.greetingText,
    eventDate: isoDate,
    eventDateDisplay: displayDate,
    hijriDate: d.hijriDate,
    hideSecondaryDate: !d.hijriDate,
    eventTime: d.eventTime,
    venueName: d.venueName,
    venueAddress: d.venueAddress,
    schedule: d.schedule.map((item, idx) => ({
      ...item,
      id: `sch-${tpl.id}-${idx + 1}`,
    })),
    contacts: [
      { id: 'ct-1', name: 'Penganjur 1', role: 'Tuan Rumah', phone: '60123456789' },
      { id: 'ct-2', name: 'Penganjur 2', role: 'Tuan Rumah', phone: '60198765432' },
    ],
    googleMapsUrl: `https://maps.google.com/?q=${encodeURIComponent(d.venueName || 'Malaysia')}`,
    wazeUrl: `https://waze.com/ul?q=${encodeURIComponent(d.venueName || 'Malaysia')}`,
    templateId: tpl.id,
    layoutVariant: tpl.layoutVariant,
    borderStyle: tpl.borderStyle,
    sectionStyle: tpl.sectionStyle,
    accentColor: tpl.accentColor,
    backgroundColor: tpl.backgroundColor,
    heroImageUrl: '',
    hideHeroImage: false,
    frameCategory: getKadFrameCategoryOfStyle(tpl.frameStyle),
    frameStyle: tpl.frameStyle,
    frameLayout: DEFAULT_KAD_FRAME_LAYOUT,
    fontPairing: tpl.fontPairing,
    galleryUrls: ['', '', ''],
    musicUrl: '',
    noMusic: false,
    showWishes: true,
    wishSectionTitle: d.wishSectionTitle,
    wishPromptText: d.wishPromptText,
    footerText: d.footerText,
    wishes: d.wishes.map((w, idx) => ({
      ...w,
      id: `w-${tpl.id}-${idx + 1}`,
    })),
    slug: buildKadSlug(d.shortCoupleName),
  };
}

export function createKadWorkFromTemplateId(
  templateId: string,
  customTitle?: string
): SavedKadJemputanWork {
  const tpl = getKadTemplateById(templateId);
  const data = buildKadDataFromTemplate(tpl.id);
  const title =
    (customTitle || '').trim() ||
    `${tpl.name} · ${data.shortCoupleName}`;
  return {
    id: `kad-${tpl.id}-${Date.now()}`,
    type: 'kad',
    title,
    fileFormat: 'html',
    updatedAt: new Date().toLocaleDateString('ms-MY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    kadData: data,
  };
}

export function buildFreshSavedKadWork(
  customTitle?: string
): SavedKadJemputanWork {
  const data = createDefaultKadJemputanData();
  const title =
    (customTitle || '').trim() ||
    `${data.title} · ${data.shortCoupleName}`;
  return {
    id: `kad-${Date.now()}`,
    type: 'kad',
    title,
    fileFormat: 'html',
    updatedAt: new Date().toLocaleDateString('ms-MY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    kadData: data,
  };
}

export function escapeKadHtml(raw: string): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeSafeUrl(
  raw: string,
  allowDataImage = false,
  allowDataAudio = false
): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^blob:/i.test(trimmed)) return trimmed;
  if (allowDataImage && /^data:image\/[a-zA-Z0-9.+-]+;base64,/i.test(trimmed)) {
    return trimmed;
  }
  if (allowDataAudio && /^data:audio\/[a-zA-Z0-9.+-]+;base64,/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

export function normalizeHexColor(
  raw: string,
  fallback = DEFAULT_KAD_ACCENT_COLOR
): string {
  const trimmed = (raw || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`.toLowerCase();
  }
  return fallback;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = normalizeHexColor(hex).slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function isHexColorDark(hex: string): boolean {
  const { r, g, b } = hexToRgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.48;
}

function shiftHexLightness(hex: string, delta: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const toHex = (n: number) => clamp(n).toString(16).padStart(2, '0');
  return `#${toHex(r + delta)}${toHex(g + delta)}${toHex(b + delta)}`;
}

function normalizePhoneDigits(raw: string): string {
  const digits = (raw || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `60${digits.slice(1)}`;
  return digits;
}

function buildGoogleCalendarUrl(data: KadJemputanData): string {
  const dateCompact = (data.eventDate || '').replace(/[^0-9]/g, '');
  const startDay = /^\d{8}$/.test(dateCompact) ? dateCompact : '20260725';
  const startDt = `${startDay}T030000Z`;
  const endDt = `${startDay}T080000Z`;
  const names = [data.groomFullName, data.brideFullName]
    .map((s) => (s || '').trim())
    .filter(Boolean)
    .join(' & ');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${data.title || 'Jemputan Majlis'} - ${data.shortCoupleName || 'Acara'}`,
    dates: `${startDt}/${endDt}`,
    details: `${names}${data.eventTime ? '\n' + data.eventTime : ''}`,
    location: `${data.venueName || ''}${data.venueAddress ? ', ' + data.venueAddress : ''}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function nl2brEscaped(text: string): string {
  return escapeKadHtml(text).replace(/\r?\n/g, '<br/>');
}

function safeJsonForScriptTag(obj: unknown): string {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

function buildFrameCss(
  frameStyle: KadFrameStyle,
  accent: string,
  accentBorder: string,
  isDark: boolean,
  motif: KadTemplateDefinition['motif']
): string {
  const hardInk = '#111111';
  switch (frameStyle) {
    case 'none':
      return `
        border-radius: 16px;
        border: none;
        box-shadow: none;
        background: transparent;
      `;
    case 'circle':
      return `
        border-radius: 28px;
        border: 2px solid ${accentBorder};
        box-shadow: ${isDark ? '0 18px 44px rgba(0,0,0,0.35)' : '0 16px 38px rgba(30,27,75,0.1)'};
      `;
    case 'double':
      return `
        border-radius: ${motif === 'corporate' ? '4px' : '18px'};
        border: 2px solid ${accent};
        outline: 2px solid ${accentBorder};
        outline-offset: -9px;
        box-shadow: ${isDark ? '0 22px 50px rgba(0,0,0,0.45)' : '0 14px 34px rgba(15,23,42,0.08)'};
      `;
    case 'rounded':
      return `
        border-radius: 30px;
        border: 1.5px solid ${accentBorder};
        box-shadow: ${
          motif === 'glass'
            ? '0 20px 44px rgba(124,58,237,0.16), inset 0 1px 0 rgba(255,255,255,0.85)'
            : isDark
              ? '0 18px 44px rgba(0,0,0,0.38)'
              : '0 16px 36px rgba(15,23,42,0.09)'
        };
      `;
    case 'bold-offset':
      return `
        border-radius: 18px;
        border: 3px solid ${hardInk};
        box-shadow: 7px 7px 0 ${hardInk};
      `;
    case 'arch':
    default:
      return `
        border-radius: 999px 999px 26px 26px;
        border: 2px solid ${accentBorder};
        box-shadow: ${
          isDark
            ? 'inset 0 0 0 7px rgba(255,255,255,0.05), 0 18px 42px rgba(0,0,0,0.4)'
            : 'inset 0 0 0 7px rgba(255,255,255,0.65), 0 18px 40px rgba(43,36,30,0.1)'
        };
      `;
  }
}

function buildHeroImageFrameRadius(frameStyle: KadFrameStyle): string {
  switch (frameStyle) {
    case 'circle':
      return '999px';
    case 'arch':
      return '999px 999px 20px 20px';
    case 'double':
    case 'bold-offset':
      return '14px';
    case 'none':
      return '16px';
    case 'rounded':
    default:
      return '22px';
  }
}

function buildTemplateDecorSvg(
  motif: KadTemplateDefinition['motif'],
  accent: string
): string {
  if (motif === 'balloon') {
    return `
      <div class="motif-layer" aria-hidden="true">
        <svg class="motif-top-left" viewBox="0 0 120 140" fill="none">
          <ellipse cx="38" cy="40" rx="22" ry="27" fill="#f472b6" opacity="0.82"/>
          <path d="M38 67 Q32 95 42 125" stroke="#9ca3af" stroke-width="1.6"/>
          <ellipse cx="74" cy="30" rx="18" ry="22" fill="#38bdf8" opacity="0.85"/>
          <path d="M74 52 Q80 84 68 122" stroke="#9ca3af" stroke-width="1.6"/>
          <circle cx="96" cy="68" r="5" fill="#fbbf24"/>
          <rect x="16" y="84" width="8" height="8" rx="2" transform="rotate(24 16 84)" fill="#34d399"/>
        </svg>
        <svg class="motif-top-right" viewBox="0 0 120 140" fill="none">
          <ellipse cx="76" cy="38" rx="22" ry="27" fill="#fbbf24" opacity="0.85"/>
          <path d="M76 65 Q82 95 72 125" stroke="#9ca3af" stroke-width="1.6"/>
          <ellipse cx="42" cy="32" rx="16" ry="20" fill="#a78bfa" opacity="0.82"/>
          <path d="M42 52 Q36 82 48 120" stroke="#9ca3af" stroke-width="1.6"/>
          <circle cx="22" cy="70" r="5" fill="#f472b6"/>
          <rect x="92" y="88" width="8" height="8" rx="2" transform="rotate(-18 92 88)" fill="#38bdf8"/>
        </svg>
      </div>`;
  }
  if (motif === 'garden') {
    return `
      <div class="motif-layer" aria-hidden="true">
        <svg class="motif-top-left" viewBox="0 0 120 120" fill="none">
          <path d="M10 10 Q48 18 58 58 Q22 52 10 10 Z" fill="#6ee7b7" opacity="0.72"/>
          <path d="M8 46 Q40 42 52 78 Q20 78 8 46 Z" fill="#34d399" opacity="0.55"/>
          <circle cx="62" cy="28" r="7" fill="#fdba74"/>
          <circle cx="72" cy="36" r="7" fill="#fed7aa"/>
          <circle cx="62" cy="44" r="7" fill="#fdba74"/>
          <circle cx="52" cy="36" r="7" fill="#fed7aa"/>
          <circle cx="62" cy="36" r="5" fill="#fbbf24"/>
        </svg>
        <svg class="motif-top-right" viewBox="0 0 120 120" fill="none">
          <path d="M110 10 Q72 18 62 58 Q98 52 110 10 Z" fill="#6ee7b7" opacity="0.72"/>
          <path d="M112 46 Q80 42 68 78 Q100 78 112 46 Z" fill="#34d399" opacity="0.55"/>
          <circle cx="52" cy="24" r="6" fill="#fda4af"/>
          <circle cx="60" cy="31" r="6" fill="#fecdd3"/>
          <circle cx="52" cy="38" r="6" fill="#fda4af"/>
          <circle cx="44" cy="31" r="6" fill="#fecdd3"/>
          <circle cx="52" cy="31" r="4" fill="#fde047"/>
        </svg>
      </div>`;
  }
  if (motif === 'space') {
    return `
      <div class="motif-layer" aria-hidden="true">
        <svg class="motif-top-left" viewBox="0 0 120 120" fill="none">
          <path d="M44 20 A24 24 0 1 0 68 56 A19 19 0 1 1 44 20 Z" fill="#fbbf24" opacity="0.92"/>
          <circle cx="88" cy="26" r="3" fill="#fef08a"/>
          <circle cx="24" cy="78" r="2.5" fill="#e0f2fe"/>
          <path d="M84 62 L86 68 L92 70 L86 72 L84 78 L82 72 L76 70 L82 68 Z" fill="#bae6fd"/>
        </svg>
        <svg class="motif-top-right" viewBox="0 0 120 120" fill="none">
          <circle cx="80" cy="34" r="14" fill="#38bdf8" opacity="0.28"/>
          <ellipse cx="80" cy="34" rx="22" ry="6" transform="rotate(-18 80 34)" stroke="#7dd3fc" stroke-width="2" opacity="0.7"/>
          <path d="M36 22 L38 28 L44 30 L38 32 L36 38 L34 32 L28 30 L34 28 Z" fill="#fde047"/>
          <circle cx="94" cy="76" r="3" fill="#f9a8d4"/>
          <circle cx="28" cy="68" r="2.2" fill="#ffffff"/>
        </svg>
      </div>`;
  }
  if (motif === 'y2k') {
    return `
      <div class="motif-layer" aria-hidden="true">
        <svg class="motif-top-left" viewBox="0 0 90 90" fill="none">
          <path d="M30 14 L34 28 L48 32 L34 36 L30 50 L26 36 L12 32 L26 28 Z" fill="${escapeKadHtml(accent)}" opacity="0.45"/>
          <circle cx="60" cy="24" r="4" fill="#fb923c" opacity="0.65"/>
        </svg>
        <svg class="motif-top-right" viewBox="0 0 90 90" fill="none">
          <path d="M58 18 L61 28 L71 31 L61 34 L58 44 L55 34 L45 31 L55 28 Z" fill="#a855f7" opacity="0.48"/>
          <circle cx="30" cy="28" r="3.5" fill="#f472b6" opacity="0.65"/>
        </svg>
      </div>`;
  }
  if (motif === 'emerald') {
    return `
      <div class="motif-layer" aria-hidden="true">
        <svg class="motif-top-left" viewBox="0 0 80 80" fill="none">
          <path d="M12 42 V12 H42" stroke="${escapeKadHtml(accent)}" stroke-width="2" opacity="0.65"/>
          <path d="M18 32 V18 H32" stroke="${escapeKadHtml(accent)}" stroke-width="1" opacity="0.45"/>
          <circle cx="18" cy="18" r="2.5" fill="${escapeKadHtml(accent)}"/>
        </svg>
        <svg class="motif-top-right" viewBox="0 0 80 80" fill="none">
          <path d="M68 42 V12 H38" stroke="${escapeKadHtml(accent)}" stroke-width="2" opacity="0.65"/>
          <path d="M62 32 V18 H48" stroke="${escapeKadHtml(accent)}" stroke-width="1" opacity="0.45"/>
          <circle cx="62" cy="18" r="2.5" fill="${escapeKadHtml(accent)}"/>
        </svg>
      </div>`;
  }
  return '';
}

function buildBackgroundPatternCss(
  motif: KadTemplateDefinition['motif'],
  bgPaper: string,
  accentSoft: string
): string {
  switch (motif) {
    case 'glass':
      return `
        background: linear-gradient(155deg, ${bgPaper} 0%, #e0e7ff 48%, #fce7f3 100%);
      `;
    case 'y2k':
      return `
        background: linear-gradient(160deg, ${bgPaper} 0%, #ffedd5 45%, #f3e8ff 100%);
      `;
    case 'brutal':
      return `
        background-color: ${bgPaper};
        background-image: radial-gradient(rgba(17,17,17,0.12) 1.2px, transparent 1.2px);
        background-size: 18px 18px;
      `;
    case 'balloon':
      return `
        background-color: ${bgPaper};
        background-image:
          radial-gradient(circle at 15% 18%, rgba(244,114,182,0.18) 0 6px, transparent 7px),
          radial-gradient(circle at 82% 24%, rgba(56,189,248,0.18) 0 7px, transparent 8px),
          radial-gradient(circle at 26% 62%, rgba(251,191,36,0.22) 0 5px, transparent 6px),
          radial-gradient(circle at 76% 74%, rgba(52,211,153,0.18) 0 6px, transparent 7px);
      `;
    case 'garden':
      return `
        background-color: ${bgPaper};
        background-image:
          radial-gradient(circle at 10% 10%, rgba(16,185,129,0.13), transparent 42%),
          radial-gradient(circle at 90% 80%, rgba(253,186,116,0.22), transparent 44%);
      `;
    case 'space':
      return `
        background-color: ${bgPaper};
        background-image:
          radial-gradient(circle at 20% 16%, rgba(254,240,138,0.7) 0 1.4px, transparent 2px),
          radial-gradient(circle at 76% 12%, rgba(255,255,255,0.65) 0 1.2px, transparent 1.8px),
          radial-gradient(circle at 88% 40%, rgba(186,230,253,0.6) 0 1.5px, transparent 2px),
          radial-gradient(circle at 14% 52%, rgba(255,255,255,0.5) 0 1.2px, transparent 2px),
          radial-gradient(circle at 60% 78%, rgba(254,240,138,0.55) 0 1.3px, transparent 2px),
          radial-gradient(circle at 30% 88%, rgba(125,211,252,0.45) 0 1.4px, transparent 2px),
          radial-gradient(circle at 50% 0%, rgba(56,189,248,0.2), transparent 45%);
      `;
    case 'emerald':
      return `
        background-color: ${bgPaper};
        background-image:
          radial-gradient(circle at 50% 0%, rgba(212,175,55,0.16), transparent 44%),
          radial-gradient(circle at 85% 90%, rgba(16,185,129,0.18), transparent 48%);
      `;
    case 'corporate':
      return `
        background-color: ${bgPaper};
        background-image: linear-gradient(180deg, rgba(15,41,66,0.06) 0%, transparent 180px);
      `;
    case 'mono':
      return `
        background-color: ${bgPaper};
      `;
    case 'classic':
    default:
      return `
        background-color: ${bgPaper};
        background-image:
          radial-gradient(circle at 12% 10%, ${accentSoft}, transparent 42%),
          radial-gradient(circle at 88% 82%, ${accentSoft}, transparent 44%);
      `;
  }
}

function isWeddingLikeTitle(title: string): boolean {
  return /walimatulurus|kahwin|perkahwinan|nikah|sanding|pertunangan|tunang/i.test(
    title || ''
  );
}

/**
 * Generates a single self-contained interactive HTML5 digital invitation card
 * honoring template, color palette, hero photo, frame style, font pairing,
 * gallery images (URL or base64), music toggle, and embedded JSON for re-import.
 */
export function generateKadJemputanHtml(input: KadJemputanData): string {
  const tpl = getKadTemplateById(input.templateId);
  const fontOpt = getKadFontPairingById(input.fontPairing || tpl.fontPairing);
  const frameStyle: KadFrameStyle = input.frameStyle || tpl.frameStyle;
  const frameCategory: KadFrameCategory =
    input.frameCategory || getKadFrameCategoryOfStyle(frameStyle);
  const frameLayout: KadFrameLayout =
    input.frameLayout || DEFAULT_KAD_FRAME_LAYOUT;
  const motif = tpl.motif;

  const accent = normalizeHexColor(input.accentColor || tpl.accentColor, tpl.accentColor);
  const bgPaper = normalizeHexColor(
    input.backgroundColor || tpl.backgroundColor,
    tpl.backgroundColor
  );
  const isDark = isHexColorDark(bgPaper);
  const ink = isDark
    ? tpl.isDark
      ? tpl.inkColor
      : '#f8fafc'
    : tpl.isDark
      ? '#1e293b'
      : tpl.inkColor;
  const inkMuted = isDark
    ? tpl.isDark
      ? tpl.mutedInkColor
      : '#cbd5e1'
    : tpl.isDark
      ? '#475569'
      : tpl.mutedInkColor;
  const outerBg = isDark
    ? shiftHexLightness(bgPaper, -12)
    : shiftHexLightness(bgPaper, -16);
  const cardBg = isDark
    ? hexToRgba(shiftHexLightness(bgPaper, 18), 0.92)
    : motif === 'glass'
      ? 'rgba(255, 255, 255, 0.62)'
      : 'rgba(255, 255, 255, 0.92)';
  const accentTextOnSolid = isHexColorDark(accent) ? '#ffffff' : '#111827';
  const accentSoft = hexToRgba(accent, isDark ? 0.18 : 0.11);
  const accentBorder = hexToRgba(accent, isDark ? 0.45 : 0.36);

  const slug = buildKadSlug(input.shortCoupleName);
  const titleText = (input.title || 'Jemputan Majlis').trim();
  const shortPair = (input.shortCoupleName || 'Majlis Istimewa').trim();
  const shortPairLen = shortPair.length;
  const nameScaleClass =
    shortPairLen > 70
      ? ' is-name-xl'
      : shortPairLen > 45
        ? ' is-name-lg'
        : shortPairLen > 25
          ? ' is-name-md'
          : '';
  const groomName = (input.groomFullName || '').trim();
  const brideName = (input.brideFullName || '').trim();
  const isWedding = isWeddingLikeTitle(titleText);

  const dateDisplay = (input.eventDateDisplay || input.eventDate || '').trim();
  const hijriDisplay = input.hideSecondaryDate
    ? ''
    : (input.hijriDate || '').trim();
  const timeDisplay = (input.eventTime || '').trim();
  const venueName = (input.venueName || '').trim();
  const venueAddress = (input.venueAddress || '').trim();
  const safeMapsUrl = sanitizeSafeUrl(input.googleMapsUrl);
  const safeWazeUrl = sanitizeSafeUrl(input.wazeUrl);
  const safeMusicUrl = input.noMusic
    ? ''
    : sanitizeSafeUrl(input.musicUrl, false, true);
  const safeHeroImageUrl = input.hideHeroImage
    ? ''
    : sanitizeSafeUrl(input.heroImageUrl || '', true, false);
  const googleCalUrl = buildGoogleCalendarUrl(input);

  // Inclusive opening / salutation / greeting resolution
  const hasExplicitOccasionFields =
    input.occasionPreset !== undefined ||
    input.openingText !== undefined ||
    input.salutationText !== undefined;
  const fallbackPreset = getKadOccasionPresetById(
    input.occasionPreset || (isWedding ? 'islam' : 'umum')
  );
  const openingText = hasExplicitOccasionFields
    ? (input.openingText ?? '').trim()
    : fallbackPreset.openingText;
  const isOpeningRtl = /[\u0600-\u06FF]/.test(openingText);
  const greetingHeading = hasExplicitOccasionFields
    ? (input.salutationText ?? '').trim()
    : fallbackPreset.salutationText;
  const greetingCopy =
    input.greetingText !== undefined
      ? input.greetingText.trim()
      : fallbackPreset.greetingText;
  const showWishes = input.showWishes !== false;
  const wishSectionTitle =
    input.wishSectionTitle !== undefined && input.wishSectionTitle.trim() !== ''
      ? input.wishSectionTitle.trim()
      : fallbackPreset.wishSectionTitle;
  const wishPromptCopy =
    input.wishPromptText !== undefined
      ? input.wishPromptText.trim()
      : fallbackPreset.wishPromptText;
  const wishEmptyCopy = fallbackPreset.wishEmptyText;
  const wishModalTitle = fallbackPreset.wishModalTitle;
  const wishFieldLabel = fallbackPreset.wishFieldLabel;
  const wishPlaceholder = fallbackPreset.wishPlaceholder;
  const footerCopy =
    input.footerText !== undefined
      ? input.footerText.trim()
      : fallbackPreset.footerText;

  const safeGalleryUrls = (input.galleryUrls || ['', '', ''])
    .map((u) => sanitizeSafeUrl(u, true, false))
    .filter((u) => Boolean(u));

  const scheduleRowsHtml = (input.schedule || [])
    .filter((s) => (s.time || '').trim() || (s.activity || '').trim())
    .map(
      (s) => `
      <div class="sch-row">
        <div class="sch-time">${escapeKadHtml(s.time || '')}</div>
        <div class="sch-dot" aria-hidden="true"></div>
        <div class="sch-act">${escapeKadHtml(s.activity || '')}</div>
      </div>`
    )
    .join('');

  const contactsModalHtml = (input.contacts || [])
    .filter((c) => (c.name || '').trim() || (c.phone || '').trim())
    .map((c) => {
      const waDigits = normalizePhoneDigits(c.phone);
      const telDigits = (c.phone || '').replace(/[^0-9+]/g, '');
      return `
      <div class="ct-item">
        <div>
          <div class="ct-name">${escapeKadHtml(c.name || 'Penganjur')}</div>
          <div class="ct-role">${escapeKadHtml(c.role || '')}${telDigits ? ` · ${escapeKadHtml(c.phone)}` : ''}</div>
        </div>
        <div class="ct-actions">
          ${waDigits ? `<a class="btn-wa" href="https://wa.me/${escapeKadHtml(waDigits)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ''}
          ${telDigits ? `<a class="btn-call" href="tel:${escapeKadHtml(telDigits)}">Panggil</a>` : ''}
        </div>
      </div>`;
    })
    .join('');

  const gallerySlidesHtml =
    safeGalleryUrls.length > 0
      ? safeGalleryUrls
          .map(
            (url, idx) => `
          <div class="slide${idx === 0 ? ' active' : ''}" data-slide="${idx}">
            <img src="${escapeKadHtml(url)}" alt="Galeri ${escapeKadHtml(shortPair)} ${idx + 1}" loading="lazy" />
          </div>`
          )
          .join('')
      : [0, 1, 2]
          .map(
            (idx) => `
          <div class="slide slide-placeholder${idx === 0 ? ' active' : ''}" data-slide="${idx}">
            <div class="ph-frame">
              <div class="ph-num">0${idx + 1}</div>
              <div class="ph-title">${escapeKadHtml(shortPair)}</div>
              <div class="ph-sub">Slot Gambar Galeri ${idx + 1}</div>
            </div>
          </div>`
          )
          .join('');

  const galleryCount = safeGalleryUrls.length > 0 ? safeGalleryUrls.length : 3;
  const galleryDotsHtml = Array.from({ length: galleryCount })
    .map(
      (_, idx) =>
        `<button type="button" class="dot${idx === 0 ? ' active' : ''}" data-dot="${idx}" aria-label="Gambar ${idx + 1}"></button>`
    )
    .join('');

  const frameCss = buildFrameCss(frameStyle, accent, accentBorder, isDark, motif);
  const frameDecorHtml = buildKadFrameDecorHtml(frameStyle, frameLayout);
  const heroImgRadius = buildHeroImageFrameRadius(frameStyle);
  const activeLayoutVariant = input.layoutVariant || tpl.layoutVariant;
  const activeBorderStyle = input.borderStyle || tpl.borderStyle;
  const activeSectionStyle = input.sectionStyle || tpl.sectionStyle;
  const decorSvg = buildKadCornerDecorSvg(tpl.motifKey, accent, tpl.secondaryColor);
  const bgPatternCss = buildBackgroundPatternCss(motif, bgPaper, accentSoft);

  const isBrutal = motif === 'brutal' || frameStyle === 'bold-offset';
  const frameExtraCss = buildKadFrameExtraCss(
    frameStyle,
    frameLayout,
    isDark,
    motif === 'brutal'
  );
  const isGlass = motif === 'glass';
  const isY2k = motif === 'y2k';
  const isCorp = motif === 'corporate';
  const isMono = motif === 'mono';
  const isDisplayScript = Boolean(fontOpt.displayIsScript);

  const cardSurfaceRadius = isCorp
    ? '6px'
    : isBrutal
      ? '16px'
      : isMono
        ? '4px'
        : isGlass || motif === 'balloon' || motif === 'space'
          ? '24px'
          : '20px';

  const cardBorderRule = isBrutal
    ? '2.5px solid #111111'
    : isMono
      ? `1px solid ${hexToRgba(ink, 0.2)}`
      : isGlass
        ? '1px solid rgba(255,255,255,0.78)'
        : `1.5px solid ${accentBorder}`;

  const cardShadowRule = isBrutal
    ? '5px 5px 0 #111111'
    : isGlass
      ? '0 12px 32px rgba(124,58,237,0.12)'
      : isDark
        ? '0 12px 28px rgba(0,0,0,0.32)'
        : '0 8px 24px rgba(15,23,42,0.06)';

  const namesBlockHtml =
    groomName || brideName
      ? `
      ${groomName ? `<div class="couple-full">${escapeKadHtml(groomName)}</div>` : ''}
      ${groomName && brideName ? `<div class="amp">&amp;</div>` : ''}
      ${brideName ? `<div class="couple-full">${escapeKadHtml(brideName)}</div>` : ''}`
      : `<div class="couple-full">${escapeKadHtml(shortPair)}</div>`;

  const embeddedData: KadJemputanData = {
    ...input,
    templateId: tpl.id,
    layoutVariant: activeLayoutVariant,
    borderStyle: activeBorderStyle,
    sectionStyle: activeSectionStyle,
    accentColor: accent,
    backgroundColor: bgPaper,
    frameCategory,
    frameStyle,
    frameLayout,
    fontPairing: fontOpt.id,
    slug,
  };

  const heroImageBlockCover = safeHeroImageUrl
    ? `<div class="hero-photo-wrap cover-photo-wrap${frameStyle === 'circle' ? ' is-circle' : ''}">
        <img src="${escapeKadHtml(safeHeroImageUrl)}" alt="${escapeKadHtml(shortPair)}" />
      </div>`
    : '';

  const heroImageBlockMain = safeHeroImageUrl
    ? `<div class="hero-photo-wrap${frameStyle === 'circle' ? ' is-circle' : ''}">
        <img src="${escapeKadHtml(safeHeroImageUrl)}" alt="${escapeKadHtml(shortPair)}" />
      </div>`
    : '';

  const layoutCtx: KadLayoutRenderContext = {
    layoutVariant: activeLayoutVariant,
    borderStyle: activeBorderStyle,
    sectionStyle: activeSectionStyle,
    motifKey: tpl.motifKey,
    accent,
    secondary: tpl.secondaryColor,
    accentInk: accentTextOnSolid,
    accentSoft,
    accentBorder,
    bgPaper,
    cardBg,
    ink,
    inkMuted: inkMuted,
    isDark,
    isDisplayScript,
    arabicFont: fontOpt.arabicFont || "'Amiri', 'Scheherazade New', serif",
    titleText,
    shortPair,
    nameScaleClass,
    openingText,
    isOpeningRtl,
    dateDisplay,
    hijriDisplay,
    timeDisplay,
    venueName,
    venueAddress,
    greetingHeading,
    greetingCopy,
    parentsNames: (input.parentsNames || '').trim(),
    namesBlockHtml,
    heroImageBlockCover,
    heroImageBlockMain,
    frameDecorHtml,
    cornerDecorSvg: decorSvg,
    scheduleItems: (input.schedule || [])
      .filter((s) => (s.time || '').trim() || (s.activity || '').trim())
      .map((s) => ({ time: s.time || '', activity: s.activity || '' })),
    gallerySlidesHtml,
    galleryDotsHtml,
    showWishes,
    wishSectionTitle,
    wishPromptCopy,
    footerCopy,
    escapeHtml: escapeKadHtml,
    nl2brEscaped,
  };
  const layoutExtraCss = buildKadLayoutExtraCss(layoutCtx);

  const googleFontsUrl = `https://fonts.googleapis.com/css2?${fontOpt.googleFontsQuery}&display=swap`;

  return `<!DOCTYPE html>
<html lang="ms">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
  <title>${escapeKadHtml(titleText)} · ${escapeKadHtml(shortPair)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="${googleFontsUrl}" rel="stylesheet" />
  <style>
    :root {
      --accent: ${accent};
      --accent-ink: ${accentTextOnSolid};
      --accent-soft: ${accentSoft};
      --accent-border: ${accentBorder};
      --bg-paper: ${bgPaper};
      --outer-bg: ${outerBg};
      --card-bg: ${cardBg};
      --ink: ${ink};
      --ink-muted: ${inkMuted};
      --font-display: ${fontOpt.displayFont};
      --font-heading: ${fontOpt.headingFont};
      --font-body: ${fontOpt.bodyFont};
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      background: var(--outer-bg);
      color: var(--ink);
      font-family: var(--font-body);
      scroll-behavior: smooth;
      -webkit-font-smoothing: antialiased;
    }
    .kad-shell {
      position: relative;
      max-width: 480px;
      margin: 0 auto;
      min-height: 100vh;
      ${bgPatternCss}
      box-shadow: 0 20px 60px rgba(15, 23, 42, 0.18);
      padding-bottom: 94px;
      overflow-x: hidden;
    }
    .motif-layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 0;
    }
    .motif-top-left {
      position: absolute;
      top: -6px;
      left: -6px;
      width: 112px;
      height: auto;
    }
    .motif-top-right {
      position: absolute;
      top: -6px;
      right: -6px;
      width: 112px;
      height: auto;
    }
    /* Cover Overlay */
    .cover-overlay {
      position: fixed;
      inset: 0;
      z-index: 100;
      display: flex;
      align-items: center;
      justify-content: center;
      ${bgPatternCss}
      transition: opacity 0.6s ease, transform 0.6s ease, visibility 0.6s ease;
      padding: 16px;
      overflow-x: hidden;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }
    .cover-overlay.hidden {
      opacity: 0;
      transform: translateY(-28px);
      visibility: hidden;
      pointer-events: none;
    }
    .cover-card {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 348px;
      min-height: min(496px, calc(100vh - 32px));
      min-height: min(496px, calc(100dvh - 32px));
      max-height: calc(100vh - 32px);
      max-height: calc(100dvh - 32px);
      background: var(--card-bg);
      ${isGlass ? 'backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);' : ''}
      ${frameCss}
      padding: ${frameStyle === 'arch' ? '74px 34px 42px' : '60px 28px 38px'};
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 12px;
      overflow-x: hidden;
      overflow-y: auto;
      box-sizing: border-box;
    }
    .cover-inner {
      position: relative;
      z-index: 2;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      margin: auto 0;
      display: flex;
      flex-direction: column;
      align-items: ${frameLayout === 'asimetri-kanan' ? 'flex-start' : 'center'};
      justify-content: center;
      gap: 12px;
      box-sizing: border-box;
    }
    .cover-text-group {
      width: 100%;
      max-width: 100%;
      min-width: 0;
      display: flex;
      flex-direction: column;
      align-items: ${frameLayout === 'asimetri-kanan' ? 'flex-start' : 'center'};
      gap: 6px;
      box-sizing: border-box;
    }
    .smart-text,
    .cover-kicker,
    .cover-couple,
    .cover-date,
    .hero-frame .kicker,
    .hero-title,
    .hero-date,
    .bismillah,
    .salam,
    .copy,
    .parents-box,
    .couple-full,
    .info-val,
    .sch-time,
    .sch-act,
    .wish-sender,
    .wish-msg,
    .ph-title,
    .ph-sub,
    .footer-sign p {
      max-width: 100%;
      overflow-wrap: break-word;
      word-wrap: break-word;
      text-wrap: balance;
      box-sizing: border-box;
    }
    .cover-kicker {
      font-family: var(--font-heading);
      font-size: clamp(10px, 2.8vw, 13px);
      line-height: 1.45;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: ${isBrutal ? '#111111' : isY2k ? '#ffffff' : 'var(--accent)'};
      font-weight: 800;
      display: inline-block;
      ${
        isY2k
          ? 'background: linear-gradient(90deg, #ec4899, #a855f7); padding: 6px 14px; border-radius: 999px; box-shadow: 0 6px 16px rgba(219,39,119,0.28);'
          : isBrutal
            ? 'background: var(--accent); color: var(--accent-ink); padding: 5px 12px; border: 2px solid #111; box-shadow: 3px 3px 0 #111;'
            : ''
      }
    }
    .cover-couple {
      font-family: var(--font-display);
      font-size: clamp(24px, 7.5vw, 48px);
      line-height: 1.15;
      color: var(--ink);
      font-weight: ${isDisplayScript ? '400' : '800'};
      ${isDisplayScript ? '' : 'letter-spacing: -0.02em;'}
      width: 100%;
    }
    .cover-couple.is-name-md {
      font-size: clamp(19px, 5.4vw, 32px);
      line-height: 1.18;
    }
    .cover-couple.is-name-lg {
      font-size: clamp(16px, 4.2vw, 24px);
      line-height: 1.22;
    }
    .cover-couple.is-name-xl {
      font-size: clamp(14px, 3.6vw, 20px);
      line-height: 1.26;
    }
    .cover-date {
      font-family: var(--font-heading);
      font-size: clamp(11px, 3vw, 14px);
      line-height: 1.5;
      font-weight: 600;
      color: var(--ink-muted);
      letter-spacing: 0.03em;
      width: 100%;
    }
    .hero-photo-wrap {
      width: 148px;
      height: 176px;
      margin: 0 auto 14px;
      overflow: hidden;
      border-radius: ${heroImgRadius};
      border: ${isBrutal ? '2.5px solid #111' : '2px solid var(--accent-border)'};
      box-shadow: ${isBrutal ? '4px 4px 0 #111' : '0 10px 26px rgba(15,23,42,0.14)'};
      background: var(--accent-soft);
    }
    .hero-photo-wrap.is-circle {
      width: 150px;
      height: 150px;
      border-radius: 999px;
    }
    .cover-photo-wrap {
      width: 132px;
      height: 154px;
      margin: 0 auto;
    }
    .cover-photo-wrap.is-circle {
      width: 136px;
      height: 136px;
    }
    .hero-photo-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .btn-open {
      flex-shrink: 0;
      width: ${isBrutal || isCorp ? 'auto' : '90px'};
      min-width: ${isBrutal || isCorp ? '156px' : '90px'};
      height: ${isBrutal || isCorp ? '48px' : '90px'};
      padding: ${isBrutal || isCorp ? '0 22px' : '0'};
      border-radius: ${isCorp ? '6px' : isBrutal ? '14px' : '999px'};
      border: ${isBrutal ? '2.5px solid #111' : '2px solid var(--accent)'};
      background: var(--accent);
      color: var(--accent-ink);
      font-family: var(--font-heading);
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      cursor: pointer;
      box-shadow: ${isBrutal ? '4px 4px 0 #111' : '0 0 0 0 var(--accent-border)'};
      ${isBrutal ? '' : 'animation: pulseOpen 2.1s infinite;'}
      transition: transform 0.2s ease;
    }
    .btn-open:active { transform: scale(0.95); }
    @keyframes pulseOpen {
      0% { box-shadow: 0 0 0 0 var(--accent-border); }
      70% { box-shadow: 0 0 0 14px rgba(138,115,86,0); }
      100% { box-shadow: 0 0 0 0 rgba(138,115,86,0); }
    }
    /* Floating Auto Scroll Pill */
    .scroll-toggle {
      position: fixed;
      top: 12px;
      right: 12px;
      z-index: 40;
      padding: 7px 12px;
      border-radius: 999px;
      border: ${isBrutal ? '2px solid #111' : '1px solid var(--accent-border)'};
      background: ${isDark ? 'rgba(15,23,42,0.88)' : 'rgba(255,255,255,0.92)'};
      color: var(--ink);
      font-family: var(--font-body);
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
      box-shadow: ${isBrutal ? '3px 3px 0 #111' : '0 6px 18px rgba(0,0,0,0.12)'};
      backdrop-filter: blur(8px);
    }
    .scroll-toggle.active {
      background: var(--accent);
      color: var(--accent-ink);
      border-color: ${isBrutal ? '#111' : 'var(--accent)'};
    }
    /* Sections */
    .section {
      position: relative;
      z-index: 1;
      padding: 32px 22px;
      text-align: center;
      border-bottom: ${
        isMono
          ? `1px solid ${hexToRgba(ink, 0.14)}`
          : isCorp
            ? `1px solid ${hexToRgba(accent, 0.18)}`
            : isBrutal
              ? '2px solid #111'
              : '1px dashed var(--accent-border)'
      };
    }
    .hero-frame {
      position: relative;
      z-index: 1;
      margin: 20px 18px 8px;
      padding: ${frameStyle === 'arch' ? '74px 32px 40px' : '58px 26px 34px'};
      background: var(--card-bg);
      ${isGlass ? 'backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);' : ''}
      ${frameCss}
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-sizing: border-box;
    }
    ${frameExtraCss}
    .bismillah {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: clamp(20px, 5.8vw, 25px);
      line-height: 1.4;
      color: var(--accent);
      margin: 0;
      direction: rtl;
    }
    .opening-text {
      font-family: var(--font-heading);
      font-size: clamp(12.5px, 3.4vw, 15.5px);
      line-height: 1.45;
      font-weight: 700;
      color: var(--accent);
      margin: 0;
      letter-spacing: 0.04em;
    }
    .kicker {
      display: inline-block;
      font-family: var(--font-heading);
      font-size: clamp(10px, 2.8vw, 13px);
      line-height: 1.45;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: ${isY2k ? '#ffffff' : isBrutal ? '#111111' : 'var(--accent)'};
      font-weight: 800;
      margin-bottom: 6px;
      ${
        isY2k
          ? 'background: linear-gradient(90deg, #ec4899, #8b5cf6); padding: 5px 13px; border-radius: 999px;'
          : isBrutal
            ? 'background: var(--accent); color: var(--accent-ink); padding: 4px 11px; border: 2px solid #111; box-shadow: 2px 2px 0 #111;'
            : ''
      }
    }
    .hero-title {
      font-family: var(--font-display);
      font-size: clamp(24px, 7.5vw, 44px);
      color: var(--ink);
      margin-bottom: 4px;
      line-height: 1.15;
      font-weight: ${isDisplayScript ? '400' : '800'};
      width: 100%;
    }
    .hero-title.is-name-md {
      font-size: clamp(19px, 5.4vw, 32px);
      line-height: 1.18;
    }
    .hero-title.is-name-lg {
      font-size: clamp(16px, 4.2vw, 24px);
      line-height: 1.22;
    }
    .hero-title.is-name-xl {
      font-size: clamp(14px, 3.6vw, 20px);
      line-height: 1.26;
    }
    .hero-date {
      font-size: clamp(11px, 3vw, 14px);
      line-height: 1.5;
      color: var(--ink-muted);
      font-weight: 600;
    }
    .salam {
      font-family: var(--font-heading);
      font-size: clamp(16px, 4.6vw, 19px);
      font-weight: 700;
      color: var(--ink);
      margin-bottom: 10px;
    }
    .copy {
      font-size: clamp(12px, 3.2vw, 14px);
      line-height: 1.65;
      color: var(--ink-muted);
    }
    .parents-box {
      margin: 16px auto 14px;
      padding: 14px 16px;
      border-radius: ${cardSurfaceRadius};
      background: ${isDark ? 'rgba(255,255,255,0.06)' : 'var(--accent-soft)'};
      border: ${isBrutal ? '2px solid #111' : '1px solid var(--accent-border)'};
      font-size: 13.5px;
      font-weight: 600;
      line-height: 1.72;
      color: var(--ink);
    }
    .couple-full {
      font-family: var(--font-heading);
      font-size: clamp(18px, 5.2vw, 23px);
      font-weight: 700;
      color: var(--accent);
      line-height: 1.3;
      margin: 8px 0;
    }
    .amp {
      font-family: var(--font-display);
      font-size: clamp(24px, 6.4vw, 30px);
      color: var(--ink-muted);
      margin: 2px 0;
    }
    .info-card {
      text-align: left;
      background: var(--card-bg);
      ${isGlass ? 'backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);' : ''}
      border: ${cardBorderRule};
      border-radius: ${cardSurfaceRadius};
      padding: 18px;
      box-shadow: ${cardShadowRule};
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .info-row {
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding-bottom: 10px;
      border-bottom: 1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.09)'};
    }
    .info-row:last-child { border-bottom: 0; padding-bottom: 0; }
    .info-label {
      font-size: 10px;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--accent);
      font-weight: 800;
    }
    .info-val {
      font-size: clamp(11px, 3vw, 14px);
      font-weight: 600;
      color: var(--ink);
      line-height: 1.5;
    }
    .sch-list {
      margin-top: 10px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      text-align: left;
    }
    .sch-row {
      display: grid;
      grid-template-columns: 108px 14px 1fr;
      align-items: center;
      gap: 8px;
      padding: 11px 12px;
      border-radius: ${isCorp || isMono ? '6px' : '14px'};
      background: var(--card-bg);
      ${isGlass ? 'backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);' : ''}
      border: ${cardBorderRule};
      ${isBrutal ? 'box-shadow: 3px 3px 0 #111;' : ''}
    }
    .sch-time {
      font-size: 12px;
      font-weight: 800;
      color: var(--accent);
    }
    .sch-dot {
      width: 8px;
      height: 8px;
      border-radius: ${isCorp || isBrutal ? '2px' : '999px'};
      background: var(--accent);
      margin: 0 auto;
    }
    .sch-act {
      font-size: 13px;
      font-weight: 600;
      color: var(--ink);
    }
    /* Gallery Slider */
    .slider-wrap {
      position: relative;
      margin-top: 12px;
      border-radius: ${cardSurfaceRadius};
      overflow: hidden;
      border: ${cardBorderRule};
      box-shadow: ${cardShadowRule};
      background: var(--card-bg);
      aspect-ratio: 4 / 5;
    }
    .slide { display: none; width: 100%; height: 100%; }
    .slide.active { display: block; }
    .slide img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .slide-placeholder {
      background: ${isDark ? 'rgba(255,255,255,0.04)' : `linear-gradient(160deg, var(--bg-paper) 0%, var(--accent-soft) 100%)`};
      padding: 26px;
    }
    .slide-placeholder.active {
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .ph-frame {
      width: 100%;
      height: 100%;
      border-radius: ${heroImgRadius};
      border: 1.5px dashed var(--accent-border);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px;
    }
    .ph-num { font-size: 12px; font-weight: 800; color: var(--accent); letter-spacing: 0.2em; }
    .ph-title { font-family: var(--font-display); font-size: ${isDisplayScript ? '34px' : '26px'}; color: var(--ink); font-weight: ${isDisplayScript ? '400' : '700'}; }
    .ph-sub { font-size: 12px; color: var(--ink-muted); }
    .slider-nav {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: 34px;
      height: 34px;
      border-radius: 999px;
      border: 0;
      background: rgba(15, 23, 42, 0.62);
      color: #fff;
      font-size: 18px;
      cursor: pointer;
    }
    .slider-prev { left: 10px; }
    .slider-next { right: 10px; }
    .slider-dots { display: flex; justify-content: center; gap: 7px; margin-top: 12px; }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 999px;
      border: 0;
      background: var(--accent-border);
      cursor: pointer;
      transition: width 0.2s ease, background 0.2s ease;
    }
    .dot.active { width: 22px; background: var(--accent); }
    /* Wishes */
    .wishes-list {
      margin-top: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      text-align: left;
    }
    .wish-card {
      background: var(--card-bg);
      ${isGlass ? 'backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);' : ''}
      border: ${cardBorderRule};
      border-radius: ${isCorp || isMono ? '6px' : '16px'};
      padding: 13px 15px;
      ${isBrutal ? 'box-shadow: 3px 3px 0 #111;' : ''}
    }
    .wish-sender { font-size: 12.5px; font-weight: 800; color: var(--accent); }
    .wish-msg { font-size: 13px; color: var(--ink); line-height: 1.55; margin-top: 3px; }
    .wish-time { font-size: 10px; color: var(--ink-muted); margin-top: 5px; }
    .btn-accent {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      margin-top: 14px;
      padding: 11px 20px;
      border-radius: ${isCorp ? '6px' : isBrutal ? '12px' : '999px'};
      border: ${isBrutal ? '2px solid #111' : '0'};
      box-shadow: ${isBrutal ? '4px 4px 0 #111' : '0 8px 18px rgba(15,23,42,0.14)'};
      background: var(--accent);
      color: var(--accent-ink);
      font-family: var(--font-heading);
      font-size: 12.5px;
      font-weight: 800;
      cursor: pointer;
      text-decoration: none;
    }
    /* Sticky Bottom Dark Nav (6 Buttons) */
    .bottom-nav {
      position: fixed;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 100%;
      max-width: 480px;
      z-index: 50;
      background: ${isDark ? '#020617' : '#18181b'};
      border-top: 1px solid rgba(255,255,255,0.14);
      display: grid;
      grid-template-columns: repeat(${showWishes ? 6 : 5}, 1fr);
      padding: 8px 4px calc(8px + env(safe-area-inset-bottom, 0px));
    }
    .nav-btn {
      background: transparent;
      border: 0;
      color: #e4e4e7;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.04em;
      cursor: pointer;
      padding: 4px 2px;
      border-radius: 10px;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .nav-btn:hover, .nav-btn.active { background: rgba(255,255,255,0.12); color: #fff; }
    .nav-btn.disabled { opacity: 0.48; }
    .nav-btn svg { width: 18px; height: 18px; stroke: currentColor; fill: none; stroke-width: 1.8; }
    /* Bottom Sheet Modals */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 120;
      background: rgba(15, 15, 18, 0.56);
      backdrop-filter: blur(4px);
      display: none;
      align-items: flex-end;
      justify-content: center;
      padding: 12px;
    }
    .modal-backdrop.open { display: flex; }
    .modal-sheet {
      width: 100%;
      max-width: 460px;
      max-height: 82vh;
      overflow-y: auto;
      background: #ffffff;
      color: #18181b;
      border-radius: 24px;
      padding: 20px 18px 22px;
      box-shadow: 0 20px 50px rgba(0,0,0,0.28);
    }
    .modal-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 14px;
    }
    .modal-title { font-size: 16px; font-weight: 800; color: #18181b; }
    .modal-close {
      width: 30px;
      height: 30px;
      border-radius: 999px;
      border: 0;
      background: #f4f4f5;
      color: #27272a;
      font-weight: 700;
      cursor: pointer;
    }
    .ct-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 11px 12px;
      border-radius: 14px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      margin-bottom: 9px;
    }
    .ct-name { font-size: 13px; font-weight: 700; color: #0f172a; }
    .ct-role { font-size: 11px; color: #64748b; margin-top: 2px; }
    .ct-actions { display: flex; gap: 6px; flex-shrink: 0; }
    .btn-wa, .btn-call {
      padding: 7px 11px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      text-decoration: none;
      white-space: nowrap;
    }
    .btn-wa { background: #16a34a; color: #fff; }
    .btn-call { background: var(--accent); color: var(--accent-ink); }
    .map-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .btn-map {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 13px 10px;
      border-radius: 16px;
      text-decoration: none;
      font-size: 13px;
      font-weight: 700;
      border: 1.5px solid #cbd5e1;
      color: #0f172a;
      background: #f8fafc;
    }
    .btn-map.primary { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
    .form-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 11px; }
    .form-field label { font-size: 12px; font-weight: 700; color: #18181b; }
    .form-field input, .form-field textarea {
      width: 100%;
      padding: 10px 12px;
      border-radius: 12px;
      border: 1px solid #d4d4d8;
      font: inherit;
      font-size: 13px;
      color: #18181b;
    }
    .footer-sign {
      position: relative;
      z-index: 1;
      padding: 26px 24px 16px;
      text-align: center;
      color: var(--ink-muted);
      font-size: 12px;
      line-height: 1.6;
    }
    ${layoutExtraCss}
  </style>
</head>
<body>
  ${safeMusicUrl ? `<audio id="bg-music" loop preload="auto" src="${escapeKadHtml(safeMusicUrl)}"></audio>` : ''}

  <!-- Cover Overlay -->
  <div id="cover" class="cover-overlay">
    ${decorSvg}
    ${renderKadCoverHtml(layoutCtx)}
  </div>

  <!-- Auto / Manual Scroll Toggle -->
  <button type="button" id="scroll-toggle" class="scroll-toggle" aria-pressed="false">
    AUTO SCROLL
  </button>

  ${renderKadMainContentHtml(layoutCtx)}

  <!-- Sticky Dark Bottom Nav (${showWishes ? 6 : 5} Buttons) -->
  <nav class="bottom-nav" aria-label="Navigasi Kad">
    <button type="button" class="nav-btn" data-open-modal="modal-contact">
      <svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 11.2 19a19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/></svg>
      <span>CONTACT</span>
    </button>
    <button type="button" class="nav-btn" data-open-modal="modal-maps">
      <svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
      <span>MAPS</span>
    </button>
    ${
      showWishes
        ? `<button type="button" class="nav-btn" data-open-modal="modal-wish">
      <svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
      <span>WISH</span>
    </button>`
        : ''
    }
    <button type="button" class="nav-btn" id="nav-gallery">
      <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
      <span>GALLERY</span>
    </button>
    <button type="button" class="nav-btn" data-open-modal="modal-calendar">
      <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
      <span>CALENDAR</span>
    </button>
    <button type="button" class="nav-btn${input.noMusic || !safeMusicUrl ? ' disabled' : ''}" id="nav-music">
      <svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
      <span id="music-label">${input.noMusic ? 'MUTED' : 'MUSIC'}</span>
    </button>
  </nav>

  <!-- Modal: Contact -->
  <div id="modal-contact" class="modal-backdrop" role="dialog" aria-modal="true">
    <div class="modal-sheet">
      <div class="modal-head">
        <div class="modal-title">Hubungi Penganjur</div>
        <button type="button" class="modal-close" data-close-modal>✕</button>
      </div>
      ${contactsModalHtml || '<p class="copy" style="color:#52525b;">Tiada nombor telefon dimasukkan.</p>'}
    </div>
  </div>

  <!-- Modal: Maps -->
  <div id="modal-maps" class="modal-backdrop" role="dialog" aria-modal="true">
    <div class="modal-sheet">
      <div class="modal-head">
        <div class="modal-title">Lokasi Majlis</div>
        <button type="button" class="modal-close" data-close-modal>✕</button>
      </div>
      <p class="copy" style="color:#3f3f46;margin-bottom:14px;"><strong>${escapeKadHtml(venueName || '-')}</strong>${venueAddress ? '<br/>' + nl2brEscaped(venueAddress) : ''}</p>
      <div class="map-grid">
        <a class="btn-map primary" href="${escapeKadHtml(safeMapsUrl || '#')}" ${safeMapsUrl ? 'target="_blank" rel="noopener noreferrer"' : ''}>Google Maps</a>
        <a class="btn-map" href="${escapeKadHtml(safeWazeUrl || '#')}" ${safeWazeUrl ? 'target="_blank" rel="noopener noreferrer"' : ''}>Waze</a>
      </div>
    </div>
  </div>

  <!-- Modal: Wish -->
  <div id="modal-wish" class="modal-backdrop" role="dialog" aria-modal="true">
    <div class="modal-sheet">
      <div class="modal-head">
        <div class="modal-title">${escapeKadHtml(wishModalTitle)}</div>
        <button type="button" class="modal-close" data-close-modal>✕</button>
      </div>
      <form id="wish-form">
        <div class="form-field">
          <label for="wish-sender">Nama Anda</label>
          <input id="wish-sender" type="text" required placeholder="Contoh: Keluarga En. Hafiz" />
        </div>
        <div class="form-field">
          <label for="wish-message">${escapeKadHtml(wishFieldLabel)}</label>
          <textarea id="wish-message" rows="3" required placeholder="${escapeKadHtml(wishPlaceholder)}"></textarea>
        </div>
        <button type="submit" class="btn-accent" style="width:100%;margin-top:4px;">Hantar Ucapan</button>
      </form>
    </div>
  </div>

  <!-- Modal: Calendar -->
  <div id="modal-calendar" class="modal-backdrop" role="dialog" aria-modal="true">
    <div class="modal-sheet">
      <div class="modal-head">
        <div class="modal-title">Simpan ke Kalendar</div>
        <button type="button" class="modal-close" data-close-modal>✕</button>
      </div>
      <p class="copy" style="color:#3f3f46;margin-bottom:14px;">${escapeKadHtml(dateDisplay || '-')}${timeDisplay ? ' · ' + escapeKadHtml(timeDisplay) : ''}</p>
      <a class="btn-accent" style="width:100%;margin-top:0;" href="${escapeKadHtml(googleCalUrl)}" target="_blank" rel="noopener noreferrer">Tambah ke Google Calendar</a>
    </div>
  </div>

  <script id="pejabat-kad-data" type="application/json">${safeJsonForScriptTag(embeddedData)}</script>
  <script>
    (function () {
      var dataEl = document.getElementById('pejabat-kad-data');
      var kadData = {};
      try { kadData = JSON.parse(dataEl ? dataEl.textContent : '{}'); } catch (e) {}

      var cover = document.getElementById('cover');
      var btnOpen = document.getElementById('btn-open');
      var audio = document.getElementById('bg-music');
      var navMusic = document.getElementById('nav-music');
      var musicLabel = document.getElementById('music-label');
      var scrollToggle = document.getElementById('scroll-toggle');
      var isMusicPlaying = false;
      var autoScrollTimer = null;

      // Smart Auto-Fit: scale long names dynamically so cover OPEN button stays visible
      function applySmartTextFit() {
        var targets = document.querySelectorAll('.cover-couple, .hero-title');
        targets.forEach(function (el) {
          el.classList.remove('is-name-md', 'is-name-lg', 'is-name-xl');
          var len = (el.textContent || '').trim().length;
          if (len > 70) {
            el.classList.add('is-name-xl');
          } else if (len > 45) {
            el.classList.add('is-name-lg');
          } else if (len > 25) {
            el.classList.add('is-name-md');
          }
        });
      }
      applySmartTextFit();

      function updateMusicUi(playing) {
        isMusicPlaying = playing;
        if (musicLabel) musicLabel.textContent = playing ? 'PAUSE' : 'MUSIC';
        if (navMusic) navMusic.classList.toggle('active', playing);
      }

      if (btnOpen && cover) {
        btnOpen.addEventListener('click', function () {
          cover.classList.add('hidden');
          if (audio) {
            audio.play().then(function () { updateMusicUi(true); }).catch(function () {});
          }
        });
      }

      if (navMusic) {
        navMusic.addEventListener('click', function () {
          if (!audio) {
            return;
          }
          if (isMusicPlaying) {
            audio.pause();
            updateMusicUi(false);
          } else {
            audio.play().then(function () { updateMusicUi(true); }).catch(function () {});
          }
        });
      }

      if (scrollToggle) {
        scrollToggle.addEventListener('click', function () {
          if (autoScrollTimer) {
            clearInterval(autoScrollTimer);
            autoScrollTimer = null;
            scrollToggle.textContent = 'AUTO SCROLL';
            scrollToggle.classList.remove('active');
            scrollToggle.setAttribute('aria-pressed', 'false');
          } else {
            scrollToggle.textContent = 'MANUAL SCROLL';
            scrollToggle.classList.add('active');
            scrollToggle.setAttribute('aria-pressed', 'true');
            autoScrollTimer = setInterval(function () {
              if ((window.innerHeight + window.scrollY) >= document.body.scrollHeight - 4) {
                clearInterval(autoScrollTimer);
                autoScrollTimer = null;
                scrollToggle.textContent = 'AUTO SCROLL';
                scrollToggle.classList.remove('active');
                scrollToggle.setAttribute('aria-pressed', 'false');
                return;
              }
              window.scrollBy(0, 1);
            }, 28);
          }
        });
      }

      // Gallery Slider
      var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
      var dots = Array.prototype.slice.call(document.querySelectorAll('.dot'));
      var slideIdx = 0;
      function showSlide(n) {
        if (!slides.length) return;
        slideIdx = (n + slides.length) % slides.length;
        slides.forEach(function (el, i) { el.classList.toggle('active', i === slideIdx); });
        dots.forEach(function (el, i) { el.classList.toggle('active', i === slideIdx); });
      }
      var prevBtn = document.getElementById('slide-prev');
      var nextBtn = document.getElementById('slide-next');
      if (prevBtn) prevBtn.addEventListener('click', function () { showSlide(slideIdx - 1); });
      if (nextBtn) nextBtn.addEventListener('click', function () { showSlide(slideIdx + 1); });
      dots.forEach(function (dot) {
        dot.addEventListener('click', function () {
          showSlide(Number(dot.getAttribute('data-dot') || '0'));
        });
      });

      var navGallery = document.getElementById('nav-gallery');
      if (navGallery) {
        navGallery.addEventListener('click', function () {
          var sec = document.getElementById('sec-gallery');
          if (sec) sec.scrollIntoView({ behavior: 'smooth' });
        });
      }

      // Modals
      function closeAllModals() {
        document.querySelectorAll('.modal-backdrop.open').forEach(function (m) {
          m.classList.remove('open');
        });
      }
      document.querySelectorAll('[data-open-modal]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          closeAllModals();
          var targetId = btn.getAttribute('data-open-modal');
          var modal = targetId ? document.getElementById(targetId) : null;
          if (modal) modal.classList.add('open');
        });
      });
      document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
        btn.addEventListener('click', closeAllModals);
      });
      document.querySelectorAll('.modal-backdrop').forEach(function (bd) {
        bd.addEventListener('click', function (e) {
          if (e.target === bd) closeAllModals();
        });
      });

      // Wishes client-side list
      var wishes = Array.isArray(kadData.wishes) ? kadData.wishes.slice() : [];
      var wishListEl = document.getElementById('wishes-list');
      function esc(str) {
        var d = document.createElement('div');
        d.textContent = String(str || '');
        return d.innerHTML;
      }
      function renderWishes() {
        if (!wishListEl) return;
        if (!wishes.length) {
          wishListEl.innerHTML = '<div class="wish-card"><div class="wish-msg" style="color:var(--ink-muted);">' + esc(${JSON.stringify(wishEmptyCopy)}) + '</div></div>';
          return;
        }
        wishListEl.innerHTML = wishes.map(function (w) {
          return '<div class="wish-card"><div class="wish-sender">' + esc(w.sender) + '</div><div class="wish-msg">' + esc(w.message) + '</div><div class="wish-time">' + esc(w.createdAt || 'Baru sahaja') + '</div></div>';
        }).join('');
      }
      renderWishes();

      var wishForm = document.getElementById('wish-form');
      if (wishForm) {
        wishForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var senderEl = document.getElementById('wish-sender');
          var msgEl = document.getElementById('wish-message');
          var sender = senderEl ? senderEl.value.trim() : '';
          var message = msgEl ? msgEl.value.trim() : '';
          if (!sender || !message) return;
          wishes.unshift({ sender: sender, message: message, createdAt: 'Baru sahaja' });
          renderWishes();
          if (senderEl) senderEl.value = '';
          if (msgEl) msgEl.value = '';
          closeAllModals();
          var secWish = document.getElementById('sec-wish');
          if (secWish) secWish.scrollIntoView({ behavior: 'smooth' });
        });
      }
    })();
  </script>
</body>
</html>`;
}

/**
 * Re-imports either a `.html` card previously exported by Kad
 * (via its embedded JSON script tag) or a `.json` backup file.
 */
export async function parseKadImportFile(file: File): Promise<KadJemputanData> {
  const rawText = await file.text();
  const base = createDefaultKadJemputanData();
  const lowerName = (file.name || '').toLowerCase();

  let parsed: Record<string, unknown> | null = null;
  if (lowerName.endsWith('.json')) {
    const jsonObj = JSON.parse(rawText) as Record<string, unknown>;
    parsed =
      jsonObj && typeof jsonObj.kadData === 'object' && jsonObj.kadData
        ? (jsonObj.kadData as Record<string, unknown>)
        : jsonObj;
  } else {
    const match = rawText.match(
      /<script[^>]*id=["']pejabat-kad-data["'][^>]*>([\s\S]*?)<\/script>/i
    );
    if (!match || !match[1]) {
      throw new Error(
        'Fail HTML ini tidak mengandungi data suntingan Kad Pejabat.'
      );
    }
    parsed = JSON.parse(match[1].trim()) as Record<string, unknown>;
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Format fail Kad tidak sah.');
  }

  const galleryRaw = Array.isArray(parsed.galleryUrls) ? parsed.galleryUrls : [];
  const mergedGallery: [string, string, string] = [
    String(galleryRaw[0] ?? ''),
    String(galleryRaw[1] ?? ''),
    String(galleryRaw[2] ?? ''),
  ];

  const resolvedTpl = getKadTemplateById(
    typeof parsed.templateId === 'string' ? parsed.templateId : base.templateId
  );
  const validFrames = new Set<string>(KAD_FRAME_OPTIONS.map((f) => f.id));
  const validLayouts = new Set<string>(KAD_FRAME_LAYOUT_OPTIONS.map((l) => l.id));
  const validCategories = new Set<string>(KAD_FRAME_CATEGORIES.map((c) => c.id));
  const validFonts = new Set<string>(KAD_FONT_PAIRINGS.map((f) => f.id));

  const frameStyle =
    typeof parsed.frameStyle === 'string' && validFrames.has(parsed.frameStyle)
      ? (parsed.frameStyle as KadFrameStyle)
      : resolvedTpl.frameStyle;

  const frameCategory =
    typeof parsed.frameCategory === 'string' &&
    validCategories.has(parsed.frameCategory)
      ? (parsed.frameCategory as KadFrameCategory)
      : getKadFrameCategoryOfStyle(frameStyle);

  const frameLayout =
    typeof parsed.frameLayout === 'string' && validLayouts.has(parsed.frameLayout)
      ? (parsed.frameLayout as KadFrameLayout)
      : DEFAULT_KAD_FRAME_LAYOUT;

  const fontPairing =
    typeof parsed.fontPairing === 'string' && validFonts.has(parsed.fontPairing)
      ? (parsed.fontPairing as KadFontPairingId)
      : resolvedTpl.fontPairing;

  const validOccasionPresets = new Set<string>(
    KAD_OCCASION_PRESETS.map((p) => p.id)
  );
  const parsedOccasionPreset: KadOccasionPresetId =
    typeof parsed.occasionPreset === 'string' &&
    validOccasionPresets.has(parsed.occasionPreset)
      ? (parsed.occasionPreset as KadOccasionPresetId)
      : base.occasionPreset || DEFAULT_KAD_OCCASION_PRESET;

  return {
    ...base,
    title: String(parsed.title ?? base.title),
    shortCoupleName: String(parsed.shortCoupleName ?? base.shortCoupleName),
    parentsNames: String(parsed.parentsNames ?? base.parentsNames),
    groomFullName: String(parsed.groomFullName ?? base.groomFullName),
    brideFullName: String(parsed.brideFullName ?? base.brideFullName),
    occasionPreset: parsedOccasionPreset,
    openingText: String(parsed.openingText ?? ''),
    salutationText: String(
      parsed.salutationText !== undefined
        ? parsed.salutationText
        : getKadOccasionPresetById(parsedOccasionPreset).salutationText
    ),
    greetingText: String(
      parsed.greetingText !== undefined
        ? parsed.greetingText
        : getKadOccasionPresetById(parsedOccasionPreset).greetingText
    ),
    eventDate: String(parsed.eventDate ?? base.eventDate),
    eventDateDisplay: String(parsed.eventDateDisplay ?? base.eventDateDisplay),
    hijriDate: String(parsed.hijriDate ?? ''),
    hideSecondaryDate: Boolean(parsed.hideSecondaryDate),
    eventTime: String(parsed.eventTime ?? base.eventTime),
    venueName: String(parsed.venueName ?? base.venueName),
    venueAddress: String(parsed.venueAddress ?? base.venueAddress),
    schedule: Array.isArray(parsed.schedule)
      ? parsed.schedule.map((s: any, idx: number) => ({
          id: String(s?.id || `sch-${Date.now()}-${idx}`),
          time: String(s?.time || ''),
          activity: String(s?.activity || ''),
        }))
      : base.schedule,
    contacts: Array.isArray(parsed.contacts)
      ? parsed.contacts.map((c: any, idx: number) => ({
          id: String(c?.id || `ct-${Date.now()}-${idx}`),
          name: String(c?.name || ''),
          role: String(c?.role || ''),
          phone: String(c?.phone || ''),
        }))
      : base.contacts,
    googleMapsUrl: String(parsed.googleMapsUrl ?? base.googleMapsUrl),
    wazeUrl: String(parsed.wazeUrl ?? base.wazeUrl),
    templateId: resolvedTpl.id,
    accentColor: normalizeHexColor(
      String(parsed.accentColor ?? resolvedTpl.accentColor),
      resolvedTpl.accentColor
    ),
    backgroundColor: normalizeHexColor(
      String(parsed.backgroundColor ?? resolvedTpl.backgroundColor),
      resolvedTpl.backgroundColor
    ),
    heroImageUrl: String(parsed.heroImageUrl ?? ''),
    hideHeroImage: Boolean(parsed.hideHeroImage),
    frameCategory,
    frameStyle,
    frameLayout,
    fontPairing,
    galleryUrls: mergedGallery,
    musicUrl: String(parsed.musicUrl ?? ''),
    noMusic: Boolean(parsed.noMusic),
    showWishes: parsed.showWishes !== false,
    wishSectionTitle: String(
      parsed.wishSectionTitle !== undefined
        ? parsed.wishSectionTitle
        : getKadOccasionPresetById(parsedOccasionPreset).wishSectionTitle
    ),
    wishPromptText: String(
      parsed.wishPromptText !== undefined
        ? parsed.wishPromptText
        : getKadOccasionPresetById(parsedOccasionPreset).wishPromptText
    ),
    footerText: String(
      parsed.footerText !== undefined
        ? parsed.footerText
        : getKadOccasionPresetById(parsedOccasionPreset).footerText
    ),
    wishes: Array.isArray(parsed.wishes)
      ? parsed.wishes.map((w: any, idx: number) => ({
          id: String(w?.id || `w-${Date.now()}-${idx}`),
          sender: String(w?.sender || ''),
          message: String(w?.message || ''),
          createdAt: String(w?.createdAt || 'Baru sahaja'),
        }))
      : base.wishes,
    slug: buildKadSlug(String(parsed.shortCoupleName ?? base.shortCoupleName)),
  };
}

/**
 * Stub function for publishing a digital invitation card JSON to a cloud backend
 * (Firebase/Supabase) for public web access. Currently stores the JSON locally
 * and returns a preview URL query parameter `?kad=<slug>`.
 */
export async function publishKadToCloud(kadData: KadJemputanData): Promise<{
  slug: string;
  url: string;
  isStub: boolean;
}> {
  const slug = buildKadSlug(kadData.shortCoupleName);
  const payload = {
    ...kadData,
    slug,
    publishedAt: new Date().toISOString(),
  };

  try {
    const raw = localStorage.getItem(KAD_CLOUD_STUB_STORAGE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    map[slug] = payload;
    localStorage.setItem(KAD_CLOUD_STUB_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota issues for stub preview
  }

  const origin =
    typeof window !== 'undefined' && window.location
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://pejabat.org/';
  return {
    slug,
    url: `${origin}?kad=${encodeURIComponent(slug)}`,
    isStub: true,
  };
}
