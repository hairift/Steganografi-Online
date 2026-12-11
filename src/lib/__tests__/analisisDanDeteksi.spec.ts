import { describe, expect, it } from 'vitest';
import { sisipLsbPadaPiksel } from '../algoritma/lsb.ts';
import { analisisStatistikGambar, bandingkanDuaGambar } from '../gambar/analisisGambar.ts';
import { jalankanDeteksiHeuristik } from '../gambar/deteksiHeuristik.ts';

describe('Analisis Gambar dan Deteksi Heuristik', () => {
	it('menghitung statistik, histogram RGB, dan perbandingan PSNR/MSE dengan akurat', () => {
		const lebar = 48;
		const tinggi = 48;
		const pikselAsli = new Uint8ClampedArray(lebar * tinggi * 4);
		for (let i = 0; i < lebar * tinggi; i += 1) {
			const o = i * 4;
			pikselAsli[o] = 100;
			pikselAsli[o + 1] = 150;
			pikselAsli[o + 2] = 200;
			pikselAsli[o + 3] = 255;
		}

		const sisip = sisipLsbPadaPiksel({
			dataPiksel: pikselAsli,
			lebar,
			tinggi,
			payload: new TextEncoder().encode('Uji analisis statistik dan perbandingan piksel'),
			terenkripsi: false
		});

		const { statistik, petaLsbRgba } = analisisStatistikGambar(sisip.pikselHasil, lebar, tinggi);
		expect(statistik.jumlahPiksel).toBe(lebar * tinggi);
		expect(petaLsbRgba.length).toBe(pikselAsli.length);

		const { ringkasan, pikselDiffRgba } = bandingkanDuaGambar(
			pikselAsli,
			sisip.pikselHasil,
			lebar,
			tinggi
		);
		expect(ringkasan.jumlahPikselBerbeda).toBeGreaterThan(0);
		expect(ringkasan.maksimumSelisihKanal).toBe(1);
		expect(ringkasan.psnrDb).not.toBeNull();
		expect(ringkasan.psnrDb!).toBeGreaterThan(50);
		expect(pikselDiffRgba.length).toBe(pikselAsli.length);
	});

	it('mendeteksi signature STEG pada deteksi heuristik dan menyertakan catatan keterbatasan', () => {
		const lebar = 64;
		const tinggi = 64;
		const piksel = new Uint8ClampedArray(lebar * tinggi * 4).fill(120);

		const deteksiBersih = jalankanDeteksiHeuristik(piksel, lebar, tinggi);
		expect(deteksiBersih.headerStegraxTerdeteksi).toBe(false);
		expect(deteksiBersih.catatanKeterbatasan.length).toBeGreaterThanOrEqual(3);

		const sisip = sisipLsbPadaPiksel({
			dataPiksel: piksel,
			lebar,
			tinggi,
			payload: new TextEncoder().encode('Payload untuk uji deteksi'),
			terenkripsi: false
		});

		const deteksiStego = jalankanDeteksiHeuristik(sisip.pikselHasil, lebar, tinggi);
		expect(deteksiStego.headerStegraxTerdeteksi).toBe(true);
		expect(deteksiStego.tingkatIndikasiKeseluruhan).toBe('tinggi');
	});
});
