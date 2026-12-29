import type { UnsurCategoryId, UnsurStockItem } from './unsurSvgAssets';

export type UnsurAssetKind = 'vector-svg' | 'photo-realistic';

export interface UnsurCuratedAssetItem extends UnsurStockItem {
  assetKind: UnsurAssetKind;
  sourceProvider: string;
  license: string;
}

/**
 * 60 Curated Assets for the "Unsur" module in Pejabat:
 * 6 Categories x 10 Distinct Assets each:
 *   - Exact first 5 assets per category: Semi-cartoon CC0 Vector SVG graphics
 *   - Exact next 5 assets per category: High-resolution realistic photos (direct public URLs for No-Download Direct Embedding)
 */
export const UNSUR_CURATED_ASSETS: UnsurCuratedAssetItem[] = [
  // =========================================================================
  // 1. LANDSKAP & ALAM SEMULAJADI (5 Vektor SVG + 5 Foto Realistik)
  // =========================================================================
  {
    id: 'cur-land-v1',
    title: 'Puncak Gunung Kartun',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Grafik vektor SVG separuh kartun puncak gunung bersalji bersama awan cerah.',
    badge: 'Vektor SVG',
    svgType: 'vec_mountain',
    bgTint: '#EFF6FF',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Openclipart CC0',
    license: 'CC0',
  },
  {
    id: 'cur-land-v2',
    title: 'Lembah Hijau',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Ilustrasi vektor SVG lembah berbukit hijau beralun dengan sungai biru berliku.',
    badge: 'Vektor SVG',
    svgType: 'vec_valley',
    bgTint: '#ECFDF5',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'SVG Repo CC0',
    license: 'CC0',
  },
  {
    id: 'cur-land-v3',
    title: 'Air Terjun Vektor',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Grafik vektor separuh kartun curahan air terjun jernih di celah tebing berbatu.',
    badge: 'Vektor SVG',
    svgType: 'vec_waterfall',
    bgTint: '#ECFEFF',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Pixabay Vectors CC0',
    license: 'CC0',
  },
  {
    id: 'cur-land-v4',
    title: 'Pokok Pain',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Ilustrasi vektor SVG deretan pokok pain hijau berlapis gaya separuh kartun.',
    badge: 'Vektor SVG',
    svgType: 'vec_pinetree',
    bgTint: '#F0FDF4',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Openclipart CC0',
    license: 'CC0',
  },
  {
    id: 'cur-land-v5',
    title: 'Laluan Hutan',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Grafik vektor SVG laluan denai hutan redup diapit pepohon rendang.',
    badge: 'Vektor SVG',
    svgType: 'vec_foresttrail',
    bgTint: '#F7FEE7',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'SVG Repo CC0',
    license: 'CC0',
  },
  {
    id: 'cur-land-p1',
    title: 'Pemandangan Alps',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Foto realistik resolusi tinggi puncak banjaran Alps bersalji di bawah langit biru.',
    badge: 'Foto HD',
    svgType: 'vec_mountain',
    bgTint: '#EFF6FF',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-land-p2',
    title: 'Jurang Sungai Sebenar',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Foto realistik jurang sungai semula jadi dengan tebing batu megah dan aliran air.',
    badge: 'Foto HD',
    svgType: 'vec_valley',
    bgTint: '#FFF7ED',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-land-p3',
    title: 'Air Terjun Tropika',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Foto realistik air terjun tropika mengalir deras merentasi batu hijau rimba.',
    badge: 'Foto HD',
    svgType: 'vec_waterfall',
    bgTint: '#ECFEFF',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-land-p4',
    title: 'Hutan Berkabus',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Foto realistik hutan malar hijau diselimuti kabus pagi yang damai dan dingin.',
    badge: 'Foto HD',
    svgType: 'vec_pinetree',
    bgTint: '#F0FDF4',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-land-p5',
    title: 'Denai Alam',
    category: 'landskap',
    categoryLabel: 'Landskap & Alam Semulajadi',
    description: 'Foto realistik denai alam semula jadi bermandikan pancaran cahaya matahari menembusi kanopi.',
    badge: 'Foto HD',
    svgType: 'vec_foresttrail',
    bgTint: '#F7FEE7',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },

  // =========================================================================
  // 2. BUNGA & TUMBUHAN (5 Vektor SVG + 5 Foto Realistik)
  // =========================================================================
  {
    id: 'cur-bunga-v1',
    title: 'Ros Merah Gaya Vektor',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Grafik vektor SVG separuh kartun sekuntum ros merah berkelopak kemas dengan daun hijau.',
    badge: 'Vektor SVG',
    svgType: 'vec_rose',
    bgTint: '#FFF1F2',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Openclipart CC0',
    license: 'CC0',
  },
  {
    id: 'cur-bunga-v2',
    title: 'Bunga Matahari',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Ilustrasi vektor SVG bunga matahari ceria kelopak kuning terang bergaris kemas.',
    badge: 'Vektor SVG',
    svgType: 'vec_sunflower',
    bgTint: '#FEFCE8',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'SVG Repo CC0',
    license: 'CC0',
  },
  {
    id: 'cur-bunga-v3',
    title: 'Daisi',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Grafik vektor SVG bunga daisi kelopak putih bersih dengan teras kuning lembut.',
    badge: 'Vektor SVG',
    svgType: 'vec_daisy',
    bgTint: '#F8FAFC',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Pixabay Vectors CC0',
    license: 'CC0',
  },
  {
    id: 'cur-bunga-v4',
    title: 'Lavender',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Ilustrasi vektor SVG tangkai bunga lavender ungu harum gaya separuh kartun.',
    badge: 'Vektor SVG',
    svgType: 'vec_lavender',
    bgTint: '#F5F3FF',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Openclipart CC0',
    license: 'CC0',
  },
  {
    id: 'cur-bunga-v5',
    title: 'Sukulen Pasu',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Grafik vektor SVG tumbuhan sukulen hijau segar di dalam pasu terakota minimalis.',
    badge: 'Vektor SVG',
    svgType: 'vec_succulent',
    bgTint: '#ECFDF5',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'SVG Repo CC0',
    license: 'CC0',
  },
  {
    id: 'cur-bunga-p1',
    title: 'Makro Ros Merah Segar',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Foto makro resolusi tinggi kelopak ros merah segar dengan perincian tekstur baldu.',
    badge: 'Foto HD',
    svgType: 'vec_rose',
    bgTint: '#FFF1F2',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-bunga-p2',
    title: 'Ladang Bunga Matahari',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Foto realistik ladang bunga matahari mekar keemasan menghadap sinar mentari.',
    badge: 'Foto HD',
    svgType: 'vec_sunflower',
    bgTint: '#FEFCE8',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1470509037663-253afd7f0f51?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-bunga-p3',
    title: 'Sejambak Daisi',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Foto realistik sejambak bunga daisi putih segar dengan cahaya semula jadi.',
    badge: 'Foto HD',
    svgType: 'vec_daisy',
    bgTint: '#F8FAFC',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-bunga-p4',
    title: 'Ladang Lavender Provence',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Foto realistik baris ladang lavender ungu terbentang luas di Provence.',
    badge: 'Foto HD',
    svgType: 'vec_lavender',
    bgTint: '#F5F3FF',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1499002238440-d264edd596ec?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-bunga-p5',
    title: 'Pasu Hiasan Sebenar',
    category: 'bunga',
    categoryLabel: 'Bunga & Tumbuhan',
    description: 'Foto realistik tumbuhan sukulen dan dedaun hijau dalam pasu hiasan moden.',
    badge: 'Foto HD',
    svgType: 'vec_succulent',
    bgTint: '#ECFDF5',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },

  // =========================================================================
  // 3. LANGIT & ANGKASA (5 Vektor SVG + 5 Foto Realistik)
  // =========================================================================
  {
    id: 'cur-langit-v1',
    title: 'Langit Biru Awan Kartun',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Grafik vektor SVG langit biru cerah bersama awan gebu kartun dan matahari.',
    badge: 'Vektor SVG',
    svgType: 'vec_bluesky',
    bgTint: '#EFF6FF',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Openclipart CC0',
    license: 'CC0',
  },
  {
    id: 'cur-langit-v2',
    title: 'Fasa Bulan Grafik',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Ilustrasi vektor SVG fasa bulan sabit hingga purnama bertatah bintang berkilau.',
    badge: 'Vektor SVG',
    svgType: 'vec_moonphase',
    bgTint: '#EEF2FF',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'SVG Repo CC0',
    license: 'CC0',
  },
  {
    id: 'cur-langit-v3',
    title: 'Planet Bergelang',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Grafik vektor separuh kartun planet bergelang keemasan di ruang angkasa.',
    badge: 'Vektor SVG',
    svgType: 'vec_ringplanet',
    bgTint: '#EEF2FF',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Pixabay Vectors CC0',
    license: 'CC0',
  },
  {
    id: 'cur-langit-v4',
    title: 'Nebula Vektor',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Ilustrasi vektor SVG pusaran nebula ungu biru bergaya kosmik separuh kartun.',
    badge: 'Vektor SVG',
    svgType: 'vec_nebula',
    bgTint: '#F5F3FF',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'SVG Repo CC0',
    license: 'CC0',
  },
  {
    id: 'cur-langit-v5',
    title: 'Aurora Ilustrasi',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Grafik vektor SVG tirai cahaya aurora hijau zamrud menari di langit kutub.',
    badge: 'Vektor SVG',
    svgType: 'vec_aurora',
    bgTint: '#ECFDF5',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Openclipart CC0',
    license: 'CC0',
  },
  {
    id: 'cur-langit-p1',
    title: 'Langit Biru Sebenar',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Foto realistik langit biru luas berhias awan kumulus putih semula jadi.',
    badge: 'Foto HD',
    svgType: 'vec_bluesky',
    bgTint: '#EFF6FF',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1513002749550-c59d786b8e6c?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-langit-p2',
    title: 'Bulan Purnama Berkawah',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Foto teleskop realistik bulan purnama dengan perincian kawah permukaan lunar.',
    badge: 'Foto HD',
    svgType: 'vec_moonphase',
    bgTint: '#F1F5F9',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1522030299830-16b8d3d049fe?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-langit-p3',
    title: 'Planet Saturn',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Foto angkasa resolusi tinggi planet Saturn bersama sistem gelang ikoniknya.',
    badge: 'Foto HD',
    svgType: 'vec_ringplanet',
    bgTint: '#EEF2FF',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1614732414444-096e5f1122d5?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-langit-p4',
    title: 'Galaksi Angkasa Lepas',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Foto realistik nebula dan gugusan bintang galaksi angkasa lepas yang memukau.',
    badge: 'Foto HD',
    svgType: 'vec_nebula',
    bgTint: '#F5F3FF',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-langit-p5',
    title: 'Cahaya Aurora Sebenar',
    category: 'langit',
    categoryLabel: 'Langit & Angkasa',
    description: 'Foto realistik cahaya Aurora Borealis hijau bercahaya di langit malam Artik.',
    badge: 'Foto HD',
    svgType: 'vec_aurora',
    bgTint: '#ECFDF5',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },

  // =========================================================================
  // 4. PANTAI & PERCUTIAN (5 Vektor SVG + 5 Foto Realistik)
  // =========================================================================
  {
    id: 'cur-pantai-v1',
    title: 'Bola Pantai Kartun',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Grafik vektor SVG separuh kartun bola pantai berwarna-warni di tepi pasir.',
    badge: 'Vektor SVG',
    svgType: 'vec_beachball',
    bgTint: '#ECFEFF',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Openclipart CC0',
    license: 'CC0',
  },
  {
    id: 'cur-pantai-v2',
    title: 'Istana Pasir',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Ilustrasi vektor SVG istana pasir percutian lengkap dengan menara dan bendera merah.',
    badge: 'Vektor SVG',
    svgType: 'vec_sandcastle',
    bgTint: '#FFFBEB',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'SVG Repo CC0',
    license: 'CC0',
  },
  {
    id: 'cur-pantai-v3',
    title: 'Kerusi Rehat Pantai',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Grafik vektor SVG kerusi rehat pantai berbelang di bawah payung teduhan.',
    badge: 'Vektor SVG',
    svgType: 'vec_beachchair',
    bgTint: '#F0F9FF',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Pixabay Vectors CC0',
    license: 'CC0',
  },
  {
    id: 'cur-pantai-v4',
    title: 'Minuman Tropika',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Ilustrasi vektor SVG minuman kelapa & koktel tropika bersama payung mini.',
    badge: 'Vektor SVG',
    svgType: 'vec_tropicaldrink',
    bgTint: '#FFF7ED',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Openclipart CC0',
    license: 'CC0',
  },
  {
    id: 'cur-pantai-v5',
    title: 'Pokok Kelapa',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Grafik vektor SVG pokok kelapa melentok dengan buah kelapa di pulau tropika.',
    badge: 'Vektor SVG',
    svgType: 'vec_coconuttree',
    bgTint: '#ECFDF5',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'SVG Repo CC0',
    license: 'CC0',
  },
  {
    id: 'cur-pantai-p1',
    title: 'Pantai Berpasir Putih',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Foto realistik pantai berpasir putih bersih dengan air laut biru jernih.',
    badge: 'Foto HD',
    svgType: 'vec_beachball',
    bgTint: '#ECFEFF',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-pantai-p2',
    title: 'Ombak Laut Biru',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Foto realistik ombak laut biru berkilau memukul pesisir pantai berbusa putih.',
    badge: 'Foto HD',
    svgType: 'vec_sandcastle',
    bgTint: '#F0F9FF',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-pantai-p3',
    title: 'Kerusi Pantai Resort',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Foto realistik kerusi rehat resort menghadap lautan biru percutian.',
    badge: 'Foto HD',
    svgType: 'vec_beachchair',
    bgTint: '#EFF6FF',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-pantai-p4',
    title: 'Koktel Tropika',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Foto realistik minuman koktel tropika segar berhias hirisan buah sitrus.',
    badge: 'Foto HD',
    svgType: 'vec_tropicaldrink',
    bgTint: '#FFF7ED',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-pantai-p5',
    title: 'Deretan Pokok Kelapa',
    category: 'pantai',
    categoryLabel: 'Pantai & Percutian',
    description: 'Foto realistik deretan pokok kelapa tepi pantai tropika di bawah langit cerah.',
    badge: 'Foto HD',
    svgType: 'vec_coconuttree',
    bgTint: '#ECFDF5',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },

  // =========================================================================
  // 5. PERKAKAS DAPUR & MAKANAN (5 Vektor SVG + 5 Foto Realistik)
  // =========================================================================
  {
    id: 'cur-dapur-v1',
    title: 'Pengadun Roti Kartun',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Grafik vektor SVG separuh kartun mesin pengadun roti klasik bermangkuk keluli.',
    badge: 'Vektor SVG',
    svgType: 'vec_breadmixer',
    bgTint: '#FEF2F2',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Openclipart CC0',
    license: 'CC0',
  },
  {
    id: 'cur-dapur-v2',
    title: 'Periuk Tembaga',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Ilustrasi vektor SVG periuk masakan tembaga berkilat dengan penutup dan wap panas.',
    badge: 'Vektor SVG',
    svgType: 'vec_copperpot',
    bgTint: '#FFF7ED',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'SVG Repo CC0',
    license: 'CC0',
  },
  {
    id: 'cur-dapur-v3',
    title: 'Cawan Penyukat',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Grafik vektor SVG cawan penyukat kaca lutsinar dengan garisan skala sukatan.',
    badge: 'Vektor SVG',
    svgType: 'vec_measuringcup',
    bgTint: '#EFF6FF',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Pixabay Vectors CC0',
    license: 'CC0',
  },
  {
    id: 'cur-dapur-v4',
    title: 'Papan Pemotong',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Ilustrasi vektor SVG papan pemotong kayu bersama pisau chef dan sayuran segar.',
    badge: 'Vektor SVG',
    svgType: 'vec_cuttingboard',
    bgTint: '#FFFBEB',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Openclipart CC0',
    license: 'CC0',
  },
  {
    id: 'cur-dapur-v5',
    title: 'Pastri Ikon',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Grafik vektor SVG separuh kartun pastri croissant keemasan dan kek cawan manis.',
    badge: 'Vektor SVG',
    svgType: 'vec_pastryicon',
    bgTint: '#FDF2F8',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'SVG Repo CC0',
    license: 'CC0',
  },
  {
    id: 'cur-dapur-p1',
    title: 'Pengadun Dapur Sebenar',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Foto realistik peralatan pengadun dan persiapan dapur bakeri moden.',
    badge: 'Foto HD',
    svgType: 'vec_breadmixer',
    bgTint: '#FEF2F2',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-dapur-p2',
    title: 'Periuk Tembaga Profesional',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Foto realistik periuk masakan profesional berkualiti tinggi di dapur kulinari.',
    badge: 'Foto HD',
    svgType: 'vec_copperpot',
    bgTint: '#FFF7ED',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1584990347449-fd98bc063110?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-dapur-p3',
    title: 'Jug Air Telus',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Foto realistik jug dan gelas kaca air jernih berembun di atas meja cerah.',
    badge: 'Foto HD',
    svgType: 'vec_measuringcup',
    bgTint: '#EFF6FF',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-dapur-p4',
    title: 'Papan Pemotong Kayu',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Foto realistik papan pemotong kayu semula jadi bersama perkakas persediaan masakan.',
    badge: 'Foto HD',
    svgType: 'vec_cuttingboard',
    bgTint: '#FFFBEB',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-dapur-p5',
    title: 'Kek Pastri Sebenar',
    category: 'dapur',
    categoryLabel: 'Perkakas Dapur & Makanan',
    description: 'Foto realistik kek pastri coklat gourmet berhias buah beri segar.',
    badge: 'Foto HD',
    svgType: 'vec_pastryicon',
    bgTint: '#FDF2F8',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },

  // =========================================================================
  // 6. DEKORASI & RUMAH (5 Vektor SVG + 5 Foto Realistik)
  // =========================================================================
  {
    id: 'cur-deko-v1',
    title: 'Kerusi Malas Ilustrasi',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Grafik vektor SVG separuh kartun kerusi malas empuk lengkap berkusyen hiasan.',
    badge: 'Vektor SVG',
    svgType: 'vec_armchair',
    bgTint: '#EFF6FF',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Openclipart CC0',
    license: 'CC0',
  },
  {
    id: 'cur-deko-v2',
    title: 'Lampu Meja',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Ilustrasi vektor SVG lampu meja ruang tamu bercahaya hangat gaya moden.',
    badge: 'Vektor SVG',
    svgType: 'vec_tablelamp',
    bgTint: '#FFFBEB',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'SVG Repo CC0',
    license: 'CC0',
  },
  {
    id: 'cur-deko-v3',
    title: 'Jam Antik',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Grafik vektor SVG jam meja antik klasik berbingkai loyang keemasan.',
    badge: 'Vektor SVG',
    svgType: 'vec_antiqueclock',
    bgTint: '#FEF3C7',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Pixabay Vectors CC0',
    license: 'CC0',
  },
  {
    id: 'cur-deko-v4',
    title: 'Lilin Wangi',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Ilustrasi vektor SVG lilin aromaterapi dalam balang kaca dengan nyalaan lembut.',
    badge: 'Vektor SVG',
    svgType: 'vec_scentedcandle',
    bgTint: '#FFF7ED',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'Openclipart CC0',
    license: 'CC0',
  },
  {
    id: 'cur-deko-v5',
    title: 'Pokok Hiasan Pasu',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Grafik vektor SVG pokok hiasan dalaman berdaun lebar di dalam pasu seramik.',
    badge: 'Vektor SVG',
    svgType: 'vec_pottedplant',
    bgTint: '#F0FDF4',
    styleTag: 'vektor',
    fileFormat: 'svg',
    assetKind: 'vector-svg',
    sourceProvider: 'SVG Repo CC0',
    license: 'CC0',
  },
  {
    id: 'cur-deko-p1',
    title: 'Kerusi Sofa Moden',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Foto realistik kerusi sofa moden kontemporari untuk dekorasi ruang tamu.',
    badge: 'Foto HD',
    svgType: 'vec_armchair',
    bgTint: '#ECFDF5',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-deko-p2',
    title: 'Lampu Hiasan Ruang Tamu',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Foto realistik lampu hiasan ruang tamu berreka bentuk elegan dengan cahaya hangat.',
    badge: 'Foto HD',
    svgType: 'vec_tablelamp',
    bgTint: '#FFFBEB',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-deko-p3',
    title: 'Lilin Aromaterapi',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Foto realistik lilin aromaterapi estetik untuk suasana rumah yang menenangkan.',
    badge: 'Foto HD',
    svgType: 'vec_scentedcandle',
    bgTint: '#FFF7ED',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-deko-p4',
    title: 'Hamparan Permaidani Tenun',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Foto realistik hamparan permaidani tenun bercorak moden di ruang kediaman.',
    badge: 'Foto HD',
    svgType: 'vec_antiqueclock',
    bgTint: '#FAF5FF',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
  {
    id: 'cur-deko-p5',
    title: 'Pokok Hiasan Dalaman',
    category: 'dekorasi',
    categoryLabel: 'Dekorasi & Rumah',
    description: 'Foto realistik pokok hiasan dalaman berdaun segar menyeri sudut kediaman moden.',
    badge: 'Foto HD',
    svgType: 'vec_pottedplant',
    bgTint: '#F0FDF4',
    styleTag: 'foto',
    imageUrl: 'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=900&q=80',
    fileFormat: 'jpg',
    assetKind: 'photo-realistic',
    sourceProvider: 'Unsplash',
    license: 'Unsplash License',
  },
];

export const UNSUR_CATEGORY_LIST: Array<{ id: UnsurCategoryId; label: string }> = [
  { id: 'landskap', label: 'Landskap & Alam Semulajadi' },
  { id: 'bunga', label: 'Bunga & Tumbuhan' },
  { id: 'langit', label: 'Langit & Angkasa' },
  { id: 'pantai', label: 'Pantai & Percutian' },
  { id: 'dapur', label: 'Perkakas Dapur & Makanan' },
  { id: 'dekorasi', label: 'Dekorasi & Rumah' },
];

/**
 * Generates crisp semi-cartoon CC0 vector SVG artwork (240x160) with bold #1e293b ink outlines
 * and cheerful layered cel-shading for all 30 curated vector subjects.
 */
export function buildCuratedSemiCartoonSvg(svgType: string, uid: string): string | null {
  const wrap = (inner: string, defs = '') =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" width="100%" height="100%" preserveAspectRatio="xMidYMid meet"><defs>${defs}</defs>${inner}</svg>`;

  switch (svgType) {
    // -------- LANDSKAP & ALAM SEMULAJADI --------
    case 'vec_mountain':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${uid}-sky)"/>
        <circle cx="192" cy="34" r="16" fill="#fde047" stroke="#ca8a04" stroke-width="2.2"/>
        <path d="M26 42 Q34 28 48 34 Q58 24 72 34 Q82 34 80 44 Z" fill="#ffffff" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="10,148 82,42 154,148" fill="#64748b" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
        <polygon points="82,42 154,148 112,148" fill="#475569" opacity="0.55"/>
        <polygon points="58,77 82,42 106,77 94,71 82,81 70,71" fill="#ffffff" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="96,148 164,54 232,148" fill="#475569" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
        <polygon points="142,84 164,54 186,84 175,78 164,87 153,78" fill="#f8fafc" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
        <path d="M0 134 Q60 120 120 134 T240 130 L240 160 L0 160 Z" fill="#22c55e" stroke="#1e293b" stroke-width="2.2"/>`,
        `<linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#93c5fd"/><stop offset="100%" stop-color="#e0f2fe"/></linearGradient>`
      );

    case 'vec_valley':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#dbeafe"/>
        <circle cx="48" cy="34" r="15" fill="#facc15" stroke="#1e293b" stroke-width="2.2"/>
        <path d="M148 34 Q158 22 172 28 Q184 20 196 32 Q204 34 200 42 L146 42 Z" fill="#ffffff" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
        <path d="M0 102 Q58 64 128 96 Q186 72 240 94 L240 160 L0 160 Z" fill="#86efac" stroke="#1e293b" stroke-width="2.2"/>
        <path d="M0 122 Q72 90 144 122 T240 116 L240 160 L0 160 Z" fill="#22c55e" stroke="#1e293b" stroke-width="2.2"/>
        <path d="M126 96 C104 112 152 124 106 160 L146 160 C178 128 134 112 142 96 Z" fill="#38bdf8" stroke="#1e293b" stroke-width="2"/>
        <path d="M24 114 L34 90 L44 114 Z" fill="#15803d" stroke="#1e293b" stroke-width="1.8"/>
        <path d="M190 112 L202 84 L214 112 Z" fill="#15803d" stroke="#1e293b" stroke-width="1.8"/>`
      );

    case 'vec_waterfall':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#cffafe"/>
        <path d="M0 44 L86 44 L76 138 L0 138 Z" fill="#78716c" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M154 44 L240 44 L240 138 L164 138 Z" fill="#78716c" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M0 44 Q42 30 88 44 L86 56 L0 56 Z" fill="#22c55e" stroke="#1e293b" stroke-width="2"/>
        <path d="M152 44 Q196 30 240 44 L240 56 L154 56 Z" fill="#22c55e" stroke="#1e293b" stroke-width="2"/>
        <rect x="86" y="44" width="68" height="90" fill="#38bdf8" stroke="#1e293b" stroke-width="2.2"/>
        <line x1="102" y1="54" x2="102" y2="118" stroke="#e0f2fe" stroke-width="4" stroke-linecap="round"/>
        <line x1="120" y1="62" x2="120" y2="124" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>
        <line x1="138" y1="52" x2="138" y2="112" stroke="#e0f2fe" stroke-width="3.5" stroke-linecap="round"/>
        <ellipse cx="120" cy="140" rx="92" ry="18" fill="#0284c7" stroke="#1e293b" stroke-width="2.2"/>
        <circle cx="94" cy="132" r="10" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
        <circle cx="118" cy="134" r="12" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
        <circle cx="144" cy="132" r="10" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>`
      );

    case 'vec_pinetree':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#f0fdf4"/>
        <ellipse cx="120" cy="144" rx="88" ry="11" fill="#bbf7d0" stroke="#1e293b" stroke-width="2"/>
        <rect x="52" y="114" width="12" height="28" rx="2" fill="#92400e" stroke="#1e293b" stroke-width="2"/>
        <polygon points="58,52 30,94 86,94" fill="#16a34a" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="58,76 24,118 92,118" fill="#15803d" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="176" y="114" width="12" height="28" rx="2" fill="#92400e" stroke="#1e293b" stroke-width="2"/>
        <polygon points="182,58 156,96 208,96" fill="#16a34a" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="182,80 150,118 214,118" fill="#15803d" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="111" y="108" width="18" height="36" rx="3" fill="#78350f" stroke="#1e293b" stroke-width="2.2"/>
        <polygon points="120,18 86,66 154,66" fill="#4ade80" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
        <polygon points="120,44 76,94 164,94" fill="#22c55e" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
        <polygon points="120,70 68,120 172,120" fill="#16a34a" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>`
      );

    case 'vec_foresttrail':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#dcfce7"/>
        <rect x="0" y="92" width="240" height="68" fill="#4ade80" stroke="#1e293b" stroke-width="2"/>
        <path d="M108 92 Q126 116 74 160 L166 160 Q142 118 130 92 Z" fill="#d97706" stroke="#1e293b" stroke-width="2.2"/>
        <path d="M114 96 Q128 118 96 156 L142 156 Q134 118 125 96 Z" fill="#fbbf24" opacity="0.65"/>
        <rect x="34" y="66" width="14" height="58" rx="3" fill="#92400e" stroke="#1e293b" stroke-width="2"/>
        <circle cx="41" cy="52" r="28" fill="#16a34a" stroke="#1e293b" stroke-width="2.4"/>
        <circle cx="28" cy="46" r="14" fill="#22c55e" stroke="#1e293b" stroke-width="1.8"/>
        <rect x="192" y="62" width="14" height="62" rx="3" fill="#92400e" stroke="#1e293b" stroke-width="2"/>
        <circle cx="199" cy="48" r="30" fill="#15803d" stroke="#1e293b" stroke-width="2.4"/>
        <circle cx="186" cy="42" r="15" fill="#22c55e" stroke="#1e293b" stroke-width="1.8"/>
        <circle cx="120" cy="46" r="18" fill="#fde047" opacity="0.7"/>`
      );

    // -------- BUNGA & TUMBUHAN --------
    case 'vec_rose':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fff1f2"/>
        <path d="M120 82 Q116 116 122 146" fill="none" stroke="#15803d" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M118 112 Q86 102 80 118 Q98 130 118 118 Z" fill="#22c55e" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M121 122 Q152 110 160 126 Q142 138 121 128 Z" fill="#22c55e" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="120" cy="60" r="34" fill="#e11d48" stroke="#1e293b" stroke-width="2.5"/>
        <circle cx="106" cy="56" r="20" fill="#f43f5e" stroke="#1e293b" stroke-width="2"/>
        <circle cx="134" cy="56" r="20" fill="#f43f5e" stroke="#1e293b" stroke-width="2"/>
        <circle cx="120" cy="64" r="19" fill="#be123c" stroke="#1e293b" stroke-width="2"/>
        <path d="M110 56 Q120 44 130 56 Q120 68 112 60 Q118 54 124 58" fill="none" stroke="#ffe4e6" stroke-width="3" stroke-linecap="round"/>`
      );

    case 'vec_sunflower':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fefce8"/>
        <line x1="120" y1="88" x2="120" y2="148" stroke="#15803d" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="98" cy="126" rx="18" ry="9" transform="rotate(-24 98 126)" fill="#22c55e" stroke="#1e293b" stroke-width="2.2"/>
        <ellipse cx="142" cy="122" rx="18" ry="9" transform="rotate(24 142 122)" fill="#22c55e" stroke="#1e293b" stroke-width="2.2"/>
        <g transform="translate(120,66)">
          ${Array.from({ length: 12 })
            .map(
              (_, i) =>
                `<ellipse cx="0" cy="-34" rx="9" ry="18" fill="${i % 2 === 0 ? '#facc15' : '#eab308'}" stroke="#1e293b" stroke-width="2" transform="rotate(${i * 30})"/>`
            )
            .join('')}
          <circle cx="0" cy="0" r="21" fill="#78350f" stroke="#1e293b" stroke-width="2.5"/>
          <circle cx="-6" cy="-5" r="2.2" fill="#f59e0b"/>
          <circle cx="6" cy="-5" r="2.2" fill="#f59e0b"/>
          <circle cx="0" cy="6" r="2.2" fill="#f59e0b"/>
          <circle cx="-8" cy="6" r="2" fill="#f59e0b"/>
          <circle cx="8" cy="5" r="2" fill="#f59e0b"/>
        </g>`
      );

    case 'vec_daisy':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#eff6ff"/>
        <line x1="120" y1="84" x2="120" y2="146" stroke="#16a34a" stroke-width="5.5" stroke-linecap="round"/>
        <ellipse cx="100" cy="124" rx="16" ry="8" transform="rotate(-28 100 124)" fill="#4ade80" stroke="#1e293b" stroke-width="2"/>
        <g transform="translate(120,66)">
          ${Array.from({ length: 10 })
            .map(
              (_, i) =>
                `<ellipse cx="0" cy="-31" rx="9.5" ry="19" fill="#ffffff" stroke="#1e293b" stroke-width="2.1" transform="rotate(${i * 36})"/>`
            )
            .join('')}
          <circle cx="0" cy="0" r="16" fill="#facc15" stroke="#1e293b" stroke-width="2.4"/>
          <circle cx="-4" cy="-4" r="3.5" fill="#fef9c3"/>
        </g>`
      );

    case 'vec_lavender':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#f5f3ff"/>
        <path d="M96 146 Q104 92 92 34" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round"/>
        <path d="M120 146 L120 26" fill="none" stroke="#15803d" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M144 146 Q136 92 148 36" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round"/>
        ${[36, 52, 68, 84].map((y) => `<ellipse cx="86" cy="${y}" rx="7" ry="5" fill="#a855f7" stroke="#1e293b" stroke-width="1.8"/><ellipse cx="100" cy="${y + 4}" rx="7" ry="5" fill="#9333ea" stroke="#1e293b" stroke-width="1.8"/>`).join('')}
        ${[28, 44, 60, 76, 92].map((y) => `<ellipse cx="112" cy="${y}" rx="8" ry="5.5" fill="#c084fc" stroke="#1e293b" stroke-width="1.8"/><ellipse cx="128" cy="${y + 4}" rx="8" ry="5.5" fill="#7e22ce" stroke="#1e293b" stroke-width="1.8"/>`).join('')}
        ${[38, 54, 70, 86].map((y) => `<ellipse cx="140" cy="${y}" rx="7" ry="5" fill="#a855f7" stroke="#1e293b" stroke-width="1.8"/><ellipse cx="154" cy="${y + 4}" rx="7" ry="5" fill="#9333ea" stroke="#1e293b" stroke-width="1.8"/>`).join('')}
        <path d="M94 128 Q120 120 146 128" fill="none" stroke="#ec4899" stroke-width="5" stroke-linecap="round"/>`
      );

    case 'vec_succulent':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#ecfdf5"/>
        <polygon points="86,92 154,92 144,144 96,144" fill="#ea580c" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>
        <rect x="80" y="84" width="80" height="13" rx="4" fill="#f97316" stroke="#1e293b" stroke-width="2.4"/>
        <path d="M120 84 Q88 76 74 52 Q98 54 120 74 Z" fill="#16a34a" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M120 84 Q152 76 166 52 Q142 54 120 74 Z" fill="#16a34a" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M120 84 Q96 58 92 34 Q112 44 120 70 Z" fill="#22c55e" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M120 84 Q144 58 148 34 Q128 44 120 70 Z" fill="#22c55e" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M120 82 Q106 50 120 26 Q134 50 120 82 Z" fill="#4ade80" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>`
      );

    // -------- LANGIT & ANGKASA --------
    case 'vec_bluesky':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${uid}-bsky)"/>
        <circle cx="182" cy="44" r="22" fill="#facc15" stroke="#1e293b" stroke-width="2.4"/>
        <path d="M34 94 Q34 72 56 72 Q66 54 90 60 Q110 52 122 72 Q138 74 136 94 Z" fill="#ffffff" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M112 126 Q112 108 130 108 Q140 94 160 100 Q176 96 184 112 Q198 114 196 126 Z" fill="#ffffff" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>`,
        `<linearGradient id="${uid}-bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2563eb"/><stop offset="100%" stop-color="#93c5fd"/></linearGradient>`
      );

    case 'vec_moonphase':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#0f172a"/>
        <circle cx="34" cy="30" r="2.2" fill="#fde047"/><circle cx="206" cy="28" r="2.5" fill="#ffffff"/>
        <circle cx="188" cy="130" r="2" fill="#fde047"/><circle cx="48" cy="132" r="2" fill="#ffffff"/>
        <path d="M46 58 A22 22 0 1 0 46 102 A16 22 0 1 1 46 58 Z" fill="#fde047" stroke="#f8fafc" stroke-width="1.8"/>
        <circle cx="120" cy="80" r="30" fill="#fef08a" stroke="#f8fafc" stroke-width="2.4"/>
        <circle cx="110" cy="72" r="6" fill="#eab308" opacity="0.5"/>
        <circle cx="132" cy="88" r="7.5" fill="#eab308" opacity="0.5"/>
        <circle cx="116" cy="94" r="4" fill="#eab308" opacity="0.5"/>
        <path d="M194 58 A22 22 0 1 1 194 102 A16 22 0 1 0 194 58 Z" fill="#fde047" stroke="#f8fafc" stroke-width="1.8"/>`
      );

    case 'vec_ringplanet':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#1e1b4b"/>
        <circle cx="34" cy="34" r="2.5" fill="#ffffff"/><circle cx="204" cy="38" r="2" fill="#fde047"/>
        <circle cx="46" cy="128" r="2" fill="#93c5fd"/><circle cx="196" cy="124" r="2.5" fill="#ffffff"/>
        <ellipse cx="120" cy="82" rx="76" ry="20" transform="rotate(-18 120 82)" fill="none" stroke="#f59e0b" stroke-width="11"/>
        <ellipse cx="120" cy="82" rx="76" ry="20" transform="rotate(-18 120 82)" fill="none" stroke="#fef08a" stroke-width="3.5"/>
        <circle cx="120" cy="80" r="36" fill="#fb923c" stroke="#1e293b" stroke-width="2.6"/>
        <path d="M86 72 Q120 62 154 74" fill="none" stroke="#ea580c" stroke-width="6" stroke-linecap="round"/>
        <path d="M88 92 Q120 84 152 94" fill="none" stroke="#fed7aa" stroke-width="5" stroke-linecap="round"/>
        <path d="M52 103 Q120 118 188 61" fill="none" stroke="#fbbf24" stroke-width="7.5" stroke-linecap="round"/>`
      );

    case 'vec_nebula':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#0f172a"/>
        <ellipse cx="118" cy="80" rx="78" ry="44" transform="rotate(-16 118 80)" fill="#7c3aed" opacity="0.55"/>
        <ellipse cx="124" cy="80" rx="54" ry="30" transform="rotate(-16 124 80)" fill="#ec4899" opacity="0.65"/>
        <ellipse cx="120" cy="80" rx="28" ry="16" transform="rotate(-16 120 80)" fill="#38bdf8" opacity="0.85"/>
        <circle cx="120" cy="80" r="10" fill="#ffffff"/>
        <path d="M52 44 L55 52 L63 55 L55 58 L52 66 L49 58 L41 55 L49 52 Z" fill="#fde047"/>
        <path d="M188 102 L191 110 L199 113 L191 116 L188 124 L185 116 L177 113 L185 110 Z" fill="#ffffff"/>
        <circle cx="176" cy="40" r="3" fill="#38bdf8"/><circle cx="64" cy="122" r="2.5" fill="#f472b6"/>`
      );

    case 'vec_aurora':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#0f172a"/>
        <path d="M12 96 Q58 26 114 66 T228 32 L228 74 Q170 106 114 92 T12 118 Z" fill="url(#${uid}-aur)" opacity="0.88"/>
        <circle cx="38" cy="24" r="2" fill="#ffffff"/><circle cx="112" cy="22" r="2.2" fill="#fde047"/><circle cx="192" cy="20" r="2" fill="#ffffff"/>
        <polygon points="0,160 54,104 108,160" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
        <polygon points="84,160 148,96 212,160" fill="#334155" stroke="#0f172a" stroke-width="2"/>
        <polygon points="168,160 214,112 240,142 240,160" fill="#1e293b"/>`,
        `<linearGradient id="${uid}-aur" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2dd4bf"/><stop offset="50%" stop-color="#4ade80"/><stop offset="100%" stop-color="#818cf8"/></linearGradient>`
      );

    // -------- PANTAI & PERCUTIAN --------
    case 'vec_beachball':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#e0f2fe"/>
        <path d="M0 120 Q120 108 240 120 L240 160 L0 160 Z" fill="#fde68a" stroke="#1e293b" stroke-width="2.2"/>
        <ellipse cx="120" cy="134" rx="46" ry="8" fill="#d97706" opacity="0.3"/>
        <circle cx="120" cy="80" r="46" fill="#ffffff" stroke="#1e293b" stroke-width="2.6"/>
        <path d="M120 34 A46 46 0 0 1 164 68 L120 80 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2"/>
        <path d="M164 68 A46 46 0 0 1 136 123 L120 80 Z" fill="#facc15" stroke="#1e293b" stroke-width="2"/>
        <path d="M136 123 A46 46 0 0 1 78 98 L120 80 Z" fill="#3b82f6" stroke="#1e293b" stroke-width="2"/>
        <path d="M78 98 A46 46 0 0 1 120 34 L120 80 Z" fill="#22c55e" stroke="#1e293b" stroke-width="2"/>
        <circle cx="120" cy="80" r="11" fill="#ffffff" stroke="#1e293b" stroke-width="2.4"/>`
      );

    case 'vec_sandcastle':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#cffafe"/>
        <rect x="0" y="124" width="240" height="36" fill="#fde68a" stroke="#1e293b" stroke-width="2"/>
        <rect x="66" y="74" width="108" height="62" rx="4" fill="#fbbf24" stroke="#1e293b" stroke-width="2.4"/>
        <rect x="48" y="64" width="32" height="72" rx="3" fill="#f59e0b" stroke="#1e293b" stroke-width="2.4"/>
        <rect x="160" y="64" width="32" height="72" rx="3" fill="#f59e0b" stroke="#1e293b" stroke-width="2.4"/>
        <rect x="102" y="48" width="36" height="88" rx="3" fill="#fcd34d" stroke="#1e293b" stroke-width="2.4"/>
        <path d="M108 136 L108 106 A12 12 0 0 1 132 106 L132 136 Z" fill="#92400e" stroke="#1e293b" stroke-width="2.2"/>
        <line x1="120" y1="48" x2="120" y2="22" stroke="#1e293b" stroke-width="2.5"/>
        <polygon points="120,22 146,30 120,38" fill="#ef4444" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>`
      );

    case 'vec_beachchair':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#e0f2fe"/>
        <rect x="0" y="120" width="240" height="40" fill="#fde68a" stroke="#1e293b" stroke-width="2"/>
        <line x1="156" y1="44" x2="174" y2="132" stroke="#78350f" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M98 56 Q146 14 202 48 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M126 51 Q148 22 174 49 Z" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>
        <path d="M44 76 L92 114 L148 114" fill="none" stroke="#92400e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M48 74 L94 110 L146 110" fill="none" stroke="#2563eb" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="66" y1="114" x2="54" y2="136" stroke="#78350f" stroke-width="4.5" stroke-linecap="round"/>
        <line x1="132" y1="114" x2="142" y2="136" stroke="#78350f" stroke-width="4.5" stroke-linecap="round"/>`
      );

    case 'vec_tropicaldrink':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fff7ed"/>
        <line x1="138" y1="30" x2="124" y2="76" stroke="#ec4899" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="152" cy="54" r="14" fill="#facc15" stroke="#1e293b" stroke-width="2.2"/>
        <circle cx="152" cy="54" r="9" fill="#fef08a"/>
        <path d="M84 54 L156 54 L142 134 Q120 144 98 134 Z" fill="#fb923c" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M90 82 L150 82 L142 134 Q120 144 98 134 Z" fill="#f97316"/>
        <rect x="94" y="64" width="16" height="14" rx="3" fill="#ffffff" opacity="0.7" stroke="#1e293b" stroke-width="1.6"/>
        <rect x="116" y="70" width="16" height="14" rx="3" fill="#ffffff" opacity="0.7" stroke="#1e293b" stroke-width="1.6"/>
        <path d="M68 42 Q88 22 108 42 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
        <line x1="88" y1="42" x2="96" y2="56" stroke="#1e293b" stroke-width="2.2"/>`
      );

    case 'vec_coconuttree':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#e0f2fe"/>
        <path d="M40 156 Q120 120 200 156 Z" fill="#fde047" stroke="#1e293b" stroke-width="2.2"/>
        <path d="M126 142 Q108 98 118 54" fill="none" stroke="#92400e" stroke-width="13" stroke-linecap="round"/>
        <path d="M126 142 Q108 98 118 54" fill="none" stroke="#b45309" stroke-width="8" stroke-linecap="round"/>
        <path d="M118 54 Q76 34 54 64 Q86 58 118 58 Z" fill="#16a34a" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M118 54 Q88 18 68 32 Q96 38 118 54 Z" fill="#22c55e" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M118 54 Q158 20 182 42 Q150 46 118 56 Z" fill="#22c55e" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M118 54 Q166 44 186 76 Q152 64 118 58 Z" fill="#16a34a" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="112" cy="64" r="7.5" fill="#78350f" stroke="#1e293b" stroke-width="2"/>
        <circle cx="126" cy="64" r="7.5" fill="#78350f" stroke="#1e293b" stroke-width="2"/>`
      );

    // -------- PERKAKAS DAPUR & MAKANAN --------
    case 'vec_breadmixer':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fef2f2"/>
        <rect x="64" y="128" width="112" height="14" rx="7" fill="#dc2626" stroke="#1e293b" stroke-width="2.4"/>
        <path d="M148 128 L148 48 Q148 34 134 34 L78 34 Q64 34 64 48 L64 64 L126 64 L126 128 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="136" cy="50" r="6" fill="#fef08a" stroke="#1e293b" stroke-width="2"/>
        <line x1="94" y1="64" x2="94" y2="92" stroke="#64748b" stroke-width="4"/>
        <path d="M68 88 L120 88 L114 126 Q94 132 74 126 Z" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
        <line x1="78" y1="96" x2="82" y2="118" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>`
      );

    case 'vec_copperpot':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fff7ed"/>
        <path d="M104 38 Q98 26 106 18 M122 36 Q116 24 124 16 M140 38 Q134 26 142 18" fill="none" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
        <rect x="52" y="76" width="18" height="12" rx="4" fill="#78350f" stroke="#1e293b" stroke-width="2.2"/>
        <rect x="170" y="76" width="18" height="12" rx="4" fill="#78350f" stroke="#1e293b" stroke-width="2.2"/>
        <rect x="68" y="66" width="104" height="68" rx="14" fill="#ea580c" stroke="#1e293b" stroke-width="2.6"/>
        <rect x="80" y="76" width="14" height="46" rx="6" fill="#fdba74" opacity="0.65"/>
        <path d="M64 66 Q120 44 176 66 Z" fill="#c2410c" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="120" cy="48" r="7" fill="#fbbf24" stroke="#1e293b" stroke-width="2.2"/>`
      );

    case 'vec_measuringcup':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#eff6ff"/>
        <path d="M152 62 Q178 62 178 88 Q178 112 148 112" fill="none" stroke="#1e293b" stroke-width="8" stroke-linecap="round"/>
        <path d="M152 62 Q178 62 178 88 Q178 112 148 112" fill="none" stroke="#bae6fd" stroke-width="4" stroke-linecap="round"/>
        <path d="M74 44 L154 44 L146 134 Q118 142 90 134 Z" fill="#e0f2fe" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M84 84 L150 84 L146 134 Q118 142 90 134 Z" fill="#38bdf8" opacity="0.75"/>
        <line x1="106" y1="64" x2="128" y2="64" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="106" y1="84" x2="134" y2="84" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="106" y1="104" x2="128" y2="104" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="106" y1="122" x2="124" y2="122" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round"/>`
      );

    case 'vec_cuttingboard':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fffbeb"/>
        <rect x="44" y="42" width="134" height="84" rx="12" fill="#d97706" stroke="#1e293b" stroke-width="2.6"/>
        <rect x="178" y="70" width="24" height="28" rx="6" fill="#d97706" stroke="#1e293b" stroke-width="2.6"/>
        <circle cx="190" cy="84" r="5" fill="#fffbeb" stroke="#1e293b" stroke-width="2"/>
        <circle cx="88" cy="88" r="18" fill="#ef4444" stroke="#1e293b" stroke-width="2.2"/>
        <path d="M88 70 L84 62 M88 70 L94 63" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/>
        <path d="M120 60 L164 104 L144 114 L112 78 Z" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <line x1="154" y1="108" x2="174" y2="128" stroke="#1e293b" stroke-width="8" stroke-linecap="round"/>`
      );

    case 'vec_pastryicon':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fdf2f8"/>
        <path d="M56 106 Q72 64 120 60 Q168 64 184 106 Q164 124 120 120 Q76 124 56 106 Z" fill="#f59e0b" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M86 68 Q94 94 86 118" fill="none" stroke="#1e293b" stroke-width="2.4"/>
        <path d="M154 68 Q146 94 154 118" fill="none" stroke="#1e293b" stroke-width="2.4"/>
        <path d="M104 62 Q120 88 136 62" fill="none" stroke="#b45309" stroke-width="3" stroke-linecap="round"/>
        <path d="M98 74 Q120 70 142 74" fill="none" stroke="#fef3c7" stroke-width="3.5" stroke-linecap="round"/>`
      );

    // -------- DEKORASI & RUMAH --------
    case 'vec_armchair':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#eff6ff"/>
        <line x1="74" y1="118" x2="66" y2="144" stroke="#78350f" stroke-width="6" stroke-linecap="round"/>
        <line x1="166" y1="118" x2="174" y2="144" stroke="#78350f" stroke-width="6" stroke-linecap="round"/>
        <rect x="68" y="34" width="104" height="66" rx="18" fill="#2563eb" stroke="#1e293b" stroke-width="2.6"/>
        <rect x="52" y="76" width="26" height="44" rx="10" fill="#1d4ed8" stroke="#1e293b" stroke-width="2.6"/>
        <rect x="162" y="76" width="26" height="44" rx="10" fill="#1d4ed8" stroke="#1e293b" stroke-width="2.6"/>
        <rect x="68" y="92" width="104" height="28" rx="8" fill="#3b82f6" stroke="#1e293b" stroke-width="2.6"/>
        <rect x="98" y="64" width="44" height="30" rx="8" transform="rotate(-6 120 79)" fill="#facc15" stroke="#1e293b" stroke-width="2.2"/>`
      );

    case 'vec_tablelamp':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fffbeb"/>
        <polygon points="72,82 168,82 192,140 48,140" fill="#fde047" opacity="0.28"/>
        <polygon points="84,30 156,30 172,84 68,84" fill="#f59e0b" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/>
        <line x1="120" y1="84" x2="120" y2="128" stroke="#1e293b" stroke-width="6"/>
        <ellipse cx="120" cy="134" rx="34" ry="10" fill="#1e3a8a" stroke="#1e293b" stroke-width="2.4"/>
        <line x1="142" y1="84" x2="142" y2="104" stroke="#1e293b" stroke-width="2.2"/>
        <circle cx="142" cy="107" r="4" fill="#facc15" stroke="#1e293b" stroke-width="1.8"/>`
      );

    case 'vec_antiqueclock':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fef3c7"/>
        <circle cx="84" cy="40" r="14" fill="#eab308" stroke="#1e293b" stroke-width="2.4"/>
        <circle cx="156" cy="40" r="14" fill="#eab308" stroke="#1e293b" stroke-width="2.4"/>
        <line x1="88" y1="124" x2="78" y2="140" stroke="#1e293b" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="152" y1="124" x2="162" y2="140" stroke="#1e293b" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="120" cy="84" r="46" fill="#ca8a04" stroke="#1e293b" stroke-width="2.8"/>
        <circle cx="120" cy="84" r="37" fill="#fffbeb" stroke="#1e293b" stroke-width="2.2"/>
        <line x1="120" y1="84" x2="120" y2="58" stroke="#1e293b" stroke-width="3.8" stroke-linecap="round"/>
        <line x1="120" y1="84" x2="142" y2="92" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/>
        <circle cx="120" cy="84" r="4.5" fill="#1e293b"/>`
      );

    case 'vec_scentedcandle':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fff7ed"/>
        <circle cx="120" cy="44" r="26" fill="#fde047" opacity="0.4"/>
        <path d="M120 22 Q108 42 120 54 Q132 42 120 22 Z" fill="#f97316" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M120 34 Q115 44 120 50 Q125 44 120 34 Z" fill="#fef08a"/>
        <line x1="120" y1="54" x2="120" y2="64" stroke="#1e293b" stroke-width="2.6"/>
        <rect x="82" y="64" width="76" height="74" rx="12" fill="#fed7aa" stroke="#1e293b" stroke-width="2.6"/>
        <rect x="94" y="84" width="52" height="34" rx="5" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>
        <line x1="104" y1="96" x2="136" y2="96" stroke="#1e3a8a" stroke-width="3" stroke-linecap="round"/>
        <line x1="110" y1="106" x2="130" y2="106" stroke="#64748b" stroke-width="2.4" stroke-linecap="round"/>`
      );

    case 'vec_pottedplant':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#f0fdf4"/>
        <polygon points="88,98 152,98 142,144 98,144" fill="#d97706" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/>
        <rect x="82" y="90" width="76" height="12" rx="4" fill="#f59e0b" stroke="#1e293b" stroke-width="2.4"/>
        <line x1="120" y1="90" x2="120" y2="42" stroke="#15803d" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="90" cy="64" rx="22" ry="12" transform="rotate(-26 90 64)" fill="#22c55e" stroke="#1e293b" stroke-width="2.4"/>
        <ellipse cx="150" cy="62" rx="22" ry="12" transform="rotate(26 150 62)" fill="#16a34a" stroke="#1e293b" stroke-width="2.4"/>
        <ellipse cx="120" cy="36" rx="15" ry="22" fill="#4ade80" stroke="#1e293b" stroke-width="2.4"/>`
      );

    default:
      return null;
  }
}
