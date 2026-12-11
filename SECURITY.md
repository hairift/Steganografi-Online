# Kebijakan Keamanan (Security Policy)

## Ruang Lingkup Keamanan

**StegraX (Steganografi Online)** adalah aplikasi berbasis peramban (client-side-first). Seluruh pembacaan gambar, penyisipan payload LSB, enkripsi AES-256-GCM melalui Web Crypto API, dan penulisan file PNG dijalankan secara lokal di perangkat pengguna tanpa server backend.

## Versi yang Didukung

| Versi | Status Dukungan |
| ----- | --------------- |
| 1.0.x | Didukung aktif  |

## Melaporkan Kerentanan

Jika Anda menemukan celah keamanan (misalnya potensi XSS, kebocoran objek memori sensitif, cacat validasi input biner, atau kelemahan penanganan kriptografi):

1. Jangan mempublikasikan detail eksploit secara terbuka sebelum perbaikan tersedia.
2. Buka laporan keamanan privat melalui tab **Security > Advisories** pada repositori GitHub `https://github.com/hairift/Steganografi-Online` (atau hubungi pengelola repositori secara langsung jika fitur Advisory tidak aktif).
3. Sertakan langkah reproduksi yang jelas, dampak potensial, dan versi peramban/Node.js yang diuji.

## Pengungkapan Batasan yang Diketahui

Hal-hal berikut merupakan karakteristik desain yang disengaja dan bukan kerentanan tersembunyi:

- Metode steganografi LSB sekuensial tidak tahan terhadap steganalisis statistik (misalnya Chi-Square atau Pairs of Values).
- Payload LSB tidak bertahan terhadap kompresi lossy (JPEG), resize, atau pemotongan gambar.
- Enkripsi AES-256-GCM melindungi kerahasiaan isi pesan, tetapi tidak menyamarkan perubahan bit LSB dari pengamat statistik.
