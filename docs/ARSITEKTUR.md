# Arsitektur Sistem StegraX (Steganografi Online)

## Prinsip Utama

StegraX dibangun dengan arsitektur **client-side-first** menggunakan SvelteKit (adapter statis), TypeScript, Tailwind CSS, Web Crypto API, HTML Canvas API / `CompressionStream`, dan Web Workers. Tidak ada backend server, basis data eksternal, ataupun pengiriman gambar melalui jaringan.

## Struktur Modul

```text
src/
├── lib/
│   ├── algoritma/
│   │   └── lsb.ts                  # Framing payload STEG v1, kapasitas, sisip & ekstrak LSB
│   ├── enkripsi/
│   │   └── kriptografi.ts          # PBKDF2-SHA256 + AES-256-GCM (Web Crypto API)
│   ├── validasi/
│   │   └── validasiFile.ts         # Pemeriksaan magic bytes PNG/JPEG/WebP dan batas dimensi
│   ├── gambar/
│   │   ├── codecPng.ts             # Encoder & decoder PNG lossless 8-bit RGB/RGBA bit-exact
│   │   ├── muatGambar.ts           # Abstraksi pembacaan gambar dan pembuatan PNG
│   │   ├── analisisGambar.ts       # Statistik kanal, histogram 256-bin, MSE/PSNR, peta LSB/diff
│   │   ├── deteksiHeuristik.ts     # Uji signature STEG, keseimbangan LSB, dan PoV
│   │   ├── visualKanvas.ts         # Konversi buffer RGBA ke Object URL
│   │   └── gambarContoh.ts         # Generator gambar contoh Mega Mendung Cirebon lokal
│   ├── workers/
│   │   ├── steganografi.worker.ts  # Eksekusi encode, decode, analisis, dan deteksi off-main-thread
│   │   └── klienWorker.ts          # Pembungkus Promise dan manajemen progres Web Worker
│   ├── state/
│   │   └── aplikasiState.svelte.ts # State tema gelap/terang, pengaturan, dan riwayat lokal opsional
│   ├── utilities/
│   │   ├── crc32.ts                # Perhitungan CRC-32 IEEE 802.3
│   │   └── format.ts               # Formatter ukuran byte, durasi, dan waktu lokal
│   ├── types/                      # Definisi interface TypeScript per domain
│   └── komponen/
│       ├── brand/                  # Logo SVG, ornamen Mega Mendung, dan ilustrasi Cirebon
│       ├── umum/                   # NavbarPublik, FooterPublik, DropzoneGambar
│       └── dashboard/              # Panel Beranda, Encode, Decode, Analisis, Deteksi, Riwayat, dll.
└── routes/
    ├── +page.svelte                # Landing page publik
    ├── aplikasi/+page.svelte       # Workspace aplikasi interaktif
    └── dokumentasi/+page.svelte    # Dokumentasi teknis terintegrasi
```

## Aliran Data Encode

1. **Validasi Masukan (`validasiFile.ts`)**: Memeriksa ukuran file maksimal 15 MB, signature magic bytes biner (bukan sekadar `file.type`), dan dimensi maksimal 4096x4096 piksel.
2. **Pembacaan Piksel (`muatGambar.ts` + `codecPng.ts`)**: File PNG 8-bit RGB/RGBA didekode langsung memakai `DecompressionStream` untuk menghindari modifikasi premultiplied alpha Canvas. Format JPEG/WebP atau PNG varian lain didekode melalui `createImageBitmap` / Canvas.
3. **Pengiriman ke Web Worker (`klienWorker.ts`)**: Komputasi dipindahkan ke `steganografi.worker.ts` agar UI tetap responsif dan dapat menampilkan progres.
4. **Enkripsi Opsional (`kriptografi.ts`)**: Jika password diisi, pesan UTF-8 dienkripsi memakai AES-256-GCM dengan kunci turunan PBKDF2-SHA256 (310.000 iterasi), salt acak 16 byte, dan IV acak 12 byte.
5. **Penyisipan LSB (`lsb.ts`)**: Payload dibungkus header `STEG` + checksum CRC-32 lalu disisipkan ke bit terendah kanal R, G, dan B (3 bit per piksel).
6. **Keluaran PNG Lossless (`codecPng.ts`)**: Piksel hasil dikodekan langsung ke buffer PNG (`IHDR` + `IDAT` + `IEND`), lalu dikirim kembali ke UI sebagai `ArrayBuffer` transferable untuk diunduh.
