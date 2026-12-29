import type { SavedBentangWork } from '../types/pejabat';
import { anim, makeShape, makeSlide, makeText, wrapDeck } from './templatBentangHelpers';

// ============================================================================
// TEMPLAT 1: SIJIL PENGHARGAAN & PENYERTAAN (Klasik Diraja Navy & Emas)
// Transisi Lembut & Rasmi: pudar, bentuk, belah, lenyap
// ============================================================================
export function buildDeck1Sijil(title: string, stamp: number): SavedBentangWork {
  const navy = '#0B1D3A';
  const cream = '#FFFBF0';
  const gold = '#D4A017';
  const goldLight = '#FEF3C7';
  const burgundy = '#7F1D1D';

  // S1: Bingkai Sijil Klasik Berbucu Emas + Mohor Tengah
  const s1 = makeSlide(
    1,
    stamp,
    'b1',
    cream,
    'putih',
    anim('pudar', 0, 'perlahan'),
    'Bingkai sijil klasik berbucu berlian emas dan mohor rasmi. Semua garisan & teks boleh disunting.',
    [
      makeShape({ id: `b1s1-outer-${stamp}`, name: 'Bingkai Luar Emas', shapeType: 'rect', xPct: 3, yPct: 4, wPct: 94, hPct: 92, fillColor: 'transparent', borderColor: navy, borderWidth: 3, zIndex: 10 }),
      makeShape({ id: `b1s1-inner-${stamp}`, name: 'Bingkai Dalam Putus', shapeType: 'rect', xPct: 4.6, yPct: 6.8, wPct: 90.8, hPct: 86.4, fillColor: 'transparent', borderColor: gold, borderWidth: 1.5, borderDash: 'dashed', zIndex: 11 }),
      makeShape({ id: `b1s1-c1-${stamp}`, name: 'Bucu Kiri Atas', shapeType: 'diamond', xPct: 2.1, yPct: 2.5, wPct: 2.4, hPct: 4.2, fillColor: gold, zIndex: 20 }),
      makeShape({ id: `b1s1-c2-${stamp}`, name: 'Bucu Kanan Atas', shapeType: 'diamond', xPct: 95.5, yPct: 2.5, wPct: 2.4, hPct: 4.2, fillColor: gold, zIndex: 20 }),
      makeShape({ id: `b1s1-c3-${stamp}`, name: 'Bucu Kiri Bawah', shapeType: 'diamond', xPct: 2.1, yPct: 93.3, wPct: 2.4, hPct: 4.2, fillColor: gold, zIndex: 20 }),
      makeShape({ id: `b1s1-c4-${stamp}`, name: 'Bucu Kanan Bawah', shapeType: 'diamond', xPct: 95.5, yPct: 93.3, wPct: 2.4, hPct: 4.2, fillColor: gold, zIndex: 20 }),
      makeShape({ id: `b1s1-seal-out-${stamp}`, name: 'Mohor Rasmi Luar', shapeType: 'ellipse', xPct: 45, yPct: 12, wPct: 10, hPct: 17.5, fillColor: gold, borderColor: navy, borderWidth: 2, zIndex: 22, animConfig: anim('bentuk', 80) }),
      makeShape({ id: `b1s1-seal-in-${stamp}`, name: 'Mohor Rasmi Dalam', shapeType: 'ellipse', xPct: 46.5, yPct: 14.6, wPct: 7, hPct: 12.2, fillColor: burgundy, zIndex: 23 }),
      makeText({ id: `b1s1-seal-txt-${stamp}`, name: 'Teks Mohor', xPct: 46.2, yPct: 17, wPct: 7.6, hPct: 7.4, text: '★\n2026', textColor: goldLight, fontSizePt: 9, bold: true, textAlign: 'center', lineHeight: 1.05, zIndex: 45 }),
      makeText({ id: `b1s1-org-${stamp}`, name: 'Header Majlis', xPct: 14, yPct: 32, wPct: 72, hPct: 6, text: 'ANUGERAH KECEMERLANGAN & PENGIKTIRAFAN RASMI', textColor: gold, fontSizePt: 11, bold: true, letterSpacingPx: 2.2, textAlign: 'center', animConfig: anim('pudar', 150) }),
      makeText({ id: `b1s1-title-${stamp}`, name: 'Tajuk Sijil', xPct: 10, yPct: 41, wPct: 80, hPct: 16, text: title.toUpperCase(), textColor: navy, fontSizePt: 29, bold: true, textAlign: 'center', lineHeight: 1.15, animConfig: anim('terapung_masuk', 200) }),
      makeShape({ id: `b1s1-rule-${stamp}`, name: 'Garisan Emas Tengah', shapeType: 'line', xPct: 34, yPct: 60, wPct: 32, hPct: 0.8, borderColor: gold, borderWidth: 2.5, zIndex: 20 }),
      makeText({ id: `b1s1-sub-${stamp}`, name: 'Penerima Utama', xPct: 15, yPct: 64, wPct: 70, hPct: 9, text: 'Dianugerahkan kepada peserta, pegawai dan panel penyumbang terbaik sepanjang Program Kecemerlangan 2026.', textColor: '#475569', fontSizePt: 12, italic: true, textAlign: 'center' }),
      makeShape({ id: `b1s1-banner-${stamp}`, name: 'Reben Tarikh', shapeType: 'banner', xPct: 33, yPct: 77, wPct: 34, hPct: 8.5, fillColor: navy, zIndex: 20 }),
      makeText({ id: `b1s1-date-${stamp}`, name: 'Teks Tarikh', xPct: 33, yPct: 77, wPct: 34, hPct: 8.5, text: 'PUTRAJAYA · 9 NOVEMBER 2026', textColor: goldLight, fontSizePt: 9.5, bold: true, textAlign: 'center', letterSpacingPx: 1.2 }),
    ]
  );

  // S2: Sijil Utama & Ruang Tandatangan Pengarah
  const s2 = makeSlide(
    2,
    stamp,
    'b1',
    cream,
    'putih',
    anim('bentuk', 0, 'perlahan'),
    'Susun atur sijil berbingkai penuh lengkap dua ruang tandatangan rasmi dan cop pengesahan.',
    [
      makeShape({ id: `b1s2-leftbar-${stamp}`, name: 'Jalur Tepi Navy', shapeType: 'rect', xPct: 0, yPct: 0, wPct: 5, hPct: 100, fillColor: navy, zIndex: 10 }),
      makeShape({ id: `b1s2-goldbar-${stamp}`, name: 'Garis Tepi Emas', shapeType: 'rect', xPct: 5, yPct: 0, wPct: 0.9, hPct: 100, fillColor: gold, zIndex: 11 }),
      makeShape({ id: `b1s2-frame-${stamp}`, name: 'Bingkai Sijil', shapeType: 'rect', xPct: 9, yPct: 8, wPct: 85, hPct: 84, fillColor: '#FFFFFF', borderColor: gold, borderWidth: 2, zIndex: 12 }),
      makeText({ id: `b1s2-kicker-${stamp}`, name: 'Kicker Sijil', xPct: 12, yPct: 13, wPct: 79, hPct: 5, text: 'DENGAN INI DIPERAKUI BAHAWA', textColor: '#64748B', fontSizePt: 10, bold: true, letterSpacingPx: 2.2, textAlign: 'center' }),
      makeText({ id: `b1s2-name-${stamp}`, name: 'Nama Penerima', xPct: 12, yPct: 22, wPct: 79, hPct: 13, text: 'AHMAD FIRDAUS BIN KAMARUDIN', textColor: navy, fontSizePt: 26, bold: true, textAlign: 'center', animConfig: anim('pudar', 120) }),
      makeShape({ id: `b1s2-uline-${stamp}`, name: 'Garisan Nama', shapeType: 'line', xPct: 24, yPct: 36, wPct: 55, hPct: 0.8, borderColor: gold, borderWidth: 2, zIndex: 20 }),
      makeText({ id: `b1s2-ic-${stamp}`, name: 'No Rujukan', xPct: 20, yPct: 38.5, wPct: 63, hPct: 5, text: 'NO. RUJUKAN: PEJABAT/SIJIL/2026/0881 · UNIT OPERASI PUSAT', textColor: burgundy, fontSizePt: 10, bold: true, textAlign: 'center' }),
      makeText({ id: `b1s2-body-${stamp}`, name: 'Pernyataan Sijil', xPct: 16, yPct: 46, wPct: 71, hPct: 15, text: 'telah menyempurnakan dengan cemerlang Modul Kepimpinan Digital & Produktiviti Pejabat serta mencapai markah penilaian amali melebihi 94%.', textColor: '#334155', fontSizePt: 12.5, textAlign: 'center', lineHeight: 1.45 }),
      // Signature 1
      makeShape({ id: `b1s2-sig1-${stamp}`, name: 'Garisan Tanda Tangan Pengarah', shapeType: 'line', xPct: 16, yPct: 76, wPct: 25, hPct: 0.8, borderColor: navy, borderWidth: 1.5, zIndex: 20 }),
      makeText({ id: `b1s2-sig1t-${stamp}`, name: 'Gelaran Pengarah', xPct: 14, yPct: 78, wPct: 29, hPct: 10, text: 'DATO’ HAJI AZIZAN RAHMAN\nPengarah Besar Program', textColor: navy, fontSizePt: 9.5, bold: true, textAlign: 'center', lineHeight: 1.3 }),
      // Gold Wax Seal
      makeShape({ id: `b1s2-wax-${stamp}`, name: 'Cop Lilin Emas', shapeType: 'ellipse', xPct: 46.5, yPct: 66, wPct: 10, hPct: 17.5, fillColor: gold, borderColor: '#B45309', borderWidth: 2, zIndex: 22 }),
      makeText({ id: `b1s2-waxt-${stamp}`, name: 'Teks Cop', xPct: 46.5, yPct: 69.5, wPct: 10, hPct: 10, text: 'DISAHKAN\nRASMI', textColor: navy, fontSizePt: 7.5, bold: true, textAlign: 'center', lineHeight: 1.15 }),
      // Signature 2
      makeShape({ id: `b1s2-sig2-${stamp}`, name: 'Garisan Tanda Tangan Pengerusi', shapeType: 'line', xPct: 62, yPct: 76, wPct: 25, hPct: 0.8, borderColor: navy, borderWidth: 1.5, zIndex: 20 }),
      makeText({ id: `b1s2-sig2t-${stamp}`, name: 'Gelaran Pengerusi', xPct: 60, yPct: 78, wPct: 29, hPct: 10, text: 'DR. NORLIZA MANSOR\nPengerusi Panel Penilai', textColor: navy, fontSizePt: 9.5, bold: true, textAlign: 'center', lineHeight: 1.3 }),
    ]
  );

  // S3: Podium & Reben Pingat Geometri (3 Anugerah Utama)
  const s3 = makeSlide(
    3,
    stamp,
    'b1',
    '#FAF6EC',
    'putih',
    anim('belah', 0, 'biasa'),
    'Podium 3 kedudukan pemenang dengan pingat bulatan dan reben geometri yang boleh digerakkan berasingan.',
    [
      makeText({ id: `b1s3-hdr-${stamp}`, name: 'Tajuk Podium', xPct: 6, yPct: 7, wPct: 88, hPct: 9, text: 'Penerima Pingat Utama & Anugerah Podium', textColor: navy, fontSizePt: 22, bold: true, textAlign: 'center' }),
      makeText({ id: `b1s3-sub-${stamp}`, name: 'Subtajuk Podium', xPct: 15, yPct: 16, wPct: 70, hPct: 5.5, text: 'Pengiktirafan pencapaian terbaik mengikut penilaian panel bertauliah 2026', textColor: '#64748B', fontSizePt: 11, textAlign: 'center' }),
      // Podium 2 (Perak) - Left
      makeShape({ id: `b1s3-p2-${stamp}`, name: 'Tiang Podium Perak', shapeType: 'roundRect', borderRadiusPx: 14, xPct: 10, yPct: 48, wPct: 24, hPct: 42, fillColor: '#CBD5E1', borderColor: '#64748B', borderWidth: 1.5, zIndex: 14, animConfig: anim('naik', 140) }),
      makeShape({ id: `b1s3-rib2-${stamp}`, name: 'Reben Perak', shapeType: 'diamond', xPct: 19, yPct: 36, wPct: 6, hPct: 12, fillColor: '#475569', zIndex: 18 }),
      makeShape({ id: `b1s3-m2-${stamp}`, name: 'Pingat Perak', shapeType: 'ellipse', xPct: 17.5, yPct: 26, wPct: 9, hPct: 15.8, fillColor: '#94A3B8', borderColor: '#FFFFFF', borderWidth: 3, zIndex: 22 }),
      makeText({ id: `b1s3-m2t-${stamp}`, name: 'Nombor 2', xPct: 17.5, yPct: 26, wPct: 9, hPct: 15.8, text: 'II', textColor: '#FFFFFF', fontSizePt: 18, bold: true, textAlign: 'center' }),
      makeText({ id: `b1s3-p2t-${stamp}`, name: 'Teks Perak', xPct: 12, yPct: 55, wPct: 20, hPct: 28, text: 'PINGAT PERAK\n\nUnit Perakaunan\n& Bajet\n\nSkor: 95%', textColor: navy, fontSizePt: 11, bold: true, textAlign: 'center', lineHeight: 1.3 }),
      // Podium 1 (Emas) - Center Tallest
      makeShape({ id: `b1s3-p1-${stamp}`, name: 'Tiang Podium Emas', shapeType: 'roundRect', borderRadiusPx: 14, xPct: 38, yPct: 39, wPct: 24, hPct: 51, fillColor: navy, borderColor: gold, borderWidth: 3, zIndex: 15, animConfig: anim('naik', 60) }),
      makeShape({ id: `b1s3-m1-${stamp}`, name: 'Pingat Emas', shapeType: 'ellipse', xPct: 45, yPct: 22, wPct: 10, hPct: 17.5, fillColor: gold, borderColor: '#FFFFFF', borderWidth: 3, zIndex: 24 }),
      makeText({ id: `b1s3-m1t-${stamp}`, name: 'Nombor 1', xPct: 45, yPct: 22, wPct: 10, hPct: 17.5, text: '★ I', textColor: navy, fontSizePt: 18, bold: true, textAlign: 'center' }),
      makeText({ id: `b1s3-p1t-${stamp}`, name: 'Teks Emas', xPct: 40, yPct: 47, wPct: 20, hPct: 36, text: 'PINGAT EMAS\nUTAMA\n\nBahagian Operasi\nPusat\n\nSkor: 98%', textColor: goldLight, fontSizePt: 12, bold: true, textAlign: 'center', lineHeight: 1.35 }),
      // Podium 3 (Gangsa) - Right
      makeShape({ id: `b1s3-p3-${stamp}`, name: 'Tiang Podium Gangsa', shapeType: 'roundRect', borderRadiusPx: 14, xPct: 66, yPct: 56, wPct: 24, hPct: 34, fillColor: '#FED7AA', borderColor: '#C2410C', borderWidth: 1.5, zIndex: 14, animConfig: anim('naik', 220) }),
      makeShape({ id: `b1s3-rib3-${stamp}`, name: 'Reben Gangsa', shapeType: 'diamond', xPct: 75, yPct: 44, wPct: 6, hPct: 12, fillColor: burgundy, zIndex: 18 }),
      makeShape({ id: `b1s3-m3-${stamp}`, name: 'Pingat Gangsa', shapeType: 'ellipse', xPct: 73.5, yPct: 34, wPct: 9, hPct: 15.8, fillColor: '#EA580C', borderColor: '#FFFFFF', borderWidth: 3, zIndex: 22 }),
      makeText({ id: `b1s3-m3t-${stamp}`, name: 'Nombor 3', xPct: 73.5, yPct: 34, wPct: 9, hPct: 15.8, text: 'III', textColor: '#FFFFFF', fontSizePt: 18, bold: true, textAlign: 'center' }),
      makeText({ id: `b1s3-p3t-${stamp}`, name: 'Teks Gangsa', xPct: 68, yPct: 62, wPct: 20, hPct: 23, text: 'PINGAT GANGSA\n\nUnit Pentadbiran\nSkor: 94%', textColor: '#7C2D12', fontSizePt: 10.5, bold: true, textAlign: 'center', lineHeight: 1.3 }),
    ]
  );

  // S4: Senarai Penerima 2-Lajur Berbingkai
  const recipients = [
    ['01', 'Nurul Huda binti Ismail', 'Anugerah Kepimpinan Digital'],
    ['02', 'Hafizul Hakim bin Omar', 'Anugerah Inovasi Operasi'],
    ['03', 'Siti Aisyah binti Razak', 'Anugerah Dokumentasi Terbaik'],
    ['04', 'Mohd Faizal bin Zainal', 'Anugerah Komitmen Cemerlang'],
    ['05', 'Farhana binti Mohd Noor', 'Anugerah Perkhidmatan Mesra'],
    ['06', 'Zulkarnain bin Abdullah', 'Anugerah Pasukan Berprestasi'],
  ];
  const s4Els = [
    makeShape({ id: `b1s4-top-${stamp}`, name: 'Jalur Atas Navy', shapeType: 'rect', xPct: 0, yPct: 0, wPct: 100, hPct: 16, fillColor: navy, zIndex: 10 }),
    makeText({ id: `b1s4-hdr-${stamp}`, name: 'Tajuk Senarai', xPct: 6, yPct: 3.5, wPct: 70, hPct: 9, text: 'Senarai Rasmi Penerima Sijil 2026', textColor: goldLight, fontSizePt: 20, bold: true }),
    makeText({ id: `b1s4-cnt-${stamp}`, name: 'Lencana Jumlah', xPct: 78, yPct: 4.8, wPct: 16, hPct: 6.5, text: '6 KLUSTER', textColor: gold, fontSizePt: 10, bold: true, textAlign: 'right', letterSpacingPx: 1.4 }),
  ];
  recipients.forEach(([num, name, award], idx) => {
    const col = idx < 3 ? 0 : 1;
    const row = idx % 3;
    const x = col === 0 ? 6 : 52;
    const y = 24 + row * 22;
    s4Els.push(
      makeShape({ id: `b1s4-card-${idx}-${stamp}`, name: `Kad Penerima ${num}`, shapeType: 'roundRect', borderRadiusPx: 10, xPct: x, yPct: y, wPct: 42, hPct: 16.5, fillColor: '#FFFFFF', borderColor: gold, borderWidth: 1.2, zIndex: 14, animConfig: anim('pudar', idx * 60) }),
      makeShape({ id: `b1s4-num-${idx}-${stamp}`, name: `Nombor ${num}`, shapeType: 'ellipse', xPct: x + 2, yPct: y + 3.2, wPct: 5.8, hPct: 10.2, fillColor: navy, zIndex: 18 }),
      makeText({ id: `b1s4-numt-${idx}-${stamp}`, name: `Teks ${num}`, xPct: x + 2, yPct: y + 3.2, wPct: 5.8, hPct: 10.2, text: num, textColor: gold, fontSizePt: 10, bold: true, textAlign: 'center' }),
      makeText({ id: `b1s4-name-${idx}-${stamp}`, name: `Nama ${num}`, xPct: x + 9.5, yPct: y + 2.4, wPct: 30, hPct: 6.5, text: name, textColor: navy, fontSizePt: 11, bold: true }),
      makeText({ id: `b1s4-awd-${idx}-${stamp}`, name: `Anugerah ${num}`, xPct: x + 9.5, yPct: y + 8.6, wPct: 30, hPct: 5.5, text: award, textColor: '#64748B', fontSizePt: 9 })
    );
  });
  const s4 = makeSlide(4, stamp, 'b1', cream, 'putih', anim('pudar', 0, 'biasa'), 'Senarai penerima 2 lajur dengan lencana nombor bulat emas.', s4Els);

  // S5: Anugerah Khas Editorial Asimetri (Petikan Fokus + Jadual)
  const s5 = makeSlide(
    5,
    stamp,
    'b1',
    '#FFFFFF',
    'putih',
    anim('terapung_masuk', 0, 'perlahan'),
    'Susun atur editorial asimetri: sorotan Anugerah Khas di kiri dan jadual kategori di kanan.',
    [
      makeShape({ id: `b1s5-lbox-${stamp}`, name: 'Panel Anugerah Khas', shapeType: 'rect', xPct: 4, yPct: 8, wPct: 31, hPct: 84, fillColor: burgundy, zIndex: 12 }),
      makeShape({ id: `b1s5-star-${stamp}`, name: 'Berlian Emas', shapeType: 'diamond', xPct: 15.5, yPct: 16, wPct: 8, hPct: 14, fillColor: gold, zIndex: 18 }),
      makeText({ id: `b1s5-lt-${stamp}`, name: 'Label Khas', xPct: 7, yPct: 35, wPct: 25, hPct: 14, text: 'ANUGERAH\nTOKOH KHAS\n2026', textColor: goldLight, fontSizePt: 16, bold: true, textAlign: 'center', lineHeight: 1.25 }),
      makeText({ id: `b1s5-lq-${stamp}`, name: 'Petikan Penghargaan', xPct: 7, yPct: 54, wPct: 25, hPct: 26, text: '“Kecemerlangan bukan kebetulan, tetapi hasil disiplin, empati dan usaha berterusan setiap hari.”', textColor: '#FEE2E2', fontSizePt: 10, italic: true, textAlign: 'center', lineHeight: 1.4 }),
      makeText({ id: `b1s5-hdr-${stamp}`, name: 'Tajuk Jadual Khas', xPct: 39, yPct: 10, wPct: 56, hPct: 8, text: 'Ringkasan Kategori Anugerah Khas', textColor: navy, fontSizePt: 20, bold: true }),
      makeShape({ id: `b1s5-line-${stamp}`, name: 'Garis Bawah Emas', shapeType: 'line', xPct: 39, yPct: 19, wPct: 22, hPct: 0.8, borderColor: gold, borderWidth: 3, zIndex: 18 }),
    ],
    {
      tableData: [
        ['Kategori Khas', 'Penerima', 'Skor', 'Status'],
        ['Ikon Transformasi', 'Bahagian Digital', '99%', 'Disahkan'],
        ['Wira Perkhidmatan', 'Unit Khidmat Pelanggan', '96%', 'Disahkan'],
        ['Duta Kelestarian', 'Jawatankuasa Hijau', '94%', 'Disahkan'],
        ['Mentor Terbaik', 'Akademi Latihan', '97%', 'Disahkan'],
      ],
      tablePosX: 39,
      tablePosY: 26,
      tableWidthPct: 56,
      tableCellColors: { '0-0': goldLight, '0-1': goldLight, '0-2': goldLight, '0-3': goldLight },
    }
  );

  // S6: Penutup Majlis Gala Berpusat
  const s6 = makeSlide(
    6,
    stamp,
    'b1',
    navy,
    'navy',
    anim('lenyap', 0, 'perlahan'),
    'Penutup majlis gala berbingkai emas berpusat dengan doa dan penghargaan.',
    [
      makeShape({ id: `b1s6-frame-${stamp}`, name: 'Bingkai Penutup Emas', shapeType: 'rect', xPct: 7, yPct: 10, wPct: 86, hPct: 80, fillColor: 'transparent', borderColor: gold, borderWidth: 2, zIndex: 12 }),
      makeShape({ id: `b1s6-arc-${stamp}`, name: 'Lencana Bulat Atas', shapeType: 'ellipse', xPct: 46, yPct: 18, wPct: 8, hPct: 14, fillColor: gold, zIndex: 18 }),
      makeText({ id: `b1s6-at-${stamp}`, name: 'Ikon Bintang', xPct: 46, yPct: 18, wPct: 8, hPct: 14, text: '✦', textColor: navy, fontSizePt: 22, bold: true, textAlign: 'center' }),
      makeText({ id: `b1s6-title-${stamp}`, name: 'Ucapan Penutup', xPct: 12, yPct: 37, wPct: 76, hPct: 14, text: 'TAHNIAH & SETINGGI PENGHARGAAN', textColor: goldLight, fontSizePt: 26, bold: true, textAlign: 'center', letterSpacingPx: 1.5, animConfig: anim('pudar', 120) }),
      makeText({ id: `b1s6-sub-${stamp}`, name: 'Ayat Penutup', xPct: 18, yPct: 54, wPct: 64, hPct: 13, text: 'Semoga pengiktirafan ini menjadi pemangkin semangat untuk terus menyumbang dengan penuh integriti, inovasi dan dedikasi.', textColor: '#CBD5E1', fontSizePt: 12, italic: true, textAlign: 'center', lineHeight: 1.4 }),
      makeShape({ id: `b1s6-div-${stamp}`, name: 'Pemisah Emas', shapeType: 'line', xPct: 38, yPct: 71, wPct: 24, hPct: 0.8, borderColor: gold, borderWidth: 1.5, zIndex: 20 }),
      makeText({ id: `b1s6-foot-${stamp}`, name: 'Maklumat Urus Setia', xPct: 18, yPct: 75, wPct: 64, hPct: 8, text: 'Urus Setia Anugerah · sijil@pejabat.gov.my · Putrajaya 2026', textColor: gold, fontSizePt: 10, bold: true, textAlign: 'center' }),
    ]
  );

  return wrapDeck(stamp, title, 'Templat 6 Slaid · Klasik Diraja & Emas · 100% Unik', [s1, s2, s3, s4, s5, s6]);
}

// ============================================================================
// TEMPLAT 2: PROFIL SYARIKAT (Korporat Biru-Oren Moden Asimetri)
// Transisi Tegas & Tersusun: sapu, terbang_masuk, belah
// ============================================================================
export function buildDeck2Profil(title: string, stamp: number): SavedBentangWork {
  const navy = '#0F2957';
  const orange = '#FF5A1F';
  const sky = '#0284C7';
  const slate = '#F1F5F9';

  // S1: Muka Depan Korporat Asimetri (Split Panel Kanan)
  const s1 = makeSlide(
    1,
    stamp,
    'b2',
    '#FFFFFF',
    'putih',
    anim('sapu', 0, 'biasa', 'kanan'),
    'Muka depan korporat asimetri: panel navy kanan penuh dan blok aksen oren.',
    [
      makeShape({ id: `b2s1-rpanel-${stamp}`, name: 'Panel Navy Kanan', shapeType: 'rect', xPct: 60, yPct: 0, wPct: 40, hPct: 100, fillColor: navy, zIndex: 10 }),
      makeShape({ id: `b2s1-bar-${stamp}`, name: 'Jalur Oren Menegak', shapeType: 'rect', xPct: 58.2, yPct: 0, wPct: 1.8, hPct: 100, fillColor: orange, zIndex: 12 }),
      makeShape({ id: `b2s1-geo1-${stamp}`, name: 'Bulatan Abstrak 1', shapeType: 'ellipse', xPct: 68, yPct: 18, wPct: 24, hPct: 42, fillColor: sky, opacity: 0.28, zIndex: 13 }),
      makeShape({ id: `b2s1-geo2-${stamp}`, name: 'Berlian Abstrak', shapeType: 'diamond', xPct: 74, yPct: 52, wPct: 16, hPct: 28, fillColor: orange, opacity: 0.85, zIndex: 14, animConfig: anim('terbang_masuk', 120) }),
      makeText({ id: `b2s1-est-${stamp}`, name: 'Tahun Penubuhan', xPct: 66, yPct: 61, wPct: 30, hPct: 10, text: 'EST.\n2016', textColor: '#FFFFFF', fontSizePt: 18, bold: true, textAlign: 'center', lineHeight: 1.1 }),
      makeText({ id: `b2s1-kicker-${stamp}`, name: 'Tag Korporat', xPct: 6, yPct: 20, wPct: 44, hPct: 5.5, text: 'PROFIL KORPORAT BERSEPADU', textColor: orange, fontSizePt: 10, bold: true, letterSpacingPx: 2 }),
      makeText({ id: `b2s1-title-${stamp}`, name: 'Nama Syarikat', xPct: 6, yPct: 28, wPct: 48, hPct: 24, text: 'Bina Nusantara\nSdn. Bhd.', textColor: navy, fontSizePt: 34, bold: true, lineHeight: 1.12, animConfig: anim('sapu', 80) }),
      makeText({ id: `b2s1-sub-${stamp}`, name: 'Tagline', xPct: 6, yPct: 56, wPct: 46, hPct: 11, text: 'Menerajui kejuruteraan pintar, infrastruktur mampan dan inovasi digital di seluruh Asia Tenggara.', textColor: '#475569', fontSizePt: 11.5, lineHeight: 1.4 }),
      makeShape({ id: `b2s1-pill-${stamp}`, name: 'Lencana ISO', shapeType: 'roundRect', borderRadiusPx: 6, xPct: 6, yPct: 76, wPct: 26, hPct: 7.5, fillColor: navy, zIndex: 18 }),
      makeText({ id: `b2s1-pillt-${stamp}`, name: 'Teks ISO', xPct: 6, yPct: 76, wPct: 26, hPct: 7.5, text: 'CIDB G7 · ISO 9001:2015', textColor: '#FFFFFF', fontSizePt: 8.5, bold: true, textAlign: 'center' }),
    ]
  );

  // S2: Visi & Misi 2 Lajur Berkontras
  const s2 = makeSlide(
    2,
    stamp,
    'b2',
    slate,
    'putih',
    anim('belah', 0, 'biasa'),
    'Dua lajur kontras tinggi: blok Visi gelap di kiri dan 3 kad Misi bernombor di kanan.',
    [
      makeShape({ id: `b2s2-vis-${stamp}`, name: 'Blok Visi Gelap', shapeType: 'roundRect', borderRadiusPx: 14, xPct: 5, yPct: 12, wPct: 41, hPct: 76, fillColor: navy, zIndex: 12, animConfig: anim('terbang_masuk', 60) }),
      makeShape({ id: `b2s2-vbar-${stamp}`, name: 'Aksen Oren Visi', shapeType: 'rect', xPct: 9, yPct: 21, wPct: 10, hPct: 1.4, fillColor: orange, zIndex: 18 }),
      makeText({ id: `b2s2-vk-${stamp}`, name: 'Label Visi', xPct: 9, yPct: 25, wPct: 33, hPct: 6, text: 'VISI KORPORAT', textColor: '#93C5FD', fontSizePt: 11, bold: true, letterSpacingPx: 1.8 }),
      makeText({ id: `b2s2-vt-${stamp}`, name: 'Teks Visi', xPct: 9, yPct: 35, wPct: 33, hPct: 34, text: 'Menjadi peneraju penyelesaian infrastruktur pintar dan mampan yang dipercayai di rantau ASEAN menjelang 2030.', textColor: '#FFFFFF', fontSizePt: 16, bold: true, lineHeight: 1.42 }),
      makeText({ id: `b2s2-mk-${stamp}`, name: 'Label Misi', xPct: 51, yPct: 12, wPct: 44, hPct: 7, text: 'MISI UTAMA KAMI', textColor: navy, fontSizePt: 18, bold: true }),
      // 3 Misi Cards
      makeShape({ id: `b2s2-m1-${stamp}`, name: 'Kad Misi 1', shapeType: 'roundRect', borderRadiusPx: 10, xPct: 51, yPct: 24, wPct: 44, hPct: 18, fillColor: '#FFFFFF', borderColor: sky, borderWidth: 1.5, zIndex: 14 }),
      makeShape({ id: `b2s2-m1s-${stamp}`, name: 'Lencana 01', shapeType: 'rect', xPct: 51, yPct: 24, wPct: 2, hPct: 18, fillColor: orange, zIndex: 16 }),
      makeText({ id: `b2s2-m1t-${stamp}`, name: 'Teks Misi 1', xPct: 55.5, yPct: 26, wPct: 37, hPct: 14, text: '01 · KUALITI TANPA KOMPROMI\nMenyerahkan setiap projek tepat masa mengikut piawaian antarabangsa ISO.', textColor: '#1E293B', fontSizePt: 10.5, bold: true, lineHeight: 1.32 }),
      makeShape({ id: `b2s2-m2-${stamp}`, name: 'Kad Misi 2', shapeType: 'roundRect', borderRadiusPx: 10, xPct: 51, yPct: 47, wPct: 44, hPct: 18, fillColor: '#FFFFFF', borderColor: sky, borderWidth: 1.5, zIndex: 14 }),
      makeShape({ id: `b2s2-m2s-${stamp}`, name: 'Lencana 02', shapeType: 'rect', xPct: 51, yPct: 47, wPct: 2, hPct: 18, fillColor: sky, zIndex: 16 }),
      makeText({ id: `b2s2-m2t-${stamp}`, name: 'Teks Misi 2', xPct: 55.5, yPct: 49, wPct: 37, hPct: 14, text: '02 · TEKNOLOGI & INOVASI\nMengguna pakai BIM, IoT dan automasi moden untuk kecekapan kos.', textColor: '#1E293B', fontSizePt: 10.5, bold: true, lineHeight: 1.32 }),
      makeShape({ id: `b2s2-m3-${stamp}`, name: 'Kad Misi 3', shapeType: 'roundRect', borderRadiusPx: 10, xPct: 51, yPct: 70, wPct: 44, hPct: 18, fillColor: '#FFFFFF', borderColor: sky, borderWidth: 1.5, zIndex: 14 }),
      makeShape({ id: `b2s2-m3s-${stamp}`, name: 'Lencana 03', shapeType: 'rect', xPct: 51, yPct: 70, wPct: 2, hPct: 18, fillColor: '#10B981', zIndex: 16 }),
      makeText({ id: `b2s2-m3t-${stamp}`, name: 'Teks Misi 3', xPct: 55.5, yPct: 72, wPct: 37, hPct: 14, text: '03 · KELESTARIAN & KOMUNITI\nMengurangkan jejak karbon dan membangunkan bakat kejuruteraan tempatan.', textColor: '#1E293B', fontSizePt: 10.5, bold: true, lineHeight: 1.32 }),
    ]
  );

  // S3: Sejarah Penubuhan (Timeline Melintang)
  const milestones = [
    { yr: '2016', t: 'Penubuhan Awal', d: 'Ditubuhkan di Shah Alam dengan 12 jurutera teras.' },
    { yr: '2019', t: 'Sijil CIDB G7 & ISO', d: 'Memenangi projek infrastruktur negeri bernilai RM18J.' },
    { yr: '2022', t: 'Hab Digital BIM', d: 'Melancarkan unit kejuruteraan pintar & IoT bangunan.' },
    { yr: '2026', t: 'Ekspansi ASEAN', d: '140+ tenaga kerja dengan 38 projek siap serantau.' },
  ];
  const s3Els = [
    makeText({ id: `b2s3-hdr-${stamp}`, name: 'Tajuk Timeline', xPct: 5, yPct: 8, wPct: 90, hPct: 9, text: 'Perjalanan & Sejarah Penubuhan (2016–2026)', textColor: navy, fontSizePt: 22, bold: true }),
    makeShape({ id: `b2s3-spine-${stamp}`, name: 'Tulang Timeline', shapeType: 'line', xPct: 8, yPct: 52, wPct: 84, hPct: 1.2, borderColor: navy, borderWidth: 3.5, zIndex: 12 }),
  ];
  milestones.forEach((m, i) => {
    const cx = 14 + i * 22;
    const isTop = i % 2 === 0;
    const cardY = isTop ? 22 : 60;
    s3Els.push(
      makeShape({ id: `b2s3-node-${i}-${stamp}`, name: `Nod ${m.yr}`, shapeType: 'ellipse', xPct: cx + 2.5, yPct: 48, wPct: 4.8, hPct: 8.5, fillColor: i === 3 ? orange : navy, borderColor: '#FFFFFF', borderWidth: 3, zIndex: 20, animConfig: anim('pop', i * 90) }),
      makeShape({ id: `b2s3-card-${i}-${stamp}`, name: `Kad ${m.yr}`, shapeType: 'roundRect', borderRadiusPx: 10, xPct: cx - 5, yPct: cardY, wPct: 19.5, hPct: 24, fillColor: '#FFFFFF', borderColor: i === 3 ? orange : '#CBD5E1', borderWidth: 1.5, zIndex: 15 }),
      makeText({ id: `b2s3-yr-${i}-${stamp}`, name: `Tahun ${m.yr}`, xPct: cx - 3.5, yPct: cardY + 2.5, wPct: 16.5, hPct: 6, text: m.yr, textColor: i === 3 ? orange : sky, fontSizePt: 15, bold: true }),
      makeText({ id: `b2s3-tt-${i}-${stamp}`, name: `Tajuk ${m.yr}`, xPct: cx - 3.5, yPct: cardY + 8.5, wPct: 16.5, hPct: 5.5, text: m.t, textColor: navy, fontSizePt: 10, bold: true }),
      makeText({ id: `b2s3-td-${i}-${stamp}`, name: `Huraian ${m.yr}`, xPct: cx - 3.5, yPct: cardY + 14, wPct: 16.5, hPct: 8, text: m.d, textColor: '#475569', fontSizePt: 8.2, lineHeight: 1.25 })
    );
  });
  const s3 = makeSlide(3, stamp, 'b2', '#FFFFFF', 'putih', anim('sapu', 0, 'biasa', 'kiri'), 'Garis masa melintang berselang atas-bawah bagi 4 pencapaian utama syarikat.', s3Els);

  // S4: Struktur Pasukan (Avatar Bulat & Carta Organisasi)
  const leaders = [
    { ini: 'NR', name: 'Ir. Nadia Roslan', role: 'Pengarah Operasi', x: 10 },
    { ini: 'TH', name: 'Tariq Hassan', role: 'Ketua Kewangan', x: 39 },
    { ini: 'WL', name: 'Mei Ling Wong', role: 'Pengarah Teknologi', x: 68 },
  ];
  const s4Els = [
    makeText({ id: `b2s4-hdr-${stamp}`, name: 'Tajuk Organisasi', xPct: 5, yPct: 7, wPct: 90, hPct: 8, text: 'Struktur Kepimpinan & Pasukan Utama', textColor: navy, fontSizePt: 22, bold: true, textAlign: 'center' }),
    // CEO Node
    makeShape({ id: `b2s4-ceo-card-${stamp}`, name: 'Kad CEO', shapeType: 'roundRect', borderRadiusPx: 12, xPct: 35, yPct: 19, wPct: 30, hPct: 22, fillColor: navy, zIndex: 14 }),
    makeShape({ id: `b2s4-ceo-av-${stamp}`, name: 'Avatar CEO', shapeType: 'ellipse', xPct: 37.5, yPct: 23, wPct: 8, hPct: 14, fillColor: orange, borderColor: '#FFFFFF', borderWidth: 2, zIndex: 18 }),
    makeText({ id: `b2s4-ceo-init-${stamp}`, name: 'Inisial CEO', xPct: 37.5, yPct: 23, wPct: 8, hPct: 14, text: 'AR', textColor: '#FFFFFF', fontSizePt: 14, bold: true, textAlign: 'center' }),
    makeText({ id: `b2s4-ceo-txt-${stamp}`, name: 'Nama CEO', xPct: 47, yPct: 24, wPct: 16.5, hPct: 12, text: 'Azman Rahim\nKetua Eksekutif', textColor: '#FFFFFF', fontSizePt: 10, bold: true, lineHeight: 1.3 }),
    // Connectors
    makeShape({ id: `b2s4-cv-${stamp}`, name: 'Garis Penghubung Tengah', shapeType: 'rect', xPct: 49.7, yPct: 41, wPct: 0.6, hPct: 10, fillColor: '#94A3B8', zIndex: 11 }),
    makeShape({ id: `b2s4-ch-${stamp}`, name: 'Garis Mendatar', shapeType: 'rect', xPct: 21, yPct: 51, wPct: 58, hPct: 0.8, fillColor: '#94A3B8', zIndex: 11 }),
  ];
  leaders.forEach((l, i) => {
    s4Els.push(
      makeShape({ id: `b2s4-cd-${i}-${stamp}`, name: `Garis Turun ${i}`, shapeType: 'rect', xPct: l.x + 10.7, yPct: 51.8, wPct: 0.6, hPct: 6, fillColor: '#94A3B8', zIndex: 11 }),
      makeShape({ id: `b2s4-card-${i}-${stamp}`, name: `Kad ${l.name}`, shapeType: 'roundRect', borderRadiusPx: 12, xPct: l.x, yPct: 58, wPct: 22, hPct: 31, fillColor: '#FFFFFF', borderColor: '#CBD5E1', borderWidth: 1.5, zIndex: 14, animConfig: anim('terbang_masuk', 100 + i * 80) }),
      makeShape({ id: `b2s4-av-${i}-${stamp}`, name: `Avatar ${l.name}`, shapeType: 'ellipse', xPct: l.x + 7, yPct: 61, wPct: 8, hPct: 14, fillColor: i === 1 ? sky : i === 2 ? '#10B981' : navy, zIndex: 18 }),
      makeText({ id: `b2s4-avi-${i}-${stamp}`, name: `Inisial ${l.ini}`, xPct: l.x + 7, yPct: 61, wPct: 8, hPct: 14, text: l.ini, textColor: '#FFFFFF', fontSizePt: 13, bold: true, textAlign: 'center' }),
      makeText({ id: `b2s4-nm-${i}-${stamp}`, name: `Nama ${l.name}`, xPct: l.x + 1.5, yPct: 76.5, wPct: 19, hPct: 10, text: `${l.name}\n${l.role}`, textColor: navy, fontSizePt: 9.5, bold: true, textAlign: 'center', lineHeight: 1.28 })
    );
  });
  const s4 = makeSlide(4, stamp, 'b2', slate, 'putih', anim('naik', 0, 'biasa'), 'Carta organisasi dengan avatar bulat berinisial yang boleh disunting.', s4Els);

  // S5: Pencapaian & Statistik Nombor Besar (Big KPI)
  const kpis = [
    { val: 'RM48J', lbl: 'Nilai Projek Terkumpul', col: navy },
    { val: '140+', lbl: 'Pakar & Jurutera Aktif', col: orange },
    { val: '98%', lbl: 'Kadar Kepuasan Klien', col: sky },
  ];
  const s5Els = [
    makeText({ id: `b2s5-hdr-${stamp}`, name: 'Tajuk KPI', xPct: 5, yPct: 7, wPct: 90, hPct: 8, text: 'Pencapaian Terbukti & Rekod Projek Utama', textColor: navy, fontSizePt: 22, bold: true }),
  ];
  kpis.forEach((k, i) => {
    const x = 5 + i * 31;
    s5Els.push(
      makeShape({ id: `b2s5-k-${i}-${stamp}`, name: `Kotak KPI ${k.val}`, shapeType: 'roundRect', borderRadiusPx: 14, xPct: x, yPct: 20, wPct: 28, hPct: 28, fillColor: k.col, zIndex: 14, animConfig: anim('pop', i * 90) }),
      makeText({ id: `b2s5-kv-${i}-${stamp}`, name: `Angka ${k.val}`, xPct: x + 2, yPct: 24, wPct: 24, hPct: 14, text: k.val, textColor: '#FFFFFF', fontSizePt: 34, bold: true, textAlign: 'center' }),
      makeText({ id: `b2s5-kl-${i}-${stamp}`, name: `Label ${k.lbl}`, xPct: x + 2, yPct: 38, wPct: 24, hPct: 7, text: k.lbl, textColor: '#E2E8F0', fontSizePt: 10, bold: true, textAlign: 'center' })
    );
  });
  const s5 = makeSlide(
    5,
    stamp,
    'b2',
    '#FFFFFF',
    'putih',
    anim('sapu', 0, 'biasa'),
    '3 kad KPI nombor besar di atas dan jadual projek mercu tanda di bawah.',
    s5Els,
    {
      tableData: [
        ['Projek Mercu Tanda', 'Klien / Agensi', 'Nilai', 'Tahun'],
        ['Hab Logistik Pintar Klang', 'Konsortium Pelabuhan', 'RM16.5 Juta', '2025'],
        ['Pusat Data Hijau Cyberjaya', 'NovaTech Asia', 'RM19.0 Juta', '2026'],
        ['Jambatan Komuniti Sungai Besar', 'Kerajaan Negeri', 'RM12.5 Juta', '2024'],
      ],
      tablePosX: 5,
      tablePosY: 54,
      tableWidthPct: 90,
      tableCellColors: { '0-0': '#DBEAFE', '0-1': '#DBEAFE', '0-2': '#DBEAFE', '0-3': '#DBEAFE' },
    }
  );

  // S6: Hubungi Kami (Split Kontak + Peta Ringkas Natif)
  const s6 = makeSlide(
    6,
    stamp,
    'b2',
    navy,
    'navy',
    anim('terbang_masuk', 0, 'biasa', 'bawah'),
    'Halaman hubungi kami dengan kad kontak gelap dan ilustrasi pin peta natif di kanan.',
    [
      makeText({ id: `b2s6-k-${stamp}`, name: 'Label Hubungi', xPct: 7, yPct: 16, wPct: 42, hPct: 6, text: 'MARI BEKERJASAMA', textColor: orange, fontSizePt: 11, bold: true, letterSpacingPx: 2 }),
      makeText({ id: `b2s6-h-${stamp}`, name: 'Tajuk Hubungi', xPct: 7, yPct: 24, wPct: 42, hPct: 16, text: 'Hubungi Pasukan\nKorporat Kami', textColor: '#FFFFFF', fontSizePt: 28, bold: true, lineHeight: 1.15 }),
      makeText({ id: `b2s6-info-${stamp}`, name: 'Alamat & Telefon', xPct: 7, yPct: 46, wPct: 42, hPct: 32, text: 'Ibu Pejabat:\nMenara Bina Nusantara, Seksyen 14,\n40000 Shah Alam, Selangor\n\nTelefon: +603-5512 8890\nE-mel: info@binanusantara.my\nLaman: www.binanusantara.my', textColor: '#CBD5E1', fontSizePt: 11, lineHeight: 1.48 }),
      // Abstract native map card on right
      makeShape({ id: `b2s6-map-${stamp}`, name: 'Kad Peta Ringkas', shapeType: 'roundRect', borderRadiusPx: 18, xPct: 54, yPct: 14, wPct: 40, hPct: 72, fillColor: '#1E3A8A', borderColor: '#38BDF8', borderWidth: 1.5, zIndex: 12 }),
      makeShape({ id: `b2s6-rd1-${stamp}`, name: 'Jalan Melintang', shapeType: 'rect', xPct: 54, yPct: 44, wPct: 40, hPct: 4, fillColor: '#0F172A', zIndex: 14 }),
      makeShape({ id: `b2s6-rd2-${stamp}`, name: 'Jalan Menegak', shapeType: 'rect', xPct: 72, yPct: 14, wPct: 4, hPct: 72, fillColor: '#0F172A', zIndex: 14 }),
      makeShape({ id: `b2s6-pulse-${stamp}`, name: 'Zon Pin Peta', shapeType: 'ellipse', xPct: 65, yPct: 31, wPct: 18, hPct: 32, fillColor: orange, opacity: 0.28, zIndex: 16 }),
      makeShape({ id: `b2s6-pin-${stamp}`, name: 'Pin Lokasi', shapeType: 'diamond', xPct: 70, yPct: 38, wPct: 8, hPct: 14, fillColor: orange, borderColor: '#FFFFFF', borderWidth: 2, zIndex: 20 }),
      makeShape({ id: `b2s6-badge-${stamp}`, name: 'Label Lokasi', shapeType: 'roundRect', borderRadiusPx: 8, xPct: 59, yPct: 69, wPct: 30, hPct: 10, fillColor: '#FFFFFF', zIndex: 22 }),
      makeText({ id: `b2s6-badget-${stamp}`, name: 'Teks Lokasi', xPct: 59, yPct: 69, wPct: 30, hPct: 10, text: '📍 SHAH ALAM HQ', textColor: navy, fontSizePt: 10.5, bold: true, textAlign: 'center' }),
    ]
  );

  return wrapDeck(stamp, title, 'Templat 6 Slaid · Korporat Asimetri Moden · 100% Unik', [s1, s2, s3, s4, s5, s6]);
}

// ============================================================================
// TEMPLAT 3: PITCH DECK / KERTAS CADANGAN PROJEK (Startup Gen-Z Neon & Gelap)
// Transisi Pantas & Dinamik: zoom_masuk, pop, membesar_pusing, bar_rawak
// ============================================================================
export function buildDeck3Pitch(title: string, stamp: number): SavedBentangWork {
  const dark = '#0B0F1A';
  const lime = '#A3E635';
  const violet = '#7C3AED';
  const cyan = '#22D3EE';

  // S1: Full-Bleed Split dengan Kad Miring Startup
  const s1 = makeSlide(
    1,
    stamp,
    'b3',
    dark,
    'navy',
    anim('zoom_masuk', 0, 'laju'),
    'Hook startup dinamik dengan timbunan kad condong di kanan.',
    [
      makeShape({ id: `b3s1-glow-${stamp}`, name: 'Lingkaran Neon', shapeType: 'ellipse', xPct: 58, yPct: 8, wPct: 44, hPct: 80, fillColor: violet, opacity: 0.3, zIndex: 8 }),
      makeShape({ id: `b3s1-cardA-${stamp}`, name: 'Kad Condong Belakang', shapeType: 'roundRect', borderRadiusPx: 18, xPct: 62, yPct: 20, wPct: 28, hPct: 58, fillColor: violet, rotation: -9, zIndex: 12 }),
      makeShape({ id: `b3s1-cardB-${stamp}`, name: 'Kad Condong Depan', shapeType: 'roundRect', borderRadiusPx: 18, xPct: 64, yPct: 22, wPct: 28, hPct: 56, fillColor: lime, rotation: 5, zIndex: 16, animConfig: anim('membesar_pusing', 120) }),
      makeText({ id: `b3s1-ct-${stamp}`, name: 'Metrik Pitch', xPct: 67, yPct: 36, wPct: 22, hPct: 26, text: '10×\nLEBIH\nPANTAS', textColor: dark, fontSizePt: 22, bold: true, textAlign: 'center', lineHeight: 1.15, rotation: 5 }),
      makeShape({ id: `b3s1-pill-${stamp}`, name: 'Tag Seed Round', shapeType: 'roundRect', borderRadiusPx: 16, xPct: 6, yPct: 16, wPct: 25, hPct: 7.5, fillColor: lime, zIndex: 20 }),
      makeText({ id: `b3s1-pillt-${stamp}`, name: 'Teks Seed', xPct: 6, yPct: 16, wPct: 25, hPct: 7.5, text: '⚡ SEED ROUND 2026', textColor: dark, fontSizePt: 9.5, bold: true, textAlign: 'center' }),
      makeText({ id: `b3s1-title-${stamp}`, name: 'Tajuk Pitch', xPct: 6, yPct: 28, wPct: 50, hPct: 28, text: 'Satu Platform\nOperasi Pintar\nUntuk PKS', textColor: '#FFFFFF', fontSizePt: 32, bold: true, lineHeight: 1.12, animConfig: anim('terbang_masuk', 80) }),
      makeText({ id: `b3s1-sub-${stamp}`, name: 'Subtajuk Pitch', xPct: 6, yPct: 63, wPct: 47, hPct: 12, text: 'Automasi aliran tunai, invois dan inventori masa nyata untuk 1.2 juta usahawan Malaysia.', textColor: '#94A3B8', fontSizePt: 12, lineHeight: 1.4 }),
      makeText({ id: `b3s1-foot-${stamp}`, name: 'Pengasas', xPct: 6, yPct: 82, wPct: 45, hPct: 6, text: 'Afiq Daniel & Pasukan · pitch@nexa.my', textColor: cyan, fontSizePt: 10, bold: true }),
    ]
  );

  // S2: Hook Masalah (Nombor Besar 73% + 3 Kad Kesakitan)
  const s2 = makeSlide(
    2,
    stamp,
    'b3',
    '#FFFFFF',
    'putih',
    anim('pop', 0, 'laju'),
    'Angka masalah gergasi 73% di kiri dan 3 titik kesakitan pelanggan di kanan.',
    [
      makeShape({ id: `b3s2-left-${stamp}`, name: 'Panel Masalah Gelap', shapeType: 'rect', xPct: 0, yPct: 0, wPct: 44, hPct: 100, fillColor: dark, zIndex: 10 }),
      makeText({ id: `b3s2-lbl-${stamp}`, name: 'Label Masalah', xPct: 6, yPct: 14, wPct: 32, hPct: 6, text: 'MASALAH SEBENAR', textColor: lime, fontSizePt: 11, bold: true, letterSpacingPx: 1.8 }),
      makeText({ id: `b3s2-big-${stamp}`, name: 'Nombor Gergasi 73%', xPct: 4, yPct: 24, wPct: 36, hPct: 28, text: '73%', textColor: lime, fontSizePt: 62, bold: true, animConfig: anim('zoom_masuk', 80) }),
      makeText({ id: `b3s2-desc-${stamp}`, name: 'Penerangan 73%', xPct: 6, yPct: 56, wPct: 33, hPct: 24, text: 'PKS di Malaysia masih bergantung pada 4+ perisian berasingan sehingga membazir 14 jam seminggu.', textColor: '#E2E8F0', fontSizePt: 12.5, lineHeight: 1.45 }),
      // 3 stacked pain cards
      makeShape({ id: `b3s2-c1-${stamp}`, name: 'Kesakitan 1', shapeType: 'roundRect', borderRadiusPx: 12, xPct: 49, yPct: 16, wPct: 45, hPct: 19, fillColor: '#FEF2F2', borderColor: '#EF4444', borderWidth: 1.5, zIndex: 14 }),
      makeText({ id: `b3s2-t1-${stamp}`, name: 'Teks 1', xPct: 52, yPct: 19, wPct: 39, hPct: 13, text: '01 · Data Tersekat & Berulang\nStaf terpaksa menyalin semula invois & stok secara manual.', textColor: '#7F1D1D', fontSizePt: 10.5, bold: true, lineHeight: 1.3 }),
      makeShape({ id: `b3s2-c2-${stamp}`, name: 'Kesakitan 2', shapeType: 'roundRect', borderRadiusPx: 12, xPct: 49, yPct: 41, wPct: 45, hPct: 19, fillColor: '#FFF7ED', borderColor: '#F97316', borderWidth: 1.5, zIndex: 14 }),
      makeText({ id: `b3s2-t2-${stamp}`, name: 'Teks 2', xPct: 52, yPct: 44, wPct: 39, hPct: 13, text: '02 · Keputusan Lambat\nPemilik bisnes tidak tahu untung bersih sebenar sehingga hujung bulan.', textColor: '#7C2D12', fontSizePt: 10.5, bold: true, lineHeight: 1.3 }),
      makeShape({ id: `b3s2-c3-${stamp}`, name: 'Kesakitan 3', shapeType: 'roundRect', borderRadiusPx: 12, xPct: 49, yPct: 66, wPct: 45, hPct: 19, fillColor: '#F5F3FF', borderColor: violet, borderWidth: 1.5, zIndex: 14 }),
      makeText({ id: `b3s2-t3-${stamp}`, name: 'Teks 3', xPct: 52, yPct: 69, wPct: 39, hPct: 13, text: '03 · Kos Langganan Tinggi\nPerlu membayar RM800–RM2,500 sebulan untuk alat berasingan.', textColor: '#4C1D95', fontSizePt: 10.5, bold: true, lineHeight: 1.3 }),
    ]
  );

  // S3: Penyelesaian Produk (Mockup Aplikasi Berpusat)
  const s3 = makeSlide(
    3,
    stamp,
    'b3',
    '#F8FAFC',
    'putih',
    anim('bar_rawak', 0, 'laju'),
    'Tetingkap produk natif di tengah diapit 3 lencana kelebihan terapung.',
    [
      makeText({ id: `b3s3-hdr-${stamp}`, name: 'Tajuk Solusi', xPct: 6, yPct: 6, wPct: 88, hPct: 9, text: 'Penyelesaian: Satu Hab Pintar NexaOps', textColor: dark, fontSizePt: 22, bold: true, textAlign: 'center' }),
      // Mockup browser frame
      makeShape({ id: `b3s3-win-${stamp}`, name: 'Bingkai Aplikasi', shapeType: 'roundRect', borderRadiusPx: 16, xPct: 24, yPct: 21, wPct: 52, hPct: 62, fillColor: dark, borderColor: violet, borderWidth: 2, zIndex: 14 }),
      makeShape({ id: `b3s3-bar-${stamp}`, name: 'Bar Atas Aplikasi', shapeType: 'rect', xPct: 24, yPct: 21, wPct: 52, hPct: 8, fillColor: '#1E293B', zIndex: 15 }),
      makeShape({ id: `b3s3-dot1-${stamp}`, name: 'Titik Merah', shapeType: 'ellipse', xPct: 26.5, yPct: 23.6, wPct: 1.6, hPct: 2.8, fillColor: '#EF4444', zIndex: 18 }),
      makeShape({ id: `b3s3-dot2-${stamp}`, name: 'Titik Kuning', shapeType: 'ellipse', xPct: 29, yPct: 23.6, wPct: 1.6, hPct: 2.8, fillColor: '#FACC15', zIndex: 18 }),
      makeShape({ id: `b3s3-dot3-${stamp}`, name: 'Titik Hijau', shapeType: 'ellipse', xPct: 31.5, yPct: 23.6, wPct: 1.6, hPct: 2.8, fillColor: lime, zIndex: 18 }),
      makeShape({ id: `b3s3-ui1-${stamp}`, name: 'Graf Mini 1', shapeType: 'roundRect', borderRadiusPx: 8, xPct: 28, yPct: 35, wPct: 20, hPct: 19, fillColor: violet, zIndex: 18 }),
      makeText({ id: `b3s3-ui1t-${stamp}`, name: 'Teks Graf 1', xPct: 29, yPct: 38, wPct: 18, hPct: 13, text: 'ALIRAN TUNAI\n+42%', textColor: '#FFFFFF', fontSizePt: 11, bold: true, textAlign: 'center' }),
      makeShape({ id: `b3s3-ui2-${stamp}`, name: 'Graf Mini 2', shapeType: 'roundRect', borderRadiusPx: 8, xPct: 52, yPct: 35, wPct: 20, hPct: 19, fillColor: '#0F766E', zIndex: 18 }),
      makeText({ id: `b3s3-ui2t-${stamp}`, name: 'Teks Graf 2', xPct: 53, yPct: 38, wPct: 18, hPct: 13, text: 'INVOIS AUTO\n1.2s', textColor: lime, fontSizePt: 11, bold: true, textAlign: 'center' }),
      makeShape({ id: `b3s3-ui3-${stamp}`, name: 'Bar Kemajuan UI', shapeType: 'roundRect', borderRadiusPx: 8, xPct: 28, yPct: 59, wPct: 44, hPct: 16, fillColor: '#1E293B', zIndex: 18 }),
      makeShape({ id: `b3s3-ui3f-${stamp}`, name: 'Isian Kemajuan', shapeType: 'roundRect', borderRadiusPx: 8, xPct: 30, yPct: 65, wPct: 34, hPct: 4.5, fillColor: lime, zIndex: 19 }),
      // 3 Floating Callouts
      makeShape({ id: `b3s3-f1-${stamp}`, name: 'Pil Ciri 1', shapeType: 'roundRect', borderRadiusPx: 14, xPct: 4, yPct: 34, wPct: 18, hPct: 14, fillColor: lime, zIndex: 22, animConfig: anim('pop', 100) }),
      makeText({ id: `b3s3-f1t-${stamp}`, name: 'Teks Ciri 1', xPct: 5, yPct: 36, wPct: 16, hPct: 10, text: '⚡ Segerak\nMasa Nyata', textColor: dark, fontSizePt: 9.5, bold: true, textAlign: 'center' }),
      makeShape({ id: `b3s3-f2-${stamp}`, name: 'Pil Ciri 2', shapeType: 'roundRect', borderRadiusPx: 14, xPct: 78, yPct: 30, wPct: 18, hPct: 14, fillColor: cyan, zIndex: 22, animConfig: anim('pop', 160) }),
      makeText({ id: `b3s3-f2t-${stamp}`, name: 'Teks Ciri 2', xPct: 79, yPct: 32, wPct: 16, hPct: 10, text: '🔒 Keselamatan\nGred Bank', textColor: dark, fontSizePt: 9.5, bold: true, textAlign: 'center' }),
      makeShape({ id: `b3s3-f3-${stamp}`, name: 'Pil Ciri 3', shapeType: 'roundRect', borderRadiusPx: 14, xPct: 78, yPct: 58, wPct: 18, hPct: 14, fillColor: violet, zIndex: 22, animConfig: anim('pop', 220) }),
      makeText({ id: `b3s3-f3t-${stamp}`, name: 'Teks Ciri 3', xPct: 79, yPct: 60, wPct: 16, hPct: 10, text: '📱 Mesra\nTelefon', textColor: '#FFFFFF', fontSizePt: 9.5, bold: true, textAlign: 'center' }),
    ]
  );

  // S4: Pasaran Sasaran (Lingkaran Konsentrik TAM / SAM / SOM)
  const s4 = makeSlide(
    4,
    stamp,
    'b3',
    dark,
    'navy',
    anim('membesar_pusing', 0, 'biasa'),
    'Lingkaran konsentrik TAM/SAM/SOM di kiri dengan pecahan saiz pasaran di kanan.',
    [
      makeText({ id: `b3s4-hdr-${stamp}`, name: 'Tajuk Pasaran', xPct: 6, yPct: 7, wPct: 88, hPct: 8, text: 'Saiz Pasaran Sasaran (TAM · SAM · SOM)', textColor: '#FFFFFF', fontSizePt: 22, bold: true }),
      // Nested concentric circles
      makeShape({ id: `b3s4-tam-${stamp}`, name: 'Lingkaran TAM', shapeType: 'ellipse', xPct: 8, yPct: 20, wPct: 38, hPct: 67, fillColor: violet, opacity: 0.38, borderColor: violet, borderWidth: 2, zIndex: 12 }),
      makeShape({ id: `b3s4-sam-${stamp}`, name: 'Lingkaran SAM', shapeType: 'ellipse', xPct: 14, yPct: 31, wPct: 26, hPct: 45, fillColor: cyan, opacity: 0.5, borderColor: cyan, borderWidth: 2, zIndex: 14 }),
      makeShape({ id: `b3s4-som-${stamp}`, name: 'Lingkaran SOM', shapeType: 'ellipse', xPct: 20, yPct: 41.5, wPct: 14, hPct: 24, fillColor: lime, zIndex: 16, animConfig: anim('pop', 140) }),
      makeText({ id: `b3s4-somt-${stamp}`, name: 'Nilai SOM', xPct: 20, yPct: 47, wPct: 14, hPct: 13, text: 'SOM\nRM18J', textColor: dark, fontSizePt: 11, bold: true, textAlign: 'center' }),
      makeText({ id: `b3s4-samt-${stamp}`, name: 'Nilai SAM', xPct: 20, yPct: 33, wPct: 14, hPct: 7, text: 'SAM · RM240J', textColor: '#FFFFFF', fontSizePt: 8.5, bold: true, textAlign: 'center' }),
      makeText({ id: `b3s4-tamt-${stamp}`, name: 'Nilai TAM', xPct: 18, yPct: 22, wPct: 18, hPct: 7, text: 'TAM · RM2.4B', textColor: '#E2E8F0', fontSizePt: 9, bold: true, textAlign: 'center' }),
      // Right Breakdown Cards
      makeShape({ id: `b3s4-l1-${stamp}`, name: 'Huraian TAM', shapeType: 'roundRect', borderRadiusPx: 10, xPct: 53, yPct: 24, wPct: 41, hPct: 16, fillColor: '#1E293B', borderColor: violet, borderWidth: 2, zIndex: 14 }),
      makeText({ id: `b3s4-t1-${stamp}`, name: 'Teks TAM', xPct: 56, yPct: 26, wPct: 35, hPct: 12, text: 'TAM · RM2.4 Bilion\nSemua perniagaan PKS digital di Asia Tenggara.', textColor: '#FFFFFF', fontSizePt: 10.5, bold: true, lineHeight: 1.3 }),
      makeShape({ id: `b3s4-l2-${stamp}`, name: 'Huraian SAM', shapeType: 'roundRect', borderRadiusPx: 10, xPct: 53, yPct: 45, wPct: 41, hPct: 16, fillColor: '#1E293B', borderColor: cyan, borderWidth: 2, zIndex: 14 }),
      makeText({ id: `b3s4-t2-${stamp}`, name: 'Teks SAM', xPct: 56, yPct: 47, wPct: 35, hPct: 12, text: 'SAM · RM240 Juta\nSegmen peruncitan, F&B & servis di Malaysia.', textColor: '#FFFFFF', fontSizePt: 10.5, bold: true, lineHeight: 1.3 }),
      makeShape({ id: `b3s4-l3-${stamp}`, name: 'Huraian SOM', shapeType: 'roundRect', borderRadiusPx: 10, xPct: 53, yPct: 66, wPct: 41, hPct: 16, fillColor: lime, zIndex: 14 }),
      makeText({ id: `b3s4-t3-${stamp}`, name: 'Teks SOM', xPct: 56, yPct: 68, wPct: 35, hPct: 12, text: 'SOM · RM18 Juta (Tahun 3)\nSasaran 8,500 pelanggan langganan aktif.', textColor: dark, fontSizePt: 10.5, bold: true, lineHeight: 1.3 }),
    ]
  );

  // S5: Model Bisnes (Bento Grid 4 Kotak Asimetri)
  const s5 = makeSlide(
    5,
    stamp,
    'b3',
    '#F1F5F9',
    'putih',
    anim('pop', 0, 'laju'),
    'Susun atur Bento Grid 4 kotak asimetri bagi aliran pendapatan SaaS.',
    [
      makeText({ id: `b3s5-hdr-${stamp}`, name: 'Tajuk Bento', xPct: 5, yPct: 6, wPct: 90, hPct: 8, text: 'Model Perniagaan & Ekonomi Unit (Bento)', textColor: dark, fontSizePt: 21, bold: true }),
      // Tall left card
      makeShape({ id: `b3s5-b1-${stamp}`, name: 'Bento Langganan SaaS', shapeType: 'roundRect', borderRadiusPx: 16, xPct: 5, yPct: 18, wPct: 34, hPct: 72, fillColor: dark, zIndex: 14 }),
      makeText({ id: `b3s5-b1t-${stamp}`, name: 'Teks Langganan', xPct: 8, yPct: 24, wPct: 28, hPct: 58, text: 'LANGGANAN\nBULANAN\n\nRM149\n/bulan\n\n• Asas: RM79\n• Pro: RM149\n• Korporat: RM399\n\nMargin Kasar: 84%', textColor: lime, fontSizePt: 12.5, bold: true, lineHeight: 1.38 }),
      // Top-mid card
      makeShape({ id: `b3s5-b2-${stamp}`, name: 'Bento LTV/CAC', shapeType: 'roundRect', borderRadiusPx: 16, xPct: 42, yPct: 18, wPct: 25, hPct: 34, fillColor: violet, zIndex: 14 }),
      makeText({ id: `b3s5-b2t-${stamp}`, name: 'Teks LTV', xPct: 44, yPct: 23, wPct: 21, hPct: 24, text: '4.6×\nNisbah LTV : CAC\nPulang modal < 5 bln', textColor: '#FFFFFF', fontSizePt: 13, bold: true, textAlign: 'center', lineHeight: 1.35 }),
      // Top-right card
      makeShape({ id: `b3s5-b3-${stamp}`, name: 'Bento Transaksi', shapeType: 'roundRect', borderRadiusPx: 16, xPct: 70, yPct: 18, wPct: 25, hPct: 34, fillColor: cyan, zIndex: 14 }),
      makeText({ id: `b3s5-b3t-${stamp}`, name: 'Teks Transaksi', xPct: 72, yPct: 23, wPct: 21, hPct: 24, text: '0.8%\nFi Pembayaran\nInvois & DuitNow', textColor: dark, fontSizePt: 13, bold: true, textAlign: 'center', lineHeight: 1.35 }),
      // Wide bottom-right card
      makeShape({ id: `b3s5-b4-${stamp}`, name: 'Bento Hasil Sampingan', shapeType: 'roundRect', borderRadiusPx: 16, xPct: 42, yPct: 56, wPct: 53, hPct: 34, fillColor: lime, zIndex: 14 }),
      makeText({ id: `b3s5-b4t-${stamp}`, name: 'Teks Addon', xPct: 45, yPct: 61, wPct: 47, hPct: 24, text: 'EKOSISTEM MODUL TAMBAHAN & API\nIntegrasi bank, e-Invois LHDN & laporan cukai automatik menjana +28% ARPU setiap pelanggan tahunan.', textColor: dark, fontSizePt: 12, bold: true, lineHeight: 1.4 }),
    ]
  );

  // S6: Pelan Roadmap 4 Suku & CTA Pelabur
  const quarters = [
    { q: 'Q1 2026', d: 'Pelancaran Beta\n300 PKS pertama', c: violet },
    { q: 'Q2 2026', d: 'Integrasi e-Invois\n& DuitNow QR', c: skyOr('#0284C7') },
    { q: 'Q3 2026', d: '2,500 pelanggan\n& rakan bank', c: '#0D9488' },
    { q: 'Q4 2026', d: 'Ekspansi Singapura\n& Indonesia', c: '#F97316' },
  ];
  const s6Els = [
    makeText({ id: `b3s6-hdr-${stamp}`, name: 'Tajuk Roadmap', xPct: 5, yPct: 7, wPct: 90, hPct: 8, text: 'Pelan Hala Tuju 4 Suku & Ajakan Pelabur', textColor: '#FFFFFF', fontSizePt: 22, bold: true }),
  ];
  quarters.forEach((it, i) => {
    const x = 5 + i * 23;
    s6Els.push(
      makeShape({ id: `b3s6-bn-${i}-${stamp}`, name: `Banner ${it.q}`, shapeType: 'banner', xPct: x, yPct: 22, wPct: 21, hPct: 12, fillColor: it.c, zIndex: 16 }),
      makeText({ id: `b3s6-qt-${i}-${stamp}`, name: `Teks ${it.q}`, xPct: x, yPct: 22, wPct: 21, hPct: 12, text: it.q, textColor: '#FFFFFF', fontSizePt: 12.5, bold: true, textAlign: 'center' }),
      makeShape({ id: `b3s6-cd-${i}-${stamp}`, name: `Kad ${it.q}`, shapeType: 'roundRect', borderRadiusPx: 10, xPct: x, yPct: 37, wPct: 21, hPct: 22, fillColor: '#1E293B', borderColor: it.c, borderWidth: 1.5, zIndex: 14 }),
      makeText({ id: `b3s6-ct-${i}-${stamp}`, name: `Huraian ${it.q}`, xPct: x + 1.5, yPct: 40, wPct: 18, hPct: 16, text: it.d, textColor: '#E2E8F0', fontSizePt: 10, bold: true, textAlign: 'center', lineHeight: 1.35 })
    );
  });
  s6Els.push(
    makeShape({ id: `b3s6-cta-${stamp}`, name: 'Kotak CTA Pelabur', shapeType: 'roundRect', borderRadiusPx: 18, xPct: 8, yPct: 67, wPct: 84, hPct: 23, fillColor: lime, zIndex: 18, animConfig: anim('pop', 160) }),
    makeText({ id: `b3s6-ctat-${stamp}`, name: 'Teks CTA Pelabur', xPct: 12, yPct: 70, wPct: 52, hPct: 17, text: 'DANA PUSINGAN SEED: RM1.5 JUTA\n45% Produk · 35% Pertumbuhan · 20% Operasi', textColor: dark, fontSizePt: 16, bold: true, lineHeight: 1.32 }),
    makeShape({ id: `b3s6-btn-${stamp}`, name: 'Butang Hubungi', shapeType: 'roundRect', borderRadiusPx: 20, xPct: 68, yPct: 73, wPct: 20, hPct: 11, fillColor: dark, zIndex: 22 }),
    makeText({ id: `b3s6-btnt-${stamp}`, name: 'Teks Butang', xPct: 68, yPct: 73, wPct: 20, hPct: 11, text: 'JADUALKAN SESI →', textColor: lime, fontSizePt: 10, bold: true, textAlign: 'center' })
  );
  const s6 = makeSlide(6, stamp, 'b3', dark, 'navy', anim('zoom_masuk', 0, 'laju'), 'Banner Q1–Q4 dan kotak ajakan pelabur RM1.5 Juta.', s6Els);

  return wrapDeck(stamp, title, 'Templat 6 Slaid · Startup Pitch Gen-Z · 100% Unik', [s1, s2, s3, s4, s5, s6]);
}

function skyOr(c: string): string {
  return c;
}

// ============================================================================
// TEMPLAT 4: LAPORAN EKSEKUTIF BULANAN / TAHUNAN (Slate-Zamrud Editorial)
// Transisi Profesional: sapu, terapung_masuk, pudar
// ============================================================================
export function buildDeck4Eksekutif(title: string, stamp: number): SavedBentangWork {
  const dark = '#0F172A';
  const emerald = '#059669';
  const mint = '#D1FAE5';
  const amber = '#D97706';

  // S1: Muka Depan Majalah Eksekutif
  const s1 = makeSlide(
    1,
    stamp,
    'b4',
    '#FFFFFF',
    'putih',
    anim('terapung_masuk', 0, 'biasa'),
    'Gaya kulit laporan tahunan minimalis dengan garis tebal atas & metadata bawah.',
    [
      makeShape({ id: `b4s1-top-${stamp}`, name: 'Jalur Atas Tebal', shapeType: 'rect', xPct: 5, yPct: 7, wPct: 90, hPct: 2.2, fillColor: dark, zIndex: 14 }),
      makeShape({ id: `b4s1-acc-${stamp}`, name: 'Blok Zamrud', shapeType: 'rect', xPct: 5, yPct: 7, wPct: 22, hPct: 2.2, fillColor: emerald, zIndex: 15 }),
      makeText({ id: `b4s1-kicker-${stamp}`, name: 'Label Laporan', xPct: 5, yPct: 14, wPct: 60, hPct: 5, text: 'LAPORAN LEMBAGA PENGARAH · SUKU KE-4', textColor: emerald, fontSizePt: 10.5, bold: true, letterSpacingPx: 2 }),
      makeText({ id: `b4s1-title-${stamp}`, name: 'Tajuk Utama', xPct: 5, yPct: 24, wPct: 86, hPct: 30, text: 'Prestasi Kewangan &\nOperasi Tahunan 2026', textColor: dark, fontSizePt: 38, bold: true, lineHeight: 1.12, animConfig: anim('sapu', 80) }),
      makeShape({ id: `b4s1-box-${stamp}`, name: 'Kad Edisi Kanan', shapeType: 'roundRect', borderRadiusPx: 12, xPct: 78, yPct: 14, wPct: 17, hPct: 15, fillColor: emerald, zIndex: 18 }),
      makeText({ id: `b4s1-boxt-${stamp}`, name: 'Teks Edisi', xPct: 78, yPct: 14, wPct: 17, hPct: 15, text: 'Q4\n2026', textColor: '#FFFFFF', fontSizePt: 18, bold: true, textAlign: 'center', lineHeight: 1.1 }),
      makeShape({ id: `b4s1-div-${stamp}`, name: 'Garisan Bawah', shapeType: 'line', xPct: 5, yPct: 72, wPct: 90, hPct: 0.8, borderColor: '#CBD5E1', borderWidth: 1.5, zIndex: 14 }),
      makeText({ id: `b4s1-m1-${stamp}`, name: 'Meta Penyedia', xPct: 5, yPct: 76, wPct: 28, hPct: 10, text: 'DISEDIAKAN OLEH\nPejabat Ketua Kewangan', textColor: dark, fontSizePt: 9.5, bold: true, lineHeight: 1.4 }),
      makeText({ id: `b4s1-m2-${stamp}`, name: 'Meta Status', xPct: 36, yPct: 76, wPct: 28, hPct: 10, text: 'KLASIFIKASI\nSULIT · PENGURUSAN', textColor: amber, fontSizePt: 9.5, bold: true, lineHeight: 1.4 }),
      makeText({ id: `b4s1-m3-${stamp}`, name: 'Meta Tarikh', xPct: 67, yPct: 76, wPct: 28, hPct: 10, text: 'TARIKH BENTANG\nDisember 2026', textColor: dark, fontSizePt: 9.5, bold: true, lineHeight: 1.4 }),
    ]
  );

  // S2: Ringkasan Eksekutif (Petikan + 2x2 Tile)
  const tiles = [
    { h: 'Hasil Keseluruhan', v: 'RM12.4J', d: '+18.4% YoY', c: emerald },
    { h: 'Margin Operasi', v: '26.8%', d: '+2.3 mata peratus', c: dark },
    { h: 'Kos Per Unit', v: '-6.2%', d: 'Penjimatan automasi', c: '#0284C7' },
    { h: 'Pematuhan SLA', v: '98.1%', d: 'Melebihi sasaran 95%', c: amber },
  ];
  const s2Els = [
    makeText({ id: `b4s2-hdr-${stamp}`, name: 'Tajuk Ringkasan', xPct: 5, yPct: 7, wPct: 90, hPct: 8, text: 'Ringkasan Eksekutif Pengurusan', textColor: dark, fontSizePt: 22, bold: true }),
    makeShape({ id: `b4s2-qbar-${stamp}`, name: 'Bar Petikan', shapeType: 'rect', xPct: 5, yPct: 19, wPct: 1.2, hPct: 64, fillColor: emerald, zIndex: 14 }),
    makeText({ id: `b4s2-qt-${stamp}`, name: 'Petikan Eksekutif', xPct: 8, yPct: 22, wPct: 33, hPct: 56, text: 'Tahun 2026 mencatatkan pertumbuhan hasil tertinggi dalam 5 tahun terakhir.\n\nDisiplin kawalan kos dan automasi operasi telah mengurangkan masa pemprosesan pesanan sebanyak 41% tanpa menambah tenaga kerja tetap.', textColor: '#334155', fontSizePt: 12.5, italic: true, lineHeight: 1.5 }),
  ];
  tiles.forEach((t, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 46 + col * 25.5;
    const y = 20 + row * 33;
    s2Els.push(
      makeShape({ id: `b4s2-t-${i}-${stamp}`, name: `Kad ${t.h}`, shapeType: 'roundRect', borderRadiusPx: 12, xPct: x, yPct: y, wPct: 23, hPct: 28, fillColor: '#F8FAFC', borderColor: '#CBD5E1', borderWidth: 1.5, zIndex: 14 }),
      makeShape({ id: `b4s2-ts-${i}-${stamp}`, name: `Garis ${t.h}`, shapeType: 'rect', xPct: x, yPct: y, wPct: 23, hPct: 2.2, fillColor: t.c, zIndex: 16 }),
      makeText({ id: `b4s2-th-${i}-${stamp}`, name: `Header ${t.h}`, xPct: x + 2, yPct: y + 4.5, wPct: 19, hPct: 6, text: t.h, textColor: '#475569', fontSizePt: 9, bold: true }),
      makeText({ id: `b4s2-tv-${i}-${stamp}`, name: `Nilai ${t.v}`, xPct: x + 2, yPct: y + 11, wPct: 19, hPct: 10, text: t.v, textColor: t.c, fontSizePt: 22, bold: true }),
      makeText({ id: `b4s2-td-${i}-${stamp}`, name: `Delta ${t.d}`, xPct: x + 2, yPct: y + 21, wPct: 19, hPct: 5, text: t.d, textColor: emerald, fontSizePt: 8.5, bold: true })
    );
  });
  const s2 = makeSlide(2, stamp, 'b4', '#FFFFFF', 'putih', anim('pudar', 0, 'biasa'), 'Petikan eksekutif di kiri dan 4 kad KPI 2×2 di kanan.', s2Els);

  // S3: Carta Prestasi Jualan 6 Bulan (Natf Bar Chart)
  const months = [
    { m: 'JAN', v: 42, lbl: 'RM1.4J' },
    { m: 'FEB', v: 55, lbl: 'RM1.8J' },
    { m: 'MAC', v: 64, lbl: 'RM2.0J' },
    { m: 'APR', v: 58, lbl: 'RM1.9J' },
    { m: 'MEI', v: 78, lbl: 'RM2.5J' },
    { m: 'JUN', v: 92, lbl: 'RM2.8J' },
  ];
  const s3Els = [
    makeText({ id: `b4s3-hdr-${stamp}`, name: 'Tajuk Carta', xPct: 5, yPct: 7, wPct: 72, hPct: 8, text: 'Trend Hasil Jualan & Operasi (Jan – Jun)', textColor: dark, fontSizePt: 21, bold: true }),
    makeShape({ id: `b4s3-pill-${stamp}`, name: 'Lencana Trend', shapeType: 'roundRect', borderRadiusPx: 14, xPct: 77, yPct: 7.5, wPct: 18, hPct: 7.5, fillColor: mint, zIndex: 18 }),
    makeText({ id: `b4s3-pillt-${stamp}`, name: 'Teks Trend', xPct: 77, yPct: 7.5, wPct: 18, hPct: 7.5, text: '▲ +100% Pertumbuhan', textColor: emerald, fontSizePt: 9, bold: true, textAlign: 'center' }),
    makeShape({ id: `b4s3-base-${stamp}`, name: 'Paksi Mendatar', shapeType: 'line', xPct: 8, yPct: 80, wPct: 84, hPct: 1, borderColor: dark, borderWidth: 2, zIndex: 12 }),
  ];
  months.forEach((b, i) => {
    const barH = (b.v / 100) * 52;
    const x = 10 + i * 13.5;
    s3Els.push(
      makeShape({ id: `b4s3-bar-${i}-${stamp}`, name: `Bar ${b.m}`, shapeType: 'roundRect', borderRadiusPx: 6, xPct: x, yPct: 80 - barH, wPct: 9.5, hPct: barH, fillColor: i === 5 ? emerald : i >= 4 ? '#10B981' : '#334155', zIndex: 16, animConfig: anim('naik', i * 60) }),
      makeText({ id: `b4s3-val-${i}-${stamp}`, name: `Nilai ${b.m}`, xPct: x - 1, yPct: 73 - barH, wPct: 11.5, hPct: 6, text: b.lbl, textColor: dark, fontSizePt: 9, bold: true, textAlign: 'center' }),
      makeText({ id: `b4s3-ml-${i}-${stamp}`, name: `Bulan ${b.m}`, xPct: x, yPct: 82, wPct: 9.5, hPct: 6, text: b.m, textColor: '#475569', fontSizePt: 9.5, bold: true, textAlign: 'center' })
    );
  });
  const s3 = makeSlide(3, stamp, 'b4', '#F8FAFC', 'putih', anim('sapu', 0, 'biasa'), 'Carta bar 6 bulan dibina daripada bentuk natif individu.', s3Els);

  // S4: Perbandingan KPI Suku Tahunan (2-Lajur + Jadual)
  const s4 = makeSlide(
    4,
    stamp,
    'b4',
    '#FFFFFF',
    'putih',
    anim('belah', 0, 'biasa'),
    'Perbandingan Separuh Pertama (H1) vs Separuh Kedua (H2) dengan jadual native.',
    [
      makeText({ id: `b4s4-hdr-${stamp}`, name: 'Tajuk Banding', xPct: 5, yPct: 7, wPct: 90, hPct: 8, text: 'Perbandingan KPI: Suku 1–2 vs Suku 3–4', textColor: dark, fontSizePt: 21, bold: true }),
      makeShape({ id: `b4s4-h1-${stamp}`, name: 'Pil H1', shapeType: 'roundRect', borderRadiusPx: 10, xPct: 5, yPct: 19, wPct: 43, hPct: 16, fillColor: '#F1F5F9', borderColor: '#94A3B8', borderWidth: 1.5, zIndex: 14 }),
      makeText({ id: `b4s4-h1t-${stamp}`, name: 'Teks H1', xPct: 8, yPct: 21, wPct: 37, hPct: 12, text: 'SEPARUH PERTAMA (H1)\nHasil RM5.6J · Margin 23.1% · 1,420 Pesanan', textColor: dark, fontSizePt: 10.5, bold: true, lineHeight: 1.35 }),
      makeShape({ id: `b4s4-h2-${stamp}`, name: 'Pil H2', shapeType: 'roundRect', borderRadiusPx: 10, xPct: 52, yPct: 19, wPct: 43, hPct: 16, fillColor: mint, borderColor: emerald, borderWidth: 2, zIndex: 14 }),
      makeText({ id: `b4s4-h2t-${stamp}`, name: 'Teks H2', xPct: 55, yPct: 21, wPct: 37, hPct: 12, text: 'SEPARUH KEDUA (H2) ▲ +21%\nHasil RM6.8J · Margin 26.8% · 1,890 Pesanan', textColor: '#065F46', fontSizePt: 10.5, bold: true, lineHeight: 1.35 }),
    ],
    {
      tableData: [
        ['Indikator KPI', 'Suku 1–2', 'Suku 3–4', 'Perubahan'],
        ['Jumlah Hasil', 'RM5.6 Juta', 'RM6.8 Juta', '+21.4%'],
        ['Masa Penghantaran', '3.8 Hari', '2.4 Hari', '-36.8%'],
        ['Kadar Aduan', '4.2%', '1.7%', '-2.5 mata'],
        ['Skor NPS Klien', '71 / 100', '86 / 100', '+15 mata'],
      ],
      tablePosX: 5,
      tablePosY: 42,
      tableWidthPct: 90,
      tableCellColors: { '0-0': mint, '0-1': mint, '0-2': mint, '0-3': mint },
    }
  );

  // S5: Isu Utama & Matriks Risiko 3×3
  const riskColors = [
    ['#FDE047', '#FB923C', '#EF4444'],
    ['#86EFAC', '#FDE047', '#FB923C'],
    ['#4ADE80', '#86EFAC', '#FDE047'],
  ];
  const s5Els = [
    makeText({ id: `b4s5-hdr-${stamp}`, name: 'Tajuk Risiko', xPct: 5, yPct: 7, wPct: 90, hPct: 8, text: 'Isu Utama & Matriks Penilaian Risiko', textColor: dark, fontSizePt: 21, bold: true }),
    makeText({ id: `b4s5-yl-${stamp}`, name: 'Label Impak', xPct: 4, yPct: 24, wPct: 8, hPct: 44, text: 'I\nM\nP\nA\nK', textColor: '#475569', fontSizePt: 10, bold: true, textAlign: 'center', lineHeight: 1.6 }),
    makeText({ id: `b4s5-xl-${stamp}`, name: 'Label Kebarangkalian', xPct: 14, yPct: 78, wPct: 33, hPct: 6, text: 'KEBARANGKALIAN  →', textColor: '#475569', fontSizePt: 9.5, bold: true, textAlign: 'center' }),
  ];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const label = r === 0 && c === 2 ? 'R1' : r === 1 && c === 1 ? 'R2' : r === 1 && c === 2 ? 'R3' : '';
      s5Els.push(
        makeShape({ id: `b4s5-cell-${r}${c}-${stamp}`, name: `Sel Risiko ${r}${c}`, shapeType: 'rect', xPct: 13 + c * 11, yPct: 22 + r * 18, wPct: 10.2, hPct: 16.5, fillColor: riskColors[r][c], borderColor: '#FFFFFF', borderWidth: 1.5, zIndex: 14 }),
        ...(label
          ? [makeText({ id: `b4s5-lbl-${r}${c}-${stamp}`, name: `Tanda ${label}`, xPct: 13 + c * 11, yPct: 22 + r * 18, wPct: 10.2, hPct: 16.5, text: label, textColor: dark, fontSizePt: 13, bold: true, textAlign: 'center' })]
          : [])
      );
    }
  }
  const risks = [
    ['R1 · TINGGI', 'Kelewatan bekalan bahan mentah import — perlu 2 pembekal sandaran.', '#FEE2E2', '#DC2626'],
    ['R2 · SEDERHANA', 'Kekurangan juruteknik mahir Q1 — program latihan intensif dilancar.', '#FEF3C7', '#D97706'],
    ['R3 · TINGGI', 'Turun naik kadar pertukaran asing — kontrak lindung nilai 60%.', '#FFEDD5', '#EA580C'],
  ];
  risks.forEach(([tag, txt, bg, bd], i) => {
    s5Els.push(
      makeShape({ id: `b4s5-rk-${i}-${stamp}`, name: `Mitigasi ${tag}`, shapeType: 'roundRect', borderRadiusPx: 10, xPct: 50, yPct: 22 + i * 20, wPct: 45, hPct: 16, fillColor: bg, borderColor: bd, borderWidth: 1.5, zIndex: 14 }),
      makeText({ id: `b4s5-rkt-${i}-${stamp}`, name: `Teks ${tag}`, xPct: 53, yPct: 24 + i * 20, wPct: 39, hPct: 12, text: `${tag}\n${txt}`, textColor: dark, fontSizePt: 9.8, bold: true, lineHeight: 1.3 })
    );
  });
  const s5 = makeSlide(5, stamp, 'b4', '#F8FAFC', 'putih', anim('pudar', 0, 'biasa'), 'Matriks risiko 3×3 berwarna natif dengan 3 kad pelan mitigasi.', s5Els);

  // S6: Pelan Tindakan & Keputusan Pengurusan
  const actions = [
    ['✓', 'Luluskan bajet automasi gudang RM1.2 Juta', 'CFO · Jan 2027'],
    ['✓', 'Lantik 2 pembekal tempatan alternatif', 'Perolehan · Feb 2027'],
    ['○', 'Mulakan fasa eksport pasaran Singapura', 'CEO · Q2 2027'],
  ];
  const s6Els = [
    makeShape({ id: `b4s6-side-${stamp}`, name: 'Panel Kelulusan Kanan', shapeType: 'rect', xPct: 68, yPct: 0, wPct: 32, hPct: 100, fillColor: dark, zIndex: 10 }),
    makeText({ id: `b4s6-hdr-${stamp}`, name: 'Tajuk Tindakan', xPct: 5, yPct: 8, wPct: 58, hPct: 9, text: 'Pelan Tindakan & Keputusan Pengurusan', textColor: dark, fontSizePt: 20, bold: true }),
    makeShape({ id: `b4s6-stamp-${stamp}`, name: 'Cop Kelulusan', shapeType: 'ellipse', xPct: 75, yPct: 22, wPct: 18, hPct: 31, fillColor: 'transparent', borderColor: '#34D399', borderWidth: 3.5, borderDash: 'dashed', zIndex: 16 }),
    makeText({ id: `b4s6-stampt-${stamp}`, name: 'Teks Cop', xPct: 75, yPct: 28, wPct: 18, hPct: 18, text: 'DILULUSKAN\nLEMBAGA\nDIS 2026', textColor: '#34D399', fontSizePt: 11, bold: true, textAlign: 'center', lineHeight: 1.25 }),
    makeText({ id: `b4s6-stf-${stamp}`, name: 'Footer Kelulusan', xPct: 72, yPct: 64, wPct: 24, hPct: 18, text: 'Mesyuarat Pengurusan\nBil. 12/2026\n\ncfo@syarikat.my', textColor: '#CBD5E1', fontSizePt: 10, textAlign: 'center', lineHeight: 1.4 }),
  ];
  actions.forEach(([ck, desc, owner], i) => {
    s6Els.push(
      makeShape({ id: `b4s6-a-${i}-${stamp}`, name: `Baris Tindakan ${i + 1}`, shapeType: 'roundRect', borderRadiusPx: 10, xPct: 5, yPct: 24 + i * 21, wPct: 58, hPct: 16, fillColor: '#FFFFFF', borderColor: i < 2 ? emerald : '#CBD5E1', borderWidth: 1.5, zIndex: 14 }),
      makeShape({ id: `b4s6-ck-${i}-${stamp}`, name: `Bulatan Status ${i + 1}`, shapeType: 'ellipse', xPct: 7.5, yPct: 27.5 + i * 21, wPct: 5.2, hPct: 9.2, fillColor: i < 2 ? emerald : '#E2E8F0', zIndex: 18 }),
      makeText({ id: `b4s6-ckt-${i}-${stamp}`, name: `Tanda ${i + 1}`, xPct: 7.5, yPct: 27.5 + i * 21, wPct: 5.2, hPct: 9.2, text: ck, textColor: i < 2 ? '#FFFFFF' : dark, fontSizePt: 12, bold: true, textAlign: 'center' }),
      makeText({ id: `b4s6-at-${i}-${stamp}`, name: `Teks Tindakan ${i + 1}`, xPct: 14.5, yPct: 26 + i * 21, wPct: 46, hPct: 12, text: `${desc}\n${owner}`, textColor: dark, fontSizePt: 10.5, bold: true, lineHeight: 1.3 })
    );
  });
  const s6 = makeSlide(6, stamp, 'b4', '#F8FAFC', 'putih', anim('terapung_masuk', 0, 'biasa'), 'Senarai keputusan tindakan dengan cop kelulusan putus-putus di kanan.', s6Els);

  return wrapDeck(stamp, title, 'Templat 6 Slaid · Laporan Eksekutif Editorial · 100% Unik', [s1, s2, s3, s4, s5, s6]);
}

// ============================================================================
// TEMPLAT 5: MODUL LATIHAN PEMBELAJARAN (Edu-Kreatif Ceria & Interaktif)
// Transisi Ceria: pop, lantun_masuk, roda, terbang_masuk
// ============================================================================
export function buildDeck5Latihan(title: string, stamp: number): SavedBentangWork {
  const indigo = '#3730A3';
  const coral = '#FB7185';
  const teal = '#0D9488';
  const yellow = '#FACC15';

  // S1: Kulit Buku Teks Moden dengan Blok Geometrik Kanan
  const s1 = makeSlide(
    1,
    stamp,
    'b5',
    '#FFFDF9',
    'putih',
    anim('lantun_masuk', 0, 'biasa'),
    'Kulit modul pembelajaran ceria dengan susunan blok geometrik bermain di kanan.',
    [
      makeShape({ id: `b5s1-blk1-${stamp}`, name: 'Blok Indigo', shapeType: 'roundRect', borderRadiusPx: 20, xPct: 60, yPct: 12, wPct: 34, hPct: 34, fillColor: indigo, zIndex: 12, animConfig: anim('pop', 80) }),
      makeShape({ id: `b5s1-blk2-${stamp}`, name: 'Bulatan Kuning', shapeType: 'ellipse', xPct: 58, yPct: 50, wPct: 18, hPct: 32, fillColor: yellow, zIndex: 14, animConfig: anim('pop', 140) }),
      makeShape({ id: `b5s1-blk3-${stamp}`, name: 'Berlian Coral', shapeType: 'diamond', xPct: 77, yPct: 50, wPct: 18, hPct: 34, fillColor: coral, zIndex: 16, animConfig: anim('roda', 180) }),
      makeText({ id: `b5s1-num-${stamp}`, name: 'Nombor Modul', xPct: 63, yPct: 20, wPct: 28, hPct: 18, text: 'MODUL\n01', textColor: yellow, fontSizePt: 26, bold: true, textAlign: 'center', lineHeight: 1.05 }),
      makeShape({ id: `b5s1-pill-${stamp}`, name: 'Pil Kategori', shapeType: 'roundRect', borderRadiusPx: 14, xPct: 6, yPct: 18, wPct: 26, hPct: 7, fillColor: teal, zIndex: 18 }),
      makeText({ id: `b5s1-pillt-${stamp}`, name: 'Teks Kategori', xPct: 6, yPct: 18, wPct: 26, hPct: 7, text: 'BENGKEL INTERAKTIF', textColor: '#FFFFFF', fontSizePt: 9, bold: true, textAlign: 'center' }),
      makeText({ id: `b5s1-title-${stamp}`, name: 'Tajuk Modul', xPct: 6, yPct: 29, wPct: 48, hPct: 28, text: title, textColor: indigo, fontSizePt: 28, bold: true, lineHeight: 1.18 }),
      makeText({ id: `b5s1-sub-${stamp}`, name: 'Objektif Ringkas', xPct: 6, yPct: 62, wPct: 46, hPct: 12, text: 'Panduan langkah demi langkah lengkap dengan infografik, kuiz interaktif dan kajian kes amali.', textColor: '#475569', fontSizePt: 11.5, lineHeight: 1.4 }),
      makeText({ id: `b5s1-dur-${stamp}`, name: 'Tempoh Sesi', xPct: 6, yPct: 80, wPct: 40, hPct: 6, text: '⏱ Tempoh: 90 Minit  ·  Tahap: Asas hingga Pertengahan', textColor: coral, fontSizePt: 10, bold: true }),
    ]
  );

  // S2: Objektif Pembelajaran (3 Kad Papan Tulis)
  const objs = [
    ['🎯', 'Memahami Konsep Teras', 'Mengenal pasti prinsip asas dan istilah utama dengan tepat.', indigo],
    ['🛠️', 'Menguasai Kemahiran Amali', 'Mengaplikasikan alat dan teknik dalam situasi kerja sebenar.', teal],
    ['💡', 'Menilai & Menambah Baik', 'Menyelesaikan masalah secara kreatif melalui perbincangan kumpulan.', coral],
  ];
  const s2Els = [
    makeText({ id: `b5s2-hdr-${stamp}`, name: 'Tajuk Objektif', xPct: 5, yPct: 8, wPct: 90, hPct: 9, text: 'Di Akhir Modul Ini, Anda Akan Dapat:', textColor: indigo, fontSizePt: 22, bold: true, textAlign: 'center' }),
  ];
  objs.forEach(([ico, h, d, c], i) => {
    const x = 6 + i * 30.5;
    s2Els.push(
      makeShape({ id: `b5s2-c-${i}-${stamp}`, name: `Kad Objektif ${i + 1}`, shapeType: 'roundRect', borderRadiusPx: 16, xPct: x, yPct: 24, wPct: 27, hPct: 62, fillColor: '#FFFFFF', borderColor: c, borderWidth: 2.5, zIndex: 14, animConfig: anim('lantun_masuk', i * 90) }),
      makeShape({ id: `b5s2-ci-${i}-${stamp}`, name: `Bulatan Ikon ${i + 1}`, shapeType: 'ellipse', xPct: x + 9, yPct: 30, wPct: 9, hPct: 16, fillColor: c, zIndex: 18 }),
      makeText({ id: `b5s2-it-${i}-${stamp}`, name: `Ikon ${i + 1}`, xPct: x + 9, yPct: 30, wPct: 9, hPct: 16, text: ico, fontSizePt: 18, textAlign: 'center' }),
      makeText({ id: `b5s2-h-${i}-${stamp}`, name: `Tajuk ${i + 1}`, xPct: x + 2.5, yPct: 50, wPct: 22, hPct: 13, text: h, textColor: indigo, fontSizePt: 12.5, bold: true, textAlign: 'center', lineHeight: 1.25 }),
      makeText({ id: `b5s2-d-${i}-${stamp}`, name: `Huraian ${i + 1}`, xPct: x + 2.5, yPct: 64, wPct: 22, hPct: 16, text: d, textColor: '#475569', fontSizePt: 9.8, textAlign: 'center', lineHeight: 1.35 })
    );
  });
  const s2 = makeSlide(2, stamp, 'b5', '#EEF2FF', 'putih', anim('pop', 0, 'biasa'), 'Tiga kad objektif pembelajaran menegak dengan bulatan ikon berwarna.', s2Els);

  // S3: Infografik 3 Langkah (Tangga Menaik)
  const steps = [
    { n: '01', t: 'KENAL PASTI', d: 'Kumpul isu sebenar dan tetapkan matlamat jelas.', y: 58, h: 32, c: teal },
    { n: '02', t: 'RANCANG & UJI', d: 'Bina prototaip ringkas dan kumpul maklum balas.', y: 40, h: 50, c: indigo },
    { n: '03', t: 'LAKSANA & UKUR', d: 'Nilai impak hasil kerja dan berkongsi amalan terbaik.', y: 22, h: 68, c: coral },
  ];
  const s3Els = [
    makeText({ id: `b5s3-hdr-${stamp}`, name: 'Tajuk Tangga', xPct: 5, yPct: 7, wPct: 90, hPct: 8, text: 'Infografik 3 Langkah Pembelajaran Aktif', textColor: indigo, fontSizePt: 22, bold: true }),
  ];
  steps.forEach((st, i) => {
    const x = 8 + i * 29;
    s3Els.push(
      makeShape({ id: `b5s3-st-${i}-${stamp}`, name: `Tangga ${st.n}`, shapeType: 'roundRect', borderRadiusPx: 14, xPct: x, yPct: st.y, wPct: 25, hPct: st.h, fillColor: st.c, zIndex: 14, animConfig: anim('naik', i * 100) }),
      makeText({ id: `b5s3-sn-${i}-${stamp}`, name: `Nombor ${st.n}`, xPct: x + 2, yPct: st.y + 4, wPct: 21, hPct: 10, text: st.n, textColor: yellow, fontSizePt: 24, bold: true }),
      makeText({ id: `b5s3-stt-${i}-${stamp}`, name: `Tajuk ${st.n}`, xPct: x + 2, yPct: st.y + 13, wPct: 21, hPct: 7, text: st.t, textColor: '#FFFFFF', fontSizePt: 11, bold: true }),
      makeText({ id: `b5s3-sd-${i}-${stamp}`, name: `Huraian ${st.n}`, xPct: x + 2, yPct: st.y + 20, wPct: 21, hPct: 11, text: st.d, textColor: '#F8FAFC', fontSizePt: 9.2, lineHeight: 1.3 })
    );
  });
  const s3 = makeSlide(3, stamp, 'b5', '#FFFDF9', 'putih', anim('terbang_masuk', 0, 'biasa', 'bawah'), 'Tangga infografik menaik 01 → 02 → 03.', s3Els);

  // S4: Kuiz Interaktif (Soalan Besar + 4 Pilihan A/B/C/D)
  const opts = [
    ['A', 'Mula terus tanpa menetapkan matlamat jelas', '#FFFFFF'],
    ['B', 'Kenal pasti masalah & uji penyelesaian secara berfasa', '#DCFCE7'],
    ['C', 'Abaikan maklum balas peserta selepas bengkel', '#FFFFFF'],
    ['D', 'Ulang proses lama tanpa sebarang semakan', '#FFFFFF'],
  ];
  const s4Els = [
    makeShape({ id: `b5s4-q-${stamp}`, name: 'Bulatan Tanda Soal', shapeType: 'ellipse', xPct: 5, yPct: 12, wPct: 13, hPct: 23, fillColor: yellow, zIndex: 16, animConfig: anim('roda', 60) }),
    makeText({ id: `b5s4-qt-${stamp}`, name: 'Tanda Soal', xPct: 5, yPct: 12, wPct: 13, hPct: 23, text: '?', textColor: indigo, fontSizePt: 40, bold: true, textAlign: 'center' }),
    makeShape({ id: `b5s4-qb-${stamp}`, name: 'Kotak Soalan', shapeType: 'callout', xPct: 21, yPct: 11, wPct: 73, hPct: 25, fillColor: indigo, zIndex: 14 }),
    makeText({ id: `b5s4-qbt-${stamp}`, name: 'Teks Soalan', xPct: 25, yPct: 15, wPct: 65, hPct: 17, text: 'KUIZ PANTAS: Manakah langkah PALING TEPAT untuk memulakan projek penambahbaikan bersama pasukan?', textColor: '#FFFFFF', fontSizePt: 14, bold: true, lineHeight: 1.35 }),
  ];
  opts.forEach(([key, lbl, bg], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 6 + col * 46;
    const y = 44 + row * 22;
    s4Els.push(
      makeShape({ id: `b5s4-o-${i}-${stamp}`, name: `Pilihan ${key}`, shapeType: 'roundRect', borderRadiusPx: 12, xPct: x, yPct: y, wPct: 42, hPct: 16.5, fillColor: bg, borderColor: i === 1 ? teal : '#CBD5E1', borderWidth: i === 1 ? 2.5 : 1.5, zIndex: 14 }),
      makeShape({ id: `b5s4-ok-${i}-${stamp}`, name: `Huruf ${key}`, shapeType: 'ellipse', xPct: x + 2, yPct: y + 3.2, wPct: 5.8, hPct: 10, fillColor: i === 1 ? teal : indigo, zIndex: 18 }),
      makeText({ id: `b5s4-okt-${i}-${stamp}`, name: `Teks ${key}`, xPct: x + 2, yPct: y + 3.2, wPct: 5.8, hPct: 10, text: key, textColor: '#FFFFFF', fontSizePt: 11, bold: true, textAlign: 'center' }),
      makeText({ id: `b5s4-ot-${i}-${stamp}`, name: `Jawapan ${key}`, xPct: x + 9.5, yPct: y + 2.5, wPct: 30, hPct: 11.5, text: lbl, textColor: '#0F172A', fontSizePt: 10, bold: i === 1 })
    );
  });
  const s4 = makeSlide(4, stamp, 'b5', '#F8FAFC', 'putih', anim('pop', 0, 'laju'), 'Kuiz interaktif dengan pilihan B disorot hijau.', s4Els);

  // S5: Kajian Kes (2-Lajur Cabaran vs Penyelesaian)
  const s5 = makeSlide(
    5,
    stamp,
    'b5',
    '#FFFFFF',
    'putih',
    anim('belah', 0, 'biasa'),
    'Perbandingan 2 lajur kajian kes: Cabaran (coral) berbanding Penyelesaian (teal).',
    [
      makeText({ id: `b5s5-hdr-${stamp}`, name: 'Tajuk Kajian Kes', xPct: 5, yPct: 7, wPct: 90, hPct: 8, text: 'Kajian Kes: Meningkatkan Kecekapan Unit Khidmat', textColor: indigo, fontSizePt: 20, bold: true }),
      makeShape({ id: `b5s5-l-${stamp}`, name: 'Lajur Cabaran', shapeType: 'roundRect', borderRadiusPx: 14, xPct: 5, yPct: 20, wPct: 43, hPct: 50, fillColor: '#FFF1F2', borderColor: coral, borderWidth: 2, zIndex: 14 }),
      makeText({ id: `b5s5-lt-${stamp}`, name: 'Teks Cabaran', xPct: 9, yPct: 25, wPct: 35, hPct: 40, text: '⚠ CABARAN ASAL\n\n• Masa menunggu purata 42 minit.\n• Borang kertas kerap tercicir.\n• Tiada rekod status digital.', textColor: '#881337', fontSizePt: 11.5, bold: true, lineHeight: 1.5 }),
      makeShape({ id: `b5s5-r-${stamp}`, name: 'Lajur Penyelesaian', shapeType: 'roundRect', borderRadiusPx: 14, xPct: 52, yPct: 20, wPct: 43, hPct: 50, fillColor: '#F0FDFA', borderColor: teal, borderWidth: 2, zIndex: 14 }),
      makeText({ id: `b5s5-rt-${stamp}`, name: 'Teks Penyelesaian', xPct: 56, yPct: 25, wPct: 35, hPct: 40, text: '✓ PENYELESAIAN BARU\n\n• Borang digital QR sepantas 2 minit.\n• Notifikasi giliran automatik.\n• Masa menunggu turun ke 14 minit!', textColor: '#115E59', fontSizePt: 11.5, bold: true, lineHeight: 1.5 }),
      makeShape({ id: `b5s5-bot-${stamp}`, name: 'Reben Pengajaran', shapeType: 'banner', xPct: 12, yPct: 76, wPct: 76, hPct: 13, fillColor: indigo, zIndex: 16 }),
      makeText({ id: `b5s5-bott-${stamp}`, name: 'Teks Pengajaran', xPct: 15, yPct: 76, wPct: 70, hPct: 13, text: 'PENGAJARAN UTAMA: Perubahan kecil berpandukan data menghasilkan impak besar (+67% kelajuan).', textColor: yellow, fontSizePt: 10.5, bold: true, textAlign: 'center' }),
    ]
  );

  // S6: Rumusan Poin & Tugasan Penutup
  const s6 = makeSlide(
    6,
    stamp,
    'b5',
    indigo,
    'navy',
    anim('lantun_masuk', 0, 'biasa'),
    'Tiga lencana rumusan utama dan kotak tugasan amali minggu ini.',
    [
      makeText({ id: `b5s6-hdr-${stamp}`, name: 'Tajuk Rumusan', xPct: 6, yPct: 10, wPct: 88, hPct: 9, text: 'Rumusan & Tugasan Minggu Ini', textColor: yellow, fontSizePt: 25, bold: true, textAlign: 'center' }),
      makeShape({ id: `b5s6-p1-${stamp}`, name: 'Poin 1', shapeType: 'roundRect', borderRadiusPx: 14, xPct: 6, yPct: 25, wPct: 27, hPct: 26, fillColor: '#4338CA', borderColor: yellow, borderWidth: 1.5, zIndex: 14 }),
      makeText({ id: `b5s6-p1t-${stamp}`, name: 'Teks Poin 1', xPct: 8, yPct: 29, wPct: 23, hPct: 18, text: '1. FOKUS MASALAH\nJangan terus memilih alat tanpa memahami keperluan pengguna.', textColor: '#FFFFFF', fontSizePt: 10, bold: true, textAlign: 'center', lineHeight: 1.35 }),
      makeShape({ id: `b5s6-p2-${stamp}`, name: 'Poin 2', shapeType: 'roundRect', borderRadiusPx: 14, xPct: 36.5, yPct: 25, wPct: 27, hPct: 26, fillColor: '#4338CA', borderColor: '#5EEAD4', borderWidth: 1.5, zIndex: 14 }),
      makeText({ id: `b5s6-p2t-${stamp}`, name: 'Teks Poin 2', xPct: 38.5, yPct: 29, wPct: 23, hPct: 18, text: '2. UJI CEPAT\nPrototaip ringkas menjimatkan masa dan mengurangkan risiko.', textColor: '#FFFFFF', fontSizePt: 10, bold: true, textAlign: 'center', lineHeight: 1.35 }),
      makeShape({ id: `b5s6-p3-${stamp}`, name: 'Poin 3', shapeType: 'roundRect', borderRadiusPx: 14, xPct: 67, yPct: 25, wPct: 27, hPct: 26, fillColor: '#4338CA', borderColor: coral, borderWidth: 1.5, zIndex: 14 }),
      makeText({ id: `b5s6-p3t-${stamp}`, name: 'Teks Poin 3', xPct: 69, yPct: 29, wPct: 23, hPct: 18, text: '3. UKUR HASIL\nKejayaan dibuktikan melalui metrik jelas dan maklum balas.', textColor: '#FFFFFF', fontSizePt: 10, bold: true, textAlign: 'center', lineHeight: 1.35 }),
      makeShape({ id: `b5s6-hw-${stamp}`, name: 'Kotak Tugasan', shapeType: 'roundRect', borderRadiusPx: 16, xPct: 12, yPct: 60, wPct: 76, hPct: 24, fillColor: yellow, zIndex: 18 }),
      makeText({ id: `b5s6-hwt-${stamp}`, name: 'Teks Tugasan', xPct: 16, yPct: 64, wPct: 68, hPct: 16, text: '📝 TUGASAN AMALI: Kenal pasti 1 proses harian di unit anda dan cadangkan pelan digitalisasi ringkas sebelum Jumaat ini. Ada soalan? Jom bincang!', textColor: indigo, fontSizePt: 11.5, bold: true, textAlign: 'center', lineHeight: 1.4 }),
    ]
  );

  return wrapDeck(stamp, title, 'Templat 6 Slaid · Edu-Kreatif & Kuiz Interaktif · 100% Unik', [s1, s2, s3, s4, s5, s6]);
}
