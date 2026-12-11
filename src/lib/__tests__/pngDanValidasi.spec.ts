import { describe, expect, it } from 'vitest';
import { ekstrakLsbDariPiksel, sisipLsbPadaPiksel } from '../algoritma/lsb.ts';
import { decodePngLangsungKeRgba, encodeRgbaKePngBuffer } from '../gambar/codecPng.ts';
import {
	deteksiFormatDariMagicBytes,
	validasiDimensiGambar,
	validasiFileGambar
} from '../validasi/validasiFile.ts';

describe('Validasi File dan Codec PNG Bit-Exact', () => {
	it('mendeteksi format file dari magic bytes secara akurat dan menolak file palsu', () => {
		const pngMagic = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
		const jpegMagic = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1]);
		const webpMagic = new Uint8Array([
			0x52, 0x49, 0x46, 0x46, 0x10, 0, 0, 0, 0x57, 0x45, 0x42, 0x50
		]);
		const fileTeksPalsu = new TextEncoder().encode('MZExecutableFakeImageData');

		expect(deteksiFormatDariMagicBytes(pngMagic)).toBe('image/png');
		expect(deteksiFormatDariMagicBytes(jpegMagic)).toBe('image/jpeg');
		expect(deteksiFormatDariMagicBytes(webpMagic)).toBe('image/webp');
		expect(deteksiFormatDariMagicBytes(fileTeksPalsu)).toBeNull();
	});

	it('menolak file ber-MIME image/png tetapi berisi teks non-gambar', async () => {
		const filePalsu = new File(['bukan gambar sungguhan'], 'palsu.png', { type: 'image/png' });
		const hasil = await validasiFileGambar(filePalsu);
		expect(hasil.valid).toBe(false);
		expect(hasil.pesanKesalahan).toMatch(/magic bytes/i);
	});

	it('menolak dimensi gambar nol atau ekstrem untuk mencegah DoS memori', () => {
		expect(validasiDimensiGambar(0, 100).valid).toBe(false);
		expect(validasiDimensiGambar(5000, 5000).valid).toBe(false);
		expect(validasiDimensiGambar(1920, 1080).valid).toBe(true);
	});

	it('melakukan round-trip PNG lossless RGBA dengan piksel transparan (A=0, A=128, A=255) secara bit-exact', async () => {
		const lebar = 40;
		const tinggi = 30;
		const pikselAsli = new Uint8ClampedArray(lebar * tinggi * 4);
		for (let i = 0; i < lebar * tinggi; i += 1) {
			const o = i * 4;
			pikselAsli[o] = (i * 11) % 256;
			pikselAsli[o + 1] = (i * 29) % 256;
			pikselAsli[o + 2] = (i * 53) % 256;
			pikselAsli[o + 3] = i % 3 === 0 ? 0 : i % 3 === 1 ? 128 : 255;
		}

		const pesan = 'Uji round-trip RGBA transparan melalui PNG encoder/decoder langsung.';
		const sisip = sisipLsbPadaPiksel({
			dataPiksel: pikselAsli,
			lebar,
			tinggi,
			payload: new TextEncoder().encode(pesan),
			terenkripsi: false
		});

		const bufferPng = await encodeRgbaKePngBuffer(sisip.pikselHasil, lebar, tinggi);
		const hasilDecodePng = await decodePngLangsungKeRgba(bufferPng);

		expect(hasilDecodePng).not.toBeNull();
		expect(hasilDecodePng?.lebar).toBe(lebar);
		expect(hasilDecodePng?.tinggi).toBe(tinggi);
		expect(hasilDecodePng?.piksel).toEqual(sisip.pikselHasil);

		const ekstrak = ekstrakLsbDariPiksel(hasilDecodePng!.piksel, lebar, tinggi);
		expect(ekstrak.ditemukan).toBe(true);
		expect(new TextDecoder().decode(ekstrak.payload)).toBe(pesan);
	});

	it('mengembalikan null dengan aman untuk file PNG korup tanpa throw tak terkendali', async () => {
		const pngCorrupt = new Uint8Array([
			0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, 0,
			10, 0, 0, 0, 10, 8, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0x49, 0x44, 0x41, 0x54, 1, 2, 3
		]);
		const hasil = await decodePngLangsungKeRgba(pngCorrupt.buffer);
		expect(hasil).toBeNull();
	});
});
