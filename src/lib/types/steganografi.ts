export type FormatGambarDidukung = 'image/png' | 'image/jpeg' | 'image/webp';

export interface MetadataGambar {
	namaFile: string;
	ukuranByte: number;
	formatTerdeteksi: FormatGambarDidukung;
	formatDinyatakan: string;
	lebar: number;
	tinggi: number;
	jumlahPiksel: number;
	memilikiAlphaTransparan: boolean;
	kapasitasByteKotor: number;
	kapasitasByteBersih: number;
}

export interface InfoHeaderPayload {
	magic: string;
	versi: number;
	terenkripsi: boolean;
	panjangDataByte: number;
	crc32: number;
}

export interface HasilKapasitas {
	jumlahPiksel: number;
	totalBitTersedia: number;
	totalByteKotor: number;
	overheadHeaderByte: number;
	kapasitasByteBersih: number;
	kapasitasDenganEnkripsiByte: number;
}

export interface ParameterSisipLsb {
	dataPiksel: Uint8ClampedArray;
	lebar: number;
	tinggi: number;
	payload: Uint8Array;
	terenkripsi: boolean;
}

export interface HasilSisipLsb {
	pikselHasil: Uint8ClampedArray;
	jumlahBitDimodifikasi: number;
	jumlahKanalDimodifikasi: number;
	rasioPerubahanPiksel: number;
	totalByteTertulis: number;
	header: InfoHeaderPayload;
}

export interface HasilEkstrakLsb {
	ditemukan: boolean;
	header?: InfoHeaderPayload;
	payload?: Uint8Array;
	alasanGagal?:
		| 'header_tidak_ditemukan'
		| 'versi_tidak_didukung'
		| 'panjang_tidak_valid'
		| 'checksum_rusak'
		| 'gambar_terlalu_kecil';
	pesanKesalahan?: string;
}

export interface HasilEncodeLengkap {
	blobPng: Blob;
	ukuranOutputByte: number;
	lebar: number;
	tinggi: number;
	terenkripsi: boolean;
	ukuranPayloadByte: number;
	totalByteTertulis: number;
	kapasitasMaksimalByte: number;
	jumlahBitBerubah: number;
	persentasePikselBerubah: number;
	durasiMs: number;
	metodePng: 'lossless_langsung' | 'canvas_fallback';
	peringatan?: string;
}

export interface HasilDecodeLengkap {
	ditemukan: boolean;
	terenkripsi: boolean;
	butuhPassword: boolean;
	passwordSalah: boolean;
	pesan?: string;
	ukuranPayloadByte?: number;
	durasiMs: number;
	alasan?: string;
}
