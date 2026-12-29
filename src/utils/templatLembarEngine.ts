import {
  CellFormatting,
  DEFAULT_LEMBAR_MARGINS,
  LembarAttachedImage,
  LembarMergedCell,
  SavedLembarWork,
  SpreadsheetRow,
} from '../types/pejabat';
import { generateVisualGraphic } from './templatGraphicsEngine';
import { buildQmsLembarTemplate, isQmsLembarTemplate } from './templatQmsEngine';

interface LembarRowDef {
  cols: string[];
}

interface LembarTemplateSpec {
  bannerTitle: string;
  kpiLeftLabel: string;
  kpiLeftFormula: string;
  kpiRightLabel: string;
  kpiRightFormula: string;
  headers: string[];
  dataRows: LembarRowDef[];
  totalRow: string[];
  colWidths: Record<string, number>;
  numericCols: number[]; // 0-based indices
  accentBg: string;
}

const COLS_AZ = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

function buildLembarSpec(tmplId: string): LembarTemplateSpec {
  switch (tmplId) {
    case 'lembar-1':
      return {
        bannerTitle: 'BELANJAWAN & BAJET BULANAN PERIBADI / KELUARGA 2026',
        kpiLeftLabel: 'JUMLAH BAJET BULANAN (RM)',
        kpiLeftFormula: '=E16',
        kpiRightLabel: 'BAKI BERSIH DARI PENDAPATAN RM6,500',
        kpiRightFormula: '=6500-E16',
        headers: ['Perkara / Item Perbelanjaan', 'Kategori', 'Kekerapan', 'Kadar Unit (RM)', 'Jumlah (RM)', 'Status Kawalan'],
        dataRows: [
          { cols: ['Ansuran Pembiayaan Rumah (LPPSA/Bank)', 'Kediaman', '1', '1450.00', '=C5*D5', '=IF(E5>1500,"SEMAK","TERKAWAL")'] },
          { cols: ['Bayaran Sewa / Ansuran Kereta Myvi', 'Pengangkutan', '1', '620.00', '=C6*D6', '=IF(E6>800,"TINGGI","TERKAWAL")'] },
          { cols: ['Bil Elektrik (TNB) & Air Selangor', 'Utiliti', '1', '215.50', '=C7*D7', 'TERKAWAL'] },
          { cols: ['Internet Unifi Fiber & Pelan Mudah Alih', 'Komunikasi', '1', '159.00', '=C8*D8', 'TERKAWAL'] },
          { cols: ['Belanja Dapur, Pasar Basah & Barangan Runcit', 'Makanan', '4', '210.00', '=C9*D9', 'TERKAWAL'] },
          { cols: ['Petrol RON95 & Tol Touch n Go (RFID)', 'Pengangkutan', '4', '85.00', '=C10*D10', 'TERKAWAL'] },
          { cols: ['Yuran Taska & Keperluan Pendidikan Anak', 'Pendidikan', '1', '480.00', '=C11*D11', 'TERKAWAL'] },
          { cols: ['Simpanan Tetap ASB & Tabung Haji', 'Simpanan', '1', '650.00', '=C12*D12', 'KEUTAMAAN'] },
          { cols: ['Caruman Takaful Keluarga & Perubatan', 'Perlindungan', '1', '260.00', '=C13*D13', 'TERKAWAL'] },
          { cols: ['Pemberian Bulanan Ibu Bapa Di Kampung', 'Keluarga', '1', '400.00', '=C14*D14', 'TERKAWAL'] },
          { cols: ['Dana Kecemasan & Riadah Keluarga', 'Simpanan', '2', '120.00', '=C15*D15', 'TERKAWAL'] },
        ],
        totalRow: ['JUMLAH KESELURUHAN PERBELANJAAN', 'RUMUSAN', '=SUM(C5:C15)', '=AVERAGE(D5:D15)', '=SUM(E5:E15)', 'BAJET SEIMBANG'],
        colWidths: { A: 265, B: 115, C: 86, D: 112, E: 114, F: 120 },
        numericCols: [2, 3, 4],
        accentBg: '#065F46',
      };

    case 'lembar-2':
      return {
        bannerTitle: 'PENYATA KEWANGAN & ALIRAN TUNAI PERNIAGAAN (CASH FLOW)',
        kpiLeftLabel: 'JUMLAH ALIRAN BERSIH (RM)',
        kpiLeftFormula: '=E16',
        kpiRightLabel: 'PURATA TRANSAKSI (RM)',
        kpiRightFormula: '=AVERAGE(E5:E15)',
        headers: ['Tarikh & Butiran Transaksi', 'Jenis Aliran', 'Tunai Masuk (RM)', 'Tunai Keluar (RM)', 'Aliran Bersih (RM)', 'Rujukan Baucar'],
        dataRows: [
          { cols: ['02 Nov · Jualan Runcit & Pesanan Korporat', 'Masuk', '8450.00', '0.00', '=C5-D5', 'INV-2601'] },
          { cols: ['04 Nov · Pembelian Stok Bahan Mentah', 'Keluar', '0.00', '3120.00', '=C6-D6', 'PO-0812'] },
          { cols: ['06 Nov · Bayaran Kontrak Servis Bulanan', 'Masuk', '5200.00', '0.00', '=C7-D7', 'INV-2604'] },
          { cols: ['08 Nov · Sewa Kedai & Gudang Operasi', 'Keluar', '0.00', '2200.00', '=C8-D8', 'PV-1102'] },
          { cols: ['10 Nov · Bil Utiliti, Elektrik & Internet', 'Keluar', '0.00', '485.00', '=C9-D9', 'PV-1105'] },
          { cols: ['12 Nov · Jualan Platform Atas Talian', 'Masuk', '4680.00', '0.00', '=C10-D10', 'INV-2610'] },
          { cols: ['15 Nov · Kos Penghantaran & Logistik', 'Keluar', '0.00', '690.00', '=C11-D11', 'PV-1111'] },
          { cols: ['18 Nov · Tempahan Khas Pelanggan Kerajaan', 'Masuk', '9300.00', '0.00', '=C12-D12', 'INV-2619'] },
          { cols: ['21 Nov · Gaji Pekerja & Caruman Berkanun', 'Keluar', '0.00', '6400.00', '=C13-D13', 'PAY-1126'] },
          { cols: ['24 Nov · Pemasaran Digital & Iklan Sosial', 'Keluar', '0.00', '850.00', '=C14-D14', 'PV-1118'] },
          { cols: ['28 Nov · Kutipan Invois Tertunggak Okt', 'Masuk', '3900.00', '0.00', '=C15-D15', 'OR-4410'] },
        ],
        totalRow: ['JUMLAH ALIRAN TUNAI BULANAN', 'RUMUSAN', '=SUM(C5:C15)', '=SUM(D5:D15)', '=SUM(E5:E15)', 'LEBIHAN TUNAI'],
        colWidths: { A: 265, B: 96, C: 118, D: 118, E: 122, F: 108 },
        numericCols: [2, 3, 4],
        accentBg: '#047857',
      };

    case 'lembar-3':
      return {
        bannerTitle: 'JADUAL PENGIRAAN GAJI & POTONGAN PEKERJA (PAYROLL)',
        kpiLeftLabel: 'JUMLAH GAJI KASAR (RM)',
        kpiLeftFormula: '=D16',
        kpiRightLabel: 'JUMLAH GAJI BERSIH DIBAYAR (RM)',
        kpiRightFormula: '=F16',
        headers: ['Nama Pekerja & Jawatan', 'Gaji Pokok (RM)', 'Elaun Tetap (RM)', 'Gaji Kasar (RM)', 'KWSP 11% + SOCSO', 'Gaji Bersih (RM)'],
        dataRows: [
          { cols: ['Ahmad Firdaus Kamarudin · Pengurus', '4800.00', '450.00', '=B5+C5', '=ROUND(D5*0.11+29.75,2)', '=D5-E5'] },
          { cols: ['Siti Nurhaliza Omar · Eksekutif Akaun', '3600.00', '300.00', '=B6+C6', '=ROUND(D6*0.11+24.75,2)', '=D6-E6'] },
          { cols: ['Hafizuddin Razak · Pegawai Operasi', '3200.00', '250.00', '=B7+C7', '=ROUND(D7*0.11+22.25,2)', '=D7-E7'] },
          { cols: ['Nurul Ain Zulkifli · Eksekutif HR', '3500.00', '300.00', '=B8+C8', '=ROUND(D8*0.11+23.75,2)', '=D8-E8'] },
          { cols: ['Devandran Kumar · Jurutera Tapak', '4100.00', '400.00', '=B9+C9', '=ROUND(D9*0.11+26.75,2)', '=D9-E9'] },
          { cols: ['Farah Nadia Aziz · Setiausaha', '2800.00', '200.00', '=B10+C10', '=ROUND(D10*0.11+19.75,2)', '=D10-E10'] },
          { cols: ['Danial Hakim Roslan · Penyelia Gudang', '2950.00', '250.00', '=B11+C11', '=ROUND(D11*0.11+20.75,2)', '=D11-E11'] },
          { cols: ['Wong Mei Ling · Pereka Grafik', '3400.00', '250.00', '=B12+C12', '=ROUND(D12*0.11+23.25,2)', '=D12-E12'] },
          { cols: ['Zulfikar Rahman · Juruteknik', '2600.00', '300.00', '=B13+C13', '=ROUND(D13*0.11+18.75,2)', '=D13-E13'] },
          { cols: ['Amirah Syahirah · Kerani Tadbir', '2300.00', '150.00', '=B14+C14', '=ROUND(D14*0.11+16.25,2)', '=D14-E14'] },
          { cols: ['Khairul Anuar · Pemandu Korporat', '2200.00', '350.00', '=B15+C15', '=ROUND(D15*0.11+16.75,2)', '=D15-E15'] },
        ],
        totalRow: ['JUMLAH KESELURUHAN PAYROLL', '=SUM(B5:B15)', '=SUM(C5:C15)', '=SUM(D5:D15)', '=SUM(E5:E15)', '=SUM(F5:F15)'],
        colWidths: { A: 250, B: 108, C: 108, D: 110, E: 122, F: 118 },
        numericCols: [1, 2, 3, 4, 5],
        accentBg: '#0F766E',
      };

    case 'lembar-4':
      return {
        bannerTitle: 'REKOD INVENTORI & PENGAWASAN STOK BARANGAN PEJABAT',
        kpiLeftLabel: 'JUMLAH UNIT STOK SEMASA',
        kpiLeftFormula: '=C16',
        kpiRightLabel: 'NILAI KESELURUHAN STOK (RM)',
        kpiRightFormula: '=E16',
        headers: ['Kod & Nama Item Barangan', 'Kategori', 'Kuantiti Stok', 'Harga Seunit (RM)', 'Nilai Stok (RM)', 'Status Pesanan'],
        dataRows: [
          { cols: ['INV-01 · Kertas A4 80gsm (Kotak 5 Rim)', 'Alat Tulis', '42', '68.00', '=C5*D5', '=IF(C5<15,"PESAN SEGERA","STOK MENCUKUPI")'] },
          { cols: ['INV-02 · Pen Gel Hitam 0.5mm (Kotak)', 'Alat Tulis', '18', '24.50', '=C6*D6', '=IF(C6<15,"PESAN SEGERA","STOK MENCUKUPI")'] },
          { cols: ['INV-03 · Fail Folder Putih Berklip', 'Dokumen', '120', '3.80', '=C7*D7', '=IF(C7<30,"PESAN SEGERA","STOK MENCUKUPI")'] },
          { cols: ['INV-04 · Kartrij Toner Pencetak Laser', 'Peralatan IT', '6', '245.00', '=C8*D8', '=IF(C8<10,"PESAN SEGERA","STOK MENCUKUPI")'] },
          { cols: ['INV-05 · Tetikus Tanpa Wayar Ergonomik', 'Peralatan IT', '14', '55.00', '=C9*D9', 'STOK MENCUKUPI'] },
          { cols: ['INV-06 · Papan Kekunci USB Pejabat', 'Peralatan IT', '9', '62.00', '=C10*D10', '=IF(C10<10,"PESAN SEGERA","STOK MENCUKUPI")'] },
          { cols: ['INV-07 · Dakwat Penanda Papan Putih', 'Alat Tulis', '28', '18.00', '=C11*D11', 'STOK MENCUKUPI'] },
          { cols: ['INV-08 · Pembersih Tangan & Tisu Kotak', 'Kebersihan', '35', '9.50', '=C12*D12', 'STOK MENCUKUPI'] },
          { cols: ['INV-09 · Buku Resit & Baucar Rasmi', 'Dokumen', '8', '14.00', '=C13*D13', '=IF(C13<10,"PESAN SEGERA","STOK MENCUKUPI")'] },
          { cols: ['INV-10 · Sampul Surat Coklat A4', 'Dokumen', '65', '12.00', '=C14*D14', 'STOK MENCUKUPI'] },
          { cols: ['INV-11 · Pemacu Kilat USB 64GB', 'Peralatan IT', '16', '32.00', '=C15*D15', 'STOK MENCUKUPI'] },
        ],
        totalRow: ['JUMLAH INVENTORI GUDANG', 'KESELURUHAN', '=SUM(C5:C15)', '=AVERAGE(D5:D15)', '=SUM(E5:E15)', 'AUDIT LENGKAP'],
        colWidths: { A: 265, B: 105, C: 98, D: 112, E: 114, F: 126 },
        numericCols: [2, 3, 4],
        accentBg: '#1E3A8A',
      };

    case 'lembar-5':
      return {
        bannerTitle: 'JADUAL WAKTU KERJA & GANTT CHART PELAKSANAAN PROJEK',
        kpiLeftLabel: 'JUMLAH HARI KERJA DIRANCANG',
        kpiLeftFormula: '=D16',
        kpiRightLabel: 'PURATA KEMAJUAN PROJEK (%)',
        kpiRightFormula: '=E16',
        headers: ['Fasa & Aktiviti Tugasan Projek', 'Ketua Unit', 'Tarikh Mula', 'Tempoh (Hari)', 'Kemajuan (%)', 'Status Semasa'],
        dataRows: [
          { cols: ['1.1 Kajian Keperluan & Skop Kerja', 'Ahmad Firdaus', '02 Nov 2026', '5', '100', 'SELESAI'] },
          { cols: ['1.2 Penubuhan Pasukan & Bajet', 'Siti Omar', '07 Nov 2026', '4', '100', 'SELESAI'] },
          { cols: ['2.1 Reka Bentuk Arkitektur Sistem', 'Ir. Syafiq', '11 Nov 2026', '7', '100', 'SELESAI'] },
          { cols: ['2.2 Perolehan Perkakasan & Lesen', 'Hafizuddin', '15 Nov 2026', '6', '90', 'DALAM PROSES'] },
          { cols: ['3.1 Pembangunan Modul Pangkalan Data', 'Devandran', '18 Nov 2026', '10', '85', 'DALAM PROSES'] },
          { cols: ['3.2 Integrasi Antara Muka Pengguna', 'Wong Mei Ling', '22 Nov 2026', '8', '75', 'DALAM PROSES'] },
          { cols: ['4.1 Ujian Keselamatan & Beban Sistem', 'Ir. Syafiq', '29 Nov 2026', '5', '50', 'AKTIF'] },
          { cols: ['4.2 Semakan Audit Kualiti Dalaman', 'Kartini', '04 Dis 2026', '4', '35', 'DIJADUALKAN'] },
          { cols: ['5.1 Bengkel Latihan Pengguna Akhir', 'Dr. Hanisah', '08 Dis 2026', '3', '20', 'DIJADUALKAN'] },
          { cols: ['5.2 Migrasi Data Sebenar & Pelancaran', 'Ahmad Firdaus', '12 Dis 2026', '3', '10', 'AKAN DATANG'] },
          { cols: ['5.3 Penyerahan Laporan Penutupan', 'Farah Nadia', '15 Dis 2026', '2', '0', 'AKAN DATANG'] },
        ],
        totalRow: ['RUMUSAN GARIS MASA PROJEK', '11 FASA', 'NOV – DIS 2026', '=SUM(D5:D15)', '=ROUND(AVERAGE(E5:E15),1)', 'MENGIKUT JADUAL'],
        colWidths: { A: 265, B: 112, C: 105, D: 98, E: 100, F: 120 },
        numericCols: [3, 4],
        accentBg: '#B45309',
      };

    case 'lembar-6':
      return {
        bannerTitle: 'PENJEJAK HUTANG, PEMBIAYAAN & PINJAMAN (LOAN TRACKER)',
        kpiLeftLabel: 'JUMLAH ANSURAN BULANAN (RM)',
        kpiLeftFormula: '=D16',
        kpiRightLabel: 'BAKI POKOK SEMASA (RM)',
        kpiRightFormula: '=E16',
        headers: ['Kemudahan Pembiayaan / Pinjaman', 'Institusi Bank', 'Jumlah Asal (RM)', 'Ansuran/Bln (RM)', 'Baki Semasa (RM)', 'Baki Tempoh'],
        dataRows: [
          { cols: ['Pembiayaan Perumahan Utama (LPPSA)', 'LPPSA Kerajaan', '380000.00', '1650.00', '=C5-96000', '21 Tahun'] },
          { cols: ['Sewa Beli Kenderaan Keluarga', 'Maybank Islamic', '78000.00', '890.00', '=C6-28480', '5 Tahun'] },
          { cols: ['Pembiayaan Pendidikan Tinggi (PTPTN)', 'PTPTN', '28000.00', '210.00', '=C7-13440', '6 Tahun'] },
          { cols: ['Pembiayaan Peribadi Modal Niaga', 'Bank Rakyat', '45000.00', '745.00', '=C8-17880', '3 Tahun'] },
          { cols: ['Kemudahan Kad Kredit Korporat', 'CIMB Islamic', '6500.00', '450.00', '=C9-4200', '5 Bulan'] },
          { cols: ['Pinjaman Peralatan Fotokopi Pejabat', 'RHB Bank', '18500.00', '520.00', '=C10-9360', '18 Bulan'] },
          { cols: ['Pembiayaan Ubahsuai Premis Operasi', 'Bank Islam', '60000.00', '1120.00', '=C11-22400', '3 Tahun'] },
          { cols: ['Bayaran Ansuran Komputer Riba Staf', 'AEON Credit', '12000.00', '540.00', '=C12-6480', '10 Bulan'] },
          { cols: ['Pembiayaan Solar Bumbung Premis', 'OCBC Al-Amin', '35000.00', '680.00', '=C13-10200', '3 Tahun'] },
          { cols: ['Kemudahan Overdraf Modal Pusingan', 'Affin Islamic', '25000.00', '480.00', '=C14-12000', '2 Tahun'] },
          { cols: ['Pinjaman Mikro Koperasi Pekerja', 'Koperasi Bersatu', '8000.00', '260.00', '=C15-4160', '15 Bulan'] },
        ],
        totalRow: ['JUMLAH KOMITMEN PEMBIAYAAN', '11 AKAUN', '=SUM(C5:C15)', '=SUM(D5:D15)', '=SUM(E5:E15)', 'TERJADUAL'],
        colWidths: { A: 260, B: 120, C: 112, D: 112, E: 116, F: 100 },
        numericCols: [2, 3, 4],
        accentBg: '#991B1B',
      };

    case 'lembar-7':
      return {
        bannerTitle: 'SENARAI SEMAK (CHECKLIST) & BAJET PENGURUSAN MAJLIS / KENDURI',
        kpiLeftLabel: 'JUMLAH ANGGARAN BAJET (RM)',
        kpiLeftFormula: '=D16',
        kpiRightLabel: 'BAKI PERLU DIJELASKAN (RM)',
        kpiRightFormula: '=F16',
        headers: ['Komponen Majlis & Vendor', 'Pembekal /PIC', 'Kuantiti / Pax', 'Kos Penuh (RM)', 'Deposit Dibayar', 'Baki Bayaran (RM)'],
        dataRows: [
          { cols: ['Sewaan Dewan Ballroom & Sistem Audio', 'Dewan Seri Perdana', '1 Dewan', '6800.00', '2500.00', '=D5-E5'] },
          { cols: ['Pakej Katering Utama (Nasi Briyani)', 'Selera Warisan', '800 Pax', '14400.00', '5000.00', '=D6-E6'] },
          { cols: ['Pelamin Eksklusif & Dekorasi Meja', 'Sutera Impian', '1 Set', '4500.00', '1500.00', '=D7-E7'] },
          { cols: ['Busana Pengantin & Solekan Rasmi', 'Butik Anggun', '2 Pasang', '3200.00', '1000.00', '=D8-E8'] },
          { cols: ['Fotografi & Videografi Drone Penuh', 'Lensa Kreatif', '1 Pakej', '3800.00', '1200.00', '=D9-E9'] },
          { cols: ['Kad Jemputan Digital & Cetak VIP', 'Percetakan Maju', '500 Keping', '650.00', '650.00', '=D10-E10'] },
          { cols: ['Cenderahati Tetamu (Doorgift Kotak)', 'Kraf Nusantara', '800 Unit', '2400.00', '800.00', '=D11-E11'] },
          { cols: ['Kumpulan Kompang & Pengacara Majlis', 'Seni Budaya', '1 Pasukan', '1100.00', '300.00', '=D12-E12'] },
          { cols: ['Kek Tingkat Artisan & Meja Pencuci Mulut', 'Dapur Manis', '1 Pakej', '1250.00', '500.00', '=D13-E13'] },
          { cols: ['Sewa Kanopi Tambahan & Kipas Air', 'Mega Event', '4 Kanopi', '1600.00', '500.00', '=D14-E14'] },
          { cols: ['Penginapan Hotel Keluarga & Logistik', 'Hotel Zenith', '4 Bilik', '1400.00', '700.00', '=D15-E15'] },
        ],
        totalRow: ['JUMLAH BAJET MAJLIS KESELURUHAN', '11 VENDOR', '800 TETAMU', '=SUM(D5:D15)', '=SUM(E5:E15)', '=SUM(F5:F15)'],
        colWidths: { A: 255, B: 120, C: 90, D: 110, E: 112, F: 118 },
        numericCols: [3, 4, 5],
        accentBg: '#BE185D',
      };

    case 'lembar-8':
      return {
        bannerTitle: 'ANALISIS MARKAH PEPERIKSAAN & GRED PRESTASI PELAJAR',
        kpiLeftLabel: 'PURATA MARKAH KESELURUHAN (%)',
        kpiLeftFormula: '=E16',
        kpiRightLabel: 'MARKAH TERTINGGI DICATAT',
        kpiRightFormula: '=MAX(E5:E15)',
        headers: ['Nama Penuh Pelajar (Tingkatan 5)', 'Kuiz (20%)', 'Kerja Kursus (30%)', 'Peperiksaan (50%)', 'Jumlah (%)', 'Gred Automatik'],
        dataRows: [
          { cols: ['Nurul Izzati binti Mohamad', '19', '28', '45', '=B5+C5+D5', '=IF(E5>=85,"A+ (Cemerlang)",IF(E5>=75,"A (Kepujian)","B"))'] },
          { cols: ['Muhammad Amirul bin Hakim', '18', '26', '42', '=B6+C6+D6', '=IF(E6>=85,"A+ (Cemerlang)",IF(E6>=75,"A (Kepujian)","B"))'] },
          { cols: ['Tan Wei Jian', '17', '27', '44', '=B7+C7+D7', '=IF(E7>=85,"A+ (Cemerlang)",IF(E7>=75,"A (Kepujian)","B"))'] },
          { cols: ['Kavitha a/p Subramaniam', '18', '29', '46', '=B8+C8+D8', '=IF(E8>=85,"A+ (Cemerlang)",IF(E8>=75,"A (Kepujian)","B"))'] },
          { cols: ['Aiman Zharif bin Azman', '15', '24', '36', '=B9+C9+D9', '=IF(E9>=85,"A+ (Cemerlang)",IF(E9>=75,"A (Kepujian)","B (Baik)"))'] },
          { cols: ['Siti Khadijah binti Yusof', '19', '27', '43', '=B10+C10+D10', '=IF(E10>=85,"A+ (Cemerlang)",IF(E10>=75,"A (Kepujian)","B"))'] },
          { cols: ['Daniel Chong Kai Ming', '16', '25', '39', '=B11+C11+D11', '=IF(E11>=85,"A+ (Cemerlang)",IF(E11>=75,"A (Kepujian)","B (Baik)"))'] },
          { cols: ['Puteri Balqis binti Rosdi', '17', '26', '41', '=B12+C12+D12', '=IF(E12>=85,"A+ (Cemerlang)",IF(E12>=75,"A (Kepujian)","B"))'] },
          { cols: ['Harith Iskandar bin Jalil', '14', '22', '34', '=B13+C13+D13', '=IF(E13>=75,"A","B (Memuaskan)")'] },
          { cols: ['Nadia Sofea binti Ridzuan', '18', '28', '43', '=B14+C14+D14', '=IF(E14>=85,"A+ (Cemerlang)",IF(E14>=75,"A (Kepujian)","B"))'] },
          { cols: ['Praveen a/l Rajendran', '16', '25', '40', '=B15+C15+D15', '=IF(E15>=85,"A+ (Cemerlang)",IF(E15>=75,"A (Kepujian)","B"))'] },
        ],
        totalRow: ['PURATA PRESTASI KELAS 5 SAINS', '=ROUND(AVERAGE(B5:B15),1)', '=ROUND(AVERAGE(C5:C15),1)', '=ROUND(AVERAGE(D5:D15),1)', '=ROUND(AVERAGE(E5:E15),1)', 'LULUS 100%'],
        colWidths: { A: 245, B: 90, C: 118, D: 118, E: 95, F: 138 },
        numericCols: [1, 2, 3, 4],
        accentBg: '#6D28D9',
      };

    case 'lembar-9':
      return {
        bannerTitle: 'LOG PENYELENGGARAAN KENDERAAN & ASET OPERASI',
        kpiLeftLabel: 'JUMLAH KOS SERVIS (RM)',
        kpiLeftFormula: '=E16',
        kpiRightLabel: 'PURATA KOS SETIAP SERVIS (RM)',
        kpiRightFormula: '=ROUND(AVERAGE(E5:E15),2)',
        headers: ['No. Plat & Jenis Penyelenggaraan', 'Tarikh Servis', 'Bacaan Odometer (KM)', 'Bengkel / Pembekal', 'Kos Servis (RM)', 'Status Aset'],
        dataRows: [
          { cols: ['WXY 4821 (Hilux) · Servis Minyak Hitam Penuh', '02 Nov 2026', '84500', 'Pusat Servis Toyota', '480.00', 'SELESAI'] },
          { cols: ['VAB 1190 (Van) · Tukar Pad Brek & Bendalir', '05 Nov 2026', '112300', 'Bengkel Maju Jaya', '620.00', 'SELESAI'] },
          { cols: ['WXY 4821 (Hilux) · Tukar 4 Biji Tayar All-Terrain', '08 Nov 2026', '85120', 'Kedai Tayar Pro', '1960.00', 'SELESAI'] },
          { cols: ['JKL 7742 (Persona) · Penjajaran & Imbangan Roda', '10 Nov 2026', '64200', 'Proton Edar', '185.00', 'SELESAI'] },
          { cols: ['VAB 1190 (Van) · Servis Penyaman Udara & Gas', '13 Nov 2026', '113100', 'Pakar Aircond Auto', '340.00', 'SELESAI'] },
          { cols: ['BNC 3091 (Lori 3 Tan) · Pemeriksaan Puspakom', '15 Nov 2026', '148900', 'Puspakom & Servis', '590.00', 'LULUS'] },
          { cols: ['JKL 7742 (Persona) · Tukar Bateri Kering Din55', '18 Nov 2026', '64950', 'BateriKu Express', '310.00', 'SELESAI'] },
          { cols: ['MNO 5512 (Alza) · Servis 60,000 KM & Minyak Gear', '20 Nov 2026', '60400', 'Perodua Servis', '745.00', 'SELESAI'] },
          { cols: ['BNC 3091 (Lori 3 Tan) · Baiki Sistem Hidraulik', '23 Nov 2026', '149500', 'Kejuruteraan Trak', '1280.00', 'SELESAI'] },
          { cols: ['WXY 4821 (Hilux) · Pembaharuan Roadtax & Insurans', '25 Nov 2026', '86000', 'Takaful Korporat', '1850.00', 'AKTIF'] },
          { cols: ['MNO 5512 (Alza) · Tukar Bilah Pengelap & Lampu', '28 Nov 2026', '61100', 'Auto Care Centre', '140.00', 'SELESAI'] },
        ],
        totalRow: ['JUMLAH KOS PENYELENGGARAAN ASET', '11 REKOD', '=MAX(C5:C15)', 'SEMUA KENDERAAN', '=SUM(E5:E15)', '100% SELAMAT'],
        colWidths: { A: 270, B: 102, C: 118, D: 132, E: 106, F: 98 },
        numericCols: [2, 4],
        accentBg: '#334155',
      };

    case 'lembar-10':
    default:
      return {
        bannerTitle: 'JADUAL GILIRAN BERTUGAS MINGGUAN STAF (DUTY ROSTER / SHIFT)',
        kpiLeftLabel: 'JUMLAH STAF BERTUGAS AKTIF',
        kpiLeftFormula: '=COUNTA(A5:A15)',
        kpiRightLabel: 'JUMLAH JAM SYIF SEMINGGU',
        kpiRightFormula: '=I16',
        headers: ['Nama Anggota & Unit', 'ISN', 'SEL', 'RAB', 'KHA', 'JUM', 'SAB', 'AHA', 'Jumlah Jam'],
        dataRows: [
          { cols: ['Koperal Mohd Azmi · Pos A', 'PG', 'PG', 'PG', 'PTG', 'PTG', 'CUTI', 'PG', '=48'] },
          { cols: ['Nurul Syuhada · Kaunter', 'PG', 'PG', 'PG', 'PG', 'PG', 'CUTI', 'CUTI', '=40'] },
          { cols: ['Hafizul Hakim · Rondaan', 'PTG', 'PTG', 'CUTI', 'MLM', 'MLM', 'MLM', 'CUTI', '=48'] },
          { cols: ['Suresh Kumar · Kawalan CCTV', 'MLM', 'MLM', 'MLM', 'CUTI', 'PG', 'PG', 'PG', '=48'] },
          { cols: ['Ainul Mardhiah · Penerimaan', 'PG', 'PG', 'PG', 'PG', 'PG', 'CUTI', 'CUTI', '=40'] },
          { cols: ['Fakhrul Razi · Pintu Utama', 'PTG', 'PTG', 'PTG', 'PTG', 'CUTI', 'PTG', 'PTG', '=48'] },
          { cols: ['Zainab Bakar · Bantuan Kecemasan', 'PG', 'CUTI', 'PG', 'PG', 'PG', 'PG', 'CUTI', '=40'] },
          { cols: ['Imran Syakir · Operasi Malam', 'MLM', 'MLM', 'CUTI', 'MLM', 'MLM', 'MLM', 'CUTI', '=48'] },
          { cols: ['Lim Hui Ying · Penyelaras Syif', 'PG', 'PG', 'PTG', 'PTG', 'PG', 'CUTI', 'CUTI', '=40'] },
          { cols: ['Rizalman Yusof · Rondaan Luar', 'PTG', 'PTG', 'PTG', 'CUTI', 'MLM', 'MLM', 'MLM', '=48'] },
          { cols: ['Syafiqah Hani · Sokongan Am', 'CUTI', 'PG', 'PG', 'PG', 'PTG', 'PTG', 'CUTI', '=40'] },
        ],
        totalRow: ['JUMLAH JAM GILIRAN MINGGUAN', 'PAGI', 'PETANG', 'MALAM', '24 JAM', 'TERKAWAL', 'LENGKAP', 'ROSTER', '=SUM(I5:I15)'],
        colWidths: { A: 215, B: 64, C: 64, D: 64, E: 64, F: 64, G: 64, H: 64, I: 96 },
        numericCols: [8],
        accentBg: '#0284C7',
      };
  }
}

export function buildFullLembarTemplate(tmplId: string, title: string): SavedLembarWork {
  if (isQmsLembarTemplate(tmplId)) {
    return buildQmsLembarTemplate(tmplId, title);
  }
  const spec = buildLembarSpec(tmplId);
  const colCount = spec.headers.length;
  const lastCol = COLS_AZ[colCount - 1];
  const cellStyles: Record<string, CellFormatting> = {};
  const merges: LembarMergedCell[] = [];
  const rows: SpreadsheetRow[] = [];

  const makeRow = (id: number, values: string[]): SpreadsheetRow => {
    const obj: SpreadsheetRow = { id, A: '', B: '', C: '', D: '', E: '' };
    for (let c = 0; c < colCount; c++) {
      obj[COLS_AZ[c]] = values[c] ?? '';
    }
    return obj;
  };

  // Row 1: Merged Title Banner
  const r1Vals = Array(colCount).fill('');
  r1Vals[0] = spec.bannerTitle;
  rows.push(makeRow(1, r1Vals));
  merges.push({ startRow: 1, startCol: 'A', rowSpan: 1, colSpan: colCount });
  cellStyles['A1'] = {
    bold: true,
    fontSizePt: 13,
    align: 'center',
    valign: 'middle',
    bgColor: '#001F3F',
    textColor: '#FFFFFF',
  };

  // Row 2 & Row 3: KPI Summary Strip
  const midIdx = Math.floor(colCount / 2);
  const r2Vals = Array(colCount).fill('');
  r2Vals[0] = spec.kpiLeftLabel;
  r2Vals[midIdx] = spec.kpiRightLabel;
  rows.push(makeRow(2, r2Vals));
  merges.push({ startRow: 2, startCol: 'A', rowSpan: 1, colSpan: midIdx });
  merges.push({ startRow: 2, startCol: COLS_AZ[midIdx], rowSpan: 1, colSpan: colCount - midIdx });
  cellStyles['A2'] = {
    bold: true,
    fontSizePt: 9,
    align: 'center',
    bgColor: '#ECFDF5',
    textColor: '#065F46',
    borderTop: '1px solid #A7F3D0',
    borderLeft: '1px solid #A7F3D0',
    borderRight: '1px solid #A7F3D0',
  };
  cellStyles[`${COLS_AZ[midIdx]}2`] = {
    bold: true,
    fontSizePt: 9,
    align: 'center',
    bgColor: '#EFF6FF',
    textColor: '#1E3A8A',
    borderTop: '1px solid #BFDBFE',
    borderLeft: '1px solid #BFDBFE',
    borderRight: '1px solid #BFDBFE',
  };

  const r3Vals = Array(colCount).fill('');
  r3Vals[0] = spec.kpiLeftFormula;
  r3Vals[midIdx] = spec.kpiRightFormula;
  rows.push(makeRow(3, r3Vals));
  merges.push({ startRow: 3, startCol: 'A', rowSpan: 1, colSpan: midIdx });
  merges.push({ startRow: 3, startCol: COLS_AZ[midIdx], rowSpan: 1, colSpan: colCount - midIdx });
  cellStyles['A3'] = {
    bold: true,
    fontSizePt: 12,
    align: 'center',
    bgColor: '#D1FAE5',
    textColor: '#047857',
    borderBottom: '1px solid #6EE7B7',
    borderLeft: '1px solid #A7F3D0',
    borderRight: '1px solid #A7F3D0',
  };
  cellStyles[`${COLS_AZ[midIdx]}3`] = {
    bold: true,
    fontSizePt: 12,
    align: 'center',
    bgColor: '#DBEAFE',
    textColor: '#1D4ED8',
    borderBottom: '1px solid #93C5FD',
    borderLeft: '1px solid #BFDBFE',
    borderRight: '1px solid #BFDBFE',
  };

  // Row 4: Styled Header Row
  rows.push(makeRow(4, spec.headers));
  for (let c = 0; c < colCount; c++) {
    const colKey = COLS_AZ[c];
    cellStyles[`${colKey}4`] = {
      bold: true,
      fontSizePt: 10,
      align: spec.numericCols.includes(c) ? 'right' : c === 0 ? 'left' : 'center',
      valign: 'middle',
      bgColor: spec.accentBg,
      textColor: '#FFFFFF',
      borderTop: '1px solid #0F172A',
      borderBottom: '2px solid #0F172A',
      borderLeft: '1px solid #CBD5E1',
      borderRight: '1px solid #CBD5E1',
    };
  }

  // Rows 5..15: 11 Malaysian sample data rows
  spec.dataRows.forEach((dr, idx) => {
    const rowId = 5 + idx;
    rows.push(makeRow(rowId, dr.cols));
    const isAlt = idx % 2 === 1;
    for (let c = 0; c < colCount; c++) {
      const colKey = COLS_AZ[c];
      cellStyles[`${colKey}${rowId}`] = {
        bold: c === 0 ? false : spec.numericCols.includes(c) && c === colCount - 1,
        fontSizePt: 10,
        align: spec.numericCols.includes(c) ? 'right' : c === 0 ? 'left' : 'center',
        valign: 'middle',
        bgColor: isAlt ? '#F8FAFC' : '#FFFFFF',
        textColor: '#0F172A',
        borderTop: '1px solid #E2E8F0',
        borderBottom: '1px solid #E2E8F0',
        borderLeft: '1px solid #E2E8F0',
        borderRight: '1px solid #E2E8F0',
      };
    }
  });

  // Row 16: Bold Highlighted Total / Summary Row
  rows.push(makeRow(16, spec.totalRow));
  for (let c = 0; c < colCount; c++) {
    const colKey = COLS_AZ[c];
    cellStyles[`${colKey}16`] = {
      bold: true,
      fontSizePt: 10.5,
      align: spec.numericCols.includes(c) ? 'right' : c === 0 ? 'left' : 'center',
      valign: 'middle',
      bgColor: '#FEF3C7',
      textColor: '#78350F',
      borderTop: '2px solid #0F172A',
      borderBottom: '2px solid #0F172A',
      borderLeft: '1px solid #F59E0B',
      borderRight: '1px solid #F59E0B',
    };
  }

  // Row 17 spacer & Row 18 merged KPI Visual Chart Banner cleanly below table
  rows.push(makeRow(17, Array(colCount).fill('')));
  rows.push(makeRow(18, Array(colCount).fill('')));
  rows.push(makeRow(19, Array(colCount).fill('')));
  merges.push({ startRow: 18, startCol: 'A', rowSpan: 1, colSpan: colCount });
  cellStyles['A18'] = {
    align: 'center',
    valign: 'middle',
    bgColor: '#FFFFFF',
  };

  const chartSvgUrl = generateVisualGraphic('kpi-chart-banner', '#065F46', title);
  const stamp = Date.now();
  const attachedImages: LembarAttachedImage[] = [
    {
      id: `lembar-kpi-chart-${stamp}`,
      title: `Carta KPI: ${title}`,
      dataUrl: chartSvgUrl,
      cellKey: 'A18',
      startRow: 18,
      startCol: 'A',
      endRow: 18,
      endCol: lastCol,
      widthPx: 640,
      heightPx: 185,
      offsetX: 0,
      offsetY: 0,
    },
  ];

  return {
    id: `lembar-tmpl-${stamp}`,
    type: 'lembar',
    title,
    fileFormat: 'xlsx',
    updatedAt: 'Templat Penuh Berformula & KPI · Sedia Diedit',
    rows,
    columnCount: colCount,
    cellStyles,
    merges,
    colWidths: spec.colWidths,
    rowHeights: {
      1: 38,
      2: 24,
      3: 32,
      4: 34,
      16: 34,
      18: 202,
    },
    margins: { ...DEFAULT_LEMBAR_MARGINS },
    orientation: colCount > 7 ? 'landscape' : 'portrait',
    pageColor: '#FFFFFF',
    headerText: '',
    footerText: '',
    showGridlines: true,
    isBlankSheet: true,
    attachedImages,
  };
}
