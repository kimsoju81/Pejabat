# Pejabat 2.0 (`pejabat.org`)

**Pejabat** ialah suite produktiviti digital dan Progressive Web App (PWA) luar talian sepenuhnya untuk pengguna Malaysia — menggabungkan penyuntingan dokumen rasmi, hamparan formula interaktif, pembentangan slaid, pembaca & penyunting PDF lengkap dengan OCR, kanvas lakaran vektor/imej, studio kolaj foto, studio suntingan video berbilang trek, galeri templat & unsur, serta arkib fail tempatan dalam satu ruang kerja pantas.

- **Domain Rasmi:** [https://pejabat.org](https://pejabat.org)
- **Sokongan Pelayar:** Chrome / Edge / Safari / Firefox / ChromeOS 103+ / Android TWA & Median.co WebView
- **Prinsip Kualiti Media:** Semua foto, imej, dokumen PDF dan video yang dimuat naik daripada peranti pengguna dikekalkan pada dimensi, resolusi dan kualiti asli tanpa pemotongan paksa (*no forced cropping*) atau penurunan kualiti.

---

## Modul Utama

| Modul | Fungsi & Ciri Terkini | Format Eksport / Sokongan |
| --- | --- | --- |
| **Lukis** | Kanvas lakaran vektor & piksel, suntingan foto resolusi asli, toolbar **Tulis** (**Taip Teks** dengan pemformatan teks terpilih bagi warna, tebal, saiz, fon & garis), toolbar **Tanda** (tandatangan & pautan), bentuk, perspektif dan lapisan | `.png`, `.jpg`, `.webp`, `.svg`, `.pdf` |
| **Lembar** | Hamparan jadual pintar dengan bar formula `fx` interaktif moden: penyerlahan sel rujukan secara langsung (bingkai garis putus-putus berwarna), cadangan fungsi automatik (`SUM`, `SUMIF`, `AVERAGE`, `COUNT`, `MAX`, `MIN`, `IF`) & panduan sintaks parameter, **Ketik Sel untuk Rujuk** (*Tap-to-Reference* `< 8px`), pengesahan pantas (`✓` / `✕`), serta butang **+Tambah Baris** dalam toolbar **Bubuh** | `.xlsx`, `.csv`, `.pdf` |
| **Surat** | Penyunting dokumen rasmi A4 berbilang helaian, toolbar **Bubuh** dengan **Susunan Muka Surat** (seret & lepas halaman serta kotak semak padam halaman), Pautan, Tanda, Pembahagian, Klasifikasi (Header/Footer) dan Cari Ganti | `.docx`, `.pdf`, `.txt`, `.html` |
| **Bentang** | Pembina slaid pembentangan profesional dengan **Taip Teks** dalam toolbar **Tulis** (pemformatan teks terpilih/separa tanpa mengubah keseluruhan kotak teks), bentuk, jadual, animasi slaid dan pembentangan skrin penuh | `.pptx`, `.ppt`, `.ppsx`, `.pdf` |
| **PDF** | Pembaca & penyunting dokumen PDF penuh dengan **Taip Teks** terpilih, butang **Pautan** dalam toolbar **Tulis**, **Susunan Muka Surat** dalam toolbar **Bubuh** (seret & lepas halaman + kotak semak **Padam** halaman), **Cari Teks** (sorotan kata kunci kuning tebal di dalam dokumen), dan **Cam Teks** (OCR) | `.pdf`, `.txt`, `.png` |
| **Kolaj** | Studio kolaj foto & grafik berbilang susun atur dengan pengekalan resolusi dan kualiti imej asli daripada peranti | `.png`, `.jpg`, `.pdf` |
| **Layar** | Studio suntingan video garis masa berbilang trek (video & audio `Aud01`/`Aud02`) pada kualiti asli peranti, kawalan **Stabil** (4 hentian penstabilan), **Kabur** (kabur gerakan & campuran), serta laci **Pro**, **Sains** dan **Hijau** (Chroma Key) | `.mp4` (`video/mp4` + audio), `.webm` |
| **Templat** | Galeri **Templat** dan **Unsur** boleh guna semula; item prapasang sistem dilindungi daripada dipadam, manakala templat/unsur yang dimuat naik (*uploaded*) oleh pengguna sendiri boleh diurus dan dipadam melalui kotak semak serta butang **Padam** | Templat dalaman & muat naik pengguna |
| **Laci** | Arkib fail tempatan luar talian sepenuhnya (LocalStorage & IndexedDB), pengurusan draf auto-simpan dan carian pantas | Storan tempatan / JSON |
| **Tetapan** | Pengurusan Profil Rasmi, Aturan sistem & kebenaran PWA, Terma & Syarat (T&C) terkini, dan Tabung Sumbangan | Profil & konfigurasi tempatan |

---

## Sorotan Ciri Baharu

1. **Bar Formula Interaktif (`fx`) dalam Modul Lembar:**
   - **Penyerlahan Sel Rujukan Langsung:** Mengesan koordinat sel atau julat (`/[A-Z]+[0-9]+(?::[A-Z]+[0-9]+)?/gi`) secara masa nyata semasa menaip formula dan memaparkan bingkai garis putus-putus berwarna sepadan pada grid jadual.
   - **Cadangan Fungsi & Panduan Sintaks:** Menyediakan dropdown cadangan fungsi (`SUM`, `SUMIF`, `AVERAGE`, `COUNT`, `MAX`, `MIN`, `IF`) apabila menaip `=` diikuti huruf, serta kapsul panduan parameter aktif selepas kurungan `(` dibuka.
   - **Ketik Sel untuk Rujuk (*Tap-to-Reference*):** Membezakan antara tatalan (*scroll*) dan ketikan statik (`< 8px` pada `onPointerUp`), menggantikan atau menambah rujukan sel mengikut operator terakhir, serta menamatkan mod suntingan dengan bersih apabila butang `✓` (`Enter`) atau `✕` (`Escape`) ditekan.
2. **Pemformatan Teks Terpilih (*Partial Text Selection Formatting*):**
   - Dalam modul **Bentang**, **PDF**, dan **Lukis**, alat **Taip Teks** dalam toolbar **Tulis** memelihara pemilihan teks (`selectionStart` / `selectionEnd` atau julat DOM) supaya perubahan warna, tebal (*bold*), saiz fon, garis tengah (*strikethrough*) dan gaya hanya dikenakan pada teks yang dipilih sahaja.
3. **Pengurusan Susunan Muka Surat (Modul PDF & Surat):**
   - Butang **Susunan** dalam toolbar **Bubuh** membuka tetingkap **Susunan Muka Surat** yang menyokong penyusunan semula halaman secara seret dan lepas (*drag-and-drop*) serta pemilihan kotak semak (*checkbox*) untuk memadam halaman terpilih dengan butang **Padam**.
4. **Perlindungan Aset Modul Templat & Unsur:**
   - Semua templat dan unsur prapasang tidak boleh dipadam bagi mengelakkan kehilangan aset asas. Hanya templat dan unsur yang dimuat naik oleh pengguna sendiri mempunyai kotak semak pilihan dan boleh dipadam menggunakan butang **Padam**.

---

## Keupayaan PWA & PWABuilder (`public/manifest.json` & `public/sw.js`)

Manifest (`public/manifest.json`) dan Service Worker (`public/sw.js`, cache `v5`) menyokong kesemua piawaian PWA moden:

- **`screenshots`** — Tangkap layar desktop (`wide`, `1280x720`) dan mudah alih (`narrow`, `720x1280`) untuk paparan pemasangan kaya (Rich Install UI).
- **`scope_extensions`** — Membenarkan navigasi dalam skop bagi `pejabat.org`, `www.pejabat.org`, `app.pejabat.org`, `auth.pejabat.org`, dan `ms.pejabat.org` bersama pengesahan `public/.well-known/web-app-origin-association`.
- **`related_applications`** — Mengisytiharkan identiti aplikasi web rasmi `org.pejabat.pwa` (`prefer_related_applications: false`).
- **`iarc_rating_id`** — Kod pensijilan umur IARC rasmi untuk kedai aplikasi.
- **`file_handlers`** — Buka terus fail `.docx`, `.doc`, `.rtf`, `.txt`, `.pdf`, `.xlsx`, `.xls`, `.csv`, `.ods`, `.pptx`, `.ppt`, `.ppsx`, `.odp`, `.png`, `.jpg`, `.webp`, `.svg`, `.mp4`, `.webm`, `.mov`, dan `.layar` terus ke modul berkaitan (`surat`, `pdf`, `lembar`, `bentang`, `lukis`, `layar`).
- **`launch_handler`** — Mod `["focus-existing", "auto"]` untuk memfokuskan tetingkap Pejabat sedia ada tanpa membuka salinan berganda.
- **`protocol_handlers`** — Sokongan protokol tersuai `web+pejabat:` dan `mailto:`.
- **`share_target`** — Terima teks, pautan dan fail media melalui `POST /share-target` (`multipart/form-data`) daripada aplikasi lain pada OS.
- **`widgets`** — Widget Windows Adaptive Card (`pejabat-quick-widget`) dengan templat & data JSON dinamik di `public/widgets/`.
- **`edge_side_panel`** — Sokongan panel bar sisi pelayar (`preferred_width: 480`).
- **`display_override` (`tabbed`) & `tab_strip`** — Sokongan mod bertab desktop bersama `home_tab` dan `new_tab_button`.
- **`note_taking`** — Pintasan nota baharu terus ke `./index.html?module=surat&action=new-note`.
- **Service Worker (`public/sw.js`)**:
  - **Luar Talian (App Shell)** dengan strategi *Network-First* (`cache: 'no-cache'`) untuk `manifest.json`, `index.html`, `web-app-origin-association`, dan fail widget supaya kemas kini domain `pejabat.org` dipaparkan serta-merta.
  - **Background Sync API** (`sync` — `pejabat-sync-laci`) untuk menyegerakkan data tertangguh apabila internet pulih.
  - **Periodic Background Sync API** (`periodicsync` — `pejabat-periodic-sync`) untuk menyegarkan aset teras dan widget secara berkala.
  - **Web Push Notifications API** (`push`, `pushsubscriptionchange`, `notificationclick`).

---

## Pembangunan Tempatan

Prasyarat: **Node.js 20+** dan **npm**.

```bash
# 1. Pasang pakej
npm install

# 2. Jalankan pelayan pembangunan (port 3000)
npm run dev

# 3. Semak TypeScript
npm run lint

# 4. Bina produksi ke folder dist/
npm run build

# 5. Pratonton binaan produksi
npm run preview
```

---

## Penerbitan (Deployment)

### GitHub Pages
- Aliran kerja automatik tersedia di `.github/workflows/deploy-pages.yml` (dicetuskan apabila menolak ke cabang `main`).
- Fail `public/CNAME` mengandungi `pejabat.org` supaya pautan domain tersuai tidak hilang setiap kali penerbitan baharu dijalankan.

### Netlify
- Dikonfigurasikan melalui `netlify.toml` dan `public/_redirects`:
  - `Cache-Control: no-cache, no-store, must-revalidate` untuk `/`, `/index.html`, `/sw.js`, `/manifest.json`, `/.well-known/*`, dan `/widgets/*`.
  - Pengalihan kanonik `301` daripada `https://www.pejabat.org/*` ke `https://pejabat.org/:splat`.
  - Sandaran SPA `/* -> /index.html 200`.

---

## Kemas Kini DNS & Penyegaran Segera Domain `pejabat.org`

Untuk memastikan perubahan baharu pada **`pejabat.org`** (manifest, ikon, Service Worker dan tetapan PWA) segar semula serta-merta di pelayar dan pengesah PWABuilder:

### 1. Tetapkan Rekod DNS dengan TTL Rendah (`300` saat / 5 minit)
Kemas kini tetapan DNS di panel pendaftar domain anda (contoh: Cloudflare, Namecheap, Porkbun, atau GoDaddy):

#### Pilihan A — Hosting di GitHub Pages
| Jenis | Nama / Host | Nilai (Value) | TTL |
| --- | --- | --- | --- |
| `A` | `@` | `185.199.108.153` | `300` |
| `A` | `@` | `185.199.109.153` | `300` |
| `A` | `@` | `185.199.110.153` | `300` |
| `A` | `@` | `185.199.111.153` | `300` |
| `AAAA` | `@` | `2606:50c0:8000::153` | `300` |
| `AAAA` | `@` | `2606:50c0:8001::153` | `300` |
| `AAAA` | `@` | `2606:50c0:8002::153` | `300` |
| `AAAA` | `@` | `2606:50c0:8003::153` | `300` |
| `CNAME` | `www` | `<username>.github.io` | `300` |

#### Pilihan B — Hosting di Netlify
| Jenis | Nama / Host | Nilai (Value) | TTL |
| --- | --- | --- | --- |
| `A` / `ALIAS` | `@` | `75.2.60.5` (atau `apex-loadbalancer.netlify.com`) | `300` |
| `CNAME` | `www` | `<nama-laman>.netlify.app` | `300` |

*(Pilihan subdomain `scope_extensions`: halakan `app`, `auth`, dan `ms` sebagai `CNAME` ke hos yang sama jika digunakan.)*

### 2. Kosongkan Cache DNS & CDN (Instant Refresh)
1. **Cloudflare / CDN:** Klik **Caching → Configuration → Purge Everything** selepas penerbitan.
2. **Pengosongan Resolver Awam (pilihan untuk kesan serta-merta):**
   - Google Public DNS: [https://dns.google/cache](https://dns.google/cache) → masukkan `pejabat.org` (jenis `A`, `AAAA`, `CNAME`) dan tekan **Flush Cache**.
   - Cloudflare 1.1.1.1: [https://one.one.one.one/purge-cache/](https://one.one.one.one/purge-cache/) → masukkan `pejabat.org` dan tekan **Purge Cache**.
3. **Pengesahan Aplikasi:**
   - Buka `https://pejabat.org/manifest.json` untuk mengesahkan medan baharu dimuatkan tanpa cache lama.
   - Service Worker `v5` dan pendaftaran `updateViaCache: 'none'` di `src/main.tsx` akan memaksa pelanggan sedia ada memadam cache `v4` secara automatik dan memuat semula tetapan baharu.
