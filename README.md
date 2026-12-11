<div align="center">
  <img src="static/brand/logo-horizontal.svg" alt="Logo StegraX - Steganografi Online" width="320" />
  <h1>StegraX (Steganografi Online)</h1>
  <p><strong>Hide. Secure. Protect.</strong></p>
  <p>
    Toolkit steganografi gambar berbasis browser dengan penyisipan LSB, enkripsi opsional AES-256-GCM,
    dan analisis piksel lokal bernuansa visual Mega Mendung Cirebon.
  </p>
</div>

---

## Ringkasan Proyek

**Steganografi Online (StegraX)** adalah aplikasi web sumber terbuka berarsitektur **client-side-first** untuk menyisipkan pesan teks rahasia ke dalam gambar dan mengekstraknya kembali secara lokal di perangkat pengguna. Seluruh proses manipulasi bit piksel, perhitungan checksum integritas, enkripsi kriptografis, hingga penulisan file PNG dijalankan langsung oleh browser menggunakan Web Workers dan Web Crypto API tanpa mengunggah gambar ke server mana pun.

## Screenshot Aplikasi Aktual

Seluruh gambar berikut diambil langsung dari aplikasi berjalan menggunakan otomatisasi Playwright (`docs/SCREENSHOT.md`):

### Landing Page Desktop

![Landing Page Desktop StegraX](docs/assets/screenshots/landing-desktop.png)

### Workspace Encode dan Hasil Nyata

![Hasil Encode StegraX](docs/assets/screenshots/hasil-encode.png)

### Workspace Decode Pesan Terenkripsi

![Dashboard Decode StegraX](docs/assets/screenshots/dashboard-decode.png)

### Analisis Gambar, Histogram RGB, dan Peta Perubahan Piksel

![Analisis Gambar StegraX](docs/assets/screenshots/analisis-gambar.png)

## Fitur Utama

- **Encode Pesan LSB Terstruktur**: Menyisipkan payload dengan format framing `STEG` v1 dan checksum CRC-32 pada 3 kanal warna (`R`, `G`, `B`) tanpa menyentuh kanal Alpha (`A`).
- **Codec PNG Lossless Bit-Exact**: Menggunakan encoder dan decoder PNG 8-bit langsung berbasis `CompressionStream` / `DecompressionStream` sehingga bit LSB pada gambar RGBA ber-alpha tetap utuh.
- **Enkripsi Opsional AES-256-GCM**: Menggunakan Web Crypto API dengan derivasi kunci PBKDF2-HMAC-SHA256 (310.000 iterasi), salt acak 16 byte, dan IV acak 12 byte.
- **Decode Aman dan Informatif**: Memvalidasi header `STEG`, memverifikasi CRC-32, meminta password saat bendera enkripsi aktif, serta menolak password salah atau ciphertext rusak dengan pesan kesalahan yang jelas.
- **Analisis Piksel dan Perbandingan**: Menghitung kapasitas riil, statistik kanal, entropi bit LSB, grafik histogram RGB 256-bin, visualisasi bit plane LSB, nilai MSE/PSNR, dan peta selisih piksel.
- **Deteksi Heuristik Indikatif**: Memeriksa signature `STEG`, keseimbangan bit LSB, simetri _Pairs of Values_ (PoV), dan asimetri zona dengan penjelasan jujur mengenai _false positive_ dan _false negative_.
- **Riwayat Lokal Opsional & Tema Ganda**: Mendukung tema Gelap (midnight navy) dan Terang dengan aksesibilitas keyboard serta riwayat metadata lokal opsional (tanpa pernah menyimpan plaintext atau password).
- **Pemrosesan Off-Main-Thread**: Seluruh beban komputasi berat dijalankan melalui Web Worker (`steganografi.worker.ts`) lengkap dengan pelaporan progres.

## Teknologi yang Digunakan

- **Framework**: SvelteKit 3 + Svelte 5 (Runes) + TypeScript
- **Styling & Ikon**: Tailwind CSS v4 + `@lucide/svelte` + aset SVG custom Mega Mendung
- **Pemrosesan & Keamanan Browser**: HTML Canvas API, `CompressionStream` / `DecompressionStream`, Web Workers, Web Crypto API (`AES-GCM`, `PBKDF2`)
- **Pengujian & Kualitas**: Vitest, Playwright, ESLint, Prettier, `svelte-check`
- **Adapter Build Statis**: `@sveltejs/adapter-static`

## Struktur Arsitektur

Penjelasan lengkap arsitektur modul tersedia di [docs/ARSITEKTUR.md](docs/ARSITEKTUR.md).

```text
src/
├── lib/
│   ├── algoritma/     # Implementasi framing STEG v1 & penyisipan/ekstraksi LSB
│   ├── enkripsi/      # Enkripsi & dekripsi AES-256-GCM + PBKDF2
│   ├── validasi/      # Validasi magic bytes (PNG/JPEG/WebP) & guard dimensi
│   ├── gambar/        # Codec PNG langsung, statistik, histogram, diff, deteksi heuristik
│   ├── workers/       # Web Worker dan klien Promise untuk pemrosesan latar belakang
│   ├── state/         # Pengelolaan tema, pengaturan, dan riwayat lokal opsional
│   ├── utilities/     # CRC-32 dan formatter data
│   ├── types/         # Tipe TypeScript terstruktur
│   └── komponen/      # Komponen brand SVG, komponen umum, dan panel dashboard
└── routes/            # Landing page (/), workspace (/aplikasi), dokumentasi (/dokumentasi)
```

## Instalasi dan Pengembangan

```bash
git clone https://github.com/hairift/Steganografi-Online.git
cd Steganografi-Online
npm install
npm run dev
```

## Build dan Testing

```bash
# Verifikasi tipe TypeScript & Svelte
npm run check

# Pemeriksaan format dan ESLint
npm run lint

# Unit & integration tests (Vitest)
npm run test:unit -- --run

# End-to-end tests di browser Chromium (Playwright)
npx playwright install chromium
npm run test:e2e

# Build produksi statis ke folder build/
npm run build
```

## Deployment Gratis

Aplikasi dikonfigurasi memakai `@sveltejs/adapter-static` dengan prerender penuh sehingga dapat di-host secara gratis tanpa backend:

- **GitHub Pages**: Workflow siap pakai tersedia di `.github/workflows/deploy.yml` dengan `BASE_PATH=/Steganografi-Online`.
- **Cloudflare Pages**: Hubungkan repositori dengan perintah build `npm run build` dan direktori output `build`.

Detail lebih lanjut tersedia di [docs/PENGEMBANGAN.md](docs/PENGEMBANGAN.md).

## Cara Penggunaan Singkat

1. Buka menu **Encode Pesan** di halaman `/aplikasi`.
2. Pilih gambar pengangkut (PNG disarankan; file JPEG/WebP juga dapat diunggah dan akan diekspor menjadi PNG).
3. Tulis pesan rahasia, aktifkan enkripsi AES-256-GCM bila diperlukan, lalu klik **Sisipkan Pesan**.
4. Unduh file PNG hasil dan bagikan secara lossless (hindari kompresi otomatis seperti kiriman foto standar di aplikasi perpesanan).
5. Gunakan **Decode Pesan** untuk mengekstrak pesan kembali, atau **Analisis Gambar** dan **Deteksi Steganografi** untuk meninjau dampaknya pada piksel.

Panduan langkah demi langkah tersedia di [docs/PANDUAN_PENGGUNA.md](docs/PANDUAN_PENGGUNA.md).

## Penjelasan Algoritma, Threat Model, dan Limitasi

- **Algoritma**: Rincian format frame `STEG` v1, bit order, penanganan RGBA, dan lapisan AES-256-GCM dibahas di [docs/ALGORITMA.md](docs/ALGORITMA.md).
- **Threat Model**: Ruang lingkup keamanan sisi klien dan hal-hal yang tidak ditanggung didokumentasikan di [docs/KEAMANAN.md](docs/KEAMANAN.md).
- **Limitasi Penting**:
  - Metode LSB sederhana mudah terdeteksi oleh steganalisis statistik dan tidak tahan terhadap kompresi lossy (JPEG), resize, crop, ataupun manipulasi ulang gambar.
  - Enkripsi AES-256-GCM melindungi kerahasiaan isi pesan, bukan menyembunyikan keberadaan modifikasi bit LSB.

## Roadmap

Lihat rencana pengembangan fitur lanjutan di [docs/ROADMAP.md](docs/ROADMAP.md).

## Kontribusi

Kontribusi sangat terbuka. Silakan baca [CONTRIBUTING.md](CONTRIBUTING.md) dan [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) sebelum mengajukan pull request. Kebijakan pelaporan kerentanan tersedia di [SECURITY.md](SECURITY.md).

## Lisensi dan Aset

Proyek ini dirilis di bawah lisensi [MIT](LICENSE). Seluruh logo SVG dibuat secara original di dalam repositori ini, ilustrasi hero Cirebon Mega Mendung dihasilkan secara khusus untuk proyek ini, dan foto contoh nyata (_Candi Brahu_) bersumber dari Wikimedia Commons oleh Anandajoti Bhikkhu di bawah lisensi [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).

## Tautan Repositori dan Rilis

- **Repositori GitHub**: https://github.com/hairift/Steganografi-Online
- **Rilis**: https://github.com/hairift/Steganografi-Online/releases
