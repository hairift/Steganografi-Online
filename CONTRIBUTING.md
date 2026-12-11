# Panduan Kontribusi

Terima kasih atas ketertarikan Anda untuk berkontribusi pada **StegraX (Steganografi Online)**.

## Alur Kerja Kontribusi

1. Fork repositori `https://github.com/hairift/Steganografi-Online`.
2. Buat branch baru dari `main` dengan nama deskriptif (misalnya `fitur/analisis-rs` atau `perbaikan/validasi-webp`).
3. Pasang dependensi secara lokal:

```bash
npm install
```

4. Jalankan pengembangan dan pengujian selama mengerjakan perubahan:

```bash
npm run dev
npm run check
npm run lint
npm run test:unit -- --run
npm run test:e2e
```

## Standar Kode Sumber

- Gunakan **Bahasa Indonesia** secara konsisten untuk nama variabel, fungsi, tipe domain, komentar, dan teks antarmuka pengguna (kecuali API bawaan standar seperti `Uint8Array`, `CanvasRenderingContext2D`, `AES-GCM`, `PBKDF2`, `OffscreenCanvas`).
- Pastikan tidak ada `any`, tidak ada type assertion tanpa alasan, dan tidak ada duplikasi logika bisnis.
- Pisahkan logika algoritma, enkripsi, validasi, pemrosesan gambar, Web Worker, state, dan komponen UI.
- Setiap bug fix atau fitur baru pada inti algoritma wajib disertai unit test di `src/lib/__tests__/` atau E2E test di `tests/e2e/`.
- Jangan pernah menambahkan dependensi pelacakan, analytics eksternal, atau pengiriman data ke jaringan secara diam-diam.

## Mengajukan Pull Request

- Jelaskan masalah yang diselesaikan dan keputusan teknis yang diambil.
- Pastikan seluruh pemeriksaan (`check`, `lint`, `test:unit`, `test:e2e`, `build`) lulus sebelum mengajukan PR.
