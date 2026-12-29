import {
  ActiveModule,
  KadTemplateCategoryKey,
  SavedBentangWork,
  SavedKadJemputanWork,
  SavedLayarWork,
  SavedLembarWork,
  SavedSuratWork,
} from '../types/pejabat';
import { buildFullSuratTemplate } from './templatSuratEngine';
import { buildFullLembarTemplate } from './templatLembarEngine';
import { buildFullBentangTemplate } from './templatBentangEngine';
import {
  KAD_TEMPLATES,
  createKadWorkFromTemplateId,
} from './kadJemputanGenerator';

export interface TemplateItem {
  id: string;
  title: string;
  category: 'surat' | 'lembar' | 'bentang' | 'layar' | 'kad';
  subCategory?: KadTemplateCategoryKey;
  badge: string;
  bgGradient: string;
  targetModule: ActiveModule;
  description: string;
  slideCount?: number;
  isFeatured?: boolean;
  customData?:
    | SavedLembarWork
    | SavedSuratWork
    | SavedBentangWork
    | SavedLayarWork
    | SavedKadJemputanWork;
}

export function buildFullTemplateContent(
  templateId: string,
  category: 'surat' | 'lembar' | 'bentang' | 'layar' | 'kad',
  title: string,
  description = ''
): SavedSuratWork | SavedLembarWork | SavedBentangWork | SavedKadJemputanWork {
  if (category === 'surat') {
    return buildFullSuratTemplate(templateId, title);
  }
  if (category === 'lembar') {
    return buildFullLembarTemplate(templateId, title);
  }
  if (category === 'kad') {
    return createKadWorkFromTemplateId(templateId, title);
  }
  return buildFullBentangTemplate(templateId, title, description);
}

export const ALL_30_TEMPLATES: TemplateItem[] = [
  // --- 5 TEMPLAT RESUME PROFESIONAL (FORMAT DOCX) ---
  {
    id: 'resume-1',
    title: 'Resume Eksekutif Korporat (2 Lajur Biru Kelasi)',
    category: 'surat',
    badge: 'Resume · DOCX',
    bgGradient: 'from-[#0F1C30] to-[#1E3A8A]',
    targetModule: 'surat',
    slideCount: 1,
    isFeatured: true,
    description:
      'Susun atur profesional 2 lajur dengan bar sisi gelap biru kelasi, ringkasan eksekutif, sejarah kepimpinan dan pensijilan.',
  },
  {
    id: 'resume-2',
    title: 'Resume Minimalis Moden (Garis Aksen Zamrud)',
    category: 'surat',
    badge: 'Resume · DOCX',
    bgGradient: 'from-[#064E3B] to-[#059669]',
    targetModule: 'surat',
    slideCount: 1,
    isFeatured: true,
    description:
      'Reka bentuk minimalis 1 lajur bersih dengan aksen hijau zamrud, garis masa kerjaya dan kotak profil moden untuk pemasaran.',
  },
  {
    id: 'resume-3',
    title: 'Resume Kreatif & Reka Bentuk (Banner Arang Amber)',
    category: 'surat',
    badge: 'Resume · DOCX',
    bgGradient: 'from-[#18181B] to-[#D97706]',
    targetModule: 'surat',
    slideCount: 1,
    isFeatured: true,
    description:
      'Header banner arang-amber berimpak tinggi lengkap dengan kad metrik portfolio dan panel penguasaan alatan kreatif.',
  },
  {
    id: 'resume-4',
    title: 'Resume Akademik & Penyelidikan (Klasik Serif Burgundy)',
    category: 'surat',
    badge: 'Resume · DOCX',
    bgGradient: 'from-[#450A0A] to-[#991B1B]',
    targetModule: 'surat',
    slideCount: 1,
    isFeatured: true,
    description:
      'Format CV akademik serif formal berwarna burgundy dengan seksyen kelayakan PhD, jadual geran penyelidikan dan penerbitan Q1.',
  },
  {
    id: 'resume-5',
    title: 'Resume Teknologi & Kejuruteraan (Modular Slate Sian)',
    category: 'surat',
    badge: 'Resume · DOCX',
    bgGradient: 'from-[#0F172A] to-[#0891B2]',
    targetModule: 'surat',
    slideCount: 1,
    isFeatured: true,
    description:
      'Susun atur modular teknologi slate-sian bersama matriks timbunan teknologi (Frontend/Backend/Cloud/Keselamatan) dan projek sumber terbuka.',
  },

  // --- SURAT (10) ---
  {
    id: 'surat-1',
    title: 'Surat Rasmi Kerajaan & Swasta',
    category: 'surat',
    badge: 'Rasmi',
    bgGradient: 'from-[#001F3F] to-[#1E3A8A]',
    targetModule: 'surat',
    slideCount: 2,
    isFeatured: true,
    description:
      'Format standard piawai surat rasmi Malaysia lengkap dengan kepala surat, rujukan, 4 perenggan isi, dan tandatangan.',
  },
  {
    id: 'surat-2',
    title: 'Resume & Curriculum Vitae (CV)',
    category: 'surat',
    badge: 'Korporat',
    bgGradient: 'from-[#001F3F] to-[#3B71F6]',
    targetModule: 'surat',
    slideCount: 2,
    isFeatured: true,
    description:
      'Susun atur profil kerjaya profesional, sejarah pekerjaan, kemahiran teknikal, dan kelayakan akademik.',
  },
  {
    id: 'surat-3',
    title: 'Surat Tunjuk Sebab & Disiplin',
    category: 'surat',
    badge: 'HR',
    bgGradient: 'from-[#001F3F] to-[#7C2D12]',
    targetModule: 'surat',
    slideCount: 2,
    description:
      'Format rasmi HR dan majikan untuk isu kehadiran, penjelasan prestasi, serta amaran tatatertib.',
  },
  {
    id: 'surat-4',
    title: 'Perjanjian Sewa Rumah & Kedai',
    category: 'surat',
    badge: 'Kontrak',
    bgGradient: 'from-[#001F3F] to-[#047857]',
    targetModule: 'surat',
    slideCount: 4,
    isFeatured: true,
    description:
      'Dokumen kontrak sewaan (Tenancy Agreement) lengkap dengan terma perlindungan, kadar sewa, dan deposit.',
  },
  {
    id: 'surat-5',
    title: 'Minit Mesyuarat (Minutes of Meeting)',
    category: 'surat',
    badge: 'Rasmi',
    bgGradient: 'from-[#001F3F] to-[#6D28D9]',
    targetModule: 'surat',
    slideCount: 3,
    isFeatured: true,
    description:
      'Format standard merekodkan kehadiran ahli, perutusan pengerusi, perbincangan, dan jadual tindakan.',
  },
  {
    id: 'surat-6',
    title: 'Kertas Kerja Projek / Proposal Perniagaan',
    category: 'surat',
    badge: 'Popular',
    bgGradient: 'from-[#001F3F] to-[#D97706]',
    targetModule: 'surat',
    slideCount: 5,
    isFeatured: true,
    description:
      'Rangka kerja penulisan cadangan program, objektif strategik, bajet kewangan, dan implikasi projek.',
  },
  {
    id: 'surat-7',
    title: 'Surat Tawaran Kerja & Kontrak Pekerjaan',
    category: 'surat',
    badge: 'Korporat',
    bgGradient: 'from-[#001F3F] to-[#2563EB]',
    targetModule: 'surat',
    slideCount: 3,
    description:
      'Templat rasmi pelantikan kakitangan baharu (Offer Letter) beserta terma jawatan, gaji, dan elaun.',
  },
  {
    id: 'surat-8',
    title: 'Borang Penilaian Prestasi Kerja (KPI)',
    category: 'surat',
    badge: 'Kewangan',
    bgGradient: 'from-[#001F3F] to-[#059669]',
    targetModule: 'surat',
    slideCount: 3,
    isFeatured: true,
    description:
      'Dokumen semakan pencapaian tahunan, penilaian kompetensi, dan skor KPI kakitangan secara berkala.',
  },
  {
    id: 'surat-9',
    title: 'Modul Latihan / Nota Kursus',
    category: 'surat',
    badge: 'Pendidikan',
    bgGradient: 'from-[#001F3F] to-[#4F46E5]',
    targetModule: 'surat',
    slideCount: 4,
    description:
      'Susun atur buku panduan latihan, manual prosedur kerja (SOP), dan nota rujukan peserta kursus.',
  },
  {
    id: 'surat-10',
    title: 'Surat Kebenaran Ibu Bapa / Pelepasan Aktiviti',
    category: 'surat',
    badge: 'Rasmi',
    bgGradient: 'from-[#001F3F] to-[#DB2777]',
    targetModule: 'surat',
    slideCount: 2,
    description:
      'Borang pelepasan rasmi untuk penyertaan pelajar atau anak dalam aktiviti luar dan lawatan sambil belajar.',
  },

  // --- LEMBAR (13 — termasuk 3 Templat QMS ISO 9001 Multi-Helaian) ---
  {
    id: 'lembar-qms-iso9001-ms',
    title: 'Dashboard QMS ISO 9001 (Bahasa Melayu)',
    category: 'lembar',
    badge: 'QMS · 10 Helaian',
    bgGradient: 'from-[#179448] to-[#065F46]',
    targetModule: 'lembar',
    slideCount: 10,
    isFeatured: true,
    description:
      'Sistem Pengurusan Kualiti ISO 9001:2015 lengkap 10 helaian (Dashboard, Objektif Kualiti, Dokumen, Audit Dalaman, NCR, CAPA, Aduan, Risiko, Latihan & Calc_Data) dengan formula automatik, Format Bersyarat dan 5 graf KPI dinamik.',
  },
  {
    id: 'lembar-qms-risk-supplier',
    title: 'ISO 9001 QMS Dashboard (Risks, Suppliers & Enquiries)',
    category: 'lembar',
    badge: 'QMS · 6 Helaian',
    bgGradient: 'from-[#179448] to-[#047857]',
    targetModule: 'lembar',
    slideCount: 6,
    isFeatured: true,
    description:
      'Dashboard QMS ISO 9001 6 helaian (Dashboard, Risks Register, Suppliers Register, Enquiries Log, Trainings Log & Calc_Data) lengkap dengan Matriks Risiko 3×3, gred pembekal A/B/C automatik, dan graf dinamik.',
  },
  {
    id: 'lembar-qms-suite',
    title: 'QMS Suite Dashboard (Project, NCR, SOP & COPQ)',
    category: 'lembar',
    badge: 'QMS · 9 Helaian',
    bgGradient: 'from-[#179448] to-[#0F766E]',
    targetModule: 'lembar',
    slideCount: 9,
    isFeatured: true,
    description:
      'Suite QMS Projek 9 helaian (Dashboard, NCR Log dengan Ageing automatik, SOP Register, Site Inspections, Quality Rating pemberat, Quality Training, COPQ Log, Best Practices & Calc_Data) dengan graf KPI masa nyata.',
  },
  {
    id: 'lembar-1',
    title: 'Belanjawan / Bajet Bulanan Peribadi & Keluarga',
    category: 'lembar',
    badge: 'Kewangan',
    bgGradient: 'from-[#179448] to-[#0F6B33]',
    targetModule: 'lembar',
    slideCount: 3,
    isFeatured: true,
    description:
      'Jadual pintar pengiraan pendapatan, komitmen bulanan, simpanan, dan perbelanjaan harian lengkap dengan formula SUM.',
  },
  {
    id: 'lembar-2',
    title: 'Penyata Kewangan & Aliran Tunai (Cash Flow)',
    category: 'lembar',
    badge: 'Korporat',
    bgGradient: 'from-[#179448] to-[#047857]',
    targetModule: 'lembar',
    slideCount: 4,
    isFeatured: true,
    description:
      'Rekod untung rugi serta aliran keluar masuk tunai bulanan untuk peniaga kecil dan perusahaan PKS.',
  },
  {
    id: 'lembar-3',
    title: 'Jadual Gaji & Slip Gaji Pekerja (Payroll)',
    category: 'lembar',
    badge: 'HR',
    bgGradient: 'from-[#179448] to-[#0D9488]',
    targetModule: 'lembar',
    slideCount: 2,
    isFeatured: true,
    description:
      'Sistem jadual pengiraan gaji pokok, elaun kehadiran, serta potongan KWSP 11%, PERKESO, dan EIS.',
  },
  {
    id: 'lembar-4',
    title: 'Rekod Inventori & Stok Barangan',
    category: 'lembar',
    badge: 'Operasi',
    bgGradient: 'from-[#179448] to-[#1E3A8A]',
    targetModule: 'lembar',
    slideCount: 3,
    description:
      'Pangkalan data pemantauan kuantiti keluar masuk stok kedai, gudang, atau peralatan pejabat.',
  },
  {
    id: 'lembar-5',
    title: 'Jadual Waktu Kerja / Gantt Chart Projek',
    category: 'lembar',
    badge: 'Projek',
    bgGradient: 'from-[#179448] to-[#B45309]',
    targetModule: 'lembar',
    slideCount: 2,
    isFeatured: true,
    description:
      'Perancang garis masa (timeline) untuk memantau fasa tugasan, status siap, dan tarikh akhir projek.',
  },
  {
    id: 'lembar-6',
    title: 'Penjejak Hutang & Pinjaman (Loan Tracker)',
    category: 'lembar',
    badge: 'Kewangan',
    bgGradient: 'from-[#179448] to-[#B91C1C]',
    targetModule: 'lembar',
    slideCount: 2,
    description:
      'Jadual pemantauan baki pembiayaan peribadi, kenderaan, perumahan, dan jadual bayaran balik ansuran.',
  },
  {
    id: 'lembar-7',
    title: 'Senarai Semak (Checklist) Majlis / Perkahwinan',
    category: 'lembar',
    badge: 'Popular',
    bgGradient: 'from-[#179448] to-[#BE185D]',
    targetModule: 'lembar',
    slideCount: 3,
    isFeatured: true,
    description:
      'Jadual pengurusan logistik, senarai tetamu jemputan, vendor, katering, dan kawalan bajet kenduri.',
  },
  {
    id: 'lembar-8',
    title: 'Analisis Markah Peperiksaan / Kuiz Pelajar',
    category: 'lembar',
    badge: 'Pendidikan',
    bgGradient: 'from-[#179448] to-[#7C3AED]',
    targetModule: 'lembar',
    slideCount: 2,
    description:
      'Sistem pengiraan gred automatik, purata markah ujian, dan kedudukan prestasi pelajar dalam kelas.',
  },
  {
    id: 'lembar-9',
    title: 'Log Penyelenggaraan Kenderaan / Aset',
    category: 'lembar',
    badge: 'Operasi',
    bgGradient: 'from-[#179448] to-[#334155]',
    targetModule: 'lembar',
    slideCount: 2,
    description:
      'Rekod jadual servis berkala, pertukaran alat ganti, batuan (mileage), dan kos penyelenggaraan kenderaan.',
  },
  {
    id: 'lembar-10',
    title: 'Jadual Giliran Bertugas (Duty Roster / Shift)',
    category: 'lembar',
    badge: 'Rasmi',
    bgGradient: 'from-[#179448] to-[#0284C7]',
    targetModule: 'lembar',
    slideCount: 2,
    description:
      'Susunan jadual waktu kerja syif mingguan dan bulanan untuk anggota keselamatan atau staf operasi.',
  },

  // --- BENTANG (10) ---
  {
    id: 'bentang-1',
    title: 'Sijil Penghargaan & Penyertaan',
    category: 'bentang',
    badge: 'Rasmi',
    bgGradient: 'from-[#FA5500] to-[#C93F00]',
    targetModule: 'bentang',
    slideCount: 6,
    isFeatured: true,
    description:
      'Reka bentuk sijil rasmi 6 slaid lengkap dengan bingkai keemasan, lencana penghargaan, dan animasi masuk.',
  },
  {
    id: 'bentang-2',
    title: 'Profil Syarikat (Company Profile)',
    category: 'bentang',
    badge: 'Korporat',
    bgGradient: 'from-[#FA5500] to-[#B45309]',
    targetModule: 'bentang',
    slideCount: 6,
    isFeatured: true,
    description:
      'Slaid korporat profesional 6 slaid memperkenalkan latar belakang, carta organisasi, dan perkhidmatan.',
  },
  {
    id: 'bentang-3',
    title: 'Kertas Cadangan Projek / Pitch Deck',
    category: 'bentang',
    badge: 'Popular',
    bgGradient: 'from-[#FA5500] to-[#DB2777]',
    targetModule: 'bentang',
    slideCount: 6,
    isFeatured: true,
    description:
      'Persembahan visual padat 6 slaid membentangkan model perniagaan, unjuran kewangan, dan daya tarikan.',
  },
  {
    id: 'bentang-4',
    title: 'Slide Laporan Eksekutif Bulanan / Tahunan',
    category: 'bentang',
    badge: 'Analisis',
    bgGradient: 'from-[#FA5500] to-[#7C3AED]',
    targetModule: 'bentang',
    slideCount: 6,
    isFeatured: true,
    description:
      'Templat pembentangan 6 slaid carta prestasi kerja, statistik jabatan, dan laporan pencapaian organisasi.',
  },
  {
    id: 'bentang-5',
    title: 'Modul Latihan Pembelajaran (Slide Kuliah / Seminar)',
    category: 'bentang',
    badge: 'Pendidikan',
    bgGradient: 'from-[#FA5500] to-[#2563EB]',
    targetModule: 'bentang',
    slideCount: 6,
    description:
      'Slaid pengajaran interaktif 6 slaid untuk kegunaan guru, pensyarah, dan penceramah kursus kemahiran.',
  },
  {
    id: 'bentang-6',
    title: 'Pembentangan Tesis / Projek Tahun Akhir (FYP)',
    category: 'bentang',
    badge: 'Akademik',
    bgGradient: 'from-[#FA5500] to-[#047857]',
    targetModule: 'bentang',
    slideCount: 6,
    isFeatured: true,
    description:
      'Format slaid akademik berstruktur 6 slaid untuk pembentangan kajian ilmiah pelajar universiti.',
  },
  {
    id: 'bentang-7',
    title: 'Slaid Perancangan Strategik & Hala Tuju',
    category: 'bentang',
    badge: 'Strategi',
    bgGradient: 'from-[#FA5500] to-[#1E3A8A]',
    targetModule: 'bentang',
    slideCount: 6,
    description:
      'Kerangka visual 6 slaid membentangkan visi, objektif tahunan, SWOT analysis, dan pelan tindakan taktikal.',
  },
  {
    id: 'bentang-8',
    title: 'Portfolio Kreatif & Peribadi',
    category: 'bentang',
    badge: 'Gen-Z',
    bgGradient: 'from-[#FA5500] to-[#EA42F5]',
    targetModule: 'bentang',
    slideCount: 6,
    isFeatured: true,
    description:
      'Slaid pameran 6 slaid hasil kerja seni reka profesional, projek terdahulu, dan pencapaian kerjaya.',
  },
  {
    id: 'bentang-9',
    title: 'Persembahan Majlis / Perkahwinan / Harijadi',
    category: 'bentang',
    badge: 'Khas',
    bgGradient: 'from-[#FA5500] to-[#E11D48]',
    targetModule: 'bentang',
    slideCount: 6,
    description:
      'Templat slaid montaj gambar 6 slaid, kata aluan romantis, dan paparan atur cara majlis keraian.',
  },
  {
    id: 'bentang-10',
    title: 'Slide Taklimat Keselamatan & SOP (Safety Briefing)',
    category: 'bentang',
    badge: 'Rasmi',
    bgGradient: 'from-[#FA5500] to-[#334155]',
    targetModule: 'bentang',
    slideCount: 6,
    description:
      'Panduan visual 6 slaid tatacara keselamatan tempat kerja, pelan evakuasi kecemasan, dan pematuhan SOP.',
  },

  // --- LAYAR / VIDEO VLOGGER & INFLUENCER MALAYSIA (10 TEMPLAT UNIK · 10–20 SAAT) ---
  {
    id: 'layar-1',
    title: 'Vlog Santai Hujung Minggu',
    category: 'layar',
    badge: '14s · 9:16',
    bgGradient: 'from-[#0EA5E9] to-[#065F46]',
    targetModule: 'layar',
    slideCount: 4,
    isFeatured: true,
    description:
      '14 saat (4 babak unik): air terjun, kopi senja & kamera vlog. Lengkap penapis Vivid, Teks Art #1, animasi Pop/Bounce, pelekat Subscribe, BGM Pop Ceria & SFX Kicauan Burung.',
  },
  {
    id: 'layar-2',
    title: 'Review Port Healing',
    category: 'layar',
    badge: '16s · 9:16',
    bgGradient: 'from-[#1E3A8A] to-[#059669]',
    targetModule: 'layar',
    slideCount: 4,
    isFeatured: true,
    description:
      '16 saat (4 babak unik): kafe balkoni hutan berkabus, matcha latte & buaian rattan. Penapis Hangat, Teks Art #2, animasi Typewriter, pelekat Verified, BGM Lo-Fi Kafe & SFX Loceng.',
  },
  {
    id: 'layar-3',
    title: 'Ekspedisi Khazanah Hutan',
    category: 'layar',
    badge: '18s · 9:16',
    bgGradient: 'from-[#064E3B] to-[#047857]',
    targetModule: 'layar',
    slideCount: 4,
    isFeatured: true,
    description:
      '18 saat (4 babak unik): kanopi hutan hujan, Burung Enggang, peta denai & rama-rama Rajah Brooke. Penapis Sinematik, animasi Pan & Zoom, Transisi Wipe, BGM Rimba & SFX Enggang.',
  },
  {
    id: 'layar-4',
    title: 'Vlog Kembara Pulau',
    category: 'layar',
    badge: '15s · 9:16',
    bgGradient: 'from-[#0284C7] to-[#06B6D4]',
    targetModule: 'layar',
    slideCount: 4,
    isFeatured: true,
    description:
      '15 saat (4 babak unik): pantai turquoise & bot kayu, terumbu karang, island hopping & sunset. Penapis Vivid +32%, animasi Wave, Transisi Slide Left, BGM Tropika & SFX Ombak.',
  },
  {
    id: 'layar-5',
    title: 'Diari Pagi Cameron Highland',
    category: 'layar',
    badge: '16s · 9:16',
    bgGradient: 'from-[#BE185D] to-[#10B981]',
    targetModule: 'layar',
    slideCount: 4,
    isFeatured: true,
    description:
      '16 saat (4 babak unik): kabus 16°C, teres ladang teh, strawberi segar & teh panas. Penapis Sejuk, animasi Blur In & 3D Flip, Transisi Blur Dissolve, BGM Akustik & SFX Angin.',
  },
  {
    id: 'layar-6',
    title: 'Cabaran 24 Jam Camping Tepi Sungai',
    category: 'layar',
    badge: '20s · 9:16',
    bgGradient: 'from-[#0F172A] to-[#9A3412]',
    targetModule: 'layar',
    slideCount: 4,
    description:
      '20 saat (4 babak unik): khemah tepi sungai malam berbintang, unggun api & sungai gunung. Penapis Sinematik Kontras, animasi Glitch & Shake, BGM Indie Malam & SFX Unggun Api.',
  },
  {
    id: 'layar-7',
    title: 'Vlog Keluarga Ceria Taman Haiwan',
    category: 'layar',
    badge: '18s · 16:9',
    bgGradient: 'from-[#4C1D95] to-[#8B5CF6]',
    targetModule: 'layar',
    slideCount: 4,
    isFeatured: true,
    description:
      '18 saat format lebar 16:9 (4 babak unik): keluarga, arnab, rusa, zirafah & pertunjukan burung. Penapis Vivid, animasi Spin & Bounce, BGM Marimba Keluarga & SFX Sorakan.',
  },
  {
    id: 'layar-8',
    title: 'Komedi Santai Si Oyen',
    category: 'layar',
    badge: '12s · 9:16',
    bgGradient: 'from-[#EA580C] to-[#FACC15]',
    targetModule: 'layar',
    slideCount: 4,
    isFeatured: true,
    description:
      '12 saat pantas (4 babak unik): Bos Oyen berkaca mata hitam & komik kotak viral POOF!. Animasi Shake & Spin, Transisi Slide Up, BGM Funky Komedi & SFX Meow Si Oyen.',
  },
  {
    id: 'layar-9',
    title: 'Kempen Cintai Alam dan Sungai',
    category: 'layar',
    badge: '18s · 9:16',
    bgGradient: 'from-[#042F2E] to-[#0D9488]',
    targetModule: 'layar',
    slideCount: 4,
    description:
      '18 saat (4 babak unik): pemuliharaan sungai, kitar semula, tanam pokok & ikrar 0% plastik. Penapis Sejuk, animasi Typewriter, Transisi Fade White, BGM Sinematik & SFX Sungai.',
  },
  {
    id: 'layar-10',
    title: 'Vlog Makanan dan Piknik',
    category: 'layar',
    badge: '15s · 9:16',
    bgGradient: 'from-[#991B1B] to-[#EF4444]',
    targetModule: 'layar',
    slideCount: 4,
    isFeatured: true,
    description:
      '15 saat (4 babak unik): nasi lemak daun pisang, teh tarik buih tebal & tembikai atas tikar piknik. Penapis Hangat Foodie, animasi Pendulum, BGM Bossa Piknik & SFX Kamera.',
  },

  // --- KAD JEMPUTAN DIGITAL (28 TEMPLAT · 5 KATEGORI MALAYSIA · 6 SUSUN ATUR) ---
  ...KAD_TEMPLATES.map(
    (tpl): TemplateItem => ({
      id: tpl.id,
      title: tpl.name,
      category: 'kad',
      subCategory: tpl.categoryKey,
      badge: tpl.category,
      bgGradient: 'from-[#5B21B6] to-[#7C3AED]',
      targetModule: 'kad',
      slideCount: 1,
      isFeatured:
        tpl.id === 'walimatulurus-klasik-khat' ||
        tpl.id === 'aidilfitri-ketupat' ||
        tpl.id === 'deepavali-cahaya' ||
        tpl.id === 'cny-merah-hoki' ||
        tpl.id === 'birthday-brutal' ||
        tpl.id === 'akikah-cukur-jambul',
      description: tpl.description,
    })
  ),
];

export const STORAGE_KEYS_TEMPLAT = {
  TEMPLATES: 'pejabat_custom_templates_v2',
  UNSUR: 'pejabat_custom_unsur_assets_v2',
};

const TEMPLAT_IDB_NAME = 'pejabat_templat_idb_v1';
const TEMPLAT_IDB_STORE = 'keyval';

function openTemplatIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(TEMPLAT_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(TEMPLAT_IDB_STORE)) {
          db.createObjectStore(TEMPLAT_IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function readTemplatIdb<T>(key: string): Promise<T | null> {
  const db = await openTemplatIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(TEMPLAT_IDB_STORE, 'readonly');
      const store = tx.objectStore(TEMPLAT_IDB_STORE);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function writeTemplatIdb<T>(key: string, val: T): Promise<void> {
  const db = await openTemplatIdb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(TEMPLAT_IDB_STORE, 'readwrite');
      const store = tx.objectStore(TEMPLAT_IDB_STORE);
      store.put(val, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
