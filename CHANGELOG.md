# Catatan Perubahan (Changelog)

Semua perubahan penting pada proyek **StegraX (Steganografi Online)** dicatat dalam berkas ini dengan mengikuti kaidah Semantic Versioning.

## [1.0.2] - 2026-12-11

### Diperbaiki

- Memperbaiki bug tema terang (Light Mode) pada bagian Hero landing page yang sebelumnya masih memakai warna latar dan teks gelap statis sehingga tidak selaras saat pengguna beralih ke tema terang.
- Memperbaiki bug indikator navigasi aktif di `NavbarPublik.svelte` yang sebelumnya selalu tertahan pada tautan "Beranda". Kini tautan aktif (`Beranda`, `Cara Kerja`, `Keamanan`, `Dokumentasi`, `FAQ`) berpindah otomatis saat diklik maupun saat menggulir ke masing-masing bagian melalui `IntersectionObserver` dan `hashchange`.
- Membersihkan seluruh ornamen SVG Mega Mendung prosedural pada hero, pembatas seksi, sidebar, dan empty state, menggantinya dengan ikon struktural yang bersih serta ilustrasi Hero Cirebon Mega Mendung hasil generasi Nano Banana (`static/images/hero-cirebon-megamendung.jpg`).

## [1.0.1] - 2026-12-11

### Diperbaiki dan Disempurnakan

- Mengganti gambar contoh prosedural dengan foto heritage asli _Candi Brahu_ (`static/images/contoh-candi-brahu.jpg`, lisensi CC BY 2.0 oleh Anandajoti Bhikkhu).
- Merancang ulang komposisi visual Hero dengan foto asli _Candi Bajang Ratu_ (`static/images/latar-gapura-bajang-ratu.jpg`, lisensi CC BY 2.0) bernuansa malam biru dan pendar cahaya bulan.
- Memperbarui ornamen Batik Mega Mendung Cirebon pada Hero, pembatas seksi, empty state, dan sidebar menjadi lapisan kontur konsentris bertingkat dengan ujung ikalan spiral (_ukelan_).
- Menghapus elemen dekoratif berlebih pada Hero agar tata letak lebih editorial, bersih, dan terfokus.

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
