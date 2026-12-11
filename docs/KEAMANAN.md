# Keamanan, Privasi, dan Model Ancaman (Threat Model)

## Komitmen Privasi

- **Pemrosesan Lokal Penuh**: Gambar pengangkut, gambar hasil, teks pesan, dan password hanya berada di memori browser pengguna dan diproses dalam Web Worker lokal.
- **Tanpa Pengiriman Jaringan**: Tidak ada unggahan file ke server, tidak ada telemetri tersembunyi, dan tidak ada pelacak analitik pihak ketiga.
- **Tanpa Pencatatan Sensitif**: Plaintext pesan dan password tidak pernah dicatat ke `console.log`, tidak ditulis ke `localStorage`, dan fitur riwayat lokal hanya mencatat metadata non-sensitif (serta nonaktif secara bawaan).

## Mitigasi Ancaman Sisi Klien

| Potensi Risiko                       | Langkah Mitigasi di Kode                                                                        |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Spoofing ekstensi/MIME file          | Validasi magic bytes biner pada 16 byte awal file (`validasiFile.ts`)                           |
| Denial of Service via gambar raksasa | Pembatasan ukuran file 15 MB serta dimensi maksimal 4096x4096 piksel (16,7 MP)                  |
| Kebocoran memori Object URL          | Pencabutan eksplisit `URL.revokeObjectURL` saat preview diganti atau komponen dihancurkan       |
| Pemblokiran UI thread                | Eksekusi manipulasi piksel, CRC-32, analisis, dan enkripsi di `steganografi.worker.ts`          |
| Tampering atau salah password        | Verifikasi integritas ganda via CRC-32 pada frame `STEG` dan authentication tag 16-byte AES-GCM |

## Apa yang Tidak Dilindungi oleh Aplikasi Ini

1. **Steganalisis oleh Pihak Ketiga**: Jika penyerang mencurigai sebuah gambar mengandung pesan dan menjalankan analisis statistik LSB (misalnya Chi-Square, RS Analysis, atau perbandingan dengan gambar asli), perubahan bit LSB dapat terindikasi. Enkripsi AES-256-GCM hanya melindungi isi pesan agar tidak dapat dibaca, bukan menyembunyikan modifikasi piksel.
2. **Kompromi Perangkat Lokal**: Apabila perangkat atau peramban pengguna sudah disusupi malware, keylogger, atau ekstensi peramban berbahaya, kerahasiaan masukan di memori tetap dapat terancam.
3. **Keamanan Password Lemah**: Ketahanan enkripsi AES-256-GCM bergantung pada kekuatan password yang dipilih pengguna. Gunakan frasa sandi yang panjang dan unik.
