import { describe, expect, it } from 'vitest';
import {
	ekstrakLsbDariPiksel,
	hitungKapasitasGambar,
	sisipLsbPadaPiksel
} from '../algoritma/lsb.ts';

function buatPikselSampel(lebar: number, tinggi: number, isiAlphaAcak = false): Uint8ClampedArray {
	const piksel = new Uint8ClampedArray(lebar * tinggi * 4);
	for (let i = 0; i < lebar * tinggi; i += 1) {
		const offset = i * 4;
		piksel[offset] = (i * 37) % 256;
		piksel[offset + 1] = (i * 73 + 41) % 256;
		piksel[offset + 2] = (i * 109 + 17) % 256;
		piksel[offset + 3] = isiAlphaAcak ? (i % 3 === 0 ? 0 : i % 3 === 1 ? 128 : 255) : 255;
	}
	return piksel;
}

describe('Algoritma LSB Steganografi', () => {
	it('melakukan round-trip encode dan decode pesan teks normal', () => {
		const lebar = 64;
		const tinggi = 64;
		const piksel = buatPikselSampel(lebar, tinggi);
		const pesanAsli = 'Pesan rahasia StegraX untuk pengujian integritas LSB.';
		const payload = new TextEncoder().encode(pesanAsli);

		const hasilSisip = sisipLsbPadaPiksel({
			dataPiksel: piksel,
			lebar,
			tinggi,
			payload,
			terenkripsi: false
		});

		const hasilEkstrak = ekstrakLsbDariPiksel(hasilSisip.pikselHasil, lebar, tinggi);
		expect(hasilEkstrak.ditemukan).toBe(true);
		expect(hasilEkstrak.header?.terenkripsi).toBe(false);
		expect(new TextDecoder().decode(hasilEkstrak.payload)).toBe(pesanAsli);
	});

	it('mendukung pesan Unicode multibyte termasuk emoji dan aksara Nusantara', () => {
		const lebar = 96;
		const tinggi = 96;
		const piksel = buatPikselSampel(lebar, tinggi);
		const pesanUnicode = 'Cirebon Mega Mendung ☁️🔐 · ᮞᮥᮔ᮪ᮓ · ꦲꦏ꧀ꦱꦫ · 日本語テスト';
		const payload = new TextEncoder().encode(pesanUnicode);

		const hasilSisip = sisipLsbPadaPiksel({
			dataPiksel: piksel,
			lebar,
			tinggi,
			payload,
			terenkripsi: false
		});

		const hasilEkstrak = ekstrakLsbDariPiksel(hasilSisip.pikselHasil, lebar, tinggi);
		expect(hasilEkstrak.ditemukan).toBe(true);
		expect(new TextDecoder().decode(hasilEkstrak.payload)).toBe(pesanUnicode);
	});

	it('menangani payload kosong (0 byte) secara valid pada level framing', () => {
		const lebar = 16;
		const tinggi = 16;
		const piksel = buatPikselSampel(lebar, tinggi);
		const payloadKosong = new Uint8Array(0);

		const hasilSisip = sisipLsbPadaPiksel({
			dataPiksel: piksel,
			lebar,
			tinggi,
			payload: payloadKosong,
			terenkripsi: false
		});

		const hasilEkstrak = ekstrakLsbDariPiksel(hasilSisip.pikselHasil, lebar, tinggi);
		expect(hasilEkstrak.ditemukan).toBe(true);
		expect(hasilEkstrak.payload?.byteLength).toBe(0);
	});

	it('menangani payload tepat sebesar kapasitas maksimal gambar kecil dan besar', () => {
		// Gambar kecil 8x8 -> 64 piksel -> 192 bit = 24 byte kotor -> 10 byte bersih.
		const kapasitasKecil = hitungKapasitasGambar(8, 8);
		expect(kapasitasKecil.kapasitasByteBersih).toBe(10);

		const payloadMaksKecil = new Uint8Array(kapasitasKecil.kapasitasByteBersih);
		for (let i = 0; i < payloadMaksKecil.length; i += 1) {
			payloadMaksKecil[i] = (i * 19 + 5) & 0xff;
		}
		const pikselKecil = buatPikselSampel(8, 8);
		const sisipKecil = sisipLsbPadaPiksel({
			dataPiksel: pikselKecil,
			lebar: 8,
			tinggi: 8,
			payload: payloadMaksKecil,
			terenkripsi: false
		});
		const ekstrakKecil = ekstrakLsbDariPiksel(sisipKecil.pikselHasil, 8, 8);
		expect(ekstrakKecil.ditemukan).toBe(true);
		expect(ekstrakKecil.payload).toEqual(payloadMaksKecil);

		// Gambar besar 256x256 -> kapasitas bersih tepat penuh.
		const kapasitasBesar = hitungKapasitasGambar(256, 256);
		const payloadMaksBesar = new Uint8Array(kapasitasBesar.kapasitasByteBersih);
		payloadMaksBesar.fill(0xab);
		const pikselBesar = buatPikselSampel(256, 256);
		const sisipBesar = sisipLsbPadaPiksel({
			dataPiksel: pikselBesar,
			lebar: 256,
			tinggi: 256,
			payload: payloadMaksBesar,
			terenkripsi: false
		});
		const ekstrakBesar = ekstrakLsbDariPiksel(sisipBesar.pikselHasil, 256, 256);
		expect(ekstrakBesar.ditemukan).toBe(true);
		expect(ekstrakBesar.payload?.byteLength).toBe(kapasitasBesar.kapasitasByteBersih);
	});

	it('menolak payload yang melebihi kapasitas gambar dengan error informatif', () => {
		const lebar = 16;
		const tinggi = 16;
		const kapasitas = hitungKapasitasGambar(lebar, tinggi);
		const payloadBerlebih = new Uint8Array(kapasitas.kapasitasByteBersih + 1);
		const piksel = buatPikselSampel(lebar, tinggi);

		expect(() =>
			sisipLsbPadaPiksel({
				dataPiksel: piksel,
				lebar,
				tinggi,
				payload: payloadBerlebih,
				terenkripsi: false
			})
		).toThrow(/melebihi kapasitas/i);
	});

	it('mempertahankan kanal Alpha RGBA tanpa perubahan saat penyisipan LSB', () => {
		const lebar = 32;
		const tinggi = 32;
		const pikselRgba = buatPikselSampel(lebar, tinggi, true);
		const payload = new TextEncoder().encode('Uji kanal alpha tetap utuh');

		const hasilSisip = sisipLsbPadaPiksel({
			dataPiksel: pikselRgba,
			lebar,
			tinggi,
			payload,
			terenkripsi: false
		});

		for (let i = 3; i < pikselRgba.length; i += 4) {
			expect(hasilSisip.pikselHasil[i]).toBe(pikselRgba[i]);
		}

		const hasilEkstrak = ekstrakLsbDariPiksel(hasilSisip.pikselHasil, lebar, tinggi);
		expect(hasilEkstrak.ditemukan).toBe(true);
		expect(new TextDecoder().decode(hasilEkstrak.payload)).toBe('Uji kanal alpha tetap utuh');
	});

	it('melaporkan header_tidak_ditemukan pada gambar bersih tanpa payload', () => {
		const piksel = buatPikselSampel(32, 32);
		const hasil = ekstrakLsbDariPiksel(piksel, 32, 32);
		expect(hasil.ditemukan).toBe(false);
		expect(hasil.alasanGagal).toBe('header_tidak_ditemukan');
	});

	it('mendeteksi data rusak melalui checksum CRC-32 ketika bit payload berubah', () => {
		const lebar = 40;
		const tinggi = 40;
		const piksel = buatPikselSampel(lebar, tinggi);
		const payload = new TextEncoder().encode('Integritas payload harus terverifikasi CRC32');

		const hasilSisip = sisipLsbPadaPiksel({
			dataPiksel: piksel,
			lebar,
			tinggi,
			payload,
			terenkripsi: false
		});

		// Rusak 1 bit LSB jauh setelah header (piksel ke-80, kanal R).
		const pikselRusak = new Uint8ClampedArray(hasilSisip.pikselHasil);
		pikselRusak[80 * 4] ^= 1;

		const hasilEkstrak = ekstrakLsbDariPiksel(pikselRusak, lebar, tinggi);
		expect(hasilEkstrak.ditemukan).toBe(false);
		expect(hasilEkstrak.alasanGagal).toBe('checksum_rusak');
	});
});
