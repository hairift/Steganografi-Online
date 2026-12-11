import { hitungCrc32 } from '#lib/utilities/crc32';
import type {
	HasilEkstrakLsb,
	HasilKapasitas,
	HasilSisipLsb,
	InfoHeaderPayload,
	ParameterSisipLsb
} from '#lib/types';

// Konstanta format payload STEG versi 1.
export const MAGIC_HEADER_STEG = new Uint8Array([0x53, 0x54, 0x45, 0x47]); // "STEG"
export const VERSI_FORMAT_PAYLOAD = 0x01;
export const FLAG_TERENKRIPSI = 0x01;
export const UKURAN_HEADER_BYTE = 14; // 4 magic + 1 versi + 1 flags + 4 panjang + 4 CRC32
export const OVERHEAD_ENKRIPSI_BYTE = 44; // 16 salt + 12 IV + 16 AES-GCM tag
export const KANAL_PER_PIKSEL_RGBA = 4;
export const BIT_DISISIPKAN_PER_PIKSEL = 3; // Hanya R, G, B (alpha diabaikan)
export const BATAS_PAYLOAD_MAKSIMAL_BYTE = 32 * 1024 * 1024; // Guard 32 MiB untuk mencegah alokasi ekstrem

/**
 * Menghitung kapasitas steganografi LSB berdasarkan dimensi gambar.
 * Menggunakan perhitungan berbasis number yang aman terhadap integer overflow
 * untuk dimensi hingga batas gambar web standar.
 */
export function hitungKapasitasGambar(lebar: number, tinggi: number): HasilKapasitas {
	if (!Number.isInteger(lebar) || !Number.isInteger(tinggi) || lebar <= 0 || tinggi <= 0) {
		return {
			jumlahPiksel: 0,
			totalBitTersedia: 0,
			totalByteKotor: 0,
			overheadHeaderByte: UKURAN_HEADER_BYTE,
			kapasitasByteBersih: 0,
			kapasitasDenganEnkripsiByte: 0
		};
	}

	const jumlahPiksel = lebar * tinggi;
	if (!Number.isSafeInteger(jumlahPiksel)) {
		throw new Error('Dimensi gambar melebihi batas perhitungan integer yang aman.');
	}

	const totalBitTersedia = jumlahPiksel * BIT_DISISIPKAN_PER_PIKSEL;
	const totalByteKotor = Math.floor(totalBitTersedia / 8);
	const kapasitasByteBersih = Math.max(0, totalByteKotor - UKURAN_HEADER_BYTE);
	const kapasitasDenganEnkripsiByte = Math.max(0, kapasitasByteBersih - OVERHEAD_ENKRIPSI_BYTE);

	return {
		jumlahPiksel,
		totalBitTersedia,
		totalByteKotor,
		overheadHeaderByte: UKURAN_HEADER_BYTE,
		kapasitasByteBersih,
		kapasitasDenganEnkripsiByte
	};
}

/**
 * Membangun frame payload lengkap:
 * [0..3]  Magic "STEG"
 * [4]     Versi (0x01)
 * [5]     Flags (bit 0 = terenkripsi)
 * [6..9]  Panjang data payload (uint32 big-endian)
 * [10..13] CRC-32 atas [versi, flags, panjang(4B), payload]
 * [14..]  Data payload
 */
export function rakitFramePayload(
	payload: Uint8Array,
	terenkripsi: boolean
): {
	frame: Uint8Array;
	header: InfoHeaderPayload;
} {
	const panjangData = payload.byteLength;
	if (panjangData > BATAS_PAYLOAD_MAKSIMAL_BYTE) {
		throw new Error('Ukuran payload melebihi batas keamanan maksimal aplikasi.');
	}

	const frame = new Uint8Array(UKURAN_HEADER_BYTE + panjangData);
	frame.set(MAGIC_HEADER_STEG, 0);
	frame[4] = VERSI_FORMAT_PAYLOAD;
	frame[5] = terenkripsi ? FLAG_TERENKRIPSI : 0x00;

	const viewHeader = new DataView(frame.buffer, frame.byteOffset, UKURAN_HEADER_BYTE);
	viewHeader.setUint32(6, panjangData, false);

	frame.set(payload, UKURAN_HEADER_BYTE);

	// Hitung CRC-32 atas metadata [versi, flags, panjang] dan isi payload.
	const crcMetada = hitungCrc32(frame.subarray(4, 10));
	const crcTotal = crcMetada;
	// Hitung ulang secara kontinyu dengan menggabungkan slice metadata + payload agar deterministik.
	const bufferCrc = new Uint8Array(6 + panjangData);
	bufferCrc.set(frame.subarray(4, 10), 0);
	bufferCrc.set(payload, 6);
	const checksumCrc32 = hitungCrc32(bufferCrc);
	void crcTotal;

	viewHeader.setUint32(10, checksumCrc32, false);

	return {
		frame,
		header: {
			magic: 'STEG',
			versi: VERSI_FORMAT_PAYLOAD,
			terenkripsi,
			panjangDataByte: panjangData,
			crc32: checksumCrc32
		}
	};
}

/**
 * Menyisipkan bit demi bit (MSB-first per byte) ke dalam LSB kanal R, G, B.
 * Kanal Alpha (indeks piksel * 4 + 3) tidak disentuh sama sekali.
 */
export function sisipLsbPadaPiksel(parameter: ParameterSisipLsb): HasilSisipLsb {
	const { dataPiksel, lebar, tinggi, payload, terenkripsi } = parameter;

	const kapasitas = hitungKapasitasGambar(lebar, tinggi);
	const panjangBufferMinimal = kapasitas.jumlahPiksel * KANAL_PER_PIKSEL_RGBA;
	if (dataPiksel.length < panjangBufferMinimal) {
		throw new Error('Buffer piksel RGBA tidak sesuai dengan dimensi gambar yang diberikan.');
	}

	if (payload.byteLength > kapasitas.kapasitasByteBersih) {
		throw new Error(
			`Payload (${payload.byteLength} byte) melebihi kapasitas gambar (${kapasitas.kapasitasByteBersih} byte).`
		);
	}

	const { frame, header } = rakitFramePayload(payload, terenkripsi);
	const totalBitFrame = frame.byteLength * 8;

	// Salin buffer piksel agar operasi murni dan tidak memutasi input secara tidak terduga.
	const pikselHasil = new Uint8ClampedArray(dataPiksel);

	let indeksBitGlobal = 0;
	let jumlahBitDimodifikasi = 0;
	let jumlahKanalDimodifikasi = 0;
	const jumlahPikselTotal = kapasitas.jumlahPiksel;

	for (
		let indeksPiksel = 0;
		indeksPiksel < jumlahPikselTotal && indeksBitGlobal < totalBitFrame;
		indeksPiksel += 1
	) {
		const offsetRgba = indeksPiksel * KANAL_PER_PIKSEL_RGBA;

		// Hanya iterasi kanal 0 (R), 1 (G), 2 (B); lewati kanal 3 (A).
		for (
			let kanal = 0;
			kanal < BIT_DISISIPKAN_PER_PIKSEL && indeksBitGlobal < totalBitFrame;
			kanal += 1
		) {
			const indeksByteFrame = Math.floor(indeksBitGlobal / 8);
			const posisiBitDalamByte = 7 - (indeksBitGlobal % 8); // MSB-first
			const bitPayload = (frame[indeksByteFrame] >>> posisiBitDalamByte) & 1;

			const nilaiLama = pikselHasil[offsetRgba + kanal];
			const bitLama = nilaiLama & 1;
			if (bitLama !== bitPayload) {
				pikselHasil[offsetRgba + kanal] = (nilaiLama & 0xfe) | bitPayload;
				jumlahBitDimodifikasi += 1;
				jumlahKanalDimodifikasi += 1;
			}

			indeksBitGlobal += 1;
		}
	}

	const pikselTersentuh = Math.ceil(totalBitFrame / BIT_DISISIPKAN_PER_PIKSEL);
	const rasioPerubahanPiksel =
		jumlahPikselTotal > 0 ? Math.min(1, pikselTersentuh / jumlahPikselTotal) : 0;

	return {
		pikselHasil,
		jumlahBitDimodifikasi,
		jumlahKanalDimodifikasi,
		rasioPerubahanPiksel,
		totalByteTertulis: frame.byteLength,
		header
	};
}

/**
 * Membaca sejumlah byte berurutan dari LSB kanal R, G, B mulai dari offset byte tertentu.
 */
function bacaByteDariLsb(
	dataPiksel: Uint8ClampedArray,
	jumlahPiksel: number,
	mulaiByteKe: number,
	jumlahByteDibaca: number
): Uint8Array {
	const hasil = new Uint8Array(jumlahByteDibaca);
	const bitAwal = mulaiByteKe * 8;
	const bitAkhir = bitAwal + jumlahByteDibaca * 8;
	const totalBitTersedia = jumlahPiksel * BIT_DISISIPKAN_PER_PIKSEL;

	if (bitAkhir > totalBitTersedia) {
		throw new Error('Pembacaan LSB melampaui batas piksel yang tersedia.');
	}

	for (let posisi = 0; posisi < jumlahByteDibaca * 8; posisi += 1) {
		const indeksBitGlobal = bitAwal + posisi;
		const indeksPiksel = Math.floor(indeksBitGlobal / BIT_DISISIPKAN_PER_PIKSEL);
		const kanal = indeksBitGlobal % BIT_DISISIPKAN_PER_PIKSEL;
		const offsetRgba = indeksPiksel * KANAL_PER_PIKSEL_RGBA + kanal;
		const bit = dataPiksel[offsetRgba] & 1;

		const indeksByteTujuan = Math.floor(posisi / 8);
		const posisiBitDalamByte = 7 - (posisi % 8);
		hasil[indeksByteTujuan] |= bit << posisiBitDalamByte;
	}

	return hasil;
}

/**
 * Mengekstrak dan memvalidasi header serta payload STEG dari buffer piksel RGBA.
 */
export function ekstrakLsbDariPiksel(
	dataPiksel: Uint8ClampedArray,
	lebar: number,
	tinggi: number
): HasilEkstrakLsb {
	const kapasitas = hitungKapasitasGambar(lebar, tinggi);
	if (
		kapasitas.jumlahPiksel === 0 ||
		dataPiksel.length < kapasitas.jumlahPiksel * KANAL_PER_PIKSEL_RGBA
	) {
		return {
			ditemukan: false,
			alasanGagal: 'gambar_terlalu_kecil',
			pesanKesalahan: 'Dimensi atau buffer piksel gambar tidak valid untuk ekstraksi.'
		};
	}

	if (kapasitas.totalByteKotor < UKURAN_HEADER_BYTE) {
		return {
			ditemukan: false,
			alasanGagal: 'gambar_terlalu_kecil',
			pesanKesalahan:
				'Ukuran gambar terlalu kecil untuk menampung header steganografi (minimal 14 byte).'
		};
	}

	const headerBytes = bacaByteDariLsb(dataPiksel, kapasitas.jumlahPiksel, 0, UKURAN_HEADER_BYTE);

	// Verifikasi magic header "STEG".
	for (let indeks = 0; indeks < MAGIC_HEADER_STEG.length; indeks += 1) {
		if (headerBytes[indeks] !== MAGIC_HEADER_STEG[indeks]) {
			return {
				ditemukan: false,
				alasanGagal: 'header_tidak_ditemukan',
				pesanKesalahan:
					'Tidak ditemukan header StegraX (STEG) pada gambar ini. Gambar mungkin tidak berisi pesan, dibuat dengan metode lain, atau telah mengalami kompresi lossy.'
			};
		}
	}

	const versi = headerBytes[4];
	if (versi !== VERSI_FORMAT_PAYLOAD) {
		return {
			ditemukan: false,
			alasanGagal: 'versi_tidak_didukung',
			pesanKesalahan: `Versi format payload (${versi}) tidak didukung oleh versi aplikasi ini.`
		};
	}

	const flags = headerBytes[5];
	const terenkripsi = (flags & FLAG_TERENKRIPSI) === FLAG_TERENKRIPSI;
	const viewHeader = new DataView(headerBytes.buffer, headerBytes.byteOffset, UKURAN_HEADER_BYTE);
	const panjangDataByte = viewHeader.getUint32(6, false);
	const crcDiharapkan = viewHeader.getUint32(10, false);

	if (
		panjangDataByte > BATAS_PAYLOAD_MAKSIMAL_BYTE ||
		panjangDataByte > kapasitas.kapasitasByteBersih
	) {
		return {
			ditemukan: false,
			alasanGagal: 'panjang_tidak_valid',
			pesanKesalahan:
				'Panjang payload pada header melebihi kapasitas gambar atau batas aman. Kemungkinan data header telah rusak.'
		};
	}

	const payload = bacaByteDariLsb(
		dataPiksel,
		kapasitas.jumlahPiksel,
		UKURAN_HEADER_BYTE,
		panjangDataByte
	);

	// Verifikasi integritas dengan CRC-32.
	const bufferVerifikasi = new Uint8Array(6 + panjangDataByte);
	bufferVerifikasi.set(headerBytes.subarray(4, 10), 0);
	bufferVerifikasi.set(payload, 6);
	const crcTerhitung = hitungCrc32(bufferVerifikasi);

	if (crcTerhitung !== crcDiharapkan) {
		return {
			ditemukan: false,
			alasanGagal: 'checksum_rusak',
			pesanKesalahan:
				'Header terdeteksi, tetapi checksum CRC-32 gagal. Sebagian piksel gambar telah berubah (misalnya akibat resize, konversi JPEG, atau pengeditan).'
		};
	}

	return {
		ditemukan: true,
		header: {
			magic: 'STEG',
			versi,
			terenkripsi,
			panjangDataByte,
			crc32: crcDiharapkan
		},
		payload
	};
}
