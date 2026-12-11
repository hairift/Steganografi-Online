# Panduan Pengembangan dan Pengujian

## Prasyarat

- Node.js v22 LTS atau lebih baru
- npm v10 atau lebih baru
- Browser Chromium untuk pengujian Playwright (dipasang lewat `npx playwright install chromium`)

## Menjalankan Lingkungan Pengembangan

```bash
git clone https://github.com/hairift/Steganografi-Online.git
cd Steganografi-Online
npm install
npm run dev
```

Aplikasi berjalan secara default di `http://localhost:5173`.

## Perintah Pemeriksaan dan Pengujian

| Perintah                            | Fungsi                                                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------------------- |
| `npm run check`                     | Menjalankan `svelte-kit sync` dan `svelte-check` untuk memeriksa tipe TypeScript dan Svelte |
| `npm run format`                    | Memformat seluruh kode menggunakan Prettier                                                 |
| `npm run lint`                      | Memeriksa format Prettier dan aturan ESLint (`typescript-eslint` + `eslint-plugin-svelte`)  |
| `npm run test:unit -- --run`        | Menjalankan seluruh unit dan integration test menggunakan Vitest                            |
| `npm run test:e2e`                  | Membangun aplikasi lalu menjalankan pengujian E2E browser nyata menggunakan Playwright      |
| `npm run build`                     | Menghasilkan build statis di direktori `build/` melalui `@sveltejs/adapter-static`          |
| `npm run preview`                   | Menjalankan server preview lokal atas hasil build produksi                                  |
| `node scripts/ambil-screenshot.mjs` | Mengambil screenshot aktual aplikasi berjalan ke `docs/assets/screenshots/`                 |

## Catatan Deployment Statis

Proyek menggunakan `@sveltejs/adapter-static` dengan `export const prerender = true` pada `src/routes/+layout.ts`.

- Untuk deployment pada root domain (misalnya Cloudflare Pages): jalankan `npm run build` dan arahkan output ke direktori `build/`.
- Untuk deployment pada subpath GitHub Pages (`/Steganografi-Online`): setel variabel lingkungan `BASE_PATH=/Steganografi-Online` sebelum menjalankan `npm run build`.
