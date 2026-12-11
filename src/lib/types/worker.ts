import type {
	HasilDeteksiHeuristik,
	RingkasanPerbandinganGambar,
	StatistikGambar
} from './analisis';
import type { HasilDecodeLengkap, HasilEncodeLengkap } from './steganografi';

export type PermintaanWorker =
	| {
			idPermintaan: string;
			jenis: 'encode';
			piksel: Uint8ClampedArray;
			lebar: number;
			tinggi: number;
			pesan: string;
			password: string;
	  }
	| {
			idPermintaan: string;
			jenis: 'decode';
			piksel: Uint8ClampedArray;
			lebar: number;
			tinggi: number;
			password: string;
	  }
	| {
			idPermintaan: string;
			jenis: 'analisis';
			piksel: Uint8ClampedArray;
			lebar: number;
			tinggi: number;
			pikselPembanding?: Uint8ClampedArray;
	  }
	| {
			idPermintaan: string;
			jenis: 'deteksi';
			piksel: Uint8ClampedArray;
			lebar: number;
			tinggi: number;
	  };

export type ResponsWorker =
	| {
			idPermintaan: string;
			jenis: 'progres';
			persen: number;
			tahap: string;
	  }
	| {
			idPermintaan: string;
			jenis: 'sukses_encode';
			hasil: Omit<HasilEncodeLengkap, 'blobPng'> & { bufferPng: ArrayBuffer };
	  }
	| {
			idPermintaan: string;
			jenis: 'sukses_decode';
			hasil: HasilDecodeLengkap;
	  }
	| {
			idPermintaan: string;
			jenis: 'sukses_analisis';
			statistik: StatistikGambar;
			perbandingan?: RingkasanPerbandinganGambar;
			pikselDiffRgba?: Uint8ClampedArray;
			petaLsbRgba: Uint8ClampedArray;
	  }
	| {
			idPermintaan: string;
			jenis: 'sukses_deteksi';
			hasil: HasilDeteksiHeuristik;
	  }
	| {
			idPermintaan: string;
			jenis: 'gagal';
			pesanKesalahan: string;
	  };
