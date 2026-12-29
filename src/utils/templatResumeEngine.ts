import {
  DEFAULT_SURAT_MARGINS,
  SavedSuratWork,
  SuratPageItem,
} from '../types/pejabat';
import { splitHtmlIntoA4PageChunks } from './fileOperations';
import { generateVisualGraphic } from './templatGraphicsEngine';

export const RESUME_TEMPLATE_IDS = [
  'resume-1',
  'resume-2',
  'resume-3',
  'resume-4',
  'resume-5',
] as const;

export type ResumeTemplateId = (typeof RESUME_TEMPLATE_IDS)[number];

export function isResumeTemplateId(id: string): id is ResumeTemplateId {
  return (RESUME_TEMPLATE_IDS as readonly string[]).includes(id);
}

/**
 * Generates 5 completely distinct professional DOCX-compatible Resume templates
 * differing in layout structure, typography, copy/domain, and color palette.
 */
export function buildFullResumeTemplate(
  tmplId: ResumeTemplateId,
  title: string
): SavedSuratWork {
  const stamp = Date.now();
  let fullHtml = '';
  let senderName = '';
  let subject = title;
  let fontFamily: SavedSuratWork['fontFamily'] = 'sans';

  if (tmplId === 'resume-1') {
    // 1. EKSEKUTIF KORPORAT (Biru Kelasi · Susun Atur 2 Lajur Sidebar Kiri Gelap)
    const avatarUrl = generateVisualGraphic('avatar-cv', '#1E3A8A', 'NF');
    senderName = 'NURUL FARAHANA BINTI HAKIM';
    subject = 'Resume Eksekutif Korporat — Pengarah Operasi & Strategi';
    fontFamily = 'sans';
    fullHtml = `
      <div style="font-family:Arial,Helvetica,sans-serif;color:#0F172A;line-height:1.45;">
        <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
          <tr>
            <!-- LAJUR KIRI GELAP (SIDEBAR) -->
            <td style="width:33%;vertical-align:top;background:#0F1C30;color:#F8FAFC;padding:20px 16px;">
              <div style="text-align:center;margin-bottom:16px;">
                <img src="${avatarUrl}" alt="Foto Profil" style="width:82px;height:82px;border-radius:50%;border:3px solid #60A5FA;display:inline-block;" />
                <div style="font-size:13pt;font-weight:bold;color:#FFFFFF;margin-top:10px;letter-spacing:0.4px;">NURUL FARAHANA</div>
                <div style="font-size:9pt;color:#93C5FD;font-weight:bold;margin-top:2px;">PENGARAH OPERASI KORPORAT</div>
              </div>

              <div style="border-top:1px solid #334155;padding-top:12px;margin-bottom:14px;font-size:8.8pt;line-height:1.55;">
                <div style="font-size:9.5pt;font-weight:bold;color:#60A5FA;text-transform:uppercase;margin-bottom:6px;">Maklumat Perhubungan</div>
                <div><strong>Telefon:</strong> +60 12-884 2190</div>
                <div><strong>E-mel:</strong> farahana.hakim@korporat.my</div>
                <div><strong>Lokasi:</strong> Bangsar South, Kuala Lumpur</div>
                <div><strong>LinkedIn:</strong> linkedin.com/in/nurulfarahana</div>
              </div>

              <div style="border-top:1px solid #334155;padding-top:12px;margin-bottom:14px;font-size:8.8pt;line-height:1.55;">
                <div style="font-size:9.5pt;font-weight:bold;color:#60A5FA;text-transform:uppercase;margin-bottom:6px;">Teras Kepakaran</div>
                <p style="margin:3px 0;">• Pengurusan Strategik &amp; P&amp;L</p>
                <p style="margin:3px 0;">• Tadbir Urus Korporat (ISO 9001)</p>
                <p style="margin:3px 0;">• Transformasi Operasi Digital</p>
                <p style="margin:3px 0;">• Rundingan Kontrak Bernilai Tinggi</p>
                <p style="margin:3px 0;">• Kepimpinan Pasukan 60+ Staf</p>
              </div>

              <div style="border-top:1px solid #334155;padding-top:12px;font-size:8.8pt;line-height:1.55;">
                <div style="font-size:9.5pt;font-weight:bold;color:#60A5FA;text-transform:uppercase;margin-bottom:6px;">Bahasa &amp; Pensijilan</div>
                <p style="margin:3px 0;"><strong>Bahasa Melayu:</strong> Fasih (Cemerlang)</p>
                <p style="margin:3px 0;"><strong>Bahasa Inggeris:</strong> Fasih (MUET Band 6)</p>
                <p style="margin:6px 0 2px 0;"><strong>PMP®</strong> — Project Management Institute</p>
                <p style="margin:2px 0;"><strong>Lean Six Sigma</strong> — Black Belt</p>
              </div>
            </td>

            <!-- LAJUR KANAN UTAMA -->
            <td style="width:67%;vertical-align:top;background:#FFFFFF;padding:20px 22px;">
              <div style="border-bottom:3px solid #1E3A8A;padding-bottom:8px;margin-bottom:14px;">
                <div style="font-size:16pt;font-weight:bold;color:#0F1C30;">NURUL FARAHANA BINTI HAKIM</div>
                <div style="font-size:10pt;color:#1E3A8A;font-weight:bold;">Pengarah Operasi &amp; Transformasi Perniagaan · 11 Tahun Pengalaman</div>
              </div>

              <div style="margin-bottom:14px;">
                <div style="font-size:10.5pt;font-weight:bold;color:#1E3A8A;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:5px;">Ringkasan Eksekutif</div>
                <p style="font-size:9.6pt;text-align:justify;color:#334155;margin:0;">
                  Pemimpin operasi berwawasan tinggi dengan rekod kepimpinan lebih 11 tahun mengurus portfolio belanjawan RM45 juta setahun. Pakar dalam penstrukturan semula proses kerja, peningkatan margin keuntungan serta pematuhan piawaian kualiti serantau di sektor logistik dan perkhidmatan korporat.
                </p>
              </div>

              <div style="margin-bottom:14px;">
                <div style="font-size:10.5pt;font-weight:bold;color:#1E3A8A;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px;">Pengalaman Kerjaya</div>

                <div style="margin-bottom:10px;">
                  <div style="font-weight:bold;font-size:10pt;color:#0F172A;">Pengarah Operasi Kanan · Meranti Holdings Berhad</div>
                  <div style="font-size:8.6pt;color:#64748B;margin-bottom:4px;">Jan 2022 – Kini · Kuala Lumpur</div>
                  <p style="font-size:9.2pt;margin:2px 0;color:#334155;">• Memacu penjimatan kos operasi tahunan sebanyak 22% (RM6.4 juta) melalui automasi rantaian bekalan dan konsolidasi vendor.</p>
                  <p style="font-size:9.2pt;margin:2px 0;color:#334155;">• Mengetuai 5 jabatan operasi dengan skor kepuasan pelanggan korporat meningkat daripada 81% kepada 96%.</p>
                </div>

                <div style="margin-bottom:10px;">
                  <div style="font-weight:bold;font-size:10pt;color:#0F172A;">Pengurus Operasi &amp; Perancangan · Nusantara Logistics Sdn. Bhd.</div>
                  <div style="font-size:8.6pt;color:#64748B;margin-bottom:4px;">Mac 2018 – Dis 2021 · Shah Alam, Selangor</div>
                  <p style="font-size:9.2pt;margin:2px 0;color:#334155;">• Melaksanakan sistem pemantauan KPI masa nyata di 4 hab pengedaran Semenanjung, mempercepat penghantaran sebanyak 31%.</p>
                  <p style="font-size:9.2pt;margin:2px 0;color:#334155;">• Menyelaras audit ISO 9001:2015 dengan sifar penemuan ketidakpatuhan major selama tiga tahun berturut-turut.</p>
                </div>
              </div>

              <div>
                <div style="font-size:10.5pt;font-weight:bold;color:#1E3A8A;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px;">Pendidikan</div>
                <p style="font-size:9.4pt;margin:3px 0;"><strong>Sarjana Pentadbiran Perniagaan (MBA)</strong> · Universiti Malaya (2019)</p>
                <p style="font-size:9.4pt;margin:3px 0;"><strong>Sarjana Muda Pengurusan Operasi (Kepujian Kelas Pertama)</strong> · UTM Skudai (2015)</p>
              </div>
            </td>
          </tr>
        </table>
      </div>
    `;
  } else if (tmplId === 'resume-2') {
    // 2. MINIMALIS MODEN ZAMRUD (1 Lajur Bersih · Garis Aksen Hijau Zamrud)
    senderName = 'MUHAMMAD DANISH BIN RAZAK';
    subject = 'Resume Minimalis Moden — Pengurus Pemasaran Digital & Jenama';
    fontFamily = 'sans';
    fullHtml = `
      <div style="font-family:Arial,Helvetica,sans-serif;color:#111827;line-height:1.5;padding:6px 4px;">
        <div style="border-left:6px solid #059669;padding-left:16px;margin-bottom:16px;">
          <div style="font-size:19pt;font-weight:bold;color:#064E3B;letter-spacing:-0.3px;">MUHAMMAD DANISH RAZAK</div>
          <div style="font-size:10.5pt;font-weight:bold;color:#059669;margin-top:2px;">PENGURUS PEMASARAN DIGITAL &amp; PERTUMBUHAN JENAMA</div>
          <div style="font-size:9pt;color:#4B5563;margin-top:6px;">
            Petaling Jaya, Selangor &nbsp;|&nbsp; +60 17-445 8920 &nbsp;|&nbsp; danish.razak@digitalmy.com &nbsp;|&nbsp; portfolio.danishrazak.my
          </div>
        </div>

        <div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:8px;padding:12px 14px;margin-bottom:16px;">
          <div style="font-size:9.5pt;font-weight:bold;color:#065F46;text-transform:uppercase;margin-bottom:4px;">Profil Profesional</div>
          <p style="font-size:9.6pt;color:#1F2937;margin:0;text-align:justify;">
            Pakar pemasaran berpacukan data dengan 7 tahun pengalaman membina kempen omnichannel, pengoptimuman enjin carian (SEO/SEM) dan strategi kandungan yang menggandakan perolehan jualan dalam talian lebih 3.4x bagi jenama pengguna di Asia Tenggara.
          </p>
        </div>

        <div style="margin-bottom:16px;">
          <div style="font-size:10.5pt;font-weight:bold;color:#065F46;border-bottom:2px solid #10B981;padding-bottom:4px;margin-bottom:10px;text-transform:uppercase;">Pengalaman Kerja Utama</div>

          <table style="width:100%;border-collapse:collapse;margin-bottom:10px;">
            <tr>
              <td style="width:24%;vertical-align:top;font-size:8.8pt;font-weight:bold;color:#059669;padding-right:10px;">2023 – Kini</td>
              <td style="width:76%;vertical-align:top;">
                <div style="font-size:10pt;font-weight:bold;color:#111827;">Pengurus Pemasaran Digital · Serai Botanics Malaysia</div>
                <p style="font-size:9.3pt;color:#374151;margin:4px 0;">• Mengurus belanjawan iklan berbayar RM1.8 juta/tahun dengan pulangan ROAS purata 5.2x merentasi Meta, TikTok dan Google Ads.</p>
                <p style="font-size:9.3pt;color:#374151;margin:4px 0;">• Meningkatkan trafik organik laman web sebanyak 185% dalam 14 bulan melalui strategi kandungan SEO dwi-bahasa.</p>
              </td>
            </tr>
          </table>

          <table style="width:100%;border-collapse:collapse;margin-bottom:10px;">
            <tr>
              <td style="width:24%;vertical-align:top;font-size:8.8pt;font-weight:bold;color:#059669;padding-right:10px;">2019 – 2023</td>
              <td style="width:76%;vertical-align:top;">
                <div style="font-size:10pt;font-weight:bold;color:#111827;">Pakar Strategi Jenama Kanan · Kinetik Media Agency</div>
                <p style="font-size:9.3pt;color:#374151;margin:4px 0;">• Melancarkan 24 kempen pelancaran produk untuk pelanggan FMCG dan perbankan dengan capaian kumulatif 19 juta tontonan.</p>
                <p style="font-size:9.3pt;color:#374151;margin:4px 0;">• Meraih Anugerah Kempen Digital Terbaik 2022 bagi kategori Pemasaran Prestasi.</p>
              </td>
            </tr>
          </table>
        </div>

        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="width:50%;vertical-align:top;padding-right:12px;">
              <div style="font-size:10pt;font-weight:bold;color:#065F46;border-bottom:2px solid #10B981;padding-bottom:4px;margin-bottom:8px;text-transform:uppercase;">Kemahiran &amp; Alatan</div>
              <p style="font-size:9.2pt;margin:3px 0;">• Google Analytics 4, Looker Studio, Tag Manager</p>
              <p style="font-size:9.2pt;margin:3px 0;">• Meta Business Suite, TikTok Ads, Google Ads</p>
              <p style="font-size:9.2pt;margin:3px 0;">• HubSpot CRM, Mailchimp, Penulisan Iklan</p>
            </td>
            <td style="width:50%;vertical-align:top;padding-left:12px;">
              <div style="font-size:10pt;font-weight:bold;color:#065F46;border-bottom:2px solid #10B981;padding-bottom:4px;margin-bottom:8px;text-transform:uppercase;">Kelayakan Akademik</div>
              <p style="font-size:9.2pt;margin:3px 0;"><strong>Ijazah Sarjana Muda Komunikasi &amp; Pemasaran</strong></p>
              <p style="font-size:8.8pt;color:#4B5563;margin:2px 0;">Universiti Kebangsaan Malaysia (UKM) · CGPA 3.82</p>
              <p style="font-size:8.8pt;color:#059669;margin:4px 0;">Google Certified Digital Marketing Strategist</p>
            </td>
          </tr>
        </table>
      </div>
    `;
  } else if (tmplId === 'resume-3') {
    // 3. KREATIF & REKA BENTUK (Arang & Amber · Banner Dinamik + Grid Kemahiran)
    const avatarUrl = generateVisualGraphic('avatar-cv', '#D97706', 'AZ');
    senderName = 'AISYAH ZAHIRA BINTI OTHMAN';
    subject = 'Resume Kreatif — Ketua Pereka UI/UX & Identiti Visual';
    fontFamily = 'sans';
    fullHtml = `
      <div style="font-family:Arial,Helvetica,sans-serif;color:#18181B;line-height:1.46;">
        <!-- BANNER ATAS ARANG + AKSEN AMBER -->
        <div style="background:#18181B;color:#FFFFFF;padding:18px 20px;border-bottom:5px solid #F59E0B;margin-bottom:16px;">
          <table style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="width:78%;vertical-align:middle;">
                <div style="font-size:18pt;font-weight:bold;letter-spacing:0.6px;color:#FFFFFF;">AISYAH ZAHIRA OTHMAN</div>
                <div style="font-size:10.5pt;font-weight:bold;color:#FBBF24;margin-top:3px;">KETUA PEREKA UI/UX · PENGARAH SENI VISUAL</div>
                <div style="font-size:8.8pt;color:#D4D4D8;margin-top:6px;">
                  aisyah.zahira@studio.my &nbsp;·&nbsp; +60 19-331 7045 &nbsp;·&nbsp; behance.net/aisyahzahira &nbsp;·&nbsp; Pulau Pinang / Kuala Lumpur
                </div>
              </td>
              <td style="width:22%;text-align:right;vertical-align:middle;">
                <img src="${avatarUrl}" alt="Avatar Kreatif" style="width:68px;height:68px;border-radius:14px;border:2px solid #F59E0B;" />
              </td>
            </tr>
          </table>
        </div>

        <div style="margin-bottom:14px;">
          <div style="font-size:10pt;font-weight:bold;color:#B45309;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:4px;">Falsafah Reka Bentuk</div>
          <p style="font-size:9.5pt;color:#27272A;margin:0;text-align:justify;">
            Pereka produk digital dan identiti korporat berpengalaman 8 tahun menggabungkan kejelasan tipografi, penyelidikan pengguna mendalam dan sistem reka bentuk berskala besar untuk aplikasi mudah alih kewangan, e-dagang dan platform SaaS.
          </p>
        </div>

        <!-- METRIK SOROTAN PORTFOLIO -->
        <table style="width:100%;border-collapse:separate;border-spacing:8px 0;margin:0 -8px 14px -8px;">
          <tr>
            <td style="background:#FFFBEB;border:1px solid #FCD34D;border-radius:8px;padding:8px 10px;text-align:center;">
              <div style="font-size:14pt;font-weight:bold;color:#B45309;">40+</div>
              <div style="font-size:8.2pt;color:#52525B;font-weight:bold;">Produk Digital Dilancar</div>
            </td>
            <td style="background:#FFFBEB;border:1px solid #FCD34D;border-radius:8px;padding:8px 10px;text-align:center;">
              <div style="font-size:14pt;font-weight:bold;color:#B45309;">+38%</div>
              <div style="font-size:8.2pt;color:#52525B;font-weight:bold;">Peningkatan Kadar Penukaran</div>
            </td>
            <td style="background:#FFFBEB;border:1px solid #FCD34D;border-radius:8px;padding:8px 10px;text-align:center;">
              <div style="font-size:14pt;font-weight:bold;color:#B45309;">3x</div>
              <div style="font-size:8.2pt;color:#52525B;font-weight:bold;">Anugerah Reka Bentuk Asia</div>
            </td>
          </tr>
        </table>

        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="width:62%;vertical-align:top;padding-right:14px;">
              <div style="font-size:10pt;font-weight:bold;color:#18181B;border-left:4px solid #F59E0B;padding-left:8px;margin-bottom:8px;text-transform:uppercase;">Pengalaman Reka Bentuk</div>
              <div style="margin-bottom:10px;">
                <div style="font-weight:bold;font-size:9.8pt;">Lead Product Designer · PayLaju FinTech</div>
                <div style="font-size:8.4pt;color:#B45309;font-weight:bold;">2022 – Kini</div>
                <p style="font-size:9.1pt;margin:3px 0;color:#3F3F46;">• Membina Design System 180+ komponen antaramuka yang mengurangkan masa pembangunan sebanyak 45%.</p>
                <p style="font-size:9.1pt;margin:3px 0;color:#3F3F46;">• Mereka bentuk semula aliran pendaftaran e-KYC dengan kadar kejayaan meningkat kepada 94%.</p>
              </div>
              <div>
                <div style="font-weight:bold;font-size:9.8pt;">Senior Visual &amp; UX Designer · Rona Kreatif Studio</div>
                <div style="font-size:8.4pt;color:#B45309;font-weight:bold;">2018 – 2022</div>
                <p style="font-size:9.1pt;margin:3px 0;color:#3F3F46;">• Memimpin penjenamaan semula 14 syarikat teknologi dan rangkaian perhotelan butik serantau.</p>
              </div>
            </td>
            <td style="width:38%;vertical-align:top;background:#FAFAFA;border:1px solid #E4E4E7;border-radius:8px;padding:10px 12px;">
              <div style="font-size:9.5pt;font-weight:bold;color:#18181B;margin-bottom:8px;text-transform:uppercase;">Penguasaan Alatan</div>
              <p style="font-size:8.8pt;margin:4px 0;"><strong>Prototaip &amp; UI/UX</strong> — 98%</p>
              <p style="font-size:8.8pt;margin:4px 0;"><strong>Reka Bentuk Vektor &amp; Raster</strong> — 95%</p>
              <p style="font-size:8.8pt;margin:4px 0;"><strong>Animasi &amp; Grafik Gerakan</strong> — 86%</p>
              <p style="font-size:8.8pt;margin:4px 0;"><strong>HTML / Tailwind CSS</strong> — 85%</p>
              <div style="border-top:1px solid #E4E4E7;margin-top:10px;padding-top:8px;">
                <div style="font-size:9pt;font-weight:bold;color:#B45309;">Pendidikan</div>
                <p style="font-size:8.5pt;margin:3px 0;"><strong>B.A. (Hons) Graphic &amp; Interactive Design</strong><br/>Universiti Teknologi MARA (UiTM)</p>
              </div>
            </td>
          </tr>
        </table>
      </div>
    `;
  } else if (tmplId === 'resume-4') {
    // 4. AKADEMIK & PENYELIDIKAN KLASIK (Burgundy · Tipografi Serif Formal)
    senderName = 'DR. HAFIZUDDIN BIN ZAINAL ABIDIN';
    subject = 'Curriculum Vitae Akademik — Pensyarah Kanan & Penyelidik';
    fontFamily = 'serif';
    fullHtml = `
      <div style="font-family:Georgia,'Times New Roman',serif;color:#1C1917;line-height:1.5;">
        <div style="text-align:center;border-bottom:2px solid #7F1D1D;padding-bottom:12px;margin-bottom:14px;">
          <div style="font-size:17pt;font-weight:bold;color:#7F1D1D;letter-spacing:0.6px;">DR. HAFIZUDDIN BIN ZAINAL ABIDIN</div>
          <div style="font-size:10.5pt;font-style:italic;color:#44403C;margin-top:3px;">Pensyarah Kanan · Fakulti Kejuruteraan Bioperubatan &amp; Sains Kesihatan</div>
          <div style="font-size:9pt;color:#57534E;margin-top:5px;">
            Bandar Baru Bangi, Selangor · hafizuddin.za@akademik.edu.my · ORCID: 0000-0002-8491-3310 · +60 13-620 4418
          </div>
        </div>

        <div style="margin-bottom:13px;">
          <div style="font-size:10.5pt;font-weight:bold;color:#7F1D1D;text-transform:uppercase;border-bottom:1px solid #D6D3D1;padding-bottom:3px;margin-bottom:6px;">I. Kelayakan Akademik</div>
          <table style="width:100%;border-collapse:collapse;font-size:9.6pt;">
            <tr>
              <td style="width:18%;font-weight:bold;color:#7F1D1D;padding:3px 0;">2017 – 2021</td>
              <td style="padding:3px 0;"><strong>Ph.D. Kejuruteraan Bioperubatan (Biosensor Klinikal)</strong>, Universiti Putra Malaysia (UPM). Tesis Cemerlang Senat.</td>
            </tr>
            <tr>
              <td style="font-weight:bold;color:#7F1D1D;padding:3px 0;">2014 – 2016</td>
              <td style="padding:3px 0;"><strong>Sarjana Sains (M.Sc.) Kejuruteraan Elektronik</strong>, Universiti Sains Malaysia (USM).</td>
            </tr>
            <tr>
              <td style="font-weight:bold;color:#7F1D1D;padding:3px 0;">2010 – 2014</td>
              <td style="padding:3px 0;"><strong>Ijazah Sarjana Muda Kejuruteraan (Kepujian)</strong>, Universiti Malaya (UM) · Anugerah Dekan 7 Semester.</td>
            </tr>
          </table>
        </div>

        <div style="margin-bottom:13px;">
          <div style="font-size:10.5pt;font-weight:bold;color:#7F1D1D;text-transform:uppercase;border-bottom:1px solid #D6D3D1;padding-bottom:3px;margin-bottom:6px;">II. Pelantikan Akademik &amp; Pentadbiran</div>
          <p style="font-size:9.6pt;margin:4px 0;"><strong>Pensyarah Kanan (DS51)</strong> · Pusat Pengajian Teknologi Kesihatan (2021 – Kini)<br/>Menyelaras 4 kursus prasiswazah, menyelia 6 pelajar Ph.D. dan 9 pelajar Sarjana penyelidikan.</p>
          <p style="font-size:9.6pt;margin:4px 0;"><strong>Felo Penyelidik Pelawat</strong> · Institute of Medical Robotics, Tokyo (2023)<br/>Kolaborasi penyelidikan peranti diagnostik mudah alih berketepatan tinggi.</p>
        </div>

        <div style="margin-bottom:13px;">
          <div style="font-size:10.5pt;font-weight:bold;color:#7F1D1D;text-transform:uppercase;border-bottom:1px solid #D6D3D1;padding-bottom:3px;margin-bottom:6px;">III. Geran Penyelidikan &amp; Penerbitan Terpilih</div>
          <table style="width:100%;border-collapse:collapse;font-size:9.2pt;margin-top:6px;">
            <thead>
              <tr style="background:#7F1D1D;color:#FFFFFF;">
                <th style="border:1px solid #CBD5E1;padding:5px 7px;text-align:left;">Tahun</th>
                <th style="border:1px solid #CBD5E1;padding:5px 7px;text-align:left;">Tajuk Geran / Penerbitan Berindeks (Q1/Q2)</th>
                <th style="border:1px solid #CBD5E1;padding:5px 7px;text-align:right;">Nilai / Impak</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="border:1px solid #D6D3D1;padding:5px 7px;">2025</td>
                <td style="border:1px solid #D6D3D1;padding:5px 7px;">Geran FRGS (KPT): Pembangunan Biosensor Nano Optikal Pantas</td>
                <td style="border:1px solid #D6D3D1;padding:5px 7px;text-align:right;">RM 184,000</td>
              </tr>
              <tr style="background:#FEF2F2;">
                <td style="border:1px solid #D6D3D1;padding:5px 7px;">2024</td>
                <td style="border:1px solid #D6D3D1;padding:5px 7px;"><em>IEEE Sensors Journal</em> — Portable Microfluidic Diagnostics (Penulis Utama)</td>
                <td style="border:1px solid #D6D3D1;padding:5px 7px;text-align:right;">IF 4.3 · Q1</td>
              </tr>
              <tr>
                <td style="border:1px solid #D6D3D1;padding:5px 7px;">2023</td>
                <td style="border:1px solid #D6D3D1;padding:5px 7px;">Geran Industri BioTech: Prototaip Pemantauan Glukosa Tanpa Invasif</td>
                <td style="border:1px solid #D6D3D1;padding:5px 7px;text-align:right;">RM 250,000</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="font-size:9.2pt;color:#44403C;">
          <strong style="color:#7F1D1D;">Rujukan Akademik:</strong> Prof. Dato' Dr. Rahman Ismail (Dekan Fakulti, UPM) · rahman.ismail@upm.edu.my
        </div>
      </div>
    `;
  } else {
    // 5. TEKNOLOGI & KEJURUTERAAN (Slate & Sian · Susun Atur Modular Tech Stack)
    senderName = 'IRFAN HAKIMI BIN SHAMSUDDIN';
    subject = 'Resume Kejuruteraan Perisian — Jurutera Full-Stack & Cloud Kanan';
    fontFamily = 'sans';
    fullHtml = `
      <div style="font-family:'Segoe UI',Arial,sans-serif;color:#0F172A;line-height:1.45;">
        <div style="background:#0F172A;color:#F8FAFC;border-radius:10px;padding:16px 20px;margin-bottom:14px;border-left:6px solid #06B6D4;">
          <div style="font-size:17pt;font-weight:bold;letter-spacing:0.3px;">IRFAN HAKIMI SHAMSUDDIN</div>
          <div style="font-size:10.5pt;color:#22D3EE;font-weight:bold;margin-top:2px;">SENIOR FULL-STACK &amp; CLOUD ARCHITECT (TypeScript · Go · Kubernetes)</div>
          <div style="font-size:8.8pt;color:#CBD5E1;margin-top:6px;">
            Cyberjaya, Selangor &nbsp;•&nbsp; irfan.hakimi@devcloud.my &nbsp;•&nbsp; github.com/irfanhakimi &nbsp;•&nbsp; +60 11-2904 7781
          </div>
        </div>

        <!-- MATRIKS TEKNOLOGI MODULAR -->
        <table style="width:100%;border-collapse:collapse;margin-bottom:14px;font-size:9pt;">
          <tr>
            <td style="width:25%;background:#ECFEFF;border:1px solid #A5F3FC;padding:8px;">
              <div style="font-weight:bold;color:#0E7490;margin-bottom:3px;">FRONTEND</div>
              <div>React, TypeScript, Next.js, Tailwind CSS, WebGL</div>
            </td>
            <td style="width:25%;background:#F8FAFC;border:1px solid #CBD5E1;padding:8px;">
              <div style="font-weight:bold;color:#0F172A;margin-bottom:3px;">BACKEND</div>
              <div>Node.js, Go, Python, PostgreSQL, Redis, GraphQL</div>
            </td>
            <td style="width:25%;background:#ECFEFF;border:1px solid #A5F3FC;padding:8px;">
              <div style="font-weight:bold;color:#0E7490;margin-bottom:3px;">CLOUD &amp; DEVOPS</div>
              <div>GCP, AWS, Docker, Kubernetes, Terraform, CI/CD</div>
            </td>
            <td style="width:25%;background:#F8FAFC;border:1px solid #CBD5E1;padding:8px;">
              <div style="font-weight:bold;color:#0F172A;margin-bottom:3px;">KESELAMATAN</div>
              <div>OAuth 2.0, Zero-Trust API, OWASP, SOC2 Audit</div>
            </td>
          </tr>
        </table>

        <div style="margin-bottom:14px;">
          <div style="font-size:10.2pt;font-weight:bold;color:#0E7490;text-transform:uppercase;border-bottom:2px solid #06B6D4;padding-bottom:3px;margin-bottom:8px;">Pengalaman Kejuruteraan</div>

          <div style="margin-bottom:10px;">
            <table style="width:100%;border-collapse:collapse;">
              <tr>
                <td style="font-weight:bold;font-size:10pt;color:#0F172A;">Principal Software Engineer · AwanGrid Cloud Systems</td>
                <td style="text-align:right;font-size:8.6pt;font-weight:bold;color:#0891B2;">2022 – Kini</td>
              </tr>
            </table>
            <p style="font-size:9.2pt;margin:3px 0;color:#334155;">• Mereka seni bina perkhidmatan mikro berdaya tahan tinggi yang memproses 14,000 transaksi/saat dengan ketersediaan 99.98% SLA.</p>
            <p style="font-size:9.2pt;margin:3px 0;color:#334155;">• Menurunkan kos infrastruktur awan sebanyak 34% melalui pengoptimuman kontena autoskala dan penyimpanan cache Redis berlapis.</p>
          </div>

          <div style="margin-bottom:10px;">
            <table style="width:100%;border-collapse:collapse;">
              <tr>
                <td style="font-weight:bold;font-size:10pt;color:#0F172A;">Full-Stack Engineer · DigitalPay Asia</td>
                <td style="text-align:right;font-size:8.6pt;font-weight:bold;color:#0891B2;">2019 – 2022</td>
              </tr>
            </table>
            <p style="font-size:9.2pt;margin:3px 0;color:#334155;">• Membangunkan papan pemuka peniaga React/TypeScript yang digunakan oleh 42,000+ usahawan PKS di Malaysia dan Singapura.</p>
            <p style="font-size:9.2pt;margin:3px 0;color:#334155;">• Mempercepat masa muat aplikasi web daripada 4.2s kepada 0.9s menggunakan pemecahan kod dan SSR.</p>
          </div>
        </div>

        <table style="width:100%;border-collapse:collapse;font-size:9.2pt;">
          <tr>
            <td style="width:55%;vertical-align:top;padding-right:10px;">
              <div style="font-size:9.8pt;font-weight:bold;color:#0E7490;text-transform:uppercase;margin-bottom:4px;">Projek Sumber Terbuka &amp; Impak</div>
              <p style="margin:2px 0;">• <strong>FastMySQL-Edge:</strong> Pustaka sambungan pangkalan data 2.1k bintang GitHub.</p>
              <p style="margin:2px 0;">• Penceramah Jemputan — Malaysia Cloud &amp; DevOps Summit 2025.</p>
            </td>
            <td style="width:45%;vertical-align:top;padding-left:10px;border-left:2px solid #E2E8F0;">
              <div style="font-size:9.8pt;font-weight:bold;color:#0E7490;text-transform:uppercase;margin-bottom:4px;">Pendidikan &amp; Sijil</div>
              <p style="margin:2px 0;"><strong>B.Sc. Sains Komputer (Kejuruteraan Perisian)</strong> · MMU Cyberjaya</p>
              <p style="margin:2px 0;"><strong>Google Cloud Professional Architect</strong> · AWS Solutions Architect</p>
            </td>
          </tr>
        </table>
      </div>
    `;
  }

  const chunks = splitHtmlIntoA4PageChunks(fullHtml);
  const pages: SuratPageItem[] = chunks.map((chunk, idx) => ({
    id: `surat-page-${stamp}-${idx + 1}`,
    pageNumber: idx + 1,
    bodyHtml: chunk,
    pageColor: '#FFFFFF',
    backgroundTransparency: 0,
  }));

  return {
    id: `surat-resume-${tmplId}-${stamp}`,
    type: 'surat',
    title,
    fileFormat: 'docx',
    updatedAt: 'Templat Resume Profesional · Format DOCX',
    senderName,
    senderAddress: '',
    recipientTitle: '',
    recipientAddress: '',
    dateText: '',
    salutation: '',
    subject,
    bodyHtml: pages[0]?.bodyHtml || fullHtml,
    motto: '',
    signOffName: senderName,
    signOffRole: '',
    fontFamily,
    fontSize: '10pt',
    margins: { ...DEFAULT_SURAT_MARGINS, top: 15, bottom: 15, left: 16, right: 16 },
    orientation: 'portrait',
    lineSpacing: '1.5',
    showRuler: false,
    isBlankSheet: true,
    showPageNumber: false,
    pages,
    activePageIndex: 0,
  };
}

/**
 * Generates bespoke distinct visual thumbnail previews for each of the 5 Resume designs.
 */
export function buildResumeThumbnailSvgMarkup(tmplId: ResumeTemplateId, title: string): string {
  const safeTitle = title
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .slice(0, 28);

  if (tmplId === 'resume-1') {
    // 2-column dark navy sidebar
    return `<svg viewBox="0 0 280 150" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect width="280" height="150" rx="10" fill="#F1F5F9"/>
      <rect x="20" y="10" width="240" height="130" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
      <rect x="20" y="10" width="76" height="130" rx="6" fill="#0F1C30"/>
      <circle cx="58" cy="36" r="14" fill="#60A5FA"/>
      <rect x="34" y="57" width="48" height="4" rx="2" fill="#FFFFFF"/>
      <rect x="38" y="65" width="40" height="3" rx="1.5" fill="#93C5FD"/>
      <rect x="30" y="79" width="52" height="3" rx="1.5" fill="#475569"/>
      <rect x="30" y="87" width="44" height="3" rx="1.5" fill="#475569"/>
      <rect x="30" y="99" width="54" height="3" rx="1.5" fill="#60A5FA"/>
      <rect x="30" y="107" width="46" height="3" rx="1.5" fill="#94A3B8"/>
      <rect x="108" y="22" width="110" height="7" rx="2" fill="#0F1C30"/>
      <rect x="108" y="33" width="136" height="2.5" fill="#1E3A8A"/>
      <rect x="108" y="44" width="132" height="4" rx="2" fill="#CBD5E1"/>
      <rect x="108" y="52" width="122" height="4" rx="2" fill="#E2E8F0"/>
      <rect x="108" y="66" width="68" height="4.5" rx="2" fill="#1E3A8A"/>
      <rect x="108" y="76" width="130" height="4" rx="2" fill="#CBD5E1"/>
      <rect x="108" y="84" width="116" height="4" rx="2" fill="#E2E8F0"/>
      <rect x="108" y="98" width="58" height="4.5" rx="2" fill="#1E3A8A"/>
      <rect x="108" y="108" width="126" height="4" rx="2" fill="#CBD5E1"/>
      <rect x="194" y="120" width="56" height="14" rx="4" fill="#1E3A8A"/>
      <text x="222" y="129.5" font-family="Arial,sans-serif" font-size="6.8" font-weight="bold" fill="#FFFFFF" text-anchor="middle">DOCX · CV</text>
      <text x="108" y="131" font-family="Arial,sans-serif" font-size="6.2" font-weight="bold" fill="#475569">${safeTitle}</text>
    </svg>`;
  }

  if (tmplId === 'resume-2') {
    // Emerald minimalist left-accent layout
    return `<svg viewBox="0 0 280 150" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect width="280" height="150" rx="10" fill="#ECFDF5"/>
      <rect x="20" y="10" width="240" height="130" rx="6" fill="#FFFFFF" stroke="#A7F3D0" stroke-width="1.4"/>
      <rect x="34" y="20" width="5" height="26" rx="2" fill="#059669"/>
      <rect x="46" y="22" width="118" height="7" rx="2" fill="#064E3B"/>
      <rect x="46" y="33" width="90" height="4" rx="2" fill="#10B981"/>
      <rect x="46" y="41" width="144" height="3" rx="1.5" fill="#9CA3AF"/>
      <rect x="34" y="54" width="212" height="20" rx="4" fill="#ECFDF5" stroke="#A7F3D0"/>
      <rect x="42" y="60" width="186" height="3.5" rx="1.5" fill="#065F46" opacity="0.5"/>
      <rect x="42" y="67" width="150" height="3.5" rx="1.5" fill="#065F46" opacity="0.35"/>
      <rect x="34" y="82" width="38" height="4" rx="2" fill="#059669"/>
      <rect x="82" y="82" width="156" height="4" rx="2" fill="#1F2937"/>
      <rect x="82" y="90" width="140" height="3.5" rx="1.5" fill="#D1D5DB"/>
      <rect x="34" y="102" width="38" height="4" rx="2" fill="#059669"/>
      <rect x="82" y="102" width="148" height="4" rx="2" fill="#1F2937"/>
      <rect x="82" y="110" width="132" height="3.5" rx="1.5" fill="#D1D5DB"/>
      <rect x="194" y="120" width="56" height="14" rx="4" fill="#059669"/>
      <text x="222" y="129.5" font-family="Arial,sans-serif" font-size="6.8" font-weight="bold" fill="#FFFFFF" text-anchor="middle">DOCX · CV</text>
      <text x="34" y="131" font-family="Arial,sans-serif" font-size="6.2" font-weight="bold" fill="#065F46">${safeTitle}</text>
    </svg>`;
  }

  if (tmplId === 'resume-3') {
    // Charcoal & Amber Creative Banner + Metric Cards
    return `<svg viewBox="0 0 280 150" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect width="280" height="150" rx="10" fill="#FFFBEB"/>
      <rect x="20" y="10" width="240" height="130" rx="6" fill="#FFFFFF" stroke="#FCD34D" stroke-width="1.3"/>
      <rect x="20" y="10" width="240" height="36" rx="6" fill="#18181B"/>
      <rect x="20" y="43" width="240" height="4" fill="#F59E0B"/>
      <rect x="32" y="19" width="110" height="7" rx="2" fill="#FFFFFF"/>
      <rect x="32" y="30" width="84" height="4" rx="2" fill="#FBBF24"/>
      <rect x="222" y="16" width="24" height="24" rx="6" fill="#F59E0B"/>
      <rect x="32" y="55" width="66" height="20" rx="4" fill="#FFFBEB" stroke="#FCD34D"/>
      <rect x="107" y="55" width="66" height="20" rx="4" fill="#FFFBEB" stroke="#FCD34D"/>
      <rect x="182" y="55" width="66" height="20" rx="4" fill="#FFFBEB" stroke="#FCD34D"/>
      <rect x="32" y="84" width="128" height="4.5" rx="2" fill="#18181B"/>
      <rect x="32" y="93" width="118" height="3.5" rx="1.5" fill="#D4D4D8"/>
      <rect x="32" y="102" width="124" height="3.5" rx="1.5" fill="#E4E4E7"/>
      <rect x="172" y="84" width="76" height="32" rx="4" fill="#FAFAFA" stroke="#E4E4E7"/>
      <rect x="180" y="92" width="54" height="3.5" rx="1.5" fill="#F59E0B"/>
      <rect x="180" y="100" width="44" height="3.5" rx="1.5" fill="#A1A1AA"/>
      <rect x="194" y="121" width="56" height="14" rx="4" fill="#D97706"/>
      <text x="222" y="130.5" font-family="Arial,sans-serif" font-size="6.8" font-weight="bold" fill="#FFFFFF" text-anchor="middle">DOCX · CV</text>
      <text x="32" y="131" font-family="Arial,sans-serif" font-size="6.2" font-weight="bold" fill="#78350F">${safeTitle}</text>
    </svg>`;
  }

  if (tmplId === 'resume-4') {
    // Classic Burgundy Serif Academic CV
    return `<svg viewBox="0 0 280 150" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect width="280" height="150" rx="10" fill="#FEF2F2"/>
      <rect x="20" y="10" width="240" height="130" rx="6" fill="#FFFFFF" stroke="#FECACA" stroke-width="1.3"/>
      <rect x="74" y="20" width="132" height="7" rx="2" fill="#7F1D1D"/>
      <rect x="92" y="31" width="96" height="3.5" rx="1.5" fill="#78716C"/>
      <line x1="36" y1="42" x2="244" y2="42" stroke="#7F1D1D" stroke-width="1.8"/>
      <rect x="36" y="50" width="70" height="4" rx="1.5" fill="#7F1D1D"/>
      <rect x="36" y="59" width="208" height="3.5" rx="1.5" fill="#D6D3D1"/>
      <rect x="36" y="66" width="192" height="3.5" rx="1.5" fill="#E7E5E4"/>
      <rect x="36" y="78" width="208" height="11" rx="2" fill="#7F1D1D"/>
      <rect x="36" y="90" width="208" height="10" fill="#FEF2F2"/>
      <rect x="36" y="101" width="208" height="10" fill="#FFFFFF" stroke="#E7E5E4"/>
      <rect x="194" y="121" width="56" height="14" rx="4" fill="#7F1D1D"/>
      <text x="222" y="130.5" font-family="Arial,sans-serif" font-size="6.8" font-weight="bold" fill="#FFFFFF" text-anchor="middle">DOCX · CV</text>
      <text x="36" y="131" font-family="Georgia,serif" font-size="6.2" font-weight="bold" fill="#7F1D1D">${safeTitle}</text>
    </svg>`;
  }

  // resume-5: Slate & Cyan Tech Modular
  return `<svg viewBox="0 0 280 150" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <rect width="280" height="150" rx="10" fill="#ECFEFF"/>
    <rect x="20" y="10" width="240" height="130" rx="6" fill="#FFFFFF" stroke="#A5F3FC" stroke-width="1.3"/>
    <rect x="28" y="16" width="224" height="30" rx="5" fill="#0F172A"/>
    <rect x="28" y="16" width="5" height="30" rx="2" fill="#06B6D4"/>
    <rect x="42" y="23" width="112" height="6" rx="2" fill="#FFFFFF"/>
    <rect x="42" y="33" width="136" height="3.5" rx="1.5" fill="#22D3EE"/>
    <rect x="28" y="53" width="52" height="22" rx="3" fill="#ECFEFF" stroke="#67E8F9"/>
    <rect x="85" y="53" width="52" height="22" rx="3" fill="#F8FAFC" stroke="#CBD5E1"/>
    <rect x="142" y="53" width="52" height="22" rx="3" fill="#ECFEFF" stroke="#67E8F9"/>
    <rect x="199" y="53" width="52" height="22" rx="3" fill="#F8FAFC" stroke="#CBD5E1"/>
    <rect x="28" y="84" width="90" height="4.5" rx="2" fill="#0E7490"/>
    <rect x="28" y="93" width="220" height="3.5" rx="1.5" fill="#CBD5E1"/>
    <rect x="28" y="101" width="198" height="3.5" rx="1.5" fill="#E2E8F0"/>
    <rect x="28" y="109" width="210" height="3.5" rx="1.5" fill="#CBD5E1"/>
    <rect x="194" y="121" width="56" height="14" rx="4" fill="#0891B2"/>
    <text x="222" y="130.5" font-family="Arial,sans-serif" font-size="6.8" font-weight="bold" fill="#FFFFFF" text-anchor="middle">DOCX · CV</text>
    <text x="28" y="131" font-family="Arial,sans-serif" font-size="6.2" font-weight="bold" fill="#0E7490">${safeTitle}</text>
  </svg>`;
}
