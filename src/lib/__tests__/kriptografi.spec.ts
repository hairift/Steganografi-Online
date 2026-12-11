import { describe, expect, it } from 'vitest';
import { ekstrakLsbDariPiksel, sisipLsbPadaPiksel } from '../algoritma/lsb.ts';
import { dekripsiPesan, enkripsiPesan } from '../enkripsi/kriptografi.ts';
import type { KonfigurasiKriptografi } from '../types/enkripsi.ts';

// Gunakan konfigurasi iterasi lebih ringan khusus untuk mempercepat unit test terisolasi,
// sementara satu test tetap memverifikasi konfigurasi produksi baku 310.000 iterasi.
const KONFIG_CEPAT: KonfigurasiKriptografi = {
	iterasiPbkdf2: 5000,
	panjangSaltByte: 16,
	panjangIvByte: 12,
	panjangTagGcmByte: 16
};

describe('Enkripsi AES-256-GCM dan Round-Trip LSB', () => {
	it('mengenkripsi dan mendekripsi pesan dengan parameter produksi baku', async () => {
		const pesan = 'Rahasia penting Cirebon-2026 🔐';
		const password = 'KunciSangatKuat!#99';

		const paket = await enkripsiPesan(pesan, password);
		const hasilDekripsi = await dekripsiPesan(paket, password);
		expect(hasilDekripsi).toBe(pesan);
	});

	it('menghasilkan salt dan IV acak unik pada setiap pemanggilan enkripsi', async () => {
		const pesan = 'Pesan identik';
		const password = 'PasswordSama';

		const paket1 = await enkripsiPesan(pesan, password, KONFIG_CEPAT);
		const paket2 = await enkripsiPesan(pesan, password, KONFIG_CEPAT);

		expect(paket1).not.toEqual(paket2);
	});

	it('menolak dekripsi ketika password salah', async () => {
		const paket = await enkripsiPesan('Data rahasia', 'PasswordBenar', KONFIG_CEPAT);
		await expect(dekripsiPesan(paket, 'PasswordSalah', KONFIG_CEPAT)).rejects.toThrow(
			/PASSWORD_SALAH_ATAU_DATA_RUSAK/
		);
	});

	it('menolak dekripsi ketika ciphertext dimodifikasi 1 bit', async () => {
		const paket = await enkripsiPesan('Data rahasia', 'PasswordBenar', KONFIG_CEPAT);
		const paketRusak = new Uint8Array(paket);
		paketRusak[paketRusak.length - 1] ^= 0x01;

		await expect(dekripsiPesan(paketRusak, 'PasswordBenar', KONFIG_CEPAT)).rejects.toThrow(
			/PASSWORD_SALAH_ATAU_DATA_RUSAK/
		);
	});

	it('melakukan round-trip penuh enkripsi AES-GCM melalui penyisipan dan ekstraksi LSB', async () => {
		const lebar = 80;
		const tinggi = 80;
		const piksel = new Uint8ClampedArray(lebar * tinggi * 4).fill(180);
		const pesanRahasia = 'Laporan audit internal #42 dengan karakter Unicode: ΔΣΩ';
		const password = 'AuditPassword2026!';

		const paketTerenkripsi = await enkripsiPesan(pesanRahasia, password, KONFIG_CEPAT);
		const hasilSisip = sisipLsbPadaPiksel({
			dataPiksel: piksel,
			lebar,
			tinggi,
			payload: paketTerenkripsi,
			terenkripsi: true
		});

		const hasilEkstrak = ekstrakLsbDariPiksel(hasilSisip.pikselHasil, lebar, tinggi);
		expect(hasilEkstrak.ditemukan).toBe(true);
		expect(hasilEkstrak.header?.terenkripsi).toBe(true);

		const pesanKembali = await dekripsiPesan(hasilEkstrak.payload!, password, KONFIG_CEPAT);
		expect(pesanKembali).toBe(pesanRahasia);
	});
});
