import type { FormatGambarDidukung } from '#lib/types';

export const BATAS_UKURAN_FILE_BYTE = 15 * 1024 * 1024; // 15 MB
export const BATAS_LEBAR_MAKSIMAL = 4096;
export const BATAS_TINGGI_MAKSIMAL = 4096;
export const BATAS_PIKSEL_MAKSIMAL = 16_777_216; // 4096 x 4096

export interface HasilValidasiFile {
	valid: boolean;
	formatTerdeteksi?: FormatGambarDidukung;
	pesanKesalahan?: string;
}

/**
 * Memeriksa magic bytes pada awal file agar tidak hanya mempercayai ekstensi atau MIME type.
 */
export function deteksiFormatDariMagicBytes(bytes: Uint8Array): FormatGambarDidukung | null {
	if (bytes.byteLength < 12) {
		return null;
	}

	// PNG: 89 50 4E 47 0D 0A 1A 0A
	const adalahPng =
		bytes[0] === 0x89 &&
		bytes[1] === 0x50 &&
		bytes[2] === 0x4e &&
		bytes[3] === 0x47 &&
		bytes[4] === 0x0d &&
		bytes[5] === 0x0a &&
		bytes[6] === 0x1a &&
		bytes[7] === 0x0a;
	if (adalahPng) {
		return 'image/png';
	}

	// JPEG: FF D8 FF
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
		return 'image/jpeg';
	}

	// WebP: "RIFF" .... "WEBP"
	const adalahRiff =
		bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
	const adalahWebp =
		bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
	if (adalahRiff && adalahWebp) {
		return 'image/webp';
	}

	return null;
}

/**
 * Memvalidasi file gambar dari ukuran, header magic bytes, dan panjang minimal.
 */
export async function validasiFileGambar(file: File): Promise<HasilValidasiFile> {
	if (!file || file.size === 0) {
		return {
			valid: false,
			pesanKesalahan: 'File gambar kosong atau tidak dapat dibaca.'
		};
	}

	if (file.size > BATAS_UKURAN_FILE_BYTE) {
		return {
			valid: false,
			pesanKesalahan:
				'Ukuran file melebihi batas maksimal 15 MB untuk menjaga stabilitas memori browser.'
		};
	}

	const potonganAwal = new Uint8Array(await file.slice(0, 16).arrayBuffer());
	const formatTerdeteksi = deteksiFormatDariMagicBytes(potonganAwal);

	if (!formatTerdeteksi) {
		return {
			valid: false,
			pesanKesalahan:
				'Format file tidak valid berdasarkan signature biner (magic bytes). Gunakan file PNG, JPEG, atau WebP asli.'
		};
	}

	return {
		valid: true,
		formatTerdeteksi
	};
}

/**
 * Memvalidasi dimensi gambar agar terhindar dari Denial of Service melalui gambar beresolusi ekstrem.
 */
export function validasiDimensiGambar(
	lebar: number,
	tinggi: number
): {
	valid: boolean;
	pesanKesalahan?: string;
} {
	if (!Number.isInteger(lebar) || !Number.isInteger(tinggi) || lebar <= 0 || tinggi <= 0) {
		return {
			valid: false,
			pesanKesalahan: 'Dimensi gambar tidak valid atau file gambar korup.'
		};
	}

	if (lebar > BATAS_LEBAR_MAKSIMAL || tinggi > BATAS_TINGGI_MAKSIMAL) {
		return {
			valid: false,
			pesanKesalahan: `Dimensi gambar (${lebar}x${tinggi}) melampaui batas aman ${BATAS_LEBAR_MAKSIMAL}x${BATAS_TINGGI_MAKSIMAL} piksel.`
		};
	}

	if (lebar * tinggi > BATAS_PIKSEL_MAKSIMAL) {
		return {
			valid: false,
			pesanKesalahan: 'Jumlah total piksel melampaui batas aman pemrosesan lokal (16,7 megapiksel).'
		};
	}

	return { valid: true };
}
