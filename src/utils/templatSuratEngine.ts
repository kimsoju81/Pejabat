import {
  DEFAULT_SURAT_MARGINS,
  SavedSuratWork,
  SuratPageItem,
} from '../types/pejabat';
import { splitHtmlIntoA4PageChunks } from './fileOperations';
import { generateVisualGraphic } from './templatGraphicsEngine';
import {
  buildFullResumeTemplate,
  isResumeTemplateId,
} from './templatResumeEngine';

interface SuratTemplateSpec {
  orgName: string;
  orgSub: string;
  orgAddress: string;
  themeColor: string;
  refNo: string;
  dateText: string;
  recipientHtml: string;
  titleUpper: string;
  extraHeroHtml?: string;
  paragraphs: [string, string, string, string];
  tableHtml: string;
  motto: string;
  signName: string;
  signRole: string;
}

function buildSuratSpec(tmplId: string, title: string): SuratTemplateSpec {
  const crestUrl = generateVisualGraphic('letterhead-crest', '#001F3F', title);

  switch (tmplId) {
    case 'surat-1':
      return {
        orgName: 'JABATAN PENTADBIRAN & PENGURUSAN KORPORAT',
        orgSub: 'Syarikat Bina Nusantara Sdn. Bhd. · Bahagian Hal Ehwal Awam',
        orgAddress: 'Aras 8, Menara Pejabat Utama, Persiaran Perdana, 62100 Putrajaya · Tel: 03-8888 2026',
        themeColor: '#001F3F',
        refNo: 'PEJABAT/2026/ADM/041',
        dateText: '9 November 2026',
        recipientHtml:
          '<strong>Pengarah Bahagian Operasi &amp; Semua Ketua Unit,</strong><br/>Agensi Rakan Strategik Kerajaan / Swasta,<br/>50450 Kuala Lumpur.',
        titleUpper: 'PEMAKLUMAN PENYERAGAMAN PROSEDUR DOKUMENTASI RASMI DAN PELAKSANAAN SISTEM PEJABAT 2026',
        paragraphs: [
          'Dengan segala hormatnya perkara di atas adalah dirujuk bagi makluman dan tindakan segera pihak Tuan/Puan.',
          '2. Sukacita dimaklumkan bahawa Jawatankuasa Pengurusan Tertinggi telah meluluskan penggunaan garis panduan piawai dokumentasi rasmi bagi memastikan setiap urusan surat-menyurat, penyediaan laporan kewangan serta kelulusan projek dilaksanakan dengan telus, seragam dan mematuhi pekeliling semasa.',
          '3. Sehubungan dengan itu, semua jabatan dan unit operasi dikehendaki mengemukakan draf laporan suku tahun serta pelan tindakan masing-masing berpandukan jadual pelaksanaan di bawah sebelum tarikh akhir yang ditetapkan bagi tujuan pengauditan.',
          '4. Kerjasama, komitmen serta perhatian berterusan daripada pihak Tuan/Puan dalam menjayakan inisiatif transformasi ini amatlah dihargai dan didahului dengan ucapan jutaan terima kasih.',
        ],
        tableHtml: `
          <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:10.5pt;">
            <thead>
              <tr style="background:#001F3F;color:#FFFFFF;">
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:left;">Bil.</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:left;">Tindakan / Serahan Dokumen</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:left;">Pegawai Bertanggungjawab</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:center;">Tarikh Akhir</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="border:1px solid #CBD5E1;padding:6px;">1</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Penyerahan Surat Akuan Pematuhan SOP</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Ketua Unit Pentadbiran</td>
                <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">18 Nov 2026</td>
              </tr>
              <tr style="background:#F8FAFC;">
                <td style="border:1px solid #CBD5E1;padding:6px;">2</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Semakan Penyata Kewangan Suku Ke-4</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Pegawai Kewangan Kanan</td>
                <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">25 Nov 2026</td>
              </tr>
              <tr>
                <td style="border:1px solid #CBD5E1;padding:6px;">3</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Taklimat Pengurusan &amp; Audit Dalaman</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Setiausaha Jawatankuasa</td>
                <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">04 Dis 2026</td>
              </tr>
            </tbody>
          </table>
        `,
        motto: '“BERKHIDMAT UNTUK NEGARA”',
        signName: 'AHMAD FIRDAUS BIN KAMARUDIN',
        signRole: 'Ketua Penolong Pengarah Pentadbiran',
      };

    case 'surat-2': {
      const avatarUrl = generateVisualGraphic('avatar-cv', '#1E3A8A', 'CV');
      return {
        orgName: 'CURRICULUM VITAE & PROFIL KERJAYA PROFESIONAL',
        orgSub: 'Ahmad Firdaus bin Kamarudin · Eksekutif Kanan Pengurusan & Operasi',
        orgAddress: 'No. 24, Jalan Setiawangsa 11, 54200 Kuala Lumpur · Tel: 012-345 6789 · ahmad.firdaus@pejabat.my',
        themeColor: '#1E3A8A',
        refNo: 'PEJABAT/2026/CV/002',
        dateText: '9 November 2026',
        recipientHtml:
          '<strong>Jawatankuasa Temuduga &amp; Pengurusan Modal Insan,</strong><br/>Bahagian Sumber Manusia Korporat Malaysia.',
        titleUpper: 'RESUME EKSEKUTIF: PENGALAMAN KERJAYA, PENCAPAIAN TERUKUR DAN KEMAHIRAN TEKNIKAL',
        extraHeroHtml: `
          <div style="display:flex;align-items:center;gap:14px;background:#EFF6FF;border:1.5px solid #93C5FD;border-radius:10px;padding:10px 14px;margin:10px 0;">
            <img src="${avatarUrl}" alt="Foto Profil CV" style="width:74px;height:74px;border-radius:10px;flex-shrink:0;" />
            <div style="font-size:10.5pt;line-height:1.45;">
              <strong style="color:#001F3F;font-size:11.5pt;">AHMAD FIRDAUS BIN KAMARUDIN</strong><br/>
              <span>Pengalaman: <strong>8+ Tahun Pengurusan Projek &amp; Pentadbiran Kewangan</strong></span><br/>
              <span>Kelayakan: <strong>Sarjana Muda Pentadbiran Perniagaan (Kepujian), UM</strong></span>
            </div>
          </div>
        `,
        paragraphs: [
          'Profesional pengurusan korporat yang berdedikasi dengan rekod prestasi cemerlang selama lebih lapan (8) tahun dalam menyelaras belanjawan jabatan, mengemudi transformasi digital dokumen dan memimpin pasukan operasi pelbagai fungsi.',
          '2. Sepanjang berkhidmat di peringkat pengurusan kanan, saya berjaya mengurangkan kos operasi tahunan jabatan sebanyak 18.4% melalui penstrukturan semula aliran kerja perolehan dan pengenalan automasi pelaporan kewangan.',
          '3. Saya juga mempunyai kepakaran mendalam dalam perancangan strategik, pematuhan tadbir urus korporat, rundingan kontrak vendor serta penyediaan kertas kerja cadangan bernilai tinggi kepada lembaga pengarah.',
          '4. Saya amat berbesar hati sekiranya diberi peluang untuk menyumbang kepakaran kepimpinan dan kecekapan operasi bagi memperkukuh kecemerlangan organisasi Tuan/Puan pada masa hadapan.',
        ],
        tableHtml: `
          <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:10.5pt;">
            <thead>
              <tr style="background:#1E3A8A;color:#FFFFFF;">
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:left;">Tempoh</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:left;">Jawatan &amp; Organisasi</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:left;">Pencapaian &amp; Kemahiran Teras</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="border:1px solid #CBD5E1;padding:6px;">2022 – Kini</td>
                <td style="border:1px solid #CBD5E1;padding:6px;"><strong>Pegawai Tadbir Kanan</strong><br/>Bina Nusantara Sdn. Bhd.</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Mengurus bajet RM2.4 Juta, mengetuai 18 staf operasi &amp; audit ISO 9001.</td>
              </tr>
              <tr style="background:#F8FAFC;">
                <td style="border:1px solid #CBD5E1;padding:6px;">2019 – 2022</td>
                <td style="border:1px solid #CBD5E1;padding:6px;"><strong>Eksekutif Operasi Korporat</strong><br/>Kumpulan Maju Perdana</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Menyelaras kontrak pembekal, analitik hamparan lanjutan &amp; pengurusan aset.</td>
              </tr>
              <tr>
                <td style="border:1px solid #CBD5E1;padding:6px;">Kemahiran</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Kompetensi Profesional</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Pengurusan Kewangan, Analisis Data, Undang-Undang Kontrak, Dwi-Bahasa.</td>
              </tr>
            </tbody>
          </table>
        `,
        motto: '“INTEGRITI, KECEKAPAN DAN KECEMERLANGAN”',
        signName: 'AHMAD FIRDAUS BIN KAMARUDIN',
        signRole: 'Calon Eksekutif Kanan Pengurusan',
      };
    }

    case 'surat-3':
      return {
        orgName: 'BAHAGIAN SUMBER MANUSIA & PERHUBUNGAN INDUSTRI',
        orgSub: 'Syarikat Bina Nusantara Sdn. Bhd. · Unit Tatatertib & Pematuhan',
        orgAddress: 'Menara Korporat Jalan Ampang, 50450 Kuala Lumpur · Tel: 03-2161 9900',
        themeColor: '#7C2D12',
        refNo: 'PEJABAT/2026/HR/TS-019',
        dateText: '9 November 2026',
        recipientHtml:
          '<strong>Encik Zulfikar bin Abdul Rahman (No. Pekerja: BN-1048),</strong><br/>Juruteknik Operasi Kanan, Bahagian Penyelenggaraan.',
        titleUpper: 'SURAT TUNJUK SEBAB: KETIDAKHADIRAN TANPA KEBENARAN DAN KELEWATAN REKOD KEDATANGAN',
        paragraphs: [
          'Adalah dimaklumkan bahawa pihak pengurusan memandang serius rekod kehadiran Tuan sepanjang bulan Oktober hingga awal November 2026 yang didapati melanggar peraturan waktu bekerja syarikat.',
          '2. Berdasarkan semakan sistem biometrik kedatangan kakitangan, Tuan didapati tidak hadir bertugas tanpa sebarang notis cuti atau sijil sakit yang sah serta lewat mendaftar masuk melebihi tempoh kelonggaran pada tarikh-tarikh yang dinyatakan dalam jadual di bawah.',
          '3. Perbuatan tersebut merupakan satu pelanggaran terhadap Seksyen 14(2) Buku Panduan Pekerja dan menjejaskan jadual penyeliaan tugasan harian unit penyelenggaraan bersama pelanggan.',
          '4. Sehubungan itu, Tuan dikehendaki mengemukakan penjelasan bertulis yang munasabah berserta dokumen sokongan dalam tempoh tujuh (7) hari bekerja daripada tarikh surat ini sebelum sebarang tindakan tatatertib diambil.',
        ],
        tableHtml: `
          <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:10.5pt;">
            <thead>
              <tr style="background:#7C2D12;color:#FFFFFF;">
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:center;">Tarikh</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:left;">Jenis Ketidakpatuhan</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:left;">Rekod Sistem / Catatan</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:center;">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">14 Okt 2026</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Lewat Hadir Bertugas</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Masuk jam 10:15 pagi (Lewat 75 minit)</td>
                <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;color:#B91C1C;font-weight:bold;">Tiada Notis</td>
              </tr>
              <tr style="background:#FFF7ED;">
                <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">27 Okt 2026</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Tidak Hadir Bertugas</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Tiada rekod imbasan masuk atau cuti dilulus</td>
                <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;color:#B91C1C;font-weight:bold;">Amaran Lisan</td>
              </tr>
              <tr>
                <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">03 Nov 2026</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Tidak Hadir Tanpa MC</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Gagal dihubungi penyelia tapak sebelum jam 12 tgh</td>
                <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;color:#B91C1C;font-weight:bold;">Tunjuk Sebab</td>
              </tr>
            </tbody>
          </table>
        `,
        motto: '“DISIPLIN TERAS PRODUKTIVITI”',
        signName: 'PUAN SALMAH BINTI HASSAN',
        signRole: 'Pengurus Kanan Sumber Manusia',
      };

    case 'surat-4':
      return {
        orgName: 'SURAT CARA PERJANJIAN PENYEWAAN PREMIS RASMI',
        orgSub: 'Tenancy Agreement · Tertakluk Di Bawah Akta Kontrak 1950 Malaysia',
        orgAddress: 'Pusat Dokumentasi Guaman & Hartanah Pejabat · Putrajaya & Kuala Lumpur',
        themeColor: '#047857',
        refNo: 'PEJABAT/2026/SEWA/884',
        dateText: '9 November 2026',
        recipientHtml:
          '<strong>Antara:</strong> Encik Razali bin Mansor (Tuan Punya) &amp; Cik Nurul Huda binti Ismail (Penyewa)<br/><strong>Premis:</strong> Unit A-12-05, Residensi Harmoni Sentosa, 47500 Subang Jaya, Selangor.',
        titleUpper: 'PERJANJIAN SEWAAN RUMAH KEDIAMAN DAN TERMA PERLINDUNGAN KEDUA-DUA PIHAK',
        paragraphs: [
          'Perjanjian ini dimeterai secara sukarela dan sah antara Tuan Punya dengan Penyewa bagi penyewaan hartanah kediaman tersebut di atas untuk tempoh dua belas (12) bulan bermula 1 Disember 2026 hingga 30 November 2027.',
          '2. Penyewa bersetuju membayar sewa bulanan berjumlah RM1,800.00 selewat-lewatnya pada tujuh (7) haribulan setiap bulan secara pindahan bank ke akaun yang dinamakan serta melunaskan deposit keselamatan dua bulan sebelum menerima kunci premis.',
          '3. Tuan Punya bertanggungjawab memastikan struktur asas kediaman, sistem perpaipan utama dan pendawaian elektrik berada dalam keadaan selamat ketika penyerahan kunci, manakala bil utiliti elektrik, air serta pembentungan bulanan menjadi tanggungan Penyewa.',
          '4. Sebarang penamatan awal perjanjian oleh mana-mana pihak hendaklah dikemukakan melalui notis bertulis sekurang-kurangnya dua (2) bulan lebih awal seperti termaktub dalam jadual klausa di bawah.',
        ],
        tableHtml: `
          <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:10pt;">
            <thead>
              <tr style="background:#047857;color:#FFFFFF;">
                <th style="border:1px solid #CBD5E1;padding:6px;text-align:center;width:12%;">Klausa</th>
                <th style="border:1px solid #CBD5E1;padding:6px;text-align:left;width:30%;">Perkara Terma</th>
                <th style="border:1px solid #CBD5E1;padding:6px;text-align:left;">Butiran &amp; Ketetapan Perjanjian</th>
              </tr>
            </thead>
            <tbody>
              <tr><td style="border:1px solid #CBD5E1;padding:5px;text-align:center;">Klausa 1</td><td style="border:1px solid #CBD5E1;padding:5px;"><strong>Kadar Sewa Bulanan</strong></td><td style="border:1px solid #CBD5E1;padding:5px;">RM1,800.00 sebulan dibayar sebelum 7 haribulan setiap bulan.</td></tr>
              <tr style="background:#F0FDF4;"><td style="border:1px solid #CBD5E1;padding:5px;text-align:center;">Klausa 2</td><td style="border:1px solid #CBD5E1;padding:5px;"><strong>Deposit Keselamatan</strong></td><td style="border:1px solid #CBD5E1;padding:5px;">2 Bulan Sewa (RM3,600.00) dipulangkan setelah pemeriksaan keluar bebas kerosakan.</td></tr>
              <tr><td style="border:1px solid #CBD5E1;padding:5px;text-align:center;">Klausa 3</td><td style="border:1px solid #CBD5E1;padding:5px;"><strong>Deposit Utiliti</strong></td><td style="border:1px solid #CBD5E1;padding:5px;">RM900.00 bagi jaminan tunggakan TNB, Air Selangor &amp; Indah Water.</td></tr>
              <tr style="background:#F0FDF4;"><td style="border:1px solid #CBD5E1;padding:5px;text-align:center;">Klausa 4</td><td style="border:1px solid #CBD5E1;padding:5px;"><strong>Kegunaan Premis</strong></td><td style="border:1px solid #CBD5E1;padding:5px;">Untuk tujuan kediaman sahaja dan dilarang menyewa semula (sub-let) tanpa izin.</td></tr>
              <tr><td style="border:1px solid #CBD5E1;padding:5px;text-align:center;">Klausa 5</td><td style="border:1px solid #CBD5E1;padding:5px;"><strong>Penyelenggaraan Kecil</strong></td><td style="border:1px solid #CBD5E1;padding:5px;">Mentol, kunci pintu, penapis air dan kebersihan dalaman di bawah seliaan Penyewa.</td></tr>
              <tr style="background:#F0FDF4;"><td style="border:1px solid #CBD5E1;padding:5px;text-align:center;">Klausa 6</td><td style="border:1px solid #CBD5E1;padding:5px;"><strong>Larangan Ubahsuai</strong></td><td style="border:1px solid #CBD5E1;padding:5px;">Tiada penebukan dinding kekal atau pengubahsuaian struktur tanpa persetujuan bertulis.</td></tr>
              <tr><td style="border:1px solid #CBD5E1;padding:5px;text-align:center;">Klausa 7</td><td style="border:1px solid #CBD5E1;padding:5px;"><strong>Pembaharuan Kontrak</strong></td><td style="border:1px solid #CBD5E1;padding:5px;">Opsyen sambungan 1 tahun lagi dengan kadar pasaran semasa dipersetujui bersama.</td></tr>
              <tr style="background:#F0FDF4;"><td style="border:1px solid #CBD5E1;padding:5px;text-align:center;">Klausa 8</td><td style="border:1px solid #CBD5E1;padding:5px;"><strong>Notis Penamatan</strong></td><td style="border:1px solid #CBD5E1;padding:5px;">Notis bertulis dua (2) bulan atau pelucuthakan deposit keselamatan yang setara.</td></tr>
            </tbody>
          </table>
        `,
        motto: '“DIPERSETUJUI DAN DIMETERAI BERSAMA”',
        signName: 'RAZALI BIN MANSOR & NURUL HUDA',
        signRole: 'Tuan Punya Premis & Penyewa Sah',
      };

    case 'surat-5':
      return {
        orgName: 'JAWATANKUASA PENGURUSAN OPERASI & KEWANGAN',
        orgSub: 'Minit Mesyuarat Rasmi Bil. 4/2026 · Rekod Keputusan & Tindakan',
        orgAddress: 'Bilik Mesyuarat Utama, Aras 4, Menara Pejabat Utama, Putrajaya',
        themeColor: '#6D28D9',
        refNo: 'PEJABAT/2026/MINIT/04',
        dateText: '9 November 2026 · 9:30 Pagi',
        recipientHtml:
          '<strong>Pengerusi:</strong> Tuan Haji Mokhtar bin Yusof | <strong>Kehadiran:</strong> 12 / 12 Ahli (Kuorum Penuh)<br/><strong>Pencatat:</strong> Cik Farah Nadia binti Aziz (Setiausaha Jawatankuasa)',
        titleUpper: 'MINIT MESYUARAT JAWATANKUASA PENGURUSAN DAN SEMAKAN PROJEK SUKU KEEMPAT 2026',
        paragraphs: [
          '1.0 PERUTUSAN PENGERUSI: Mesyuarat dimulakan pada jam 9:30 pagi dengan Pengerusi merakamkan penghargaan atas kehadiran penuh semua ketua bahagian bagi memuktamadkan sasaran penutup tahun kewangan 2026.',
          '2.0 PENGESAHAN MINIT MESYUARAT LALU: Minit Mesyuarat Bil. 3/2026 bertarikh 14 Ogos 2026 disahkan tanpa sebarang pindaan atas cadangan Encik Hafizuddin dan disokong sebulat suara oleh Puan Norliza.',
          '3.0 PERBINCANGAN PRESTASI & BELANJAWAN: Mesyuarat mengambil maklum bahawa kadar penjimatan operasi mencapai 14.2% manakala baki peruntukan latihan perlu diagihkan semula bagi kursus pendigitalan kakitangan sebelum hujung bulan.',
          '4.0 PENUTUP: Pengerusi mengarahkan semua tindakan yang disenaraikan dalam jadual di bawah diselesaikan mengikut tempoh ditetapkan. Mesyuarat ditangguhkan pada jam 11:45 pagi dengan ucapan terima kasih.',
        ],
        tableHtml: `
          <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:10.5pt;">
            <thead>
              <tr style="background:#6D28D9;color:#FFFFFF;">
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:center;">Bil.</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:left;">Perkara / Keputusan Mesyuarat</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:left;">Tindakan Oleh</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:center;">Tarikh Siap</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">1</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Memuktamadkan sebut harga perolehan perisian pejabat</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Unit Perolehan &amp; IT</td>
                <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">16 Nov 2026</td>
              </tr>
              <tr style="background:#F5F3FF;">
                <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">2</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Menyediakan penyata tuntutan dan audit dalaman suku ke-4</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Bahagian Kewangan</td>
                <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">24 Nov 2026</td>
              </tr>
              <tr>
                <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">3</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Menganjurkan Bengkel Kemahiran Staf &amp; Taklimat SOP</td>
                <td style="border:1px solid #CBD5E1;padding:6px;">Bahagian Sumber Manusia</td>
                <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">02 Dis 2026</td>
              </tr>
            </tbody>
          </table>
        `,
        motto: '“DISAHKAN SEBAGAI REKOD RASMI MESYUARAT”',
        signName: 'TUAN HAJI MOKHTAR BIN YUSOF',
        signRole: 'Pengerusi Jawatankuasa Pengurusan',
      };

    case 'surat-6':
      return {
        orgName: 'UNIT PERANCANGAN STRATEGIK & INOVASI PERNIAGAAN',
        orgSub: 'Kertas Kerja Projek · Cadangan Transformasi Operasi & Pembiayaan',
        orgAddress: 'Aras 10, Menara Korporat Pejabat, Persiaran KLCC, 50088 Kuala Lumpur',
        themeColor: '#B45309',
        refNo: 'PEJABAT/2026/KK/016',
        dateText: '9 November 2026',
        recipientHtml:
          '<strong>Jawatankuasa Pelaburan &amp; Lembaga Pengarah,</strong><br/>Dana Inovasi Perusahaan &amp; Pembangunan Korporat.',
        titleUpper: 'KERTAS KERJA CADANGAN PROJEK PENINGKATAN KECEKAPAN LOGISTIK DIGITAL BERSEPADU 2027',
        paragraphs: [
          '1.0 TUJUAN: Kertas kerja ini dikemukakan bagi memohon pertimbangan dan kelulusan peruntukan pembangunan sebanyak RM48,500.00 untuk melaksanakan Projek Penyeragaman Logistik Digital Fasa Pertama.',
          '2.0 LATAR BELAKANG &amp; OBJEKTIF: Pengurusan rekod penghantaran secara manual sebelum ini menyebabkan kelewatan penyelarasan invois sehingga lima (5) hari bekerja. Sistem bersepadu ini menyasarkan pemprosesan masa nyata di bawah dua (2) jam.',
          '3.0 JADUAL PELAKSANAAN &amp; IMPAK KEWANGAN: Projek ini dijangka berjalan selama dua belas (12) minggu meliputi latihan pengguna, migrasi pangkalan data dan ujian beban dengan jangkaan pulangan pelaburan (ROI) dalam tempoh lapan (8) bulan.',
          '4.0 PENUTUP &amp; SYOR: Pihak pengurusan mengesyorkan agar cadangan projek ini diluluskan selaras dengan pecahan anggaran belanjawan terperinci yang dibentangkan dalam jadual kos di bawah.',
        ],
        tableHtml: `
          <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:10.5pt;">
            <thead>
              <tr style="background:#B45309;color:#FFFFFF;">
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:center;">Kod</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:left;">Komponen Perbelanjaan Projek</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:center;">Kuantiti</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:right;">Anggaran (RM)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">A1</td><td style="border:1px solid #CBD5E1;padding:6px;">Pembangunan Sistem &amp; Integrasi Pangkalan Data</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">1 Pakej</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:right;">24,000.00</td></tr>
              <tr style="background:#FFFBEB;"><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">A2</td><td style="border:1px solid #CBD5E1;padding:6px;">Perkakasan Terminal Imbasan Kod QR Gudang</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">6 Unit</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:right;">12,600.00</td></tr>
              <tr><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">A3</td><td style="border:1px solid #CBD5E1;padding:6px;">Latihan Pengguna, Manual SOP &amp; Sokongan Teknikal</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">3 Sesi</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:right;">7,400.00</td></tr>
              <tr style="background:#FFFBEB;"><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">A4</td><td style="border:1px solid #CBD5E1;padding:6px;">Peruntukan Kontingensi &amp; Ujian Keselamatan (10%)</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">1 Lot</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:right;">4,500.00</td></tr>
              <tr style="background:#FEF3C7;font-weight:bold;"><td colspan="3" style="border:1px solid #CBD5E1;padding:7px;text-align:right;">JUMLAH KESELURUHAN PERUNTUKAN DIPOHON</td><td style="border:1px solid #CBD5E1;padding:7px;text-align:right;">RM 48,500.00</td></tr>
            </tbody>
          </table>
        `,
        motto: '“MEMACU INOVASI & KECEKAPAN MAMPAN”',
        signName: 'IR. MUHAMMAD SYAFIQ BIN ZAKARIA',
        signRole: 'Ketua Projek Transformasi Digital',
      };

    case 'surat-7':
      return {
        orgName: 'BAHAGIAN PENGURUSAN BAKAT & MODAL INSAN',
        orgSub: 'Syarikat Bina Nusantara Sdn. Bhd. (No. Pendaftaran: 201801004421)',
        orgAddress: 'Aras 5, Menara Korporat Jalan Ampang, 50450 Kuala Lumpur',
        themeColor: '#2563EB',
        refNo: 'PEJABAT/2026/OFFER/214',
        dateText: '9 November 2026',
        recipientHtml:
          '<strong>Cik Nur Aisyah binti Mohd Nasir (No. K/P: 960412-10-XXXX),</strong><br/>No. 18, Jalan Anggerik 3, Taman Tun Dr Ismail, 60000 Kuala Lumpur.',
        titleUpper: 'TAWARAN PELANTIKAN JAWATAN TETAP: EKSEKUTIF ANALITIK & PERANCANGAN KEWANGAN',
        paragraphs: [
          'Sukacita dimaklumkan bahawa pihak Pengurusan bersetuju menawarkan jawatan sebagai Eksekutif Analitik &amp; Perancangan Kewangan (Gred E3) secara tetap di Ibu Pejabat Kuala Lumpur berkuat kuasa mulai 1 Disember 2026.',
          '2. Jawatan ini tertakluk kepada tempoh percubaan selama tiga (3) bulan dari tarikh lapor diri serta caruman berkanun KWSP, PERKESO dan EIS mengikut peruntukan Akta Kerja 1955 yang sedang berkuat kuasa.',
          '3. Perincian pakej imbuhan bulanan, elaun tetap serta kemudahan perubatan dan cuti tahunan yang diperuntukkan di bawah tawaran pelantikan ini adalah sebagaimana dinyatakan dalam jadual saraan rasmi di bawah.',
          '4. Sila kembalikan salinan surat pengesahan penerimaan tawaran ini yang telah ditandatangani dalam tempoh lima (5) hari bekerja bagi membolehkan urusan pendaftaran dan induksi kakitangan baharu disempurnakan.',
        ],
        tableHtml: `
          <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:10.5pt;">
            <thead>
              <tr style="background:#2563EB;color:#FFFFFF;">
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:left;">Komponen Saraan &amp; Faedah</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:right;">Kadar Bulanan / Kelayakan</th>
                <th style="border:1px solid #CBD5E1;padding:7px;text-align:left;">Catatan Syarat</th>
              </tr>
            </thead>
            <tbody>
              <tr><td style="border:1px solid #CBD5E1;padding:6px;">Gaji Pokok Bulanan</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:right;"><strong>RM 4,200.00</strong></td><td style="border:1px solid #CBD5E1;padding:6px;">Kenaikan tahunan berdasarkan KPI</td></tr>
              <tr style="background:#EFF6FF;"><td style="border:1px solid #CBD5E1;padding:6px;">Elaun Pengangkutan &amp; Telefon</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:right;"><strong>RM 450.00</strong></td><td style="border:1px solid #CBD5E1;padding:6px;">Dibayar tetap setiap hujung bulan</td></tr>
              <tr><td style="border:1px solid #CBD5E1;padding:6px;">Jumlah Pendapatan Kasar</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:right;"><strong>RM 4,650.00</strong></td><td style="border:1px solid #CBD5E1;padding:6px;">Caruman majikan KWSP 13%</td></tr>
              <tr style="background:#EFF6FF;"><td style="border:1px solid #CBD5E1;padding:6px;">Cuti Tahunan &amp; Perubatan</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:right;">16 Hari / RM 2,500 Setahun</td><td style="border:1px solid #CBD5E1;padding:6px;">Termasuk perlindungan klinik panel</td></tr>
            </tbody>
          </table>
        `,
        motto: '“SELAMAT MENYERTAI KELUARGA KORPORAT KAMI”',
        signName: 'DATIN WAN NORAZLINA BINTI WAN HARUN',
        signRole: 'Pengarah Sumber Manusia Kumpulan',
      };

    case 'surat-8':
      return {
        orgName: 'UNIT JAMINAN KUALITI & PENILAIAN PRESTASI (KPI)',
        orgSub: 'Borang Semakan Pencapaian Tahunan · Kitaran Penilaian 2026',
        orgAddress: 'Bahagian Pembangunan Prestasi Kakitangan, Aras 6, Putrajaya',
        themeColor: '#059669',
        refNo: 'PEJABAT/2026/KPI/108',
        dateText: '9 November 2026',
        recipientHtml:
          '<strong>Pegawai Dinilai:</strong> Encik Danial Hakim bin Roslan (Penolong Pengurus Operasi)<br/><strong>Pegawai Penilai:</strong> Puan Kartini binti Sulaiman (Ketua Bahagian Operasi)',
        titleUpper: 'BORANG PENILAIAN PRESTASI KERJA TAHUNAN DAN PEMARKAHAN KOMPETENSI (KPI 2026)',
        paragraphs: [
          'Penilaian prestasi tahunan ini dilaksanakan secara objektif berasaskan pencapaian Petunjuk Prestasi Utama (KPI) yang telah dipersetujui di awal tahun kewangan bagi menyokong pembangunan kerjaya kakitangan.',
          '2. Penilaian merangkumi lima (5) teras kompetensi utama iaitu kecekapan penyampaian kerja, ketepatan pematuhan prosedur, kepimpinan pasukan, daya inovasi serta tahap disiplin dan integriti profesional.',
          '3. Berdasarkan rekod pencapaian suku pertama hingga suku keempat, pegawai dinilai menunjukkan peningkatan ketara dalam pengurusan projek operasi lapangan dengan jumlah markah keseluruhan mencapai kategori Cemerlang (90.0%).',
          '4. Ulasan pembangunan dan cadangan latihan lanjutan yang dipersetujui bersama akan direkodkan untuk pertimbangan pelarasan gaji tahunan serta perancangan penggantian jawatan kepimpinan.',
        ],
        tableHtml: `
          <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:10.5pt;">
            <thead>
              <tr style="background:#059669;color:#FFFFFF;">
                <th style="border:1px solid #CBD5E1;padding:6px;text-align:left;">Kriteria Penilaian Utama</th>
                <th style="border:1px solid #CBD5E1;padding:6px;text-align:center;">Wajaran</th>
                <th style="border:1px solid #CBD5E1;padding:6px;text-align:center;">Skor Dicapai</th>
                <th style="border:1px solid #CBD5E1;padding:6px;text-align:left;">Catatan Pencapaian</th>
              </tr>
            </thead>
            <tbody>
              <tr><td style="border:1px solid #CBD5E1;padding:6px;">1. Penghasilan Kerja &amp; Kualiti</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">30%</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">28 / 30</td><td style="border:1px solid #CBD5E1;padding:6px;">Semua projek siap mendahului jadual</td></tr>
              <tr style="background:#ECFDF5;"><td style="border:1px solid #CBD5E1;padding:6px;">2. Pengetahuan Teknikal &amp; SOP</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">20%</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">18 / 20</td><td style="border:1px solid #CBD5E1;padding:6px;">Tiada penemuan ketidakpatuhan audit</td></tr>
              <tr><td style="border:1px solid #CBD5E1;padding:6px;">3. Kepimpinan &amp; Kerjasama Pasukan</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">20%</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">18 / 20</td><td style="border:1px solid #CBD5E1;padding:6px;">Membimbing 4 staf baharu dengan berkesan</td></tr>
              <tr style="background:#ECFDF5;"><td style="border:1px solid #CBD5E1;padding:6px;">4. Inovasi &amp; Penyelesaian Masalah</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">15%</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">13 / 15</td><td style="border:1px solid #CBD5E1;padding:6px;">Memperkenalkan senarai semak digital</td></tr>
              <tr><td style="border:1px solid #CBD5E1;padding:6px;">5. Disiplin, Masa &amp; Integriti</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">15%</td><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">13 / 15</td><td style="border:1px solid #CBD5E1;padding:6px;">Rekod kehadiran 99.2% sepanjang tahun</td></tr>
              <tr style="background:#D1FAE5;font-weight:bold;"><td style="border:1px solid #CBD5E1;padding:7px;">JUMLAH MARKAH KESELURUHAN</td><td style="border:1px solid #CBD5E1;padding:7px;text-align:center;">100%</td><td style="border:1px solid #CBD5E1;padding:7px;text-align:center;">90 / 100</td><td style="border:1px solid #CBD5E1;padding:7px;">TAHAP: CEMERLANG (GRED A)</td></tr>
            </tbody>
          </table>
        `,
        motto: '“PRESTASI TELUS PEMANGKIN KEMAJUAN”',
        signName: 'PUAN KARTINI BINTI SULAIMAN',
        signRole: 'Ketua Bahagian Operasi · Pegawai Penilai',
      };

    case 'surat-9':
      return {
        orgName: 'AKADEMI LATIHAN KEMAHIRAN & PEMBANGUNAN PROFESIONAL',
        orgSub: 'Modul Kursus Eksekutif · Manual Prosedur Kerja (SOP) Digital',
        orgAddress: 'Pusat Latihan Korporat Pejabat, Cyberjaya, 63000 Selangor',
        themeColor: '#4F46E5',
        refNo: 'PEJABAT/2026/MODUL/09',
        dateText: '9 November 2026',
        recipientHtml:
          '<strong>Sasaran Peserta:</strong> Pegawai Tadbir, Eksekutif Kewangan &amp; Penyelaras Projek<br/><strong>Tempoh Kursus:</strong> 1 Hari Intensif (9:00 Pagi – 5:00 Petang) · Mata CPD: 8 Jam',
        titleUpper: 'MODUL LATIHAN KEMAHIRAN PRODUKTIVITI PEJABAT BERSEPADU DAN PENGURUSAN DOKUMEN',
        paragraphs: [
          '1.0 PENGENALAN MODUL: Kursus ini dirangka khusus bagi melengkapkan peserta dengan kecekapan praktikal mengurus dokumen rasmi, hamparan pengiraan kewangan dan reka bentuk slaid pembentangan bertaraf profesional.',
          '2.0 HASIL PEMBELAJARAN: Setelah menamatkan bengkel ini, peserta berupaya mengautomasikan formula kewangan, menyeragamkan templat surat mengikut piawaian rasmi serta menghasilkan bahan taklimat visual yang meyakinkan.',
          '3.0 KAEDAH PENYAMPAIAN &amp; SOP LATIHAN: Pengajaran dikendalikan secara bengkel amali 70% dan kajian kes 30% dengan bimbingan terus fasilitator berpengalaman bersama semakan tugasan secara masa nyata.',
          '4.0 PENILAIAN &amp; PENSIJILAN: Peserta yang melengkapkan semua empat (4) sesi amali dalam jadual di bawah akan dianugerahkan Sijil Kecekapan Profesional yang diiktiraf bahagian sumber manusia.',
        ],
        tableHtml: `
          <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:10.5pt;">
            <thead>
              <tr style="background:#4F46E5;color:#FFFFFF;">
                <th style="border:1px solid #CBD5E1;padding:6px;text-align:center;">Masa</th>
                <th style="border:1px solid #CBD5E1;padding:6px;text-align:left;">Slot &amp; Tajuk Modul</th>
                <th style="border:1px solid #CBD5E1;padding:6px;text-align:left;">Aktiviti Amali &amp; SOP</th>
              </tr>
            </thead>
            <tbody>
              <tr><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">09:00 – 10:30</td><td style="border:1px solid #CBD5E1;padding:6px;"><strong>Modul 1:</strong> Piawaian Surat &amp; Minit Rasmi</td><td style="border:1px solid #CBD5E1;padding:6px;">Penyediaan kepala surat, jadual tindakan &amp; eksport PDF</td></tr>
              <tr style="background:#EEF2FF;"><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">11:00 – 13:00</td><td style="border:1px solid #CBD5E1;padding:6px;"><strong>Modul 2:</strong> Analitik Lembar &amp; Formula</td><td style="border:1px solid #CBD5E1;padding:6px;">Pembinaan formula SUM, AVERAGE, IF &amp; carta KPI</td></tr>
              <tr><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">14:15 – 15:45</td><td style="border:1px solid #CBD5E1;padding:6px;"><strong>Modul 3:</strong> Slaid Bentang Berimpak</td><td style="border:1px solid #CBD5E1;padding:6px;">Susun atur visual, jadual boleh seret &amp; animasi</td></tr>
              <tr style="background:#EEF2FF;"><td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">16:00 – 17:00</td><td style="border:1px solid #CBD5E1;padding:6px;"><strong>Modul 4:</strong> Penilaian Akhir &amp; Sijil</td><td style="border:1px solid #CBD5E1;padding:6px;">Pembentangan kumpulan &amp; penyampaian sijil tamat kursus</td></tr>
            </tbody>
          </table>
        `,
        motto: '“ILMU DIAMAL, PRODUKTIVITI BERGANDA”',
        signName: 'DR. HANISAH BINTI OTHMAN',
        signRole: 'Ketua Fasilitator Akademi Latihan',
      };

    case 'surat-10':
    default:
      return {
        orgName: 'SEKOLAH MENENGAH KEBANGSAAN / PERSATUAN PELAJAR',
        orgSub: 'Borang Kebenaran Ibu Bapa & Penjaga · Aktiviti Luar / Lawatan Rasmi',
        orgAddress: 'Jalan Ilmu 4, Presint 11, 62300 Putrajaya · Tel: 03-8889 4410',
        themeColor: '#DB2777',
        refNo: 'PEJABAT/2026/KB/310',
        dateText: '9 November 2026',
        recipientHtml:
          '<strong>Kepada Semua Ibu Bapa / Penjaga Murid Terlibat,</strong><br/>Program Lawatan Sambil Belajar &amp; Kem Kepimpinan Pelajar 2026.',
        titleUpper: 'SURAT KEBENARAN IBU BAPA / PENJAGA BAGI PENYERTAAN LAWATAN AKADEMIK DAN AKTIVITI LUAR',
        paragraphs: [
          'Dengan segala hormatnya dimaklumkan bahawa pihak jawatankuasa penganjur akan mengadakan Program Lawatan Sambil Belajar ke Pusat Sains Negara dan Kompleks Inovasi Putrajaya pada hari Sabtu, 21 November 2026 bermula jam 7:30 pagi hingga 4:30 petang.',
          '2. Program ini bertujuan mendedahkan pelajar kepada aplikasi teknologi digital, sains gunaan serta memupuk semangat kepimpinan berpasukan di bawah pengawasan rapi enam (6) orang guru pengiring bertauliah sepanjang masa.',
          '3. Pihak penganjur sentiasa mengutamakan langkah keselamatan, insurans perlindungan kelompok serta penyediaan makanan berkhasiat kepada semua peserta yang mendapat keizinan bertulis daripada ibu bapa atau penjaga.',
          '4. Sehubungan dengan itu, Tuan/Puan dipohon melengkapkan keratan borang pengesahan pelepasan di bawah dan mengembalikannya kepada penyelaras program sebelum 16 November 2026.',
        ],
        tableHtml: `
          <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:10.5pt;">
            <thead>
              <tr style="background:#DB2777;color:#FFFFFF;">
                <th colspan="2" style="border:1px solid #CBD5E1;padding:7px;text-align:left;">BORANG PENGESAHAN PELEPASAN IBU BAPA / PENJAGA</th>
              </tr>
            </thead>
            <tbody>
              <tr><td style="border:1px solid #CBD5E1;padding:6px;width:36%;"><strong>Nama Penuh Pelajar / Anak</strong></td><td style="border:1px solid #CBD5E1;padding:6px;">[Sila isi nama penuh mengikut MyKad / Sijil Lahir]</td></tr>
              <tr style="background:#FDF2F8;"><td style="border:1px solid #CBD5E1;padding:6px;"><strong>No. K/P &amp; Kelas / Tingkatan</strong></td><td style="border:1px solid #CBD5E1;padding:6px;">No. K/P: ____________________ · Kelas: ____________</td></tr>
              <tr><td style="border:1px solid #CBD5E1;padding:6px;"><strong>Nama Ibu Bapa / Penjaga</strong></td><td style="border:1px solid #CBD5E1;padding:6px;">____________________ · No. Telefon Kecemasan: ____________</td></tr>
              <tr style="background:#FDF2F8;"><td style="border:1px solid #CBD5E1;padding:6px;"><strong>Makluman Alahan / Kesihatan</strong></td><td style="border:1px solid #CBD5E1;padding:6px;">Tiada / Ada (Nyatakan): ____________________________</td></tr>
              <tr><td style="border:1px solid #CBD5E1;padding:6px;"><strong>Pengakuan Kebenaran</strong></td><td style="border:1px solid #CBD5E1;padding:6px;">Saya <strong>MENGIZINKAN / TIDAK MENGIZINKAN</strong> anak di bawah jagaan saya menyertai aktiviti ini.</td></tr>
            </tbody>
          </table>
        `,
        motto: '“KESELAMATAN DAN KEJAYAAN PELAJAR KEUTAMAAN KAMI”',
        signName: 'CIKGU MOHD FAIZAL BIN RAMLI',
        signRole: 'Penyelaras Program Lawatan Akademik',
      };
  }
}

export function buildFullSuratTemplate(tmplId: string, title: string): SavedSuratWork {
  if (isResumeTemplateId(tmplId)) {
    return buildFullResumeTemplate(tmplId, title);
  }
  const spec = buildSuratSpec(tmplId, title);
  const crestUrl = generateVisualGraphic('letterhead-crest', spec.themeColor, title);
  const sigUrl = generateVisualGraphic('signature-stroke', spec.themeColor, spec.signName);
  const stampUrl = generateVisualGraphic('official-stamp', '#1D4ED8', 'PEJABAT');

  const fullHtml = `
    <div style="font-family:'Source Serif 4', Georgia, serif; color:#0F172A; line-height:1.52;">
      <!-- HEADER RASMI BERGRAFIK -->
      <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;padding-bottom:10px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <img src="${crestUrl}" alt="Jata Rasmi" style="width:62px;height:62px;flex-shrink:0;" />
          <div>
            <div style="font-size:12.5pt;font-weight:bold;color:${spec.themeColor};letter-spacing:0.3px;">${spec.orgName}</div>
            <div style="font-size:9.5pt;color:#334155;font-weight:bold;">${spec.orgSub}</div>
            <div style="font-size:8.8pt;color:#475569;">${spec.orgAddress}</div>
          </div>
        </div>
      </div>
      <div style="border-top:2.5px solid ${spec.themeColor};border-bottom:1px solid #64748B;height:3px;margin-bottom:12px;"></div>

      <!-- RUJUKAN & TARIKH -->
      <table style="width:100%;border-collapse:collapse;margin-bottom:12px;font-size:10pt;">
        <tr>
          <td style="width:60%;vertical-align:top;"></td>
          <td style="width:40%;vertical-align:top;text-align:left;line-height:1.45;">
            <strong>Rujukan Kami:</strong> ${spec.refNo}<br/>
            <strong>Tarikh:</strong> ${spec.dateText}
          </td>
        </tr>
      </table>

      <!-- BLOK PENERIMA -->
      <div style="margin-bottom:14px;font-size:10.8pt;line-height:1.48;">
        ${spec.recipientHtml}
      </div>

      <p style="margin-bottom:8px;">Tuan/Puan,</p>

      <!-- TAJUK SURAT -->
      <p style="font-weight:bold;text-decoration:underline;text-transform:uppercase;color:${spec.themeColor};margin-bottom:12px;font-size:11pt;line-height:1.4;">
        ${spec.titleUpper}
      </p>

      ${spec.extraHeroHtml || ''}

      <!-- 4 PERENGGAN PENUH -->
      <p style="margin-bottom:10px;text-align:justify;">${spec.paragraphs[0]}</p>
      <p style="margin-bottom:10px;text-align:justify;">${spec.paragraphs[1]}</p>
      <p style="margin-bottom:10px;text-align:justify;">${spec.paragraphs[2]}</p>
      <p style="margin-bottom:10px;text-align:justify;">${spec.paragraphs[3]}</p>

      <!-- JADUAL STRUKTUR / LAMPIRAN -->
      ${spec.tableHtml}

      <p style="margin-top:10px;margin-bottom:8px;">Sekian, terima kasih.</p>
      <p style="font-weight:bold;color:${spec.themeColor};margin-bottom:10px;">${spec.motto}</p>
      <p style="margin-bottom:4px;">Saya yang menjalankan amanah,</p>

      <!-- TANDATANGAN DIGITAL & COP RASMI -->
      <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-top:4px;">
        <div>
          <img src="${sigUrl}" alt="Tandatangan Digital" style="width:165px;height:52px;display:block;" />
          <div style="font-weight:bold;font-size:10.5pt;color:#0F172A;margin-top:2px;">(${spec.signName})</div>
          <div style="font-size:9.8pt;color:#334155;">${spec.signRole}</div>
        </div>
        <div style="text-align:center;">
          <img src="${stampUrl}" alt="Cop Rasmi Pejabat" style="width:92px;height:92px;display:block;" />
        </div>
      </div>
    </div>
  `;

  const chunks = splitHtmlIntoA4PageChunks(fullHtml);
  const stamp = Date.now();
  const pages: SuratPageItem[] = chunks.map((chunk, idx) => ({
    id: `surat-page-${stamp}-${idx + 1}`,
    pageNumber: idx + 1,
    bodyHtml: chunk,
    pageColor: '#FFFFFF',
    backgroundTransparency: 0,
  }));

  return {
    id: `surat-tmpl-${stamp}`,
    type: 'surat',
    title,
    fileFormat: 'docx',
    updatedAt: 'Templat Penuh Rasmi · Sedia Diedit',
    senderName: spec.orgName,
    senderAddress: spec.orgAddress,
    recipientTitle: 'Penerima Rasmi',
    recipientAddress: spec.orgSub,
    dateText: spec.dateText,
    salutation: 'Tuan/Puan,',
    subject: spec.titleUpper,
    bodyHtml: pages[0]?.bodyHtml || fullHtml,
    motto: spec.motto,
    signOffName: spec.signName,
    signOffRole: spec.signRole,
    fontFamily: 'serif',
    fontSize: '11pt',
    margins: { ...DEFAULT_SURAT_MARGINS },
    orientation: 'portrait',
    lineSpacing: '1.5',
    showRuler: false,
    isBlankSheet: true,
    showPageNumber: true,
    pages,
    activePageIndex: 0,
  };
}
