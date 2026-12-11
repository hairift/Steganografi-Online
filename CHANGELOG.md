# Catatan Perubahan (Changelog)

Semua perubahan penting pada proyek **StegraX (Steganografi Online)** dicatat dalam berkas ini dengan mengikuti kaidah Semantic Versioning.

## [1.0.0] - 2026-12-11

### Ditambahkan

- Implementasi algoritma steganografi gambar LSB 3-bit per piksel (kanal R, G, B; kanal Alpha tetap utuh) dengan framing biner `STEG` versi 1 dan checksum CRC-32.
- Codec PNG bit-exact berbasis `CompressionStream` dan `DecompressionStream` untuk menjaga keutuhan bit LSB pada gambar RGBA transparan maupun non-transparan.
- Lapisan enkripsi opsional AES-256-GCM menggunakan Web Crypto API dengan derivasi kunci PBKDF2-HMAC-SHA256 (310.000 iterasi), salt acak 16 byte, dan IV acak 12 byte.
- Validasi file berbasis signature biner (magic bytes PNG, JPEG, WebP) serta pembatasan ukuran file (15 MB) dan dimensi (4096x4096 piksel).
- Eksekusi pemrosesan berat di luar main thread menggunakan Web Worker (`steganografi.worker.ts`) dengan pelaporan progres nyata.
- Landing page publik lengkap dengan identitas visual Mega Mendung khas Cirebon, tema gelap dan terang, kalkulator kapasitas nyata, serta halaman dokumentasi teknis (`/dokumentasi`).
- Workspace aplikasi (`/aplikasi`) dengan modul Beranda, Encode Pesan, Decode Pesan, Analisis Gambar (histogram RGB, peta bit LSB, MSE, PSNR, peta diff piksel cyan), Deteksi Heuristik indikatif, Riwayat Lokal opsional (tanpa plaintext/password), Dokumentasi, dan Pengaturan.
- Suite unit dan integration test Vitest (20 pengujian) serta pengujian E2E Playwright.
- Aset logo SVG original (`logo-ikon.svg`, `logo-horizontal.svg`, `logo-monokrom.svg`, `favicon.svg`) dan screenshot aktual aplikasi berjalan.
