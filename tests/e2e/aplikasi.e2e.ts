import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';

test.describe('StegraX Steganografi Online E2E', () => {
	test('landing page desktop dan mobile responsif tanpa horizontal overflow maupun console error', async ({
		page
	}) => {
		const errorConsole: string[] = [];
		page.on('pageerror', (err) => errorConsole.push(err.message));
		page.on('console', (msg) => {
			if (msg.type() === 'error') {
				errorConsole.push(msg.text());
			}
		});

		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/');
		await expect(page.locator('h1')).toContainText('Steganografi Online');

		// Uji toggle tema gelap <-> terang termasuk Hero section beradaptasi ke Light Mode
		const temaAwal = await page.locator('html').getAttribute('data-tema');
		expect(temaAwal).toBe('gelap');
		const latarHeroGelap = await page
			.locator('main > section')
			.first()
			.evaluate((el) => getComputedStyle(el).backgroundColor);

		await page.getByRole('button', { name: /Aktifkan tema terang/i }).click();
		await expect(page.locator('html')).toHaveAttribute('data-tema', 'terang');
		const latarHeroTerang = await page
			.locator('main > section')
			.first()
			.evaluate((el) => getComputedStyle(el).backgroundColor);
		expect(latarHeroTerang).not.toBe(latarHeroGelap);

		await page.getByRole('button', { name: /Aktifkan tema gelap/i }).click();
		await expect(page.locator('html')).toHaveAttribute('data-tema', 'gelap');

		// Uji status aktif navbar berpindah saat klik Cara Kerja (tidak nyangkut di Beranda)
		const navBeranda = page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', {
			name: 'Beranda'
		});
		const navCaraKerja = page
			.getByRole('navigation', { name: 'Navigasi utama' })
			.getByRole('link', { name: 'Cara Kerja' });
		await expect(navBeranda).toHaveAttribute('aria-current', 'page');
		await navCaraKerja.click();
		await expect(navCaraKerja).toHaveAttribute('aria-current', 'location');
		await expect(navBeranda).not.toHaveAttribute('aria-current', 'page');
		await navBeranda.click();
		await expect(navBeranda).toHaveAttribute('aria-current', 'page');

		// Uji FAQ accordion lewat keyboard
		const tombolFaqKedua = page.getByRole('button', {
			name: /WhatsApp atau Instagram/i
		});
		await tombolFaqKedua.focus();
		await page.keyboard.press('Enter');
		await expect(tombolFaqKedua).toHaveAttribute('aria-expanded', 'true');

		// Cek responsivitas mobile (390x844) dan tidak ada horizontal overflow
		await page.setViewportSize({ width: 390, height: 844 });
		const adaOverflowMobile = await page.evaluate(
			() => document.documentElement.scrollWidth > window.innerWidth + 1
		);
		expect(adaOverflowMobile).toBe(false);

		// Buka menu mobile dan tutup kembali
		await page.getByRole('button', { name: /Toggle menu navigasi/i }).click();
		await expect(page.getByRole('link', { name: /Buka Workspace StegraX/i })).toBeVisible();
		await page.getByRole('button', { name: /Toggle menu navigasi/i }).click();

		expect(errorConsole).toEqual([]);
	});

	test('menampilkan error state yang jelas saat input encode kosong atau file bukan gambar', async ({
		page
	}, testInfo) => {
		await page.goto('/aplikasi?tab=encode');

		// Muat gambar contoh Cirebon lalu coba submit pesan kosong
		await page.getByRole('button', { name: /Muat Foto Contoh/i }).click();
		await expect(page.getByText('contoh-candi-brahu.jpg')).toBeVisible();

		await page.getByRole('button', { name: /Sisipkan Pesan/i }).click();
		await expect(page.getByRole('alert')).toContainText(/Pesan tidak boleh kosong/i);

		// Isi pesan tetapi kosongkan password saat enkripsi aktif
		await page.getByLabel(/Masukkan Pesan Rahasia/i).fill('Uji validasi password');
		await page.getByRole('button', { name: /Sisipkan Pesan/i }).click();
		await expect(page.getByRole('alert')).toContainText(/Password enkripsi wajib diisi/i);

		// Uji unggah file invalid (teks ber-ekstensi .png)
		const pathPalsu = testInfo.outputPath('bukan-gambar.png');
		await fs.writeFile(pathPalsu, 'ini bukan file gambar PNG asli', 'utf8');
		await page.locator('#input-gambar-encode').setInputFiles(pathPalsu);
		await expect(page.getByRole('alert')).toContainText(/magic bytes/i);
	});

	test('round-trip penuh: encode terenkripsi -> download PNG -> decode dengan verifikasi password salah & benar -> analisis & deteksi', async ({
		page
	}, testInfo) => {
		const errorConsole: string[] = [];
		page.on('pageerror', (err) => errorConsole.push(err.message));

		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/aplikasi?tab=encode');

		await page.getByRole('button', { name: /Muat Foto Contoh/i }).click();
		await expect(page.getByText('contoh-candi-brahu.jpg')).toBeVisible();

		const pesanRahasia = 'Pesan uji E2E StegraX Cirebon 2026: Mega Mendung 🔐';
		const passwordBenar = 'KunciRahasia!2026';

		await page.getByLabel(/Masukkan Pesan Rahasia/i).fill(pesanRahasia);
		await page.getByLabel(/Password Enkripsi/i).fill(passwordBenar);

		await page.getByRole('button', { name: /Sisipkan Pesan/i }).click();
		await expect(page.getByText('Siap Diunduh')).toBeVisible({ timeout: 20_000 });

		// Uji unduh PNG lossless ke disk
		const [unduhan] = await Promise.all([
			page.waitForEvent('download'),
			page.getByRole('button', { name: /Unduh PNG Lossless/i }).click()
		]);
		expect(unduhan.suggestedFilename()).toBe('contoh-candi-brahu-stego.png');
		const pathPngHasil = testInfo.outputPath(unduhan.suggestedFilename());
		await unduhan.saveAs(pathPngHasil);
		const stat = await fs.stat(pathPngHasil);
		expect(stat.size).toBeGreaterThan(1000);

		// Pindah ke tab Decode dan unggah PNG hasil unduhan
		await page
			.getByRole('button', { name: /Decode Pesan/i })
			.first()
			.click();
		await page.locator('#input-gambar-decode').setInputFiles(pathPngHasil);
		await expect(page.getByText('Payload Terenkripsi Ditemukan')).toBeVisible({ timeout: 15_000 });

		// Uji password salah ditolak dengan aman
		await page.getByLabel(/Password Dekripsi/i).fill('PasswordYangSalah');
		await page.getByRole('button', { name: /Ekstrak dan Dekripsi/i }).click();
		await expect(page.getByText('Dekripsi Ditolak')).toBeVisible({ timeout: 15_000 });

		// Uji password benar berhasil memulihkan pesan asli
		await page.getByLabel(/Password Dekripsi/i).fill(passwordBenar);
		await page.getByRole('button', { name: /Ekstrak dan Dekripsi/i }).click();
		await expect(page.locator('#output-pesan-ekstrak')).toHaveValue(pesanRahasia, {
			timeout: 15_000
		});

		// Uji tab Analisis Gambar (membandingkan hasil encode terakhir)
		await page
			.getByRole('button', { name: /Analisis Gambar/i })
			.first()
			.click();
		await page.getByRole('button', { name: /Bandingkan Hasil Encode Terakhir/i }).click();
		await expect(page.getByText('Peta Perubahan Piksel (Cyan)')).toBeVisible({ timeout: 15_000 });
		await expect(page.getByText('Histogram Intensitas RGB')).toBeVisible();

		// Uji tab Deteksi Steganografi
		await page
			.getByRole('button', { name: /Deteksi Steganografi/i })
			.first()
			.click();
		await page.getByRole('button', { name: /Periksa Hasil Encode Terakhir/i }).click();
		await expect(page.getByText('Deteksi Deterministik (Signature Cocok)')).toBeVisible({
			timeout: 15_000
		});

		// Cek halaman Dokumentasi
		await page.goto('/dokumentasi');
		await expect(page.locator('h1')).toContainText('Spesifikasi Steganografi LSB');

		expect(errorConsole).toEqual([]);
	});

	test('memastikan halaman dokumentasi dapat diakses lewat navigasi keyboard', async ({ page }) => {
		await page.goto('/');
		const tautanDok = page.getByRole('link', { name: 'Dokumentasi', exact: true }).first();
		await tautanDok.focus();
		await expect(tautanDok).toBeFocused();
		await page.keyboard.press('Enter');
		await expect(page).toHaveURL(/\/dokumentasi/);
		await expect(page.locator('h1')).toBeVisible();
	});
});
