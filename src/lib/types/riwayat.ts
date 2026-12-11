export type TemaAplikasi = 'gelap' | 'terang';

export type TabDashboard =
	| 'beranda'
	| 'encode'
	| 'decode'
	| 'analisis'
	| 'deteksi'
	| 'riwayat'
	| 'dokumentasi'
	| 'pengaturan';

export interface EntriRiwayatLokal {
	id: string;
	waktuIso: string;
	jenisOperasi: 'encode' | 'decode';
	namaFile: string;
	dimensi: string;
	ukuranFileByte: number;
	ukuranPayloadByte: number;
	terenkripsi: boolean;
	berhasil: boolean;
	catatanRingkas: string;
}

export interface PengaturanAplikasi {
	tema: TemaAplikasi;
	simpanRiwayatLokal: boolean;
	tampilkanPeringatanKapasitas: boolean;
	modeVisualDiff: 'sorot_cyan' | 'heatmap_intensitas';
}
