export interface StatistikKanal {
	rataRata: number;
	minimum: number;
	maksimum: number;
	rasioBitLsbSatu: number;
	jumlahNilaiGenap: number;
	jumlahNilaiGanjil: number;
}

export interface HasilHistogram {
	merah: Uint32Array;
	hijau: Uint32Array;
	biru: Uint32Array;
}

export interface StatistikGambar {
	lebar: number;
	tinggi: number;
	jumlahPiksel: number;
	merah: StatistikKanal;
	hijau: StatistikKanal;
	biru: StatistikKanal;
	histogram: HasilHistogram;
	persentasePikselTransparan: number;
	entropiLsbRataRata: number;
}

export interface RingkasanPerbandinganGambar {
	jumlahPikselSama: number;
	jumlahPikselBerbeda: number;
	persentasePikselBerubah: number;
	jumlahKanalBerubah: number;
	maksimumSelisihKanal: number;
	meanSquaredError: number;
	psnrDb: number | null;
	lebar: number;
	tinggi: number;
}

export type TingkatIndikasi = 'rendah' | 'sedang' | 'tinggi';

export interface IndikatorHeuristik {
	kode: string;
	nama: string;
	nilaiTerkukur: string;
	indikasi: TingkatIndikasi;
	penjelasan: string;
}

export interface HasilDeteksiHeuristik {
	headerStegraxTerdeteksi: boolean;
	headerStegraxTerenkripsi: boolean;
	panjangHeaderStegraxByte?: number;
	tingkatIndikasiKeseluruhan: TingkatIndikasi;
	skorHeuristik: number;
	ringkasan: string;
	indikator: IndikatorHeuristik[];
	catatanKeterbatasan: string[];
	durasiMs: number;
}
