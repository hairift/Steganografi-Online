# Spesifikasi Algoritma Steganografi LSB dan Kriptografi

## 1. Kapasitas dan Kanal Piksel

Setiap piksel dalam buffer `Uint8ClampedArray` memiliki 4 kanal: Merah (`R`), Hijau (`G`), Biru (`B`), dan Transparansi (`A`). StegraX menyisipkan **1 bit** pada bit paling tidak signifikan (LSB, bit 0) untuk masing-masing kanal `R`, `G`, dan `B`, menghasilkan kapasitas **3 bit per piksel**.

- **Kanal Alpha (`A`) diabaikan**: Nilai alpha tidak pernah dimodifikasi sehingga gambar RGBA transparan tidak memunculkan artefak opasitas.
- **Perhitungan Kapasitas**:
  - `totalBitTersedia = lebar * tinggi * 3`
  - `totalByteKotor = Math.floor(totalBitTersedia / 8)`
  - `kapasitasByteBersih = Math.max(0, totalByteKotor - 14)` (dikurangi ukuran header `STEG` 14 byte).
  - Apabila enkripsi aktif, tersedia `kapasitasByteBersih - 44` byte untuk teks UTF-8 (dikurangi 16 byte salt + 12 byte IV + 16 byte authentication tag AES-GCM).

## 2. Struktur Frame Payload (`STEG` v1)

Seluruh payload disusun dalam frame biner berurutan sebelum dipecah menjadi bit MSB-first per byte:

| Offset  | Ukuran | Nama Bidang     | Nilai / Deskripsi                                                 |
| ------- | ------ | --------------- | ----------------------------------------------------------------- |
| 0 - 3   | 4 byte | Magic Header    | `0x53 0x54 0x45 0x47` (`"STEG"`)                                  |
| 4       | 1 byte | Versi Format    | `0x01`                                                            |
| 5       | 1 byte | Flags           | Bit 0 (`0x01`) = `1` jika terenkripsi, `0` jika plaintext UTF-8   |
| 6 - 9   | 4 byte | Panjang Data    | Bilangan bulat 32-bit unsigned big-endian (`uint32`)              |
| 10 - 13 | 4 byte | Checksum CRC-32 | CRC-32 IEEE 802.3 atas `[versi, flags, panjang(4B), dataPayload]` |
| 14+     | N byte | Data Payload    | Teks UTF-8 atau paket biner terenkripsi                           |

Penggunaan CRC-32 memastikan bahwa apabila ada 1 bit saja yang berubah pada metadata maupun isi payload akibat pemotongan, pengubahan ukuran, atau re-kompresi lossy, proses ekstraksi akan mendeteksi kerusakan secara deterministik.

## 3. Codec PNG Bit-Exact

Implementasi HTML Canvas 2D standar pada beberapa peramban melakukan konversi _premultiplied alpha_ saat memproses gambar RGBA yang memiliki piksel dengan nilai alpha di bawah 255. Hal ini dapat mengubah nilai kanal R, G, dan B serta merusak bit LSB.

Untuk mengatasi hal tersebut, `src/lib/gambar/codecPng.ts` mengimplementasikan encoder dan decoder PNG 8-bit langsung memanfaatkan API standar `CompressionStream('deflate')` dan `DecompressionStream('deflate')` sehingga round-trip RGBA transparan bersifat bit-exact.

## 4. Pemisahan Enkripsi (`AES-256-GCM`)

Enkripsi dipisahkan sepenuhnya dari lapisan steganografi:

1. Menghasilkan `salt` acak 16 byte dan `iv` acak 12 byte via `crypto.getRandomValues`.
2. Menurunkan kunci AES-256 melalui `PBKDF2` (`SHA-256`, 310.000 iterasi).
3. Mengenkripsi byte UTF-8 pesan dengan `AES-GCM` menghasilkan `ciphertext` beserta tag autentikasi 16 byte.
4. Menyusun paket `[16B salt][12B IV][ciphertext+tag]` sebagai input payload ke encoder LSB.

## 5. Keterbatasan Algoritma

- **Sensitif terhadap transformasi gambar**: Kompresi JPEG, konversi format lossy, resize, crop, rotasi, atau filter warna menghancurkan bit LSB.
- **Mudah terdeteksi secara statistik**: Penyisipan LSB sekuensial mulai dari piksel pertama menghasilkan perubahan karakteristik pada pasangan nilai (Pairs of Values / PoV) dan keseimbangan bit LSB yang dapat dideteksi melalui uji statistik steganalisis.
