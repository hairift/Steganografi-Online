import {
	ekstrakLsbDariPiksel,
	hitungKapasitasGambar,
	sisipLsbPadaPiksel
} from '#lib/algoritma/lsb';
import { dekripsiPesan, enkripsiPesan } from '#lib/enkripsi/kriptografi';
import { analisisStatistikGambar, bandingkanDuaGambar } from '#lib/gambar/analisisGambar';
import { jalankanDeteksiHeuristik } from '#lib/gambar/deteksiHeuristik';
import { konversiRgbaKeBufferPng } from '#lib/gambar/muatGambar';
import type { PermintaanWorker, ResponsWorker } from '#lib/types';

function kirimPesan(respons: ResponsWorker, transferables: Transferable[] = []): void {
	self.postMessage(respons, { transfer: transferables });
}

function kirimProgres(idPermintaan: string, persen: number, tahap: string): void {
	kirimPesan({
		idPermintaan,
		jenis: 'progres',
		persen,
		tahap
	});
}

self.onmessage = async (event: MessageEvent<PermintaanWorker>) => {
	const permintaan = event.data;
	const { idPermintaan } = permintaan;

	try {
		if (permintaan.jenis === 'encode') {
			const waktuMulai = performance.now();
			const memakaiEnkripsi = permintaan.password.trim().length > 0;

			kirimProgres(
				idPermintaan,
				20,
				memakaiEnkripsi ? 'Mengenkripsi pesan dengan AES-256-GCM...' : 'Menyiapkan payload UTF-8...'
			);

			const payloadBytes = memakaiEnkripsi
				? await enkripsiPesan(permintaan.pesan, permintaan.password)
				: new TextEncoder().encode(permintaan.pesan);

			kirimProgres(idPermintaan, 55, 'Menyisipkan bit payload ke kanal LSB RGB...');
			const hasilSisip = sisipLsbPadaPiksel({
				dataPiksel: permintaan.piksel,
				lebar: permintaan.lebar,
				tinggi: permintaan.tinggi,
				payload: payloadBytes,
				terenkripsi: memakaiEnkripsi
			});

			kirimProgres(idPermintaan, 82, 'Mengodekan file PNG lossless...');
			const { bufferPng, metodePng } = await konversiRgbaKeBufferPng(
				hasilSisip.pikselHasil,
				permintaan.lebar,
				permintaan.tinggi
			);

			const kapasitas = hitungKapasitasGambar(permintaan.lebar, permintaan.tinggi);
			const durasiMs = performance.now() - waktuMulai;

			kirimProgres(idPermintaan, 100, 'Selesai.');
			kirimPesan(
				{
					idPermintaan,
					jenis: 'sukses_encode',
					hasil: {
						bufferPng,
						ukuranOutputByte: bufferPng.byteLength,
						lebar: permintaan.lebar,
						tinggi: permintaan.tinggi,
						terenkripsi: memakaiEnkripsi,
						ukuranPayloadByte: payloadBytes.byteLength,
						totalByteTertulis: hasilSisip.totalByteTertulis,
						kapasitasMaksimalByte: kapasitas.kapasitasByteBersih,
						jumlahBitBerubah: hasilSisip.jumlahBitDimodifikasi,
						persentasePikselBerubah: hasilSisip.rasioPerubahanPiksel * 100,
						durasiMs,
						metodePng,
						peringatan:
							metodePng === 'canvas_fallback'
								? 'Browser menggunakan Canvas fallback untuk membuat PNG.'
								: undefined
					}
				},
				[bufferPng]
			);
			return;
		}

		if (permintaan.jenis === 'decode') {
			const waktuMulai = performance.now();
			kirimProgres(idPermintaan, 30, 'Membaca header dan bit LSB dari gambar...');

			const hasilEkstrak = ekstrakLsbDariPiksel(
				permintaan.piksel,
				permintaan.lebar,
				permintaan.tinggi
			);

			if (!hasilEkstrak.ditemukan || !hasilEkstrak.header || !hasilEkstrak.payload) {
				kirimPesan({
					idPermintaan,
					jenis: 'sukses_decode',
					hasil: {
						ditemukan: false,
						terenkripsi: false,
						butuhPassword: false,
						passwordSalah: false,
						durasiMs: performance.now() - waktuMulai,
						alasan: hasilEkstrak.pesanKesalahan
					}
				});
				return;
			}

			if (hasilEkstrak.header.terenkripsi) {
				if (!permintaan.password) {
					kirimPesan({
						idPermintaan,
						jenis: 'sukses_decode',
						hasil: {
							ditemukan: true,
							terenkripsi: true,
							butuhPassword: true,
							passwordSalah: false,
							ukuranPayloadByte: hasilEkstrak.header.panjangDataByte,
							durasiMs: performance.now() - waktuMulai,
							alasan:
								'Payload terenkripsi AES-GCM ditemukan. Masukkan password untuk mendekripsi pesan.'
						}
					});
					return;
				}

				kirimProgres(idPermintaan, 65, 'Menurunkan kunci PBKDF2 dan mendekripsi AES-256-GCM...');
				try {
					const pesanTerdekripsi = await dekripsiPesan(hasilEkstrak.payload, permintaan.password);
					kirimPesan({
						idPermintaan,
						jenis: 'sukses_decode',
						hasil: {
							ditemukan: true,
							terenkripsi: true,
							butuhPassword: false,
							passwordSalah: false,
							pesan: pesanTerdekripsi,
							ukuranPayloadByte: hasilEkstrak.header.panjangDataByte,
							durasiMs: performance.now() - waktuMulai
						}
					});
				} catch {
					kirimPesan({
						idPermintaan,
						jenis: 'sukses_decode',
						hasil: {
							ditemukan: true,
							terenkripsi: true,
							butuhPassword: true,
							passwordSalah: true,
							ukuranPayloadByte: hasilEkstrak.header.panjangDataByte,
							durasiMs: performance.now() - waktuMulai,
							alasan:
								'Password salah atau data terenkripsi telah rusak (gagal verifikasi tag autentikasi AES-GCM).'
						}
					});
				}
				return;
			}

			kirimProgres(idPermintaan, 85, 'Mengonversi payload UTF-8 menjadi teks...');
			const pesanPlaintext = new TextDecoder('utf-8', { fatal: false }).decode(
				hasilEkstrak.payload
			);
			kirimPesan({
				idPermintaan,
				jenis: 'sukses_decode',
				hasil: {
					ditemukan: true,
					terenkripsi: false,
					butuhPassword: false,
					passwordSalah: false,
					pesan: pesanPlaintext,
					ukuranPayloadByte: hasilEkstrak.header.panjangDataByte,
					durasiMs: performance.now() - waktuMulai
				}
			});
			return;
		}

		if (permintaan.jenis === 'analisis') {
			kirimProgres(idPermintaan, 35, 'Menghitung statistik kanal, histogram, dan peta LSB...');
			const { statistik, petaLsbRgba } = analisisStatistikGambar(
				permintaan.piksel,
				permintaan.lebar,
				permintaan.tinggi
			);

			let perbandingan;
			let pikselDiffRgba: Uint8ClampedArray | undefined;
			if (permintaan.pikselPembanding) {
				kirimProgres(idPermintaan, 75, 'Membandingkan piksel gambar asli dan gambar hasil...');
				const hasilBanding = bandingkanDuaGambar(
					permintaan.piksel,
					permintaan.pikselPembanding,
					permintaan.lebar,
					permintaan.tinggi
				);
				perbandingan = hasilBanding.ringkasan;
				pikselDiffRgba = hasilBanding.pikselDiffRgba;
			}

			const daftarTransfer: Transferable[] = [petaLsbRgba.buffer];
			if (pikselDiffRgba) {
				daftarTransfer.push(pikselDiffRgba.buffer);
			}

			kirimPesan(
				{
					idPermintaan,
					jenis: 'sukses_analisis',
					statistik,
					perbandingan,
					pikselDiffRgba,
					petaLsbRgba
				},
				daftarTransfer
			);
			return;
		}

		if (permintaan.jenis === 'deteksi') {
			kirimProgres(idPermintaan, 40, 'Menjalankan pemeriksaan heuristik LSB & Pairs of Values...');
			const hasil = jalankanDeteksiHeuristik(
				permintaan.piksel,
				permintaan.lebar,
				permintaan.tinggi
			);
			kirimPesan({
				idPermintaan,
				jenis: 'sukses_deteksi',
				hasil
			});
		}
	} catch (galat) {
		const pesanKesalahan =
			galat instanceof Error ? galat.message : 'Terjadi kesalahan internal saat memproses gambar.';
		kirimPesan({
			idPermintaan,
			jenis: 'gagal',
			pesanKesalahan
		});
	}
};
