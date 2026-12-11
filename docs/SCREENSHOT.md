# Dokumentasi Screenshot Aktual

Seluruh gambar di bawah ini diambil langsung dari aplikasi StegraX yang berjalan melalui `vite preview` menggunakan otomatisasi browser Playwright (`scripts/ambil-screenshot.mjs`). Tidak ada mockup statis maupun gambar buatan generator gambar AI.

## Daftar Screenshot

| Nama Berkas                                    | Tampilan                                                                                                           |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `docs/assets/screenshots/landing-desktop.png`  | Halaman utama publik pada viewport desktop (1440x900, tema gelap) menampilkan hero Cirebon Mega Mendung dan CTA    |
| `docs/assets/screenshots/landing-light.png`    | Halaman utama publik pada viewport desktop (1440x900, tema terang) memverifikasi konsistensi Light Mode            |
| `docs/assets/screenshots/landing-mobile.png`   | Halaman utama publik pada viewport mobile (390x844)                                                                |
| `docs/assets/screenshots/dashboard-encode.png` | Panel Encode sebelum proses penyisipan dengan foto contoh Candi Brahu dimuat                                       |
| `docs/assets/screenshots/hasil-encode.png`     | Hasil encode nyata menampilkan preview berdampingan, metrik bit berubah, durasi, dan status AES-256-GCM            |
| `docs/assets/screenshots/dashboard-decode.png` | Panel Decode nyata setelah verifikasi CRC-32 dan dekripsi AES-256-GCM berhasil                                     |
| `docs/assets/screenshots/analisis-gambar.png`  | Panel Analisis Gambar nyata dengan grafik histogram RGB, bit plane LSB, nilai PSNR, dan peta perubahan piksel cyan |
| `docs/assets/screenshots/dokumentasi.png`      | Halaman dokumentasi teknis terintegrasi (`/dokumentasi`)                                                           |

## Memperbarui Screenshot

Pastikan build terbaru sudah tersedia, lalu jalankan skrip pengambilan screenshot:

```bash
npm run build
node scripts/ambil-screenshot.mjs
```
