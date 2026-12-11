# Panduan Pengguna StegraX

## 1. Menyisipkan Pesan (Encode)

1. Buka menu **Encode Pesan** di halaman `/aplikasi`.
2. Unggah gambar PNG, JPEG, atau WebP (maksimal 15 MB) dengan drag-and-drop atau klik tombol pemilihan file. Anda juga dapat menekan **Muat Gambar Contoh Cirebon** untuk mencoba langsung.
3. Ketik pesan rahasia pada kolom teks. Perhatikan indikator kapasitas byte UTF-8 agar tidak melampaui batas maksimal gambar.
4. Aktifkan **Enkripsi Pesan dengan AES-256-GCM** dan masukkan password yang kuat apabila isi pesan perlu dilindungi secara kriptografis.
5. Klik **Sisipkan Pesan** dan tunggu progres Web Worker selesai.
6. Klik **Unduh PNG Lossless** untuk menyimpan gambar hasil.

**Penting:** Selalu bagikan gambar hasil dalam bentuk berkas PNG asli (misalnya lampiran email atau mode Dokumen pada aplikasi chat). Jangan mengunggah ulang ke platform yang otomatis mengubah gambar menjadi JPEG atau mengecilkan resolusi.

## 2. Mengekstrak Pesan (Decode)

1. Buka menu **Decode Pesan**.
2. Unggah gambar PNG hasil StegraX (atau klik **Gunakan Hasil Encode Terakhir** jika masih berada dalam satu sesi).
3. Jika gambar berisi payload `STEG` tanpa enkripsi, teks langsung ditampilkan.
4. Jika payload berbendera AES-256-GCM, masukkan password yang tepat lalu klik **Ekstrak dan Dekripsi**.
5. Anda dapat menyalin pesan ke clipboard atau mengekspornya ke berkas `.txt`.

## 3. Analisis Gambar dan Deteksi Heuristik

- **Analisis Gambar**: Memeriksa dimensi, format terdeteksi dari magic bytes, kapasitas bersih, histogram RGB, visualisasi bit plane LSB, serta peta perubahan piksel (warna cyan) lengkap dengan nilai MSE dan PSNR saat dua gambar berdimensi identik dibandingkan.
- **Deteksi Steganografi**: Memberikan pemeriksaan signature `STEG` dan skor indikasi heuristik (keseimbangan LSB, Pairs of Values, serta asimetri zona). Gunakan hasil heuristik sebagai indikasi awal, bukan bukti mutlak.
