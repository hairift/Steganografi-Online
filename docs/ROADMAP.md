# Peta Jalan Pengembangan (Roadmap)

## Versi 1.0.0 (Rilis Saat Ini)

- Steganografi LSB 3 bit/piksel (R, G, B) dengan frame `STEG` v1 dan checksum CRC-32.
- Codec PNG lossless bit-exact untuk menjaga piksel RGBA transparan.
- Enkripsi opsional AES-256-GCM (PBKDF2-SHA256 310.000 iterasi) berbasis Web Crypto API.
- Pemrosesan penuh via Web Worker tanpa pemblokiran UI.
- Workspace lengkap (Encode, Decode, Analisis Piksel & Histogram RGB, Deteksi Heuristik, Riwayat Lokal opsional, Pengaturan tema Gelap/Terang).

## Rencana Pengembangan Berikutnya

1. **v1.1.0 - Penyisipan LSB Berbasis PRNG Terkunci (Keyed Permutation)**:
   Mengacak urutan indeks piksel penyisipan menggunakan PRNG berbasis kunci sehingga pola penyisipan tidak terkumpul berurutan di baris piksel atas.
2. **v1.2.0 - Dukungan Payload Berkas Biner dan Kompresi Deflate**:
   Mengompresi payload teks besar memakai `CompressionStream` sebelum disisipkan dan mendukung penyisipan berkas kecil terstruktur dengan pemeriksaan batas ketat.
3. **v1.3.0 - Penguatan Analisis RS (Regular-Singular) dan Peta Bit Multi-Plane**:
   Menambahkan metrik RS Analysis pada panel Deteksi dan inspeksi bit plane 0 sampai 7 secara individual pada panel Analisis Gambar.
4. **v2.0.0 - Eksplorasi Steganografi Domain Frekuensi (Eksperimental)**:
   Penelitian dukungan penyisipan pada domain koefisien DCT atau metode adaptif tepi gambar sebagai opsi terpisah dengan dokumentasi kompatibilitas tersendiri.
