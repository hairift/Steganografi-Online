import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

const PORT_PREVIEW = 4174;
const BASE_URL = `http://localhost:${PORT_PREVIEW}`;
const DIR_SCREENSHOT = path.resolve('docs/assets/screenshots');

async function tungguServerSiap(url, maksPercobaan = 30) {
	for (let i = 0; i < maksPercobaan; i += 1) {
		try {
			const res = await fetch(url);
			if (res.ok) return;
		} catch {
			// Server belum siap; tunggu sejenak.
		}
		await new Promise((r) => setTimeout(r, 500));
	}
	throw new Error(`Preview server tidak merespons di ${url}`);
}

async function jalankan() {
	await fs.mkdir(DIR_SCREENSHOT, { recursive: true });

	const prosesPreview = spawn(
		process.execPath,
		['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT_PREVIEW), '--bypass-lock'],
		{
			stdio: 'ignore'
		}
	);

	try {
		await tungguServerSiap(BASE_URL);
		const browser = await chromium.launch({ headless: true });

		try {
			// 1. Landing page desktop (tema gelap + tema terang untuk verifikasi kedua mode)
			const ctxDesktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
			const page = await ctxDesktop.newPage();
			await page.goto(BASE_URL, { waitUntil: 'networkidle' });
			await page.screenshot({
				path: path.join(DIR_SCREENSHOT, 'landing-desktop.png'),
				fullPage: false
			});

			await page.getByRole('button', { name: /Aktifkan tema terang/i }).click();
			await page.screenshot({
				path: path.join(DIR_SCREENSHOT, 'landing-light.png'),
				fullPage: false
			});
			await page.getByRole('button', { name: /Aktifkan tema gelap/i }).click();

			// 2. Dokumentasi
			await page.goto(`${BASE_URL}/dokumentasi`, { waitUntil: 'networkidle' });
			await page.screenshot({
				path: path.join(DIR_SCREENSHOT, 'dokumentasi.png'),
				fullPage: false
			});

			// 3. Dashboard encode (awal dengan foto contoh Candi Brahu terisi)
			await page.goto(`${BASE_URL}/aplikasi?tab=encode`, { waitUntil: 'networkidle' });
			await page.getByRole('button', { name: /Muat Foto Contoh/i }).click();
			await page.getByText('contoh-candi-brahu.jpg').waitFor({ state: 'visible' });
			await page.screenshot({
				path: path.join(DIR_SCREENSHOT, 'dashboard-encode.png'),
				fullPage: false
			});

			// 4. Hasil encode nyata
			const pesanContoh = 'Catatan verifikasi Cirebon Mega Mendung · StegraX v1.0.0';
			const passContoh = 'SandiCirebon2026!';
			await page.getByLabel(/Masukkan Pesan Rahasia/i).fill(pesanContoh);
			await page.getByLabel(/Password Enkripsi/i).fill(passContoh);
			await page.getByRole('button', { name: /Sisipkan Pesan/i }).click();
			await page.getByText('Siap Diunduh').waitFor({ state: 'visible', timeout: 20_000 });
			await page.evaluate(() => window.scrollTo(0, 0));
			await page.screenshot({
				path: path.join(DIR_SCREENSHOT, 'hasil-encode.png'),
				fullPage: false
			});

			// 5. Dashboard decode nyata
			await page.getByRole('button', { name: /Uji di Decode/i }).click();
			await page.getByRole('button', { name: /Gunakan Hasil Encode Terakhir/i }).click();
			await page
				.getByText('Payload Terenkripsi Ditemukan')
				.waitFor({ state: 'visible', timeout: 15_000 });
			await page.getByLabel(/Password Dekripsi/i).fill(passContoh);
			await page.getByRole('button', { name: /Ekstrak dan Dekripsi/i }).click();
			await page.locator('#output-pesan-ekstrak').waitFor({ state: 'visible', timeout: 15_000 });
			await page.screenshot({
				path: path.join(DIR_SCREENSHOT, 'dashboard-decode.png'),
				fullPage: false
			});

			// 6. Analisis gambar nyata (perbandingan asli vs hasil)
			await page
				.getByRole('button', { name: /Analisis Gambar/i })
				.first()
				.click();
			await page.getByRole('button', { name: /Bandingkan Hasil Encode Terakhir/i }).click();
			await page
				.getByText('Peta Perubahan Piksel (Cyan)')
				.waitFor({ state: 'visible', timeout: 15_000 });
			await page.screenshot({
				path: path.join(DIR_SCREENSHOT, 'analisis-gambar.png'),
				fullPage: false
			});

			await ctxDesktop.close();

			// 7. Landing page mobile
			const ctxMobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
			const pageMobile = await ctxMobile.newPage();
			await pageMobile.goto(BASE_URL, { waitUntil: 'networkidle' });
			await pageMobile.screenshot({
				path: path.join(DIR_SCREENSHOT, 'landing-mobile.png'),
				fullPage: false
			});
			await ctxMobile.close();
		} finally {
			await browser.close();
		}
	} finally {
		prosesPreview.kill();
	}

	console.log('Semua screenshot aktual berhasil disimpan ke docs/assets/screenshots/');
}

jalankan().catch((err) => {
	console.error(err);
	process.exit(1);
});
