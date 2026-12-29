import {
  UNSUR_EXTRA_ASSETS,
  buildExtraUnsurSvgMarkup,
  UnsurStyleTag,
} from './unsurExtraAssets';
import {
  UNSUR_CURATED_ASSETS,
  buildCuratedSemiCartoonSvg,
  type UnsurAssetKind,
} from './unsurCuratedAssets';

export { UNSUR_CURATED_ASSETS, UNSUR_CATEGORY_LIST } from './unsurCuratedAssets';
export type { UnsurAssetKind } from './unsurCuratedAssets';

export type UnsurCategoryId =
  | 'landskap'
  | 'bunga'
  | 'langit'
  | 'pantai'
  | 'dapur'
  | 'dekorasi'
  | 'muatnaik';

export type UnsurSvgType =
  | 'mountain'
  | 'windmill'
  | 'forest'
  | 'terrace'
  | 'alpine'
  | 'pagoda'
  | 'rose'
  | 'sunflower'
  | 'daisy'
  | 'lavender'
  | 'succulent'
  | 'lotus'
  | 'bluesky'
  | 'moon'
  | 'saturn'
  | 'nebula'
  | 'aurora'
  | 'crescent'
  | 'beach'
  | 'wave'
  | 'umbrella'
  | 'drink'
  | 'seashell'
  | 'hammock'
  | 'mixer'
  | 'copper'
  | 'jug'
  | 'board'
  | 'cake'
  | 'pastry'
  | 'chair'
  | 'fiddle'
  | 'candle'
  | 'rug'
  | 'macrame'
  | 'vase'
  | 'custom'
  | (string & {});

export interface UnsurStockItem {
  id: string;
  title: string;
  category: UnsurCategoryId;
  categoryLabel: string;
  description: string;
  badge: string;
  svgType: UnsurSvgType;
  bgTint: string;
  styleTag?: UnsurStyleTag;
  imageUrl?: string;
  fileFormat?: string;
  assetKind?: UnsurAssetKind;
  sourceProvider?: string;
  license?: string;
}

export const UNSUR_STOCK_ASSETS: UnsurStockItem[] = [
  // 1. Landskap & Alam Semulajadi (6)
  {
    id: 'unsur-l1',
    title: 'Gunung Senja & Puncak Salji',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Banjaran gunung bergradien senja keemasan dengan puncak salji bertekstur.',
    badge: 'Landskap',
    svgType: 'mountain',
    bgTint: '#EFF6FF',
  },
  {
    id: 'unsur-l2',
    title: 'Bukit Hijau & Kincir Angin',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Lembah rumput hijau beralun bersama kincir angin klasik bergaya hibrid.',
    badge: 'Popular',
    svgType: 'windmill',
    bgTint: '#ECFDF5',
  },
  {
    id: 'unsur-l3',
    title: 'Air Terjun Hutan Rimba',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Air terjun bertingkat di celah tebing batu dan pepohon pain hijau gelap.',
    badge: 'Semulajadi',
    svgType: 'forest',
    bgTint: '#F0FDF4',
  },
  {
    id: 'unsur-l4',
    title: 'Lembah Teres Padi Subur',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Teres lembah hijau berkilau disinari cahaya matahari pagi.',
    badge: 'Teres',
    svgType: 'terrace',
    bgTint: '#F7FEE7',
  },
  {
    id: 'unsur-l5',
    title: 'Gunung Alpine & Kereta Kabel',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Puncak salji tinggi dengan kabin kereta kabel merah di laluan gunung.',
    badge: 'Alpine',
    svgType: 'alpine',
    bgTint: '#F0F9FF',
  },
  {
    id: 'unsur-l6',
    title: 'Pagoda & Bunga Sakura',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Taman tasik tenang berlatarkan pagoda tradisional dan ranting sakura.',
    badge: 'Budaya',
    svgType: 'pagoda',
    bgTint: '#FFF1F2',
  },

  // 2. Bunga & Tumbuhan (6)
  {
    id: 'unsur-b1',
    title: 'Ros Merah Kelopak Baldu',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Bunga ros merah berlapis bayang daun hijau dan batang berduri halus.',
    badge: 'Romantis',
    svgType: 'rose',
    bgTint: '#FFF1F2',
  },
  {
    id: 'unsur-b2',
    title: 'Bunga Matahari Mekar',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Kelopak kuning keemasan bersinar mengelilingi teras biji bertekstur.',
    badge: 'Ceria',
    svgType: 'sunflower',
    bgTint: '#FEFCE8',
  },
  {
    id: 'unsur-b3',
    title: 'Bunga Daisy Putih Segar',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Kelopak putih bersih dengan tengah kuning hangat dan daun tirus.',
    badge: 'Klasik',
    svgType: 'daisy',
    bgTint: '#F8FAFC',
  },
  {
    id: 'unsur-b4',
    title: 'Tangkai Lavender Wangi',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Jambangan tangkai lavender ungu berlapis beraroma menenangkan.',
    badge: 'Botani',
    svgType: 'lavender',
    bgTint: '#FAF5FF',
  },
  {
    id: 'unsur-b5',
    title: 'Sukulen Pasu Seramik',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Tiga jenis sukulen hijau berair dalam pasu seramik geometri moden.',
    badge: 'Dekorasi',
    svgType: 'succulent',
    bgTint: '#F0FDF4',
  },
  {
    id: 'unsur-b6',
    title: 'Teratai Merah Jambu & Daun',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Bunga teratai mekar di atas daun terapung hijau dengan garisan urat halus.',
    badge: 'Flora',
    svgType: 'lotus',
    bgTint: '#FDF2F8',
  },

  // 3. Langit & Angkasa (6)
  {
    id: 'unsur-s1',
    title: 'Langit Biru & Awan Gebu',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Langit biru cerah bergradien bersama gugusan awan putih berdimensi.',
    badge: 'Cerah',
    svgType: 'bluesky',
    bgTint: '#F0F9FF',
  },
  {
    id: 'unsur-s2',
    title: 'Bulan Purnama & Kawah',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Bulan penuh bercahaya perak dengan perincian kawah di langit malam.',
    badge: 'Astronomi',
    svgType: 'moon',
    bgTint: '#EEF2FF',
  },
  {
    id: 'unsur-s3',
    title: 'Planet Zuhal Bercincin',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Planet bercincin keemasan bersinar di ruang angkasa bertabur bintang.',
    badge: 'Angkasa',
    svgType: 'saturn',
    bgTint: '#F5F3FF',
  },
  {
    id: 'unsur-s4',
    title: 'Pusaran Nebula Kosmik',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Awan gas nebula bercahaya biru elektrik, magenta dan teras bintang.',
    badge: 'Kosmik',
    svgType: 'nebula',
    bgTint: '#FAF5FF',
  },
  {
    id: 'unsur-s5',
    title: 'Aurora Borealis Kutub',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Tirai cahaya aurora zamrud dan ungu menari di atas hutan pokok pain.',
    badge: 'Fenomena',
    svgType: 'aurora',
    bgTint: '#ECFDF5',
  },
  {
    id: 'unsur-s6',
    title: 'Bulan Sabit & Tahi Bintang',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Bulan sabit halus bersama pancaran meteor melintasi langit biru malam.',
    badge: 'Malam',
    svgType: 'crescent',
    bgTint: '#EFF6FF',
  },

  // 4. Pantai & Percutian (6)
  {
    id: 'unsur-p1',
    title: 'Pantai Tropika & Palma',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Pasir pantai keemasan, air laut firus dan pokok kelapa di bawah matahari.',
    badge: 'Tropika',
    svgType: 'beach',
    bgTint: '#ECFEFF',
  },
  {
    id: 'unsur-p2',
    title: 'Ombak Laut Biru Bergulung',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Gelombang ombak lautan biru jernih dengan buih putih berdimensi.',
    badge: 'Lautan',
    svgType: 'wave',
    bgTint: '#F0F9FF',
  },
  {
    id: 'unsur-p3',
    title: 'Payung Pantai & Kerusi Rehat',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Payung berjalur merah putih bersama kerusi kayu tepi pantai waktu senja.',
    badge: 'Santai',
    svgType: 'umbrella',
    bgTint: '#FFF7ED',
  },
  {
    id: 'unsur-p4',
    title: 'Koktel Tropika & Nanas',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Minuman tropika bergradasi oren-merah dengan hirisan nanas dan penyedut.',
    badge: 'Segar',
    svgType: 'drink',
    bgTint: '#FFF1F2',
  },
  {
    id: 'unsur-p5',
    title: 'Cengkerang & Tapak Sulaiman',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Himpunan cengkerang laut mutiara dan tapak sulaiman di atas pasir halus.',
    badge: 'Koleksi',
    svgType: 'seashell',
    bgTint: '#FEFCE8',
  },
  {
    id: 'unsur-p6',
    title: 'Buaian Antara Pokok Kelapa',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Buaian kain putih tergantung antara dua pokok kelapa menghadap laut biru.',
    badge: 'Percutian',
    svgType: 'hammock',
    bgTint: '#F0FDFA',
  },

  // 5. Perkakas Dapur & Makanan (6)
  {
    id: 'unsur-d1',
    title: 'Pengadun Doh Logam (Mixer)',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Pengadun berdiri kemasan keluli perak berkilat dengan mangkuk keluli.',
    badge: 'Peralatan',
    svgType: 'mixer',
    bgTint: '#F8FAFC',
  },
  {
    id: 'unsur-d2',
    title: 'Set Periuk Tembaga Berkilat',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Periuk bertutup dan kuali tembaga berkilau dengan pemegang loyang.',
    badge: 'Chef',
    svgType: 'copper',
    bgTint: '#FFF7ED',
  },
  {
    id: 'unsur-d3',
    title: 'Jag Penyukat & Pemukul Telur',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Jag penyukat kaca lutsinar bersenggat merah dengan pemukul keluli.',
    badge: 'Sukat',
    svgType: 'jug',
    bgTint: '#F0F9FF',
  },
  {
    id: 'unsur-d4',
    title: 'Papan Pemotong & Pisau Chef',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Papan kayu jati berurat bersama pisau keluli tajam dan hirisan herba.',
    badge: 'Dapur',
    svgType: 'board',
    bgTint: '#FEFCE8',
  },
  {
    id: 'unsur-d5',
    title: 'Kek Beri Artisan Berlapis',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Kek krim vanila dihiasi strawberi dan beri biru berkilat di atas piring.',
    badge: 'Manisan',
    svgType: 'cake',
    bgTint: '#FFF1F2',
  },
  {
    id: 'unsur-d6',
    title: 'Pastri Croissant & Makaron',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Croissant berlapis keemasan bersama menara makaron pastel beraneka rasa.',
    badge: 'Pastri',
    svgType: 'pastry',
    bgTint: '#FFFBEB',
  },

  // 6. Dekorasi & Rumah (6)
  {
    id: 'unsur-r1',
    title: 'Kerusi Lengan Minimalis',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Kerusi santai gaya Scandinavia berwarna biru lembut dengan bantal kuning.',
    badge: 'Perabot',
    svgType: 'chair',
    bgTint: '#F8FAFC',
  },
  {
    id: 'unsur-r2',
    title: 'Pokok Fiddle-Leaf Pasu Tanah',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Tumbuhan dalaman berdaun lebar hijau segar di dalam pasu terakota.',
    badge: 'Dalaman',
    svgType: 'fiddle',
    bgTint: '#F0FDF4',
  },
  {
    id: 'unsur-r3',
    title: 'Lilin Wangi Balang Kaca',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Lilin aromaterapi berlabel minimalis memancarkan cahaya api keemasan.',
    badge: 'Aroma',
    svgType: 'candle',
    bgTint: '#FFFBEB',
  },
  {
    id: 'unsur-r4',
    title: 'Karpet Tenun Geometri',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Permaidani tenunan tangan bercorak berlian hangat bersama rambu tepi.',
    badge: 'Tekstil',
    svgType: 'rug',
    bgTint: '#FFF7ED',
  },
  {
    id: 'unsur-r5',
    title: 'Hiasan Dinding Makrame',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Anyaman tali makrame tergantung pada kayu semula jadi dengan rumbai.',
    badge: 'Kraf',
    svgType: 'macrame',
    bgTint: '#FAFAF9',
  },
  {
    id: 'unsur-r6',
    title: 'Pasu Kaca & Ranting Eukaliptus',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Pasu kaca biru jernih berisi ranting eukaliptus kering bergaya estetik.',
    badge: 'Estetik',
    svgType: 'vase',
    bgTint: '#F0F9FF',
  },
];

export const UNSUR_ALL_ASSETS: UnsurStockItem[] = [
  ...UNSUR_CURATED_ASSETS,
  ...UNSUR_STOCK_ASSETS.map((a) => ({ ...a, styleTag: 'hibrid' as const })),
  ...UNSUR_EXTRA_ASSETS,
];

/**
 * Generates rich Curated Semi-Cartoon CC0, Hybrid-Style, Realistic-Style, and Artisan-Brush native SVG markup
 * with strictly unique <defs> IDs per instance.
 */
export function buildUnsurSvgMarkup(svgType: UnsurSvgType, uid: string): string {
  const curatedMarkup = buildCuratedSemiCartoonSvg(svgType, uid);
  if (curatedMarkup) return curatedMarkup;

  const extraMarkup = buildExtraUnsurSvgMarkup(svgType, uid);
  if (extraMarkup) return extraMarkup;

  const id = (name: string) => `u_${uid}_${name}`;
  const wrap = (body: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">${body}</svg>`;

  switch (svgType) {
    case 'mountain':
      return wrap(`
        <defs>
          <linearGradient id="${id('sky')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1e3a8a"/><stop offset="55%" stop-color="#f97316"/><stop offset="100%" stop-color="#fde047"/>
          </linearGradient>
          <linearGradient id="${id('m1')}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#475569"/><stop offset="100%" stop-color="#1e293b"/>
          </linearGradient>
          <linearGradient id="${id('m2')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
          <linearGradient id="${id('lake')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#1e3a8a"/>
          </linearGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="url(#${id('sky')})"/>
        <circle cx="176" cy="48" r="18" fill="#fef08a" opacity="0.92"/>
        <circle cx="176" cy="48" r="26" fill="#fde047" opacity="0.25"/>
        <path d="M-4 114 L52 46 L108 114 Z" fill="url(#${id('m1')})" stroke="#0f172a" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M52 46 L68 66 L54 62 L44 70 L36 65 Z" fill="#f8fafc" opacity="0.92"/>
        <path d="M62 114 L128 28 L194 114 Z" fill="url(#${id('m2')})" stroke="#0f172a" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M128 28 L152 58 L134 53 L122 64 L106 56 Z" fill="#ffffff" opacity="0.95"/>
        <path d="M142 114 L196 54 L244 114 Z" fill="#334155" stroke="#0f172a" stroke-width="1.5"/>
        <path d="M196 54 L212 72 L195 69 L182 74 Z" fill="#e2e8f0"/>
        <rect x="0" y="114" width="240" height="46" fill="url(#${id('lake')})"/>
        <path d="M12 126 Q60 122 112 128 M132 136 Q180 130 226 137 M42 145 Q110 140 165 147" stroke="#bae6fd" stroke-width="1.5" fill="none" opacity="0.7" stroke-linecap="round"/>
        <path d="M14 114 L22 92 L30 114 M22 114 L32 88 L42 114 M200 114 L210 90 L220 114" fill="#064e3b" stroke="#022c22" stroke-width="1.2"/>
      `);

    case 'windmill':
      return wrap(`
        <defs>
          <linearGradient id="${id('sky')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#e0f2fe"/>
          </linearGradient>
          <linearGradient id="${id('hill1')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#84cc16"/><stop offset="100%" stop-color="#15803d"/>
          </linearGradient>
          <linearGradient id="${id('hill2')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4ade80"/><stop offset="100%" stop-color="#166534"/>
          </linearGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="url(#${id('sky')})"/>
        <path d="M35 34 Q45 20 60 28 Q74 22 82 34 Q90 38 82 44 L36 44 Q28 40 35 34 Z" fill="#ffffff" opacity="0.9"/>
        <path d="M0 105 Q70 72 150 96 Q200 110 240 86 L240 160 L0 160 Z" fill="url(#${id('hill1')})" stroke="#14532d" stroke-width="1.4"/>
        <path d="M0 124 Q85 95 170 120 Q210 130 240 115 L240 160 L0 160 Z" fill="url(#${id('hill2')})" stroke="#14532d" stroke-width="1.4"/>
        <path d="M138 116 L146 66 L168 66 L176 116 Z" fill="#fef3c7" stroke="#451a03" stroke-width="1.6"/>
        <path d="M142 66 L157 48 L172 66 Z" fill="#b91c1c" stroke="#451a03" stroke-width="1.5" stroke-linejoin="round"/>
        <rect x="152" y="96" width="10" height="20" rx="5" fill="#78350f" stroke="#451a03" stroke-width="1.2"/>
        <g transform="translate(157,64)" stroke="#451a03" stroke-width="1.4">
          <line x1="-30" y1="-22" x2="30" y2="22" stroke-width="2.4"/>
          <line x1="-22" y1="30" x2="22" y2="-30" stroke-width="2.4"/>
          <polygon points="-28,-20 -18,-26 -6,-10 -14,-5" fill="#fffbeb"/>
          <polygon points="28,20 18,26 6,10 14,5" fill="#fffbeb"/>
          <polygon points="-20,28 -26,18 -10,6 -5,14" fill="#fffbeb"/>
          <polygon points="20,-28 26,-18 10,-6 5,-14" fill="#fffbeb"/>
          <circle cx="0" cy="0" r="4" fill="#b91c1c"/>
        </g>
        <path d="M24 140 C40 130 70 135 90 156" stroke="#fde047" stroke-width="2.2" stroke-dasharray="3 5" fill="none"/>
      `);

    case 'forest':
      return wrap(`
        <defs>
          <linearGradient id="${id('bg')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#065f46"/><stop offset="100%" stop-color="#022c22"/>
          </linearGradient>
          <linearGradient id="${id('fall')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e0f2fe"/><stop offset="40%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/>
          </linearGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="url(#${id('bg')})"/>
        <path d="M0 55 Q60 40 95 62 L95 160 L0 160 Z" fill="#334155" stroke="#0f172a" stroke-width="1.5"/>
        <path d="M145 55 Q190 42 240 58 L240 160 L145 160 Z" fill="#334155" stroke="#0f172a" stroke-width="1.5"/>
        <path d="M88 50 L152 50 L164 134 L76 134 Z" fill="url(#${id('fall')})" stroke="#0369a1" stroke-width="1.4"/>
        <path d="M100 56 L96 128 M116 54 L115 130 M136 56 L142 126" stroke="#ffffff" stroke-width="2" opacity="0.7" stroke-linecap="round"/>
        <ellipse cx="120" cy="138" rx="76" ry="18" fill="#0ea5e9" stroke="#0c4a6e" stroke-width="1.4"/>
        <ellipse cx="120" cy="133" rx="44" ry="8" fill="#e0f2fe" opacity="0.75"/>
        <polygon points="34,74 16,112 52,112" fill="#15803d" stroke="#052e16" stroke-width="1.4"/>
        <polygon points="34,54 20,86 48,86" fill="#22c55e" stroke="#052e16" stroke-width="1.4"/>
        <polygon points="204,70 184,112 224,112" fill="#15803d" stroke="#052e16" stroke-width="1.4"/>
        <polygon points="204,48 188,84 220,84" fill="#22c55e" stroke="#052e16" stroke-width="1.4"/>
      `);

    case 'terrace':
      return wrap(`
        <defs>
          <linearGradient id="${id('sky')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fb923c"/><stop offset="65%" stop-color="#fde68a"/><stop offset="100%" stop-color="#fef9c3"/>
          </linearGradient>
          <linearGradient id="${id('t1')}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#84cc16"/><stop offset="100%" stop-color="#4d7c0f"/>
          </linearGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="url(#${id('sky')})"/>
        <circle cx="120" cy="48" r="20" fill="#fef08a" stroke="#f59e0b" stroke-width="1.2"/>
        <path d="M0 78 Q120 62 240 80 L240 160 L0 160 Z" fill="#65a30d" stroke="#365314" stroke-width="1.4"/>
        <path d="M0 95 Q110 74 240 96 L240 160 L0 160 Z" fill="url(#${id('t1')})" stroke="#365314" stroke-width="1.5"/>
        <path d="M0 112 Q125 90 240 114 L240 160 L0 160 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/>
        <path d="M0 130 Q120 108 240 132 L240 160 L0 160 Z" fill="#16a34a" stroke="#14532d" stroke-width="1.5"/>
        <path d="M0 146 Q120 128 240 148 L240 160 L0 160 Z" fill="#15803d" stroke="#052e16" stroke-width="1.5"/>
        <rect x="176" y="64" width="22" height="14" fill="#fef3c7" stroke="#78350f" stroke-width="1.3"/>
        <polygon points="172,64 187,52 202,64" fill="#b45309" stroke="#78350f" stroke-width="1.3"/>
      `);

    case 'alpine':
      return wrap(`
        <defs>
          <linearGradient id="${id('sky')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0284c7"/><stop offset="100%" stop-color="#e0f2fe"/>
          </linearGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="url(#${id('sky')})"/>
        <path d="M0 160 L75 44 L148 160 Z" fill="#cbd5e1" stroke="#334155" stroke-width="1.5"/>
        <path d="M75 44 L148 160 L90 160 Z" fill="#64748b"/>
        <path d="M90 160 L162 34 L240 160 Z" fill="#f8fafc" stroke="#334155" stroke-width="1.6"/>
        <path d="M162 34 L240 160 L176 160 Z" fill="#94a3b8"/>
        <line x1="0" y1="54" x2="240" y2="108" stroke="#1e293b" stroke-width="2"/>
        <line x1="0" y1="60" x2="240" y2="114" stroke="#475569" stroke-width="1.2"/>
        <g transform="translate(110,79)">
          <line x1="0" y1="0" x2="0" y2="12" stroke="#1e293b" stroke-width="2"/>
          <rect x="-14" y="12" width="28" height="20" rx="4" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.6"/>
          <rect x="-10" y="15" width="9" height="8" rx="1.5" fill="#bae6fd" stroke="#1e293b" stroke-width="1"/>
          <rect x="2" y="15" width="9" height="8" rx="1.5" fill="#bae6fd" stroke="#1e293b" stroke-width="1"/>
        </g>
      `);

    case 'pagoda':
      return wrap(`
        <defs>
          <linearGradient id="${id('sky')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fbcfe8"/><stop offset="100%" stop-color="#f0f9ff"/>
          </linearGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="url(#${id('sky')})"/>
        <circle cx="176" cy="48" r="24" fill="#fda4af" opacity="0.65"/>
        <rect x="0" y="114" width="240" height="46" fill="#38bdf8" opacity="0.65"/>
        <path d="M108 114 L108 56 L132 56 L132 114 Z" fill="#b91c1c" stroke="#450a0a" stroke-width="1.5"/>
        <path d="M90 100 Q120 90 150 100 L144 106 L96 106 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.4"/>
        <path d="M94 80 Q120 70 146 80 L140 86 L100 86 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.4"/>
        <path d="M98 60 Q120 44 142 60 L138 66 L102 66 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.4"/>
        <line x1="120" y1="48" x2="120" y2="30" stroke="#b45309" stroke-width="2.5"/>
        <path d="M0 44 Q42 38 68 58" stroke="#78350f" stroke-width="3.5" fill="none"/>
        <circle cx="24" cy="36" r="14" fill="#f472b6"/><circle cx="48" cy="44" r="13" fill="#f9a8d4"/><circle cx="64" cy="56" r="11" fill="#f472b6"/>
        <circle cx="212" cy="52" r="16" fill="#f9a8d4"/><circle cx="195" cy="60" r="12" fill="#f472b6"/>
      `);

    case 'rose':
      return wrap(`
        <defs>
          <radialGradient id="${id('r')}" cx="45%" cy="40%" r="55%">
            <stop offset="0%" stop-color="#fb7185"/><stop offset="55%" stop-color="#e11d48"/><stop offset="100%" stop-color="#881337"/>
          </radialGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="#fff1f2"/>
        <path d="M120 82 Q118 118 122 148" stroke="#15803d" stroke-width="4.5" stroke-linecap="round" fill="none"/>
        <path d="M120 112 Q92 98 86 112 Q100 124 120 116 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/>
        <path d="M121 124 Q152 108 158 122 Q144 134 121 128 Z" fill="#16a34a" stroke="#14532d" stroke-width="1.5"/>
        <path d="M90 64 C76 42 98 20 120 26 C142 20 164 42 150 64 C156 84 138 98 120 96 C102 98 84 84 90 64 Z" fill="url(#${id('r')})" stroke="#4c0519" stroke-width="1.8"/>
        <path d="M96 58 C96 40 120 34 138 46 C146 60 134 78 116 78 C100 76 96 66 96 58 Z" fill="#e11d48" stroke="#881337" stroke-width="1.5"/>
        <path d="M108 54 C112 44 128 46 128 58 C126 66 112 66 112 56" fill="none" stroke="#fecdd3" stroke-width="2" stroke-linecap="round"/>
      `);

    case 'sunflower':
      return wrap(`
        <defs>
          <radialGradient id="${id('c')}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#78350f"/><stop offset="100%" stop-color="#451a03"/>
          </radialGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="#fefce8"/>
        <line x1="120" y1="84" x2="120" y2="152" stroke="#15803d" stroke-width="5" stroke-linecap="round"/>
        <path d="M120 122 Q88 106 82 122 Q98 134 120 126 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/>
        <g transform="translate(120,66)">
          ${Array.from({ length: 14 }, (_, i) => {
            const ang = i * (360 / 14);
            return `<ellipse cx="0" cy="-34" rx="8.5" ry="20" transform="rotate(${ang})" fill="${
              i % 2 === 0 ? '#facc15' : '#f59e0b'
            }" stroke="#92400e" stroke-width="1.3"/>`;
          }).join('')}
          <circle cx="0" cy="0" r="22" fill="url(#${id('c')})" stroke="#451a03" stroke-width="1.8"/>
          <circle cx="-6" cy="-5" r="2" fill="#d97706"/><circle cx="7" cy="-4" r="2" fill="#d97706"/>
          <circle cx="0" cy="6" r="2.2" fill="#d97706"/><circle cx="-8" cy="7" r="1.8" fill="#d97706"/><circle cx="8" cy="7" r="1.8" fill="#d97706"/>
        </g>
      `);

    case 'daisy':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#f0fdf4"/>
        <path d="M120 80 Q116 120 120 150" stroke="#16a34a" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path d="M120 126 Q146 112 152 124 Q138 134 120 128 Z" fill="#4ade80" stroke="#14532d" stroke-width="1.4"/>
        <g transform="translate(120,66)">
          ${Array.from({ length: 12 }, (_, i) => {
            const ang = i * 30;
            return `<ellipse cx="0" cy="-30" rx="7" ry="18" transform="rotate(${ang})" fill="#ffffff" stroke="#64748b" stroke-width="1.3"/>`;
          }).join('')}
          <circle cx="0" cy="0" r="15" fill="#fbbf24" stroke="#b45309" stroke-width="1.6"/>
          <circle cx="-4" cy="-4" r="4" fill="#fde047" opacity="0.8"/>
        </g>
      `);

    case 'lavender':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#faf5ff"/>
        <g stroke="#15803d" stroke-width="2.4" stroke-linecap="round">
          <line x1="100" y1="148" x2="88" y2="38"/>
          <line x1="120" y1="148" x2="120" y2="26"/>
          <line x1="140" y1="148" x2="152" y2="40"/>
        </g>
        ${[
          { x: 88, y: 40, dx: -2 },
          { x: 120, y: 28, dx: 0 },
          { x: 152, y: 42, dx: 2 },
        ]
          .map(({ x, y, dx }) =>
            Array.from({ length: 7 }, (_, j) => {
              const cx = x + dx * j * 0.4;
              const cy = y + j * 10;
              return `<ellipse cx="${cx - 4}" cy="${cy}" rx="4.5" ry="3.2" fill="#9333ea" stroke="#4c1d95" stroke-width="1"/><ellipse cx="${cx + 4}" cy="${cy + 3}" rx="4.5" ry="3.2" fill="#a855f7" stroke="#4c1d95" stroke-width="1"/>`;
            }).join('')
          )
          .join('')}
        <path d="M106 132 Q120 124 134 132" stroke="#f59e0b" stroke-width="3" fill="none"/>
      `);

    case 'succulent':
      return wrap(`
        <defs>
          <linearGradient id="${id('pot')}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#f1f5f9"/><stop offset="100%" stop-color="#cbd5e1"/>
          </linearGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="#f0fdf4"/>
        <polygon points="84,96 156,96 144,144 96,144" fill="url(#${id('pot')})" stroke="#334155" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="84,96 120,144 96,144" fill="#94a3b8" opacity="0.35"/>
        <ellipse cx="120" cy="96" rx="36" ry="7" fill="#78350f" stroke="#334155" stroke-width="1.4"/>
        <g transform="translate(120,76)">
          <ellipse cx="-24" cy="4" rx="15" ry="9" transform="rotate(-25 -24 4)" fill="#15803d" stroke="#052e16" stroke-width="1.5"/>
          <ellipse cx="24" cy="4" rx="15" ry="9" transform="rotate(25 24 4)" fill="#15803d" stroke="#052e16" stroke-width="1.5"/>
          <ellipse cx="-14" cy="-10" rx="14" ry="9" transform="rotate(-40 -14 -10)" fill="#22c55e" stroke="#052e16" stroke-width="1.5"/>
          <ellipse cx="14" cy="-10" rx="14" ry="9" transform="rotate(40 14 -10)" fill="#22c55e" stroke="#052e16" stroke-width="1.5"/>
          <ellipse cx="0" cy="-16" rx="11" ry="16" fill="#4ade80" stroke="#052e16" stroke-width="1.5"/>
          <ellipse cx="0" cy="-4" rx="8" ry="11" fill="#86efac" stroke="#052e16" stroke-width="1.3"/>
        </g>
      `);

    case 'lotus':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#e0f2fe"/>
        <ellipse cx="120" cy="122" rx="70" ry="18" fill="#16a34a" stroke="#14532d" stroke-width="1.6"/>
        <path d="M120 122 L175 114" stroke="#14532d" stroke-width="1.4"/>
        <g transform="translate(120,86)">
          <ellipse cx="-28" cy="10" rx="18" ry="12" transform="rotate(-35 -28 10)" fill="#f472b6" stroke="#831843" stroke-width="1.5"/>
          <ellipse cx="28" cy="10" rx="18" ry="12" transform="rotate(35 28 10)" fill="#f472b6" stroke="#831843" stroke-width="1.5"/>
          <ellipse cx="-16" cy="-4" rx="14" ry="22" transform="rotate(-20 -16 -4)" fill="#f9a8d4" stroke="#831843" stroke-width="1.5"/>
          <ellipse cx="16" cy="-4" rx="14" ry="22" transform="rotate(20 16 -4)" fill="#f9a8d4" stroke="#831843" stroke-width="1.5"/>
          <ellipse cx="0" cy="-12" rx="13" ry="26" fill="#fbcfe8" stroke="#831843" stroke-width="1.6"/>
          <circle cx="0" cy="-2" r="7" fill="#facc15" stroke="#a16207" stroke-width="1.2"/>
        </g>
      `);

    case 'bluesky':
      return wrap(`
        <defs>
          <linearGradient id="${id('s')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0284c7"/><stop offset="100%" stop-color="#bae6fd"/>
          </linearGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="url(#${id('s')})"/>
        <g fill="#ffffff" stroke="#38bdf8" stroke-width="1.2">
          <path d="M34 74 Q42 54 64 60 Q78 44 98 58 Q114 58 112 76 L34 76 Z"/>
          <path d="M122 108 Q134 84 160 92 Q178 72 200 90 Q218 92 214 112 L122 112 Z"/>
          <path d="M58 134 Q68 118 88 124 Q102 114 116 126 Q128 126 124 138 L58 138 Z" opacity="0.88"/>
        </g>
      `);

    case 'moon':
      return wrap(`
        <defs>
          <linearGradient id="${id('n')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#020617"/><stop offset="100%" stop-color="#1e1b4b"/>
          </linearGradient>
          <radialGradient id="${id('m')}" cx="40%" cy="35%" r="60%">
            <stop offset="0%" stop-color="#f8fafc"/><stop offset="70%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#64748b"/>
          </radialGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="url(#${id('n')})"/>
        <circle cx="120" cy="80" r="46" fill="#e2e8f0" opacity="0.16"/>
        <circle cx="120" cy="80" r="36" fill="url(#${id('m')})" stroke="#334155" stroke-width="1.6"/>
        <circle cx="106" cy="68" r="8" fill="#94a3b8" opacity="0.65"/><circle cx="132" cy="92" r="10" fill="#94a3b8" opacity="0.55"/>
        <circle cx="136" cy="66" r="5" fill="#94a3b8" opacity="0.6"/><circle cx="104" cy="95" r="4" fill="#94a3b8" opacity="0.55"/>
        <circle cx="38" cy="34" r="2" fill="#fde047"/><circle cx="200" cy="40" r="1.8" fill="#ffffff"/>
        <circle cx="54" cy="126" r="1.6" fill="#ffffff"/><circle cx="192" cy="120" r="2.2" fill="#fde047"/>
      `);

    case 'saturn':
      return wrap(`
        <defs>
          <linearGradient id="${id('p')}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fde68a"/><stop offset="60%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/>
          </linearGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="#090d24"/>
        <circle cx="42" cy="32" r="1.6" fill="#fff"/><circle cx="198" cy="38" r="2" fill="#fde047"/><circle cx="62" cy="130" r="1.5" fill="#93c5fd"/><circle cx="192" cy="128" r="1.6" fill="#fff"/>
        <ellipse cx="120" cy="82" rx="68" ry="18" transform="rotate(-18 120 82)" fill="none" stroke="#fde68a" stroke-width="9" opacity="0.65"/>
        <circle cx="120" cy="82" r="28" fill="url(#${id('p')})" stroke="#451a03" stroke-width="1.5"/>
        <path d="M56 102 Q120 112 184 62" fill="none" stroke="#fef08a" stroke-width="5" opacity="0.88" stroke-linecap="round"/>
      `);

    case 'nebula':
      return wrap(`
        <defs>
          <radialGradient id="${id('n1')}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.9"/><stop offset="50%" stop-color="#a855f7" stop-opacity="0.55"/><stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="#050816"/>
        <ellipse cx="120" cy="80" rx="95" ry="58" fill="url(#${id('n1')})"/>
        <path d="M40 110 Q100 35 190 56" stroke="#ec4899" stroke-width="14" stroke-linecap="round" fill="none" opacity="0.35"/>
        <path d="M55 58 Q125 115 200 94" stroke="#22d3ee" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.35"/>
        <circle cx="120" cy="80" r="8" fill="#ffffff"/>
        <circle cx="48" cy="34" r="1.8" fill="#ffffff"/><circle cx="182" cy="36" r="2" fill="#fde047"/><circle cx="70" cy="128" r="1.6" fill="#38bdf8"/><circle cx="198" cy="120" r="2" fill="#ffffff"/>
      `);

    case 'aurora':
      return wrap(`
        <defs>
          <linearGradient id="${id('a')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#a855f7" stop-opacity="0.7"/><stop offset="50%" stop-color="#34d399" stop-opacity="0.9"/><stop offset="100%" stop-color="#10b981" stop-opacity="0.1"/>
          </linearGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="#071124"/>
        <path d="M10 92 Q65 25 118 76 T230 50 L230 124 L10 124 Z" fill="url(#${id('a')})"/>
        <rect x="0" y="120" width="240" height="40" fill="#e2e8f0" stroke="#334155" stroke-width="1.2"/>
        <polygon points="28,132 16,156 40,156" fill="#064e3b"/><polygon points="56,124 42,156 70,156" fill="#047857"/>
        <polygon points="196,126 182,156 210,156" fill="#064e3b"/><polygon points="218,134 206,156 230,156" fill="#047857"/>
      `);

    case 'crescent':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#0f172a"/>
        <path d="M138 36 A36 36 0 1 0 166 96 A28 28 0 1 1 138 36 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="1.4"/>
        <line x1="28" y1="36" x2="86" y2="70" stroke="#93c5fd" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="86" cy="70" r="3" fill="#ffffff"/>
        <line x1="36" y1="90" x2="72" y2="112" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="72" cy="112" r="2.2" fill="#ffffff"/>
        <circle cx="196" cy="40" r="2" fill="#ffffff"/><circle cx="190" cy="126" r="1.8" fill="#fde047"/>
      `);

    case 'beach':
      return wrap(`
        <defs>
          <linearGradient id="${id('sky')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#bae6fd"/>
          </linearGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="url(#${id('sky')})"/>
        <circle cx="192" cy="36" r="16" fill="#fde047" stroke="#f59e0b" stroke-width="1.2"/>
        <rect x="0" y="92" width="240" height="30" fill="#0284c7"/>
        <path d="M0 112 Q120 100 240 118 L240 160 L0 160 Z" fill="#fde68a" stroke="#d97706" stroke-width="1.4"/>
        <path d="M44 138 Q56 96 64 56" stroke="#78350f" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M64 56 Q34 38 22 56 Q44 58 64 56 Z" fill="#16a34a" stroke="#14532d" stroke-width="1.3"/>
        <path d="M64 56 Q94 34 106 54 Q84 58 64 56 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.3"/>
        <path d="M64 56 Q46 72 30 76 Q50 68 64 56 Z" fill="#15803d" stroke="#14532d" stroke-width="1.3"/>
      `);

    case 'wave':
      return wrap(`
        <defs>
          <linearGradient id="${id('w')}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#22d3ee"/><stop offset="60%" stop-color="#0284c7"/><stop offset="100%" stop-color="#1e3a8a"/>
          </linearGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="#e0f2fe"/>
        <path d="M0 120 Q58 34 134 52 Q168 60 152 88 Q128 74 108 92 Q150 116 240 94 L240 160 L0 160 Z" fill="url(#${id('w')})" stroke="#0c4a6e" stroke-width="1.6"/>
        <path d="M134 52 Q158 58 152 88 Q140 72 126 78" fill="#ffffff" stroke="#0284c7" stroke-width="1.2"/>
        <circle cx="172" cy="68" r="4" fill="#ffffff"/><circle cx="182" cy="78" r="2.8" fill="#ffffff"/>
      `);

    case 'umbrella':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#fef3c7"/>
        <rect x="0" y="76" width="240" height="38" fill="#38bdf8"/>
        <rect x="0" y="108" width="240" height="52" fill="#fde68a"/>
        <line x1="120" y1="44" x2="120" y2="132" stroke="#78350f" stroke-width="4"/>
        <path d="M56 76 Q120 20 184 76 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.6"/>
        <path d="M84 76 Q120 24 156 76 Z" fill="#ffffff" stroke="#7f1d1d" stroke-width="1.2"/>
        <path d="M106 76 Q120 26 134 76 Z" fill="#ef4444"/>
        <path d="M54 130 L88 130 L102 110" stroke="#92400e" stroke-width="4" fill="none" stroke-linecap="round"/>
      `);

    case 'drink':
      return wrap(`
        <defs>
          <linearGradient id="${id('j')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#facc15"/><stop offset="55%" stop-color="#f97316"/><stop offset="100%" stop-color="#e11d48"/>
          </linearGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="#fff7ed"/>
        <line x1="142" y1="22" x2="116" y2="86" stroke="#ec4899" stroke-width="4.5" stroke-linecap="round"/>
        <polygon points="82,42 158,42 140,104 100,104" fill="#ffffff" stroke="#334155" stroke-width="1.8"/>
        <polygon points="88,58 152,58 138,101 102,101" fill="url(#${id('j')})"/>
        <line x1="120" y1="104" x2="120" y2="134" stroke="#475569" stroke-width="4"/>
        <ellipse cx="120" cy="136" rx="22" ry="5" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
        <polygon points="78,44 68,26 92,34" fill="#fde047" stroke="#ca8a04" stroke-width="1.3"/>
      `);

    case 'seashell':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#fefce8"/>
        <path d="M60 112 C48 76 74 44 108 44 C142 44 166 76 154 112 L120 124 L94 124 Z" fill="#fbcfe8" stroke="#831843" stroke-width="1.6"/>
        <line x1="108" y1="44" x2="108" y2="124" stroke="#9d174d" stroke-width="1.2"/>
        <line x1="84" y1="52" x2="98" y2="124" stroke="#9d174d" stroke-width="1.2"/>
        <line x1="132" y1="52" x2="118" y2="124" stroke="#9d174d" stroke-width="1.2"/>
        <polygon points="178,66 184,84 202,84 188,96 194,114 178,102 162,114 168,96 154,84 172,84" fill="#fb923c" stroke="#9a3412" stroke-width="1.5" stroke-linejoin="round"/>
      `);

    case 'hammock':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#ecfeff"/>
        <rect x="0" y="96" width="240" height="24" fill="#06b6d4"/>
        <rect x="0" y="118" width="240" height="42" fill="#fde68a"/>
        <line x1="48" y1="140" x2="40" y2="48" stroke="#78350f" stroke-width="6" stroke-linecap="round"/>
        <line x1="192" y1="140" x2="200" y2="48" stroke="#78350f" stroke-width="6" stroke-linecap="round"/>
        <path d="M40 48 Q16 34 10 52 Q30 56 40 48 Z" fill="#16a34a" stroke="#14532d" stroke-width="1.2"/>
        <path d="M40 48 Q64 32 72 50 Q54 54 40 48 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.2"/>
        <path d="M200 48 Q174 32 166 50 Q186 54 200 48 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.2"/>
        <path d="M200 48 Q224 34 230 52 Q210 56 200 48 Z" fill="#16a34a" stroke="#14532d" stroke-width="1.2"/>
        <path d="M42 84 Q120 124 198 84 Q120 106 42 84 Z" fill="#ffffff" stroke="#334155" stroke-width="1.6"/>
      `);

    case 'mixer':
      return wrap(`
        <defs>
          <linearGradient id="${id('m')}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f8fafc"/><stop offset="55%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#475569"/>
          </linearGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="#f8fafc"/>
        <rect x="64" y="122" width="112" height="16" rx="6" fill="#475569" stroke="#1e293b" stroke-width="1.6"/>
        <path d="M134 122 L134 42 Q134 28 118 28 L72 28 Q58 28 58 46 L58 62 L116 62 L116 122 Z" fill="url(#${id('m')})" stroke="#1e293b" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M64 78 L112 78 L104 120 L72 120 Z" fill="#e2e8f0" stroke="#334155" stroke-width="1.7"/>
        <line x1="88" y1="62" x2="88" y2="86" stroke="#334155" stroke-width="3"/>
        <circle cx="122" cy="45" r="5" fill="#0f172a"/>
      `);

    case 'copper':
      return wrap(`
        <defs>
          <linearGradient id="${id('cu')}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#9a3412"/><stop offset="45%" stop-color="#fb923c"/><stop offset="100%" stop-color="#7c2d12"/>
          </linearGradient>
        </defs>
        <rect width="240" height="160" rx="10" fill="#fff7ed"/>
        <rect x="74" y="64" width="84" height="62" rx="8" fill="url(#${id('cu')})" stroke="#431407" stroke-width="1.8"/>
        <ellipse cx="116" cy="64" rx="42" ry="8" fill="#fdba74" stroke="#431407" stroke-width="1.6"/>
        <path d="M100 56 Q116 44 132 56" fill="none" stroke="#b45309" stroke-width="3.5"/>
        <path d="M56 78 L74 78 M158 78 L176 78" stroke="#b45309" stroke-width="4" stroke-linecap="round"/>
        <rect x="92" y="74" width="12" height="42" rx="4" fill="#fed7aa" opacity="0.45"/>
      `);

    case 'jug':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#f0f9ff"/>
        <path d="M74 44 L152 44 L142 132 L84 132 Z" fill="#e0f2fe" stroke="#334155" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M150 56 Q178 56 172 96 Q168 112 145 112" fill="none" stroke="#334155" stroke-width="4" stroke-linecap="round"/>
        <path d="M84 90 L142 90 L138 128 L88 128 Z" fill="#bae6fd" opacity="0.8"/>
        <line x1="100" y1="64" x2="120" y2="64" stroke="#ef4444" stroke-width="1.6"/>
        <line x1="100" y1="80" x2="116" y2="80" stroke="#ef4444" stroke-width="1.6"/>
        <line x1="100" y1="96" x2="120" y2="96" stroke="#ef4444" stroke-width="1.6"/>
        <line x1="138" y1="22" x2="112" y2="98" stroke="#475569" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="110" cy="108" rx="10" ry="16" transform="rotate(18 110 108)" fill="none" stroke="#64748b" stroke-width="1.8"/>
      `);

    case 'board':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#fefce8"/>
        <rect x="44" y="42" width="152" height="86" rx="10" fill="#d97706" stroke="#78350f" stroke-width="2"/>
        <rect x="52" y="50" width="136" height="70" rx="6" fill="#f59e0b" opacity="0.4"/>
        <polygon points="84,84 150,62 154,84 88,92" fill="#e2e8f0" stroke="#1e293b" stroke-width="1.5"/>
        <rect x="150" y="64" width="32" height="12" rx="4" transform="rotate(-12 150 64)" fill="#1e293b"/>
        <circle cx="90" cy="104" r="5" fill="#16a34a"/><circle cx="104" cy="106" r="4" fill="#22c55e"/><circle cx="116" cy="100" r="3.5" fill="#ef4444"/>
      `);

    case 'cake':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#fff1f2"/>
        <ellipse cx="120" cy="134" rx="64" ry="10" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>
        <rect x="74" y="72" width="92" height="56" rx="8" fill="#fbcfe8" stroke="#9d174d" stroke-width="1.8"/>
        <path d="M74 88 Q90 102 104 88 Q120 104 136 88 Q152 102 166 88 L166 72 L74 72 Z" fill="#ffffff" stroke="#9d174d" stroke-width="1.4"/>
        <circle cx="102" cy="64" r="9" fill="#e11d48" stroke="#881337" stroke-width="1.3"/>
        <circle cx="122" cy="60" r="10" fill="#be123c" stroke="#881337" stroke-width="1.3"/>
        <circle cx="140" cy="66" r="6" fill="#1e3a8a"/>
      `);

    case 'pastry':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#fffbeb"/>
        <path d="M56 108 Q84 62 124 72 Q156 80 176 112 Q120 124 56 108 Z" fill="#f59e0b" stroke="#78350f" stroke-width="1.8"/>
        <path d="M84 74 Q94 96 86 114 M114 70 Q124 94 116 116 M142 80 Q150 98 144 114" stroke="#92400e" stroke-width="1.8" fill="none"/>
        <circle cx="164" cy="52" r="12" fill="#f9a8d4" stroke="#9d174d" stroke-width="1.4"/>
        <circle cx="182" cy="64" r="12" fill="#a7f3d0" stroke="#065f46" stroke-width="1.4"/>
      `);

    case 'chair':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#f8fafc"/>
        <line x1="82" y1="108" x2="72" y2="142" stroke="#78350f" stroke-width="5" stroke-linecap="round"/>
        <line x1="158" y1="108" x2="168" y2="142" stroke="#78350f" stroke-width="5" stroke-linecap="round"/>
        <rect x="76" y="40" width="88" height="58" rx="14" fill="#60a5fa" stroke="#1e3a8a" stroke-width="1.8"/>
        <rect x="66" y="84" width="108" height="26" rx="8" fill="#3b82f6" stroke="#1e3a8a" stroke-width="1.8"/>
        <rect x="94" y="60" width="38" height="28" rx="6" transform="rotate(-8 94 60)" fill="#facc15" stroke="#a16207" stroke-width="1.5"/>
      `);

    case 'fiddle':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#f0fdf4"/>
        <polygon points="94,102 146,102 138,144 102,144" fill="#c2410c" stroke="#7c2d12" stroke-width="1.8"/>
        <line x1="120" y1="102" x2="120" y2="48" stroke="#78350f" stroke-width="4.5"/>
        <ellipse cx="96" cy="68" rx="18" ry="12" transform="rotate(-24 96 68)" fill="#16a34a" stroke="#14532d" stroke-width="1.6"/>
        <ellipse cx="144" cy="62" rx="18" ry="12" transform="rotate(24 144 62)" fill="#22c55e" stroke="#14532d" stroke-width="1.6"/>
        <ellipse cx="120" cy="40" rx="14" ry="20" fill="#4ade80" stroke="#14532d" stroke-width="1.6"/>
      `);

    case 'candle':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#fffbeb"/>
        <circle cx="120" cy="42" r="24" fill="#fde047" opacity="0.35"/>
        <path d="M120 26 Q112 42 120 50 Q128 42 120 26 Z" fill="#f59e0b" stroke="#b45309" stroke-width="1.2"/>
        <rect x="86" y="60" width="68" height="76" rx="10" fill="#fef3c7" stroke="#78350f" stroke-width="1.8"/>
        <rect x="96" y="84" width="48" height="32" rx="4" fill="#ffffff" stroke="#d97706" stroke-width="1.2"/>
        <line x1="104" y1="96" x2="136" y2="96" stroke="#1e293b" stroke-width="2"/>
        <line x1="110" y1="104" x2="130" y2="104" stroke="#64748b" stroke-width="1.5"/>
      `);

    case 'rug':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#fff7ed"/>
        <rect x="52" y="34" width="136" height="92" rx="4" fill="#fef3c7" stroke="#78350f" stroke-width="1.8"/>
        <polygon points="120,46 164,80 120,114 76,80" fill="#ea580c" stroke="#7c2d12" stroke-width="1.5"/>
        <polygon points="120,62 144,80 120,98 96,80" fill="#1e3a8a" stroke="#0f172a" stroke-width="1.4"/>
        <path d="M44 42 L52 42 M44 58 L52 58 M44 74 L52 74 M44 90 L52 90 M44 106 L52 106 M188 42 L196 42 M188 58 L196 58 M188 74 L196 74 M188 90 L196 90 M188 106 L196 106" stroke="#78350f" stroke-width="2"/>
      `);

    case 'macrame':
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#fafaf9"/>
        <line x1="68" y1="38" x2="172" y2="38" stroke="#78350f" stroke-width="5" stroke-linecap="round"/>
        <polyline points="80,38 120,18 160,38" fill="none" stroke="#92400e" stroke-width="1.6"/>
        <polygon points="78,42 162,42 152,102 120,136 88,102" fill="#f5f5f4" stroke="#57534e" stroke-width="1.6"/>
        <line x1="94" y1="54" x2="120" y2="112" stroke="#78716c" stroke-width="1.4"/>
        <line x1="146" y1="54" x2="120" y2="112" stroke="#78716c" stroke-width="1.4"/>
      `);

    case 'vase':
    default:
      return wrap(`
        <rect width="240" height="160" rx="10" fill="#f0f9ff"/>
        <line x1="120" y1="92" x2="98" y2="30" stroke="#4d7c0f" stroke-width="2"/>
        <line x1="120" y1="92" x2="142" y2="32" stroke="#4d7c0f" stroke-width="2"/>
        <ellipse cx="96" cy="48" rx="8" ry="5" fill="#84cc16" stroke="#365314" stroke-width="1.2"/>
        <ellipse cx="144" cy="48" rx="8" ry="5" fill="#84cc16" stroke="#365314" stroke-width="1.2"/>
        <ellipse cx="108" cy="34" rx="7" ry="4.5" fill="#a3e635" stroke="#365314" stroke-width="1.2"/>
        <path d="M104 72 L136 72 L144 132 Q120 140 96 132 Z" fill="#bae6fd" opacity="0.82" stroke="#0369a1" stroke-width="1.8"/>
      `);
  }
}

export async function unsurSvgToPngDataUrl(svgType: UnsurSvgType): Promise<string> {
  const markup = buildUnsurSvgMarkup(svgType, `exp_${Date.now()}`);
  const svgDataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  if (typeof document === 'undefined') return svgDataUri;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 960;
        canvas.height = 640;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(svgDataUri);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(svgDataUri);
      }
    };
    img.onerror = () => resolve(svgDataUri);
    img.src = svgDataUri;
  });
}
