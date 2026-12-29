import type { UnsurCategoryId } from './unsurSvgAssets';

export type UnsurStyleTag = 'vektor' | 'foto' | 'hibrid' | 'realistik' | 'artisan';

export interface UnsurExtraAssetItem {
  id: string;
  title: string;
  category: UnsurCategoryId;
  categoryLabel: string;
  description: string;
  badge: string;
  svgType: string;
  bgTint: string;
  styleTag: UnsurStyleTag;
}

export const UNSUR_EXTRA_ASSETS: UnsurExtraAssetItem[] = [
  // ================= 5 REALISTIK LANDSKAP =================
  { id: 'unsur-r-l1', title: 'Banjaran Himalaya Berkabus Realistik', category: 'landskap', categoryLabel: 'Landskap & Alam Semulajadi', description: 'Fotografi vektor realistik puncak gunung bersalji dengan kabus lembah keemasan.', badge: 'Realistik', svgType: 'real_land_himalaya', bgTint: '#EFF6FF', styleTag: 'realistik' },
  { id: 'unsur-r-l2', title: 'Lembah Tasik Emerald Kanada', category: 'landskap', categoryLabel: 'Landskap & Alam Semulajadi', description: 'Pantulan tasik biru zamrud di kelilingi pokok pain dan gunung berbatu.', badge: 'Realistik', svgType: 'real_land_emerald', bgTint: '#ECFDF5', styleTag: 'realistik' },
  { id: 'unsur-r-l3', title: 'Ngurah Tebing Senja Merah', category: 'landskap', categoryLabel: 'Landskap & Alam Semulajadi', description: 'Ngarai batu berlapis dengan cahaya matahari terbenam yang hangat dan bayang dalam.', badge: 'Realistik', svgType: 'real_land_canyon', bgTint: '#FFF7ED', styleTag: 'realistik' },
  { id: 'unsur-r-l4', title: 'Hutan Buluh Kyoto Subuh', category: 'landskap', categoryLabel: 'Landskap & Alam Semulajadi', description: 'Laluan hutan buluh tinggi dengan sinaran cahaya matahari menembusi celah daun.', badge: 'Realistik', svgType: 'real_land_bamboo', bgTint: '#F0FDF4', styleTag: 'realistik' },
  { id: 'unsur-r-l5', title: 'Ladang Tulip & Sungai Eropah', category: 'landskap', categoryLabel: 'Landskap & Alam Semulajadi', description: 'Jalur warna bunga tulip mekar di tepi sungai tenang berlatarkan bukit.', badge: 'Realistik', svgType: 'real_land_tulip', bgTint: '#FEF2F2', styleTag: 'realistik' },

  // ================= 5 ALAM SEMULAJADI REALISTIK =================
  { id: 'unsur-rn-1', title: 'Air Terjun Kristal Tropika', category: 'landskap', categoryLabel: 'Landskap & Alam Semulajadi', description: 'Curahan air terjun jernih di celah lumut batu dan pancaran pelangi halus.', badge: 'Alam Semulajadi', svgType: 'real_nat_waterfall', bgTint: '#ECFEFF', styleTag: 'realistik' },
  { id: 'unsur-rn-2', title: 'Kabus Hutan Hujan Khatulistiwa', category: 'landskap', categoryLabel: 'Landskap & Alam Semulajadi', description: 'Lapisan bukit rimba tropika berkabus pagi dengan pancaran sinar mentari.', badge: 'Alam Semulajadi', svgType: 'real_nat_rainforest', bgTint: '#F0FDF4', styleTag: 'realistik' },
  { id: 'unsur-rn-3', title: 'Tasik Cermin Fajar Dini', category: 'landskap', categoryLabel: 'Landskap & Alam Semulajadi', description: 'Permukaan tasik sehalus cermin memantulkan langit merah jambu dan bukit.', badge: 'Alam Semulajadi', svgType: 'real_nat_mirrorlake', bgTint: '#EFF6FF', styleTag: 'realistik' },
  { id: 'unsur-rn-4', title: 'Padang Rumput Alpine Berbunga', category: 'landskap', categoryLabel: 'Landskap & Alam Semulajadi', description: 'Lembah rumput hijau subur dengan bunga liar dan puncak bersalji jauh.', badge: 'Alam Semulajadi', svgType: 'real_nat_meadow', bgTint: '#F7FEE7', styleTag: 'realistik' },
  { id: 'unsur-rn-5', title: 'Sungai Berbatu & Pohon Maple', category: 'landskap', categoryLabel: 'Landskap & Alam Semulajadi', description: 'Aliran sungai jernih merentasi batu licin di bawah kanopi daun musim luruh.', badge: 'Alam Semulajadi', svgType: 'real_nat_river', bgTint: '#FFFBEB', styleTag: 'realistik' },

  // ================= 5 BRUSHES ARTISAN LANDSKAP =================
  { id: 'unsur-a-l1', title: 'Sapuan Impasto Gunung Senja', category: 'landskap', categoryLabel: 'Landskap & Alam Semulajadi', description: 'Lukisan berus tebal pisau palet pemandangan gunung dengan warna oren kobalt.', badge: 'Artisan Brush', svgType: 'art_land_impasto', bgTint: '#FFF7ED', styleTag: 'artisan' },
  { id: 'unsur-a-l2', title: 'Cat Air Lembah Hijau Berkabus', category: 'landskap', categoryLabel: 'Landskap & Alam Semulajadi', description: 'Basuhan cat air lembut berlapis menggambarkan perbukitan hijau tenang.', badge: 'Artisan Brush', svgType: 'art_land_watercolor', bgTint: '#ECFDF5', styleTag: 'artisan' },
  { id: 'unsur-a-l3', title: 'Dakwat Kaligrafi Puncak Kabut', category: 'landskap', categoryLabel: 'Landskap & Alam Semulajadi', description: 'Gaya berus dakwat sumi-e hitam arang dengan puncak gunung klasik.', badge: 'Artisan Brush', svgType: 'art_land_ink', bgTint: '#F8FAFC', styleTag: 'artisan' },
  { id: 'unsur-a-l4', title: 'Gouache Hutan Musim Luruh', category: 'landskap', categoryLabel: 'Landskap & Alam Semulajadi', description: 'Tekstur berus gouache berwarna keemasan dan merah bata pada pepohon hutan.', badge: 'Artisan Brush', svgType: 'art_land_gouache', bgTint: '#FEF3C7', styleTag: 'artisan' },
  { id: 'unsur-a-l5', title: 'Berus Akrilik Tasik & Langit', category: 'landskap', categoryLabel: 'Landskap & Alam Semulajadi', description: 'Sapuan berus akrilik bertenaga dengan pantulan biru ultramarin di tasik.', badge: 'Artisan Brush', svgType: 'art_land_acrylic', bgTint: '#EFF6FF', styleTag: 'artisan' },

  // ================= 5 REALISTIK BUNGA =================
  { id: 'unsur-r-b1', title: 'Peony Merah Jambu Berembun', category: 'bunga', categoryLabel: 'Bunga & Tumbuhan', description: 'Kelopak bunga peony berlapis halus dengan titisan embun pagi bercahaya.', badge: 'Realistik', svgType: 'real_flw_peony', bgTint: '#FFF1F2', styleTag: 'realistik' },
  { id: 'unsur-r-b2', title: 'Orkid Putih Phalaenopsis', category: 'bunga', categoryLabel: 'Bunga & Tumbuhan', description: 'Jambangan bunga orkid putih elegan berteras ungu dengan pencahayaan studio.', badge: 'Realistik', svgType: 'real_flw_orchid', bgTint: '#FAF5FF', styleTag: 'realistik' },
  { id: 'unsur-r-b3', title: 'Bunga Raya Merah Tropika', category: 'bunga', categoryLabel: 'Bunga & Tumbuhan', description: 'Bunga kebangsaan kelopak merah baldu bersama stamen kuning terperinci.', badge: 'Realistik', svgType: 'real_flw_hibiscus', bgTint: '#FEF2F2', styleTag: 'realistik' },
  { id: 'unsur-r-b4', title: 'Daun Monstera Tropika Realistik', category: 'bunga', categoryLabel: 'Bunga & Tumbuhan', description: 'Daun monstera hijau gelap berkilat dengan urat daun dan bayang semula jadi.', badge: 'Realistik', svgType: 'real_flw_monstera', bgTint: '#F0FDF4', styleTag: 'realistik' },
  { id: 'unsur-r-b5', title: 'Ranting Bunga Sakura Mekar', category: 'bunga', categoryLabel: 'Bunga & Tumbuhan', description: 'Kuntuman sakura lembut merah jambu pada ranting kayu di bawah cahaya cerah.', badge: 'Realistik', svgType: 'real_flw_sakura', bgTint: '#FDF2F8', styleTag: 'realistik' },

  // ================= 5 BRUSHES ARTISAN BUNGA =================
  { id: 'unsur-a-b1', title: 'Berus Cat Air Ros Merah', category: 'bunga', categoryLabel: 'Bunga & Tumbuhan', description: 'Sapuan cat air ekspresif kelopak ros crimson dengan latar kertas putih.', badge: 'Artisan Brush', svgType: 'art_flw_rose', bgTint: '#FFF1F2', styleTag: 'artisan' },
  { id: 'unsur-a-b2', title: 'Impasto Matahari Terik Kuning', category: 'bunga', categoryLabel: 'Bunga & Tumbuhan', description: 'Tekstur berus minyak tebal kelopak kuning keemasan bunga matahari.', badge: 'Artisan Brush', svgType: 'art_flw_sunflower', bgTint: '#FFFBEB', styleTag: 'artisan' },
  { id: 'unsur-a-b3', title: 'Kaligrafi Lavender Ungu', category: 'bunga', categoryLabel: 'Bunga & Tumbuhan', description: 'Sentuhan berus artistik ranting lavender ungu dengan percikan cat lembut.', badge: 'Artisan Brush', svgType: 'art_flw_lavender', bgTint: '#F5F3FF', styleTag: 'artisan' },
  { id: 'unsur-a-b4', title: 'Gouache Sejambak Bunga Liar', category: 'bunga', categoryLabel: 'Bunga & Tumbuhan', description: 'Komposisi berus gouache warna pastel bunga padang bersama daun hijau.', badge: 'Artisan Brush', svgType: 'art_flw_wildflower', bgTint: '#ECFDF5', styleTag: 'artisan' },
  { id: 'unsur-a-b5', title: 'Berus Emas Teratai Tasik', category: 'bunga', categoryLabel: 'Bunga & Tumbuhan', description: 'Gaya berus artisan bunga teratai merah jambu berbingkai aksen dakwat emas.', badge: 'Artisan Brush', svgType: 'art_flw_lotus', bgTint: '#FDF2F8', styleTag: 'artisan' },

  // ================= 5 REALISTIK LANGIT =================
  { id: 'unsur-r-s1', title: 'Matahari Terbenam Lautan Emas', category: 'langit', categoryLabel: 'Langit & Angkasa', description: 'Gradien langit senja keemasan dengan cahaya awan dramatik dan ufuk terang.', badge: 'Realistik', svgType: 'real_sky_sunset', bgTint: '#FFF7ED', styleTag: 'realistik' },
  { id: 'unsur-r-s2', title: 'Bima Sakti Malam Berbintang', category: 'langit', categoryLabel: 'Langit & Angkasa', description: 'Jalur galaksi Bima Sakti terang merentasi langit malam yang jernih.', badge: 'Realistik', svgType: 'real_sky_milkyway', bgTint: '#EFF6FF', styleTag: 'realistik' },
  { id: 'unsur-r-s3', title: 'Planet Musytari & Jalur Ribut', category: 'langit', categoryLabel: 'Langit & Angkasa', description: 'Imej astronomi planet Musytari bersama jalur atmosfera dan bintik merah.', badge: 'Realistik', svgType: 'real_sky_jupiter', bgTint: '#FFFBEB', styleTag: 'realistik' },
  { id: 'unsur-r-s4', title: 'Gerhana Matahari Korona Cahaya', category: 'langit', categoryLabel: 'Langit & Angkasa', description: 'Cincin api korona matahari memancar di sekeliling bulatan gerhana penuh.', badge: 'Realistik', svgType: 'real_sky_eclipse', bgTint: '#F8FAFC', styleTag: 'realistik' },
  { id: 'unsur-r-s5', title: 'Awan Kumulonimbus Cahaya Pagi', category: 'langit', categoryLabel: 'Langit & Angkasa', description: 'Gumpalan awan putih realistik berdimensi dengan pantulan sinar biru langit.', badge: 'Realistik', svgType: 'real_sky_clouds', bgTint: '#F0F9FF', styleTag: 'realistik' },

  // ================= 5 BRUSHES ARTISAN LANGIT =================
  { id: 'unsur-a-s1', title: 'Berus Pusaran Malam Berbintang', category: 'langit', categoryLabel: 'Langit & Angkasa', description: 'Sapuan berus berpusar inspirasi pasca-impresionis langit malam biru emas.', badge: 'Artisan Brush', svgType: 'art_sky_swirl', bgTint: '#EFF6FF', styleTag: 'artisan' },
  { id: 'unsur-a-s2', title: 'Cat Air Galaksi Nebula', category: 'langit', categoryLabel: 'Langit & Angkasa', description: 'Lapisan cat air magenta, indigo dan turqoise membentuk nebula kosmik.', badge: 'Artisan Brush', svgType: 'art_sky_nebula', bgTint: '#FAF5FF', styleTag: 'artisan' },
  { id: 'unsur-a-s3', title: 'Sapuan Aurora Kutub Utara', category: 'langit', categoryLabel: 'Langit & Angkasa', description: 'Goresan berus menegak hijau zamrud dan ungu cahaya aurora malam.', badge: 'Artisan Brush', svgType: 'art_sky_aurora', bgTint: '#ECFDF5', styleTag: 'artisan' },
  { id: 'unsur-a-s4', title: 'Akrilik Langit Senja Pastel', category: 'langit', categoryLabel: 'Langit & Angkasa', description: 'Tekstur berus akrilik langit jingga lembut, lavender dan awan bertekstur.', badge: 'Artisan Brush', svgType: 'art_sky_pastel', bgTint: '#FFF1F2', styleTag: 'artisan' },
  { id: 'unsur-a-s5', title: 'Dakwat Bulan Emas Minimalis', category: 'langit', categoryLabel: 'Langit & Angkasa', description: 'Bulan penuh cat emas metalik di atas sapuan berus dakwat biru malam.', badge: 'Artisan Brush', svgType: 'art_sky_goldmoon', bgTint: '#F8FAFC', styleTag: 'artisan' },

  // ================= 5 REALISTIK PANTAI =================
  { id: 'unsur-r-p1', title: 'Teluk Laut Pirus & Batu Karang', category: 'pantai', categoryLabel: 'Pantai & Percutian', description: 'Air laut pirus jernih menampakkan dasar pasir putih dan terumbu batu.', badge: 'Realistik', svgType: 'real_bch_lagoon', bgTint: '#ECFEFF', styleTag: 'realistik' },
  { id: 'unsur-r-p2', title: 'Jeti Kayu Matahari Terbenam', category: 'pantai', categoryLabel: 'Pantai & Percutian', description: 'Pelantar kayu panjang merentasi laut tenang di bawah langit jingga merah.', badge: 'Realistik', svgType: 'real_bch_jetty', bgTint: '#FFF7ED', styleTag: 'realistik' },
  { id: 'unsur-r-p3', title: 'Bot Layar Putih Lautan Terbuka', category: 'pantai', categoryLabel: 'Pantai & Percutian', description: 'Kapal layar anggun meluncur di atas ombak biru berkilauan cahaya suria.', badge: 'Realistik', svgType: 'real_bch_sailboat', bgTint: '#F0F9FF', styleTag: 'realistik' },
  { id: 'unsur-r-p4', title: 'Rumah Api Tebing Pantai', category: 'pantai', categoryLabel: 'Pantai & Percutian', description: 'Menara rumah api klasik merah putih di hujung tebing menghadap lautan.', badge: 'Realistik', svgType: 'real_bch_lighthouse', bgTint: '#FEF2F2', styleTag: 'realistik' },
  { id: 'unsur-r-p5', title: 'Pasir Pantai & Tapak Kaki Ombak', category: 'pantai', categoryLabel: 'Pantai & Percutian', description: 'Buih ombak putih menyapu pesisir pasir keemasan bersama cengkerang mutiara.', badge: 'Realistik', svgType: 'real_bch_shore', bgTint: '#FFFBEB', styleTag: 'realistik' },

  // ================= 5 BRUSHES ARTISAN PANTAI =================
  { id: 'unsur-a-p1', title: 'Berus Cat Air Ombak Gelora', category: 'pantai', categoryLabel: 'Pantai & Percutian', description: 'Lukisan berus dinamik puncak ombak laut biru nila dengan percikan buih.', badge: 'Artisan Brush', svgType: 'art_bch_wave', bgTint: '#EFF6FF', styleTag: 'artisan' },
  { id: 'unsur-a-p2', title: 'Impasto Payung Pantai Warna', category: 'pantai', categoryLabel: 'Pantai & Percutian', description: 'Sapuan cat minyak tebal payung pantai jalur merah putih di pasir cerah.', badge: 'Artisan Brush', svgType: 'art_bch_umbrella', bgTint: '#FFF1F2', styleTag: 'artisan' },
  { id: 'unsur-a-p3', title: 'Gouache Pokok Palma Tropika', category: 'pantai', categoryLabel: 'Pantai & Percutian', description: 'Goresan berus gouache siluet pohon kelapa di latar langit senja tropika.', badge: 'Artisan Brush', svgType: 'art_bch_palms', bgTint: '#FFF7ED', styleTag: 'artisan' },
  { id: 'unsur-a-p4', title: 'Cat Air Cengkerang & Bintang Laut', category: 'pantai', categoryLabel: 'Pantai & Percutian', description: 'Ilustrasi berus lembut cengkerang karang dan tapak sulaiman warna koral.', badge: 'Artisan Brush', svgType: 'art_bch_shells', bgTint: '#FDF2F8', styleTag: 'artisan' },
  { id: 'unsur-a-p5', title: 'Akrilik Perahu Nelayan Pagi', category: 'pantai', categoryLabel: 'Pantai & Percutian', description: 'Sapuan palet bertekstur perahu kayu di perairan tenangnya waktu fajar.', badge: 'Artisan Brush', svgType: 'art_bch_boat', bgTint: '#ECFEFF', styleTag: 'artisan' },

  // ================= 5 REALISTIK DAPUR =================
  { id: 'unsur-r-d1', title: 'Mesin Kopi Espresso Keluli', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Mesin espreso profesional berkilat krom bersama cawan seramik kopi panas.', badge: 'Realistik', svgType: 'real_kit_espresso', bgTint: '#F8FAFC', styleTag: 'realistik' },
  { id: 'unsur-r-d2', title: 'Set Pisau Chef & Blok Kayu', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Barisan pisau keluli tahan karat tajam tersusun kemas dalam blok kayu oak.', badge: 'Realistik', svgType: 'real_kit_knives', bgTint: '#FFFBEB', styleTag: 'realistik' },
  { id: 'unsur-r-d3', title: 'Cerek Besi Stim Air Mendidih', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Cerek keluli berkilat atas dapur dengan kepulan wap air yang realistik.', badge: 'Realistik', svgType: 'real_kit_kettle', bgTint: '#F1F5F9', styleTag: 'realistik' },
  { id: 'unsur-r-d4', title: 'Rak Rempah Ratus Kaca Kemas', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Balang kaca rempah berwarna-warni tersusun di rak kayu dapur moden.', badge: 'Realistik', svgType: 'real_kit_spices', bgTint: '#FFF7ED', styleTag: 'realistik' },
  { id: 'unsur-r-d5', title: 'Pinggan Mangkuk Seramik Mewah', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Tindanan pinggan putih porselin dan mangkuk corak biru emas minimalis.', badge: 'Realistik', svgType: 'real_kit_plates', bgTint: '#EFF6FF', styleTag: 'realistik' },

  // ================= 10 KEK & PASTRI REALISTIK =================
  { id: 'unsur-cp-1', title: 'Kek Coklat Lava Cair Realistik', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Kek fondant coklat gelap dengan lelehan ganache panas bersama buah raspberi.', badge: 'Kek & Pastri', svgType: 'cake_lava', bgTint: '#FFF1F2', styleTag: 'realistik' },
  { id: 'unsur-cp-2', title: 'Menara Macaron Perancis Pelangi', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Susunan bertingkat macaron berperisa strawberi, pistachio, vanila dan beri.', badge: 'Kek & Pastri', svgType: 'cake_macaron', bgTint: '#FDF2F8', styleTag: 'realistik' },
  { id: 'unsur-cp-3', title: 'Kek Strawberi Krim Chantilly', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Kek span berlapis krim vanila dengan hirisan strawberi segar dan glasir merah.', badge: 'Kek & Pastri', svgType: 'cake_strawberry', bgTint: '#FEF2F2', styleTag: 'realistik' },
  { id: 'unsur-cp-4', title: 'Kek Pengantin Putih Tiga Tingkat', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Kek buttercream putih gading bertingkat berhias bunga ros pastel di kaki perak.', badge: 'Kek & Pastri', svgType: 'cake_wedding', bgTint: '#F8FAFC', styleTag: 'realistik' },
  { id: 'unsur-cp-5', title: 'Kek Lobak & Kacang Walnut', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Kek carrot berspan rempah kayu manis dengan salutan krim keju dan walnut.', badge: 'Kek & Pastri', svgType: 'cake_carrot', bgTint: '#FFF7ED', styleTag: 'realistik' },
  { id: 'unsur-cp-6', title: 'Kek Keju Panggang & Strawberi', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'New York cheesecake berkrim halus atas dasar biskut rangup dan beri segar.', badge: 'Kek & Pastri', svgType: 'cake_cheesecake', bgTint: '#FFFBEB', styleTag: 'realistik' },
  { id: 'unsur-cp-7', title: 'Kek Black Forest Ceri Coklat', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Kek lapis coklat parut penuh, krim segar putih dan buah ceri merah masak.', badge: 'Kek & Pastri', svgType: 'cake_blackforest', bgTint: '#FFF1F2', styleTag: 'realistik' },
  { id: 'unsur-cp-8', title: 'Croissant Badam Rangup Keemasan', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Pastri lapis croissant Perancis bertabur kepingan badam panggang dan gula icing.', badge: 'Kek & Pastri', svgType: 'pastry_croissant', bgTint: '#FFFBEB', styleTag: 'realistik' },
  { id: 'unsur-cp-9', title: 'Pastri Danish Beri & Kastard', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Pastri lipat rangup berinti kastard vanila lembut serta jem beri biru dan ceri.', badge: 'Kek & Pastri', svgType: 'pastry_danish', bgTint: '#FFF7ED', styleTag: 'realistik' },
  { id: 'unsur-cp-10', title: 'Roti Brioche & Vol-au-Vent Savouri', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Roti brioche mentega gebu keemasan di atas papan kayu bersama pai puff rangup.', badge: 'Kek & Pastri', svgType: 'pastry_brioche', bgTint: '#FEF3C7', styleTag: 'realistik' },

  // ================= 5 BRUSHES ARTISAN DAPUR =================
  { id: 'unsur-a-d1', title: 'Cat Air Croissant & Kopi Pagi', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Lakaran cat air lembut secawan latte art bersama croissant keemasan.', badge: 'Artisan Brush', svgType: 'art_kit_coffee', bgTint: '#FFFBEB', styleTag: 'artisan' },
  { id: 'unsur-a-d2', title: 'Gouache Kek Tart Beri Artisan', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Ilustrasi berus gouache kek tart buah beri dengan sapuan krim tebal.', badge: 'Artisan Brush', svgType: 'art_kit_tart', bgTint: '#FFF1F2', styleTag: 'artisan' },
  { id: 'unsur-a-d3', title: 'Berus Tembaga Periuk & Herba', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Goresan berus artistik periuk tembaga klasik bersama tangkai rosemary.', badge: 'Artisan Brush', svgType: 'art_kit_copper', bgTint: '#FFF7ED', styleTag: 'artisan' },
  { id: 'unsur-a-d4', title: 'Impasto Bakul Buah Tropika', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Sapuan cat palet penuh warna buah mangga, anggur dan oren segar.', badge: 'Artisan Brush', svgType: 'art_kit_fruits', bgTint: '#ECFDF5', styleTag: 'artisan' },
  { id: 'unsur-a-d5', title: 'Dakwat Teko Teh & Cawan Klasik', category: 'dapur', categoryLabel: 'Dapur & Makanan', description: 'Lukisan garis dakwat dan basuhan cat air lembut set teko porselin.', badge: 'Artisan Brush', svgType: 'art_kit_teapot', bgTint: '#EFF6FF', styleTag: 'artisan' },

  // ================= 5 REALISTIK DEKORASI =================
  { id: 'unsur-r-h1', title: 'Sofa Baldu Navy Ruang Tamu', category: 'dekorasi', categoryLabel: 'Dekorasi & Rumah', description: 'Sofa mewah tiga tempat duduk fabrik baldu biru laut bersama kusyen emas.', badge: 'Realistik', svgType: 'real_dec_sofa', bgTint: '#EFF6FF', styleTag: 'realistik' },
  { id: 'unsur-r-h2', title: 'Lampu Meja Loyang & Teduh Linen', category: 'dekorasi', categoryLabel: 'Dekorasi & Rumah', description: 'Lampu meja minimalis kaki seramik dan loyang memancarkan cahaya hangat.', badge: 'Realistik', svgType: 'real_dec_lamp', bgTint: '#FFFBEB', styleTag: 'realistik' },
  { id: 'unsur-r-h3', title: 'Meja Konsol Kayu Jati Skandinavia', category: 'dekorasi', categoryLabel: 'Dekorasi & Rumah', description: 'Perabot meja sisi kayu oak asli dengan laci kemas dan urat kayu realistik.', badge: 'Realistik', svgType: 'real_dec_table', bgTint: '#FFF7ED', styleTag: 'realistik' },
  { id: 'unsur-r-h4', title: 'Cermin Bulat Bingkai Emas & Vas', category: 'dekorasi', categoryLabel: 'Dekorasi & Rumah', description: 'Cermin dinding bulat berbingkai loyang dengan pantulan cahaya lembut.', badge: 'Realistik', svgType: 'real_dec_mirror', bgTint: '#F8FAFC', styleTag: 'realistik' },
  { id: 'unsur-r-h5', title: 'Bakul Rotan Anyaman & Selimut', category: 'dekorasi', categoryLabel: 'Dekorasi & Rumah', description: 'Bakul penyimpanan rotan semula jadi bertekstur anyaman bersama kain kapas.', badge: 'Realistik', svgType: 'real_dec_basket', bgTint: '#FEF3C7', styleTag: 'realistik' },

  // ================= 5 BRUSHES ARTISAN DEKORASI =================
  { id: 'unsur-a-h1', title: 'Cat Air Kerusi Lengan Nordik', category: 'dekorasi', categoryLabel: 'Dekorasi & Rumah', description: 'Sapuan cat air kerusi santai kayu ringan bersama bantal mustard.', badge: 'Artisan Brush', svgType: 'art_dec_chair', bgTint: '#FFFBEB', styleTag: 'artisan' },
  { id: 'unsur-a-h2', title: 'Gouache Pokok Pasu Terracotta', category: 'dekorasi', categoryLabel: 'Dekorasi & Rumah', description: 'Lukisan berus gouache tanaman hiasan dalaman berpasu tanah liat.', badge: 'Artisan Brush', svgType: 'art_dec_plant', bgTint: '#F0FDF4', styleTag: 'artisan' },
  { id: 'unsur-a-h3', title: 'Berus Seni Abstrak Bingkai Kayu', category: 'dekorasi', categoryLabel: 'Dekorasi & Rumah', description: 'Karya berus abstrak moden terracotta, navy dan krim di dalam bingkai.', badge: 'Artisan Brush', svgType: 'art_dec_frame', bgTint: '#FFF7ED', styleTag: 'artisan' },
  { id: 'unsur-a-h4', title: 'Cat Air Lilin & Ranting Kering', category: 'dekorasi', categoryLabel: 'Dekorasi & Rumah', description: 'Sapuan berus lembut balang lilin aromaterapi bersama botol bunga kering.', badge: 'Artisan Brush', svgType: 'art_dec_candle', bgTint: '#FDF2F8', styleTag: 'artisan' },
  { id: 'unsur-a-h5', title: 'Impasto Jam Dinding & Rak Buku', category: 'dekorasi', categoryLabel: 'Dekorasi & Rumah', description: 'Tekstur berus artistik sudut bacaan klasik dengan jam vintaj dan buku.', badge: 'Artisan Brush', svgType: 'art_dec_shelf', bgTint: '#EFF6FF', styleTag: 'artisan' },
];

export function buildExtraUnsurSvgMarkup(svgType: string, uid: string): string | null {
  const s = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const g1 = `eg1_${s}`;
  const g2 = `eg2_${s}`;
  const g3 = `eg3_${s}`;
  const flt = `ef_${s}`;
  const wrap = (inner: string, defs = '') =>
    `<svg viewBox="0 0 240 160" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><defs><filter id="${flt}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#0f172a" flood-opacity="0.22"/></filter>${defs}</defs>${inner}</svg>`;

  // ---- REALISTIC LANDSCAPE & NATURE (10) ----
  switch (svgType) {
    case 'real_land_himalaya':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${g1})"/><circle cx="185" cy="40" r="24" fill="#fde68a" opacity="0.75"/><polygon points="0,160 55,64 115,160" fill="url(#${g2})"/><polygon points="48,160 128,34 210,160" fill="#1e293b"/><polygon points="128,34 152,72 132,68 124,80 105,70" fill="#f8fafc"/><polygon points="55,64 69,86 52,82 42,88" fill="#e2e8f0"/><rect x="0" y="122" width="240" height="38" fill="url(#${g3})" opacity="0.65"/>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="65%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#fef3c7"/></linearGradient><linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></linearGradient><linearGradient id="${g3}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0"/><stop offset="100%" stop-color="#f8fafc" stop-opacity="0.95"/></linearGradient>`
      );
    case 'real_land_emerald':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${g1})"/><polygon points="10,104 75,38 145,104" fill="#475569"/><polygon points="95,104 170,28 240,104" fill="#334155"/><polygon points="170,28 190,56 168,54 152,60" fill="#f1f5f9"/><rect y="102" width="240" height="58" fill="url(#${g2})"/><polygon points="95,102 170,152 240,102" fill="#0f766e" opacity="0.35"/><path d="M20 116 H220 M45 130 H195 M70 144 H170" stroke="#a7f3d0" stroke-width="1.2" opacity="0.5"/>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#e0f2fe"/></linearGradient><linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>`
      );
    case 'real_land_canyon':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${g1})"/><circle cx="120" cy="76" r="24" fill="#fef08a" opacity="0.85"/><path d="M0 160 V70 L58 64 L82 112 L106 160 Z" fill="#9a3412"/><path d="M240 160 V58 L178 66 L152 114 L132 160 Z" fill="#7c2d12"/><path d="M82 160 Q120 120 132 160 Z" fill="#0284c7"/><line x1="12" y1="88" x2="66" y2="88" stroke="#ea580c" stroke-width="4" opacity="0.65"/><line x1="170" y1="84" x2="232" y2="84" stroke="#c2410c" stroke-width="4" opacity="0.65"/>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7c2d12"/><stop offset="55%" stop-color="#f97316"/><stop offset="100%" stop-color="#fde68a"/></linearGradient>`
      );
    case 'real_land_bamboo':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${g1})"/><polygon points="90,0 165,0 110,160 40,160" fill="#fef08a" opacity="0.2"/><g fill="url(#${g2})"><rect x="26" y="0" width="12" height="160"/><rect x="52" y="0" width="9" height="160"/><rect x="86" y="0" width="7" height="160"/><rect x="148" y="0" width="8" height="160"/><rect x="178" y="0" width="11" height="160"/><rect x="206" y="0" width="13" height="160"/></g><g stroke="#14532d" stroke-width="1.8" opacity="0.65"><line x1="26" y1="36" x2="38" y2="36"/><line x1="26" y1="84" x2="38" y2="84"/><line x1="178" y1="48" x2="189" y2="48"/><line x1="206" y1="68" x2="219" y2="68"/><line x1="206" y1="116" x2="219" y2="116"/></g><path d="M98 160 L114 96 H128 L142 160 Z" fill="#57534e" opacity="0.8"/>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#064e3b"/><stop offset="100%" stop-color="#14532d"/></linearGradient><linearGradient id="${g2}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#166534"/><stop offset="50%" stop-color="#4ade80"/><stop offset="100%" stop-color="#14532d"/></linearGradient>`
      );
    case 'real_land_tulip':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${g1})"/><path d="M0 94 Q120 78 240 94 V160 H0 Z" fill="#15803d"/><polygon points="0,160 112,92 128,92 64,160" fill="#e11d48"/><polygon points="64,160 124,92 138,92 136,160" fill="#f59e0b"/><polygon points="136,160 138,92 154,92 216,160" fill="#db2777"/><polygon points="216,160 154,92 168,92 240,145 240,160" fill="#7c3aed"/>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0284c7"/><stop offset="100%" stop-color="#bae6fd"/></linearGradient>`
      );
    case 'real_nat_waterfall':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#064e3b"/><path d="M0 30 L74 44 L86 130 H0 Z" fill="#334155"/><path d="M240 24 L164 42 L154 130 H240 Z" fill="#1e293b"/><rect x="78" y="38" width="84" height="96" fill="url(#${g1})"/><path d="M92 40 V126 M114 40 V126 M138 40 V126" stroke="#ffffff" stroke-width="2.5" opacity="0.55"/><ellipse cx="120" cy="134" rx="58" ry="12" fill="#e0f2fe" opacity="0.88"/><rect y="134" width="240" height="26" fill="#0369a1"/>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#0284c7"/></linearGradient>`
      );
    case 'real_nat_rainforest':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${g1})"/><path d="M0 78 Q60 54 130 74 Q190 90 240 68 V160 H0 Z" fill="#065f46" opacity="0.72"/><rect y="82" width="240" height="32" fill="#ffffff" opacity="0.35"/><path d="M0 108 Q80 86 160 108 Q210 120 240 102 V160 H0 Z" fill="#064e3b"/><polygon points="24,160 44,96 64,160" fill="#022c22"/><polygon points="184,160 206,88 228,160" fill="#022c22"/>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#6ee7b7"/></linearGradient>`
      );
    case 'real_nat_mirrorlake':
      return wrap(
        `<rect width="240" height="82" fill="url(#${g1})"/><rect y="82" width="240" height="78" fill="url(#${g2})"/><polygon points="20,82 88,30 156,82" fill="#312e81"/><polygon points="118,82 182,36 238,82" fill="#1e1b4b"/><polygon points="20,82 88,134 156,82" fill="#312e81" opacity="0.48"/><polygon points="118,82 182,128 238,82" fill="#1e1b4b" opacity="0.48"/><line x1="0" y1="82" x2="240" y2="82" stroke="#ffffff" stroke-width="1.2" opacity="0.75"/>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#fbcfe8"/></linearGradient><linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fbcfe8"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient>`
      );
    case 'real_nat_meadow':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${g1})"/><polygon points="0,92 65,48 138,92" fill="#64748b"/><polygon points="104,92 178,44 240,92" fill="#475569"/><path d="M0 90 Q120 76 240 94 V160 H0 Z" fill="url(#${g2})"/><g><circle cx="44" cy="126" r="4" fill="#fde047"/><circle cx="76" cy="138" r="3.5" fill="#ffffff"/><circle cx="128" cy="120" r="4" fill="#f43f5e"/><circle cx="168" cy="134" r="4" fill="#fde047"/><circle cx="204" cy="122" r="3.5" fill="#ffffff"/></g>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#e0f2fe"/></linearGradient><linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4ade80"/><stop offset="100%" stop-color="#15803d"/></linearGradient>`
      );
    case 'real_nat_river':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${g1})"/><path d="M0 100 Q120 88 240 104 V160 H0 Z" fill="#78350f"/><path d="M72 94 Q120 120 82 160 H164 Q146 120 144 94 Z" fill="url(#${g2})"/><ellipse cx="92" cy="132" rx="16" ry="8" fill="#64748b"/><ellipse cx="146" cy="142" rx="14" ry="7" fill="#475569"/><circle cx="54" cy="52" r="34" fill="#ea580c" opacity="0.88"/><circle cx="186" cy="48" r="32" fill="#f59e0b" opacity="0.88"/>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#fed7aa"/></linearGradient><linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0369a1"/></linearGradient>`
      );

    // ---- ARTISAN BRUSHES (Across categories, bespoke painterly brush SVG artwork) ----
    case 'art_land_impasto':
    case 'art_land_watercolor':
    case 'art_land_ink':
    case 'art_land_gouache':
    case 'art_land_acrylic': {
      const palettes: Record<string, [string, string, string, string]> = {
        art_land_impasto: ['#fff7ed', '#ea580c', '#1e3a8a', '#facc15'],
        art_land_watercolor: ['#ecfdf5', '#10b981', '#065f46', '#38bdf8'],
        art_land_ink: ['#f8fafc', '#1e293b', '#64748b', '#94a3b8'],
        art_land_gouache: ['#fef3c7', '#b45309', '#dc2626', '#15803d'],
        art_land_acrylic: ['#eff6ff', '#1d4ed8', '#0284c7', '#f59e0b'],
      };
      const [bg, c1, c2, c3] = palettes[svgType];
      return wrap(
        `<rect width="240" height="160" rx="10" fill="${bg}"/>
         <path d="M18 46 Q88 18 164 42 Q208 54 226 36" stroke="${c3}" stroke-width="26" stroke-linecap="round" fill="none" opacity="0.55"/>
         <path d="M10 116 L68 54 L124 108 L178 44 L232 118 Z" fill="${c2}" opacity="0.82"/>
         <path d="M12 128 Q84 104 156 126 T230 120" stroke="${c1}" stroke-width="20" stroke-linecap="round" fill="none" opacity="0.88"/>
         <circle cx="188" cy="34" r="14" fill="${c1}" opacity="0.85"/>
         <circle cx="48" cy="36" r="4" fill="${c2}" opacity="0.65"/><circle cx="208" cy="96" r="5" fill="${c3}" opacity="0.7"/>`
      );
    }

    // ---- REALISTIC FLOWERS (5) ----
    case 'real_flw_peony':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fff1f2"/><g filter="url(#${flt})"><circle cx="120" cy="78" r="44" fill="url(#${g1})"/><circle cx="104" cy="72" r="24" fill="#fb7185" opacity="0.88"/><circle cx="136" cy="76" r="22" fill="#f43f5e" opacity="0.85"/><circle cx="120" cy="88" r="20" fill="#fda4af" opacity="0.9"/><circle cx="120" cy="74" r="12" fill="#fecdd3"/><circle cx="120" cy="74" r="5" fill="#fde047"/></g><circle cx="108" cy="58" r="2.2" fill="#ffffff" opacity="0.9"/>`,
        `<radialGradient id="${g1}" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#fda4af"/><stop offset="60%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#9f1239"/></radialGradient>`
      );
    case 'real_flw_orchid':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#faf5ff"/><path d="M124 150 Q114 96 132 32" stroke="#15803d" stroke-width="4" fill="none"/><g filter="url(#${flt})"><ellipse cx="106" cy="64" rx="22" ry="16" fill="#ffffff" stroke="#e2e8f0"/><ellipse cx="146" cy="64" rx="22" ry="16" fill="#ffffff" stroke="#e2e8f0"/><ellipse cx="126" cy="44" rx="15" ry="22" fill="#f8fafc" stroke="#e2e8f0"/><ellipse cx="126" cy="72" rx="11" ry="13" fill="#a855f7"/><circle cx="126" cy="68" r="4" fill="#fde047"/></g>`
      );
    case 'real_flw_hibiscus':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fef2f2"/><g filter="url(#${flt})"><circle cx="120" cy="48" r="26" fill="url(#${g1})"/><circle cx="152" cy="72" r="26" fill="url(#${g1})"/><circle cx="140" cy="108" r="26" fill="url(#${g1})"/><circle cx="100" cy="108" r="26" fill="url(#${g1})"/><circle cx="88" cy="72" r="26" fill="url(#${g1})"/><circle cx="120" cy="82" r="14" fill="#881337"/><line x1="120" y1="82" x2="152" y2="52" stroke="#fef08a" stroke-width="3.5" stroke-linecap="round"/><circle cx="154" cy="50" r="5" fill="#facc15"/></g>`,
        `<radialGradient id="${g1}" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#fb7185"/><stop offset="100%" stop-color="#dc2626"/></radialGradient>`
      );
    case 'real_flw_monstera':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#f0fdf4"/><g filter="url(#${flt})"><path d="M120 144 V42" stroke="#15803d" stroke-width="5" stroke-linecap="round"/><path d="M120 24 C172 24 188 76 164 114 C144 134 126 124 120 116 C114 124 96 134 76 114 C52 76 68 24 120 24 Z" fill="url(#${g1})"/><ellipse cx="86" cy="62" rx="14" ry="4" transform="rotate(-14 86 62)" fill="#f0fdf4"/><ellipse cx="154" cy="62" rx="14" ry="4" transform="rotate(14 154 62)" fill="#f0fdf4"/><ellipse cx="90" cy="90" rx="15" ry="4" transform="rotate(-12 90 90)" fill="#f0fdf4"/><ellipse cx="150" cy="90" rx="15" ry="4" transform="rotate(12 150 90)" fill="#f0fdf4"/></g>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#22c55e"/><stop offset="100%" stop-color="#14532d"/></linearGradient>`
      );
    case 'real_flw_sakura':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fdf2f8"/><path d="M14 124 Q96 84 224 44" stroke="#57534e" stroke-width="6" stroke-linecap="round" fill="none"/><g filter="url(#${flt})"><circle cx="88" cy="78" r="18" fill="#fbcfe8"/><circle cx="88" cy="78" r="6" fill="#be185d"/><circle cx="144" cy="60" r="22" fill="#f9a8d4"/><circle cx="144" cy="60" r="7" fill="#9d174d"/><circle cx="188" cy="48" r="15" fill="#fbcfe8"/><circle cx="188" cy="48" r="4.5" fill="#be185d"/></g><circle cx="64" cy="116" r="3" fill="#f472b6"/><circle cx="170" cy="108" r="3.5" fill="#f9a8d4"/>`
      );

    // ---- ARTISAN FLOWERS (5) ----
    case 'art_flw_rose':
    case 'art_flw_sunflower':
    case 'art_flw_lavender':
    case 'art_flw_wildflower':
    case 'art_flw_lotus': {
      const fMap: Record<string, [string, string, string, string]> = {
        art_flw_rose: ['#fff1f2', '#be123c', '#fb7185', '#15803d'],
        art_flw_sunflower: ['#fffbeb', '#eab308', '#78350f', '#16a34a'],
        art_flw_lavender: ['#f5f3ff', '#7c3aed', '#c084fc', '#15803d'],
        art_flw_wildflower: ['#ecfdf5', '#ec4899', '#3b82f6', '#16a34a'],
        art_flw_lotus: ['#fdf2f8', '#db2777', '#f59e0b', '#047857'],
      };
      const [bg, p1, p2, stem] = fMap[svgType];
      return wrap(
        `<rect width="240" height="160" rx="10" fill="${bg}"/>
         <path d="M120 148 Q114 106 120 74" stroke="${stem}" stroke-width="6" stroke-linecap="round" fill="none"/>
         <path d="M118 118 Q84 96 76 112 Q96 130 118 118 Z" fill="${stem}" opacity="0.78"/>
         <circle cx="120" cy="64" r="34" fill="${p1}" opacity="0.35"/>
         <path d="M88 64 Q102 28 120 44 Q138 28 152 64 Q138 98 120 84 Q102 98 88 64 Z" fill="${p1}" opacity="0.86"/>
         <circle cx="120" cy="62" r="18" fill="${p2}" opacity="0.9"/>
         <circle cx="72" cy="40" r="4" fill="${p1}" opacity="0.5"/><circle cx="174" cy="94" r="5" fill="${p2}" opacity="0.55"/>`
      );
    }

    // ---- REALISTIC SKY & SPACE (5) ----
    case 'real_sky_sunset':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${g1})"/><circle cx="120" cy="112" r="32" fill="#fef08a" opacity="0.9"/><rect y="114" width="240" height="46" fill="url(#${g2})"/><ellipse cx="120" cy="128" rx="44" ry="5" fill="#fde047" opacity="0.8"/>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#312e81"/><stop offset="55%" stop-color="#db2777"/><stop offset="100%" stop-color="#fb923c"/></linearGradient><linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ea580c"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient>`
      );
    case 'real_sky_milkyway':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#020617"/><path d="M18 150 Q112 72 224 12" stroke="url(#${g1})" stroke-width="46" stroke-linecap="round" fill="none" opacity="0.55"/><g fill="#ffffff"><circle cx="44" cy="30" r="1.4"/><circle cx="96" cy="46" r="1.8"/><circle cx="148" cy="64" r="1.5"/><circle cx="192" cy="32" r="2"/><circle cx="72" cy="118" r="1.6"/><circle cx="164" cy="126" r="1.4"/><circle cx="124" cy="84" r="2.2" fill="#fde047"/></g>`,
        `<linearGradient id="${g1}" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#a855f7"/><stop offset="100%" stop-color="#f472b6"/></linearGradient>`
      );
    case 'real_sky_jupiter':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#0f172a"/><g filter="url(#${flt})"><circle cx="120" cy="80" r="46" fill="url(#${g1})"/><path d="M77 66 H163 M74 80 H166 M78 96 H162" stroke="#c2410c" stroke-width="6" opacity="0.55"/><ellipse cx="136" cy="94" rx="11" ry="6.5" fill="#dc2626"/></g>`,
        `<radialGradient id="${g1}" cx="35%" cy="35%" r="70%"><stop offset="0%" stop-color="#fef3c7"/><stop offset="60%" stop-color="#d97706"/><stop offset="100%" stop-color="#451a03"/></radialGradient>`
      );
    case 'real_sky_eclipse':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#020617"/><circle cx="120" cy="80" r="48" fill="url(#${g1})"/><circle cx="120" cy="80" r="32" fill="#020617" stroke="#fef08a" stroke-width="2.5"/><circle cx="148" cy="64" r="4" fill="#ffffff"/>`,
        `<radialGradient id="${g1}" cx="50%" cy="50%" r="50%"><stop offset="55%" stop-color="#f59e0b" stop-opacity="0.9"/><stop offset="100%" stop-color="#020617" stop-opacity="0"/></radialGradient>`
      );
    case 'real_sky_clouds':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${g1})"/><g filter="url(#${flt})"><ellipse cx="120" cy="96" rx="70" ry="26" fill="#ffffff"/><circle cx="92" cy="78" r="28" fill="#ffffff"/><circle cx="130" cy="72" r="32" fill="#f8fafc"/><circle cx="164" cy="86" r="22" fill="#e2e8f0"/></g>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0284c7"/><stop offset="100%" stop-color="#bae6fd"/></linearGradient>`
      );

    // ---- ARTISAN SKY (5) ----
    case 'art_sky_swirl':
    case 'art_sky_nebula':
    case 'art_sky_aurora':
    case 'art_sky_pastel':
    case 'art_sky_goldmoon': {
      const sMap: Record<string, [string, string, string, string]> = {
        art_sky_swirl: ['#0f172a', '#3b82f6', '#facc15', '#93c5fd'],
        art_sky_nebula: ['#1e1b4b', '#ec4899', '#38bdf8', '#c084fc'],
        art_sky_aurora: ['#022c22', '#34d399', '#a855f7', '#6ee7b7'],
        art_sky_pastel: ['#fdf2f8', '#f97316', '#a855f7', '#fbcfe8'],
        art_sky_goldmoon: ['#0f172a', '#f59e0b', '#fde047', '#334155'],
      };
      const [bg, a1, a2, a3] = sMap[svgType];
      return wrap(
        `<rect width="240" height="160" rx="10" fill="${bg}"/>
         <path d="M18 96 Q74 34 128 84 T224 62" stroke="${a1}" stroke-width="24" stroke-linecap="round" fill="none" opacity="0.65"/>
         <path d="M26 122 Q98 68 164 114 T220 96" stroke="${a3}" stroke-width="16" stroke-linecap="round" fill="none" opacity="0.55"/>
         <circle cx="182" cy="48" r="22" fill="${a2}" opacity="0.9"/>
         <circle cx="54" cy="42" r="4" fill="#ffffff" opacity="0.8"/><circle cx="116" cy="30" r="3" fill="${a2}" opacity="0.85"/>`
      );
    }

    // ---- REALISTIC BEACH (5) ----
    case 'real_bch_lagoon':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${g1})"/><path d="M0 98 Q120 74 240 104 V160 H0 Z" fill="#fef3c7"/><ellipse cx="164" cy="118" rx="34" ry="12" fill="#0d9488" opacity="0.45"/><path d="M22 46 Q92 38 148 56 L170 42 L240 50" stroke="#ffffff" stroke-width="2.5" fill="none" opacity="0.75"/>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#06b6d4"/><stop offset="65%" stop-color="#22d3ee"/><stop offset="100%" stop-color="#0284c7"/></linearGradient>`
      );
    case 'real_bch_jetty':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${g1})"/><circle cx="120" cy="76" r="22" fill="#fef08a"/><rect y="82" width="240" height="78" fill="url(#${g2})"/><polygon points="74,160 112,90 128,90 166,160" fill="#451a03"/><line x1="78" y1="146" x2="162" y2="146" stroke="#92400e" stroke-width="3"/><line x1="90" y1="126" x2="150" y2="126" stroke="#92400e" stroke-width="2.5"/><line x1="102" y1="108" x2="138" y2="108" stroke="#92400e" stroke-width="2"/>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7c2d12"/><stop offset="55%" stop-color="#f97316"/></linearGradient><linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fb923c"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>`
      );
    case 'real_bch_sailboat':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${g1})"/><rect y="102" width="240" height="58" fill="#0369a1"/><g filter="url(#${flt})"><polygon points="76,104 164,104 148,122 88,122" fill="#ffffff" stroke="#1e3a8a" stroke-width="2"/><polygon points="118,28 118,98 76,98" fill="#f8fafc"/><polygon points="122,36 158,98 122,98" fill="#ea580c"/></g>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#e0f2fe"/></linearGradient>`
      );
    case 'real_bch_lighthouse':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="url(#${g1})"/><rect y="114" width="240" height="46" fill="#1e3a8a"/><path d="M0 124 L88 94 L126 160 H0 Z" fill="#334155"/><g filter="url(#${flt})"><polygon points="62,96 82,96 78,40 66,40" fill="#ffffff"/><polygon points="64,68 80,68 79,54 65,54" fill="#dc2626"/><rect x="64" y="30" width="16" height="10" fill="#fef08a"/><polygon points="72,35 220,16 220,54" fill="#fde047" opacity="0.3"/></g>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#bae6fd"/></linearGradient>`
      );
    case 'real_bch_shore':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fde68a"/><path d="M0 0 H240 V76 Q140 104 0 68 Z" fill="#06b6d4"/><path d="M0 68 Q140 104 240 76" stroke="#ffffff" stroke-width="6" fill="none" opacity="0.85"/><circle cx="170" cy="126" r="10" fill="#fbcfe8" stroke="#be185d" stroke-width="1.2"/><circle cx="76" cy="120" r="6" fill="#d97706" opacity="0.45"/><circle cx="96" cy="134" r="6" fill="#d97706" opacity="0.45"/>`
      );

    // ---- ARTISAN BEACH (5) ----
    case 'art_bch_wave':
    case 'art_bch_umbrella':
    case 'art_bch_palms':
    case 'art_bch_shells':
    case 'art_bch_boat': {
      const bMap: Record<string, [string, string, string, string]> = {
        art_bch_wave: ['#eff6ff', '#0284c7', '#1e3a8a', '#ffffff'],
        art_bch_umbrella: ['#fff1f2', '#e11d48', '#f59e0b', '#fef3c7'],
        art_bch_palms: ['#fff7ed', '#ea580c', '#1e293b', '#facc15'],
        art_bch_shells: ['#fdf2f8', '#f43f5e', '#fb923c', '#06b6d4'],
        art_bch_boat: ['#ecfeff', '#0ea5e9', '#92400e', '#fde047'],
      };
      const [bg, c1, c2, c3] = bMap[svgType];
      return wrap(
        `<rect width="240" height="160" rx="10" fill="${bg}"/>
         <path d="M12 104 Q72 48 134 94 T228 84" stroke="${c1}" stroke-width="26" stroke-linecap="round" fill="none" opacity="0.82"/>
         <path d="M22 128 Q120 102 218 128" stroke="${c2}" stroke-width="18" stroke-linecap="round" fill="none" opacity="0.72"/>
         <circle cx="176" cy="48" r="18" fill="${c3}" opacity="0.9"/>`
      );
    }

    // ---- REALISTIC KITCHEN (5) ----
    case 'real_kit_espresso':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#f8fafc"/><g filter="url(#${flt})"><rect x="66" y="28" width="108" height="106" rx="10" fill="url(#${g1})" stroke="#475569" stroke-width="2"/><rect x="78" y="42" width="84" height="22" rx="4" fill="#1e293b"/><circle cx="120" cy="53" r="6" fill="#fef08a"/><rect x="86" y="102" width="68" height="24" rx="4" fill="#334155"/><rect x="104" y="88" width="32" height="26" rx="4" fill="#ffffff"/><ellipse cx="120" cy="90" rx="14" ry="4" fill="#78350f"/></g>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f1f5f9"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient>`
      );
    case 'real_kit_knives':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fffbeb"/><g filter="url(#${flt})"><polygon points="74,136 166,136 150,74 90,74" fill="#b45309" stroke="#78350f" stroke-width="2"/><rect x="96" y="34" width="10" height="40" rx="3" fill="#1e293b"/><rect x="115" y="26" width="12" height="48" rx="3" fill="#0f172a"/><rect x="136" y="38" width="9" height="36" rx="3" fill="#334155"/><polygon points="94,74 108,74 105,64 97,64" fill="#cbd5e1"/><polygon points="113,74 129,74 127,62 115,62" fill="#cbd5e1"/></g>`
      );
    case 'real_kit_kettle':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#f1f5f9"/><path d="M168 38 Q182 24 174 12" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round" fill="none"/><g filter="url(#${flt})"><path d="M76 124 Q72 64 120 60 Q168 64 164 124 Z" fill="url(#${g1})"/><path d="M90 64 Q120 26 150 64" fill="none" stroke="#0f172a" stroke-width="8" stroke-linecap="round"/><polygon points="158,90 182,56 190,62 166,102" fill="#94a3b8"/><rect x="74" y="122" width="92" height="10" rx="4" fill="#334155"/></g>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/></linearGradient>`
      );
    case 'real_kit_spices':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fff7ed"/><rect x="44" y="24" width="152" height="114" rx="6" fill="#92400e"/><rect x="52" y="72" width="136" height="6" fill="#78350f"/><g><rect x="64" y="38" width="22" height="32" rx="4" fill="#ef4444"/><rect x="94" y="38" width="22" height="32" rx="4" fill="#f59e0b"/><rect x="124" y="38" width="22" height="32" rx="4" fill="#16a34a"/><rect x="154" y="38" width="22" height="32" rx="4" fill="#d97706"/><rect x="64" y="88" width="22" height="32" rx="4" fill="#78350f"/><rect x="94" y="88" width="22" height="32" rx="4" fill="#dc2626"/><rect x="124" y="88" width="22" height="32" rx="4" fill="#ca8a04"/><rect x="154" y="88" width="22" height="32" rx="4" fill="#15803d"/></g>`
      );
    case 'real_kit_plates':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#eff6ff"/><g filter="url(#${flt})"><ellipse cx="120" cy="112" rx="66" ry="22" fill="#e2e8f0"/><ellipse cx="120" cy="102" rx="64" ry="20" fill="#ffffff" stroke="#cbd5e1"/><ellipse cx="120" cy="86" rx="52" ry="18" fill="#ffffff" stroke="#93c5fd" stroke-width="2"/><ellipse cx="120" cy="74" rx="34" ry="13" fill="#dbeafe" stroke="#1e3a8a" stroke-width="1.5"/></g>`
      );

    // ---- 10 REALISTIC CAKES & PASTRIES ----
    case 'cake_lava':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fff1f2"/><ellipse cx="120" cy="126" rx="76" ry="16" fill="#ffffff" stroke="#e2e8f0" filter="url(#${flt})"/><rect x="82" y="56" width="76" height="62" rx="10" fill="#451a03"/><path d="M104 56 Q120 120 144 128 Q168 134 124 134 Q96 132 104 56 Z" fill="#78350f"/><circle cx="152" cy="116" r="8" fill="#e11d48"/><circle cx="132" cy="48" r="7" fill="#be123c"/>`
      );
    case 'cake_macaron':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fdf2f8"/><ellipse cx="120" cy="128" rx="64" ry="10" fill="#f1f5f9" stroke="#cbd5e1"/><g filter="url(#${flt})"><rect x="78" y="108" width="40" height="16" rx="8" fill="#f472b6"/><rect x="122" y="108" width="40" height="16" rx="8" fill="#4ade80"/><rect x="92" y="88" width="56" height="16" rx="8" fill="#fef08a"/><rect x="100" y="68" width="40" height="16" rx="8" fill="#c084fc"/><rect x="106" y="48" width="28" height="16" rx="8" fill="#fb7185"/></g>`
      );
    case 'cake_strawberry':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fef2f2"/><ellipse cx="120" cy="126" rx="74" ry="14" fill="#ffffff" stroke="#e2e8f0"/><g filter="url(#${flt})"><rect x="70" y="64" width="100" height="58" rx="8" fill="#fff1f2"/><rect x="70" y="56" width="100" height="16" rx="6" fill="#e11d48"/><rect x="70" y="90" width="100" height="8" fill="#fda4af"/><circle cx="102" cy="48" r="9" fill="#dc2626"/><circle cx="120" cy="44" r="10" fill="#be123c"/><circle cx="138" cy="48" r="9" fill="#1e3a8a"/></g>`
      );
    case 'cake_wedding':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#f8fafc"/><rect x="108" y="128" width="24" height="16" fill="#cbd5e1"/><ellipse cx="120" cy="128" rx="66" ry="8" fill="#e2e8f0"/><g filter="url(#${flt})"><rect x="76" y="96" width="88" height="32" rx="4" fill="#ffffff" stroke="#e2e8f0"/><rect x="88" y="66" width="64" height="30" rx="4" fill="#ffffff" stroke="#e2e8f0"/><rect x="100" y="40" width="40" height="26" rx="4" fill="#ffffff" stroke="#e2e8f0"/><circle cx="102" cy="96" r="6" fill="#fda4af"/><circle cx="138" cy="66" r="5" fill="#fbcfe8"/><circle cx="120" cy="34" r="6" fill="#f9a8d4"/></g>`
      );
    case 'cake_carrot':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fff7ed"/><ellipse cx="120" cy="126" rx="72" ry="14" fill="#ffffff" stroke="#cbd5e1"/><g filter="url(#${flt})"><rect x="68" y="62" width="104" height="58" rx="10" fill="#b45309"/><rect x="68" y="54" width="104" height="18" rx="8" fill="#fef3c7"/><rect x="68" y="88" width="104" height="8" fill="#fef3c7"/><circle cx="96" cy="52" r="6" fill="#78350f"/><circle cx="120" cy="50" r="6" fill="#78350f"/><circle cx="144" cy="52" r="6" fill="#78350f"/></g>`
      );
    case 'cake_cheesecake':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fffbeb"/><ellipse cx="120" cy="126" rx="72" ry="14" fill="#ffffff" stroke="#e2e8f0"/><g filter="url(#${flt})"><rect x="72" y="104" width="96" height="16" rx="4" fill="#b45309"/><rect x="72" y="64" width="96" height="40" rx="6" fill="#fef9c3"/><ellipse cx="120" cy="64" rx="48" ry="10" fill="#fef08a"/><circle cx="112" cy="56" r="7" fill="#e11d48"/><circle cx="128" cy="58" r="7" fill="#dc2626"/><circle cx="120" cy="48" r="7" fill="#be123c"/></g>`
      );
    case 'cake_blackforest':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fff1f2"/><ellipse cx="120" cy="128" rx="74" ry="12" fill="#ffffff" stroke="#cbd5e1"/><g filter="url(#${flt})"><rect x="72" y="62" width="96" height="60" rx="6" fill="#292524"/><rect x="72" y="82" width="96" height="10" fill="#ffffff"/><rect x="72" y="102" width="96" height="8" fill="#ffffff"/><ellipse cx="120" cy="62" rx="48" ry="10" fill="#ffffff"/><circle cx="94" cy="54" r="6" fill="#dc2626"/><circle cx="120" cy="52" r="7" fill="#dc2626"/><circle cx="146" cy="54" r="6" fill="#dc2626"/></g>`
      );
    case 'pastry_croissant':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fffbeb"/><rect x="44" y="96" width="152" height="36" rx="8" fill="#b45309" filter="url(#${flt})"/><g filter="url(#${flt})"><path d="M62 94 Q120 42 178 94 Q152 110 120 104 Q88 110 62 94 Z" fill="#f59e0b" stroke="#92400e" stroke-width="1.5"/><path d="M92 70 V98 M120 64 V102 M148 70 V98" stroke="#b45309" stroke-width="2"/><ellipse cx="112" cy="74" rx="4" ry="2.5" fill="#fef3c7"/><ellipse cx="132" cy="78" rx="4" ry="2.5" fill="#fef3c7"/></g>`
      );
    case 'pastry_danish':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fff7ed"/><g filter="url(#${flt})"><circle cx="88" cy="76" r="30" fill="#f59e0b" stroke="#b45309" stroke-width="2"/><circle cx="88" cy="76" r="15" fill="#be123c"/><circle cx="152" cy="96" r="30" fill="#fbbf24" stroke="#b45309" stroke-width="2"/><circle cx="152" cy="96" r="15" fill="#fef08a"/><circle cx="136" cy="52" r="22" fill="#f59e0b" stroke="#b45309" stroke-width="2"/><circle cx="136" cy="52" r="11" fill="#4338ca"/></g>`
      );
    case 'pastry_brioche':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fef3c7"/><g filter="url(#${flt})"><rect x="64" y="64" width="112" height="58" rx="12" fill="#d97706" stroke="#78350f" stroke-width="1.8"/><circle cx="90" cy="64" r="22" fill="#f59e0b"/><circle cx="120" cy="60" r="24" fill="#fbbf24"/><circle cx="150" cy="64" r="22" fill="#f59e0b"/></g>`
      );

    // ---- ARTISAN KITCHEN (5) ----
    case 'art_kit_coffee':
    case 'art_kit_tart':
    case 'art_kit_copper':
    case 'art_kit_fruits':
    case 'art_kit_teapot': {
      const kMap: Record<string, [string, string, string, string]> = {
        art_kit_coffee: ['#fffbeb', '#78350f', '#f59e0b', '#ffffff'],
        art_kit_tart: ['#fff1f2', '#e11d48', '#f59e0b', '#fbcfe8'],
        art_kit_copper: ['#fff7ed', '#c2410c', '#15803d', '#fde68a'],
        art_kit_fruits: ['#ecfdf5', '#f97316', '#7c3aed', '#16a34a'],
        art_kit_teapot: ['#eff6ff', '#1e3a8a', '#93c5fd', '#ffffff'],
      };
      const [bg, c1, c2, c3] = kMap[svgType];
      return wrap(
        `<rect width="240" height="160" rx="10" fill="${bg}"/>
         <ellipse cx="120" cy="116" rx="68" ry="18" fill="${c2}" opacity="0.35"/>
         <path d="M74 64 H166 L154 114 Q120 128 86 114 Z" fill="${c1}" opacity="0.86"/>
         <ellipse cx="120" cy="64" rx="46" ry="12" fill="${c3}" stroke="${c1}" stroke-width="2"/>
         <path d="M162 76 Q188 76 184 96 Q178 108 158 102" fill="none" stroke="${c1}" stroke-width="6" stroke-linecap="round"/>`
      );
    }

    // ---- REALISTIC DECOR (5) ----
    case 'real_dec_sofa':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#eff6ff"/><g filter="url(#${flt})"><rect x="44" y="54" width="152" height="48" rx="12" fill="#1e3a8a"/><rect x="34" y="84" width="172" height="32" rx="8" fill="#1d4ed8"/><rect x="52" y="116" width="8" height="16" fill="#78350f"/><rect x="180" y="116" width="8" height="16" fill="#78350f"/><rect x="64" y="68" width="28" height="24" rx="5" fill="#fbbf24" transform="rotate(-8 64 68)"/></g>`
      );
    case 'real_dec_lamp':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fffbeb"/><polygon points="84,84 156,84 190,150 50,150" fill="#fef08a" opacity="0.45"/><g filter="url(#${flt})"><polygon points="86,84 154,84 142,36 98,36" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><rect x="116" y="84" width="8" height="36" fill="#b45309"/><ellipse cx="120" cy="128" rx="22" ry="10" fill="#d97706"/></g>`
      );
    case 'real_dec_table':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fff7ed"/><g filter="url(#${flt})"><rect x="56" y="56" width="128" height="26" rx="4" fill="#b45309" stroke="#78350f" stroke-width="2"/><rect x="64" y="62" width="52" height="14" rx="2" fill="#d97706"/><rect x="124" y="62" width="52" height="14" rx="2" fill="#d97706"/><line x1="68" y1="82" x2="58" y2="138" stroke="#78350f" stroke-width="6" stroke-linecap="round"/><line x1="172" y1="82" x2="182" y2="138" stroke="#78350f" stroke-width="6" stroke-linecap="round"/></g>`
      );
    case 'real_dec_mirror':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#f8fafc"/><g filter="url(#${flt})"><circle cx="120" cy="78" r="46" fill="url(#${g1})" stroke="#d97706" stroke-width="5"/><line x1="94" y1="54" x2="144" y2="104" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.5"/></g>`,
        `<linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#bae6fd"/></linearGradient>`
      );
    case 'real_dec_basket':
      return wrap(
        `<rect width="240" height="160" rx="10" fill="#fef3c7"/><g filter="url(#${flt})"><polygon points="74,64 166,64 152,132 88,132" fill="#d97706" stroke="#78350f" stroke-width="2"/><line x1="78" y1="84" x2="162" y2="84" stroke="#92400e" stroke-width="2"/><line x1="82" y1="106" x2="158" y2="106" stroke="#92400e" stroke-width="2"/><path d="M90 64 Q120 34 150 64" fill="#f8fafc" stroke="#cbd5e1"/></g>`
      );

    // ---- ARTISAN DECOR (5) ----
    case 'art_dec_chair':
    case 'art_dec_plant':
    case 'art_dec_frame':
    case 'art_dec_candle':
    case 'art_dec_shelf': {
      const dMap: Record<string, [string, string, string, string]> = {
        art_dec_chair: ['#fffbeb', '#3b82f6', '#f59e0b', '#78350f'],
        art_dec_plant: ['#f0fdf4', '#16a34a', '#c2410c', '#4ade80'],
        art_dec_frame: ['#fff7ed', '#ea580c', '#1e3a8a', '#78350f'],
        art_dec_candle: ['#fdf2f8', '#f59e0b', '#be185d', '#fde68a'],
        art_dec_shelf: ['#eff6ff', '#1e3a8a', '#b45309', '#93c5fd'],
      };
      const [bg, c1, c2, c3] = dMap[svgType];
      return wrap(
        `<rect width="240" height="160" rx="10" fill="${bg}"/>
         <rect x="66" y="34" width="108" height="92" rx="12" fill="#ffffff" stroke="${c3}" stroke-width="4"/>
         <circle cx="104" cy="76" r="24" fill="${c1}" opacity="0.72"/>
         <path d="M84 106 Q126 62 158 102" stroke="${c2}" stroke-width="14" stroke-linecap="round" fill="none" opacity="0.82"/>`
      );
    }

    default:
      return null;
  }
}
