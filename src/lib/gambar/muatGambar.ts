import { hitungKapasitasGambar } from '#lib/algoritma/lsb';
import { decodePngLangsungKeRgba, encodeRgbaKePngBuffer } from '#lib/gambar/codecPng';
import type { FormatGambarDidukung, MetadataGambar } from '#lib/types';
import { validasiDimensiGambar, validasiFileGambar } from '#lib/validasi/validasiFile';

export interface DataGambarTerbaca {
	piksel: Uint8ClampedArray;
	lebar: number;
	tinggi: number;
	metadata: MetadataGambar;
	metodeBaca: 'png_langsung' | 'canvas_browser';
}

function cekMemilikiAlphaTransparan(piksel: Uint8ClampedArray): boolean {
	for (let indeks = 3; indeks < piksel.length; indeks += 4) {
		if (piksel[indeks] < 255) {
			return true;
		}
	}
	return false;
}

/**
 * Membaca file gambar menggunakan ImageBitmap + Canvas sebagai fallback untuk JPEG, WebP, atau PNG kompleks.
 */
async function bacaViaCanvasBrowser(
	file: File,
	formatTerdeteksi: FormatGambarDidukung
): Promise<{
	piksel: Uint8ClampedArray;
	lebar: number;
	tinggi: number;
}> {
	if (typeof createImageBitmap !== 'undefined' && typeof OffscreenCanvas !== 'undefined') {
		let bitmap: ImageBitmap | null = null;
		try {
			bitmap = await createImageBitmap(file, {
				premultiplyAlpha: 'none',
				colorSpaceConversion: 'none'
			});
			const validasiDim = validasiDimensiGambar(bitmap.width, bitmap.height);
			if (!validasiDim.valid) {
				throw new Error(validasiDim.pesanKesalahan);
			}
			const kanvas = new OffscreenCanvas(bitmap.width, bitmap.height);
			const konteks = kanvas.getContext('2d', { willReadFrequently: true });
			if (!konteks) {
				throw new Error('Gagal membuat konteks 2D OffscreenCanvas untuk membaca gambar.');
			}
			konteks.drawImage(bitmap, 0, 0);
			const imageData = konteks.getImageData(0, 0, bitmap.width, bitmap.height);
			return {
				piksel: imageData.data,
				lebar: bitmap.width,
				tinggi: bitmap.height
			};
		} finally {
			bitmap?.close();
		}
	}

	if (typeof document === 'undefined') {
		throw new Error(`Format ${formatTerdeteksi} membutuhkan lingkungan browser Canvas.`);
	}

	const urlObjek = URL.createObjectURL(file);
	try {
		const gambar = await new Promise<HTMLImageElement>((resolve, reject) => {
			const elemen = new Image();
			elemen.onload = () => resolve(elemen);
			elemen.onerror = () =>
				reject(new Error('File gambar tidak dapat didekode. Kemungkinan file rusak atau korup.'));
			elemen.src = urlObjek;
		});

		const lebar = gambar.naturalWidth;
		const tinggi = gambar.naturalHeight;
		const validasiDim = validasiDimensiGambar(lebar, tinggi);
		if (!validasiDim.valid) {
			throw new Error(validasiDim.pesanKesalahan);
		}

		const kanvas = document.createElement('canvas');
		kanvas.width = lebar;
		kanvas.height = tinggi;
		const konteks = kanvas.getContext('2d', { willReadFrequently: true });
		if (!konteks) {
			throw new Error('Gagal membuat CanvasRenderingContext2D.');
		}
		konteks.drawImage(gambar, 0, 0);
		const imageData = konteks.getImageData(0, 0, lebar, tinggi);
		return {
			piksel: imageData.data,
			lebar,
			tinggi
		};
	} finally {
		URL.revokeObjectURL(urlObjek);
	}
}

/**
 * Memvalidasi dan membaca piksel RGBA serta metadata dari file gambar secara lokal.
 */
export async function bacaFileGambarKeRgba(file: File): Promise<DataGambarTerbaca> {
	const hasilValidasi = await validasiFileGambar(file);
	if (!hasilValidasi.valid || !hasilValidasi.formatTerdeteksi) {
		throw new Error(hasilValidasi.pesanKesalahan ?? 'File gambar tidak valid.');
	}

	const formatTerdeteksi = hasilValidasi.formatTerdeteksi;
	let piksel: Uint8ClampedArray;
	let lebar: number;
	let tinggi: number;
	let metodeBaca: 'png_langsung' | 'canvas_browser' = 'canvas_browser';

	if (formatTerdeteksi === 'image/png') {
		const buffer = await file.arrayBuffer();
		const hasilLangsung = await decodePngLangsungKeRgba(buffer);
		if (hasilLangsung) {
			const validasiDim = validasiDimensiGambar(hasilLangsung.lebar, hasilLangsung.tinggi);
			if (!validasiDim.valid) {
				throw new Error(validasiDim.pesanKesalahan);
			}
			piksel = hasilLangsung.piksel;
			lebar = hasilLangsung.lebar;
			tinggi = hasilLangsung.tinggi;
			metodeBaca = 'png_langsung';
		} else {
			const fallback = await bacaViaCanvasBrowser(file, formatTerdeteksi);
			piksel = fallback.piksel;
			lebar = fallback.lebar;
			tinggi = fallback.tinggi;
		}
	} else {
		const hasilCanvas = await bacaViaCanvasBrowser(file, formatTerdeteksi);
		piksel = hasilCanvas.piksel;
		lebar = hasilCanvas.lebar;
		tinggi = hasilCanvas.tinggi;
	}

	const kapasitas = hitungKapasitasGambar(lebar, tinggi);
	const memilikiAlphaTransparan = cekMemilikiAlphaTransparan(piksel);

	return {
		piksel,
		lebar,
		tinggi,
		metodeBaca,
		metadata: {
			namaFile: file.name,
			ukuranByte: file.size,
			formatTerdeteksi,
			formatDinyatakan: file.type || 'tidak diketahui',
			lebar,
			tinggi,
			jumlahPiksel: kapasitas.jumlahPiksel,
			memilikiAlphaTransparan,
			kapasitasByteKotor: kapasitas.totalByteKotor,
			kapasitasByteBersih: kapasitas.kapasitasByteBersih
		}
	};
}

/**
 * Mengonversi buffer piksel RGBA kembali ke PNG lossless (ArrayBuffer).
 */
export async function konversiRgbaKeBufferPng(
	piksel: Uint8ClampedArray,
	lebar: number,
	tinggi: number
): Promise<{
	bufferPng: ArrayBuffer;
	metodePng: 'lossless_langsung' | 'canvas_fallback';
}> {
	if (typeof CompressionStream !== 'undefined') {
		const bufferPng = await encodeRgbaKePngBuffer(piksel, lebar, tinggi);
		return { bufferPng, metodePng: 'lossless_langsung' };
	}

	if (typeof OffscreenCanvas !== 'undefined') {
		const kanvas = new OffscreenCanvas(lebar, tinggi);
		const konteks = kanvas.getContext('2d');
		if (!konteks) {
			throw new Error('Gagal menginisialisasi OffscreenCanvas untuk membuat PNG.');
		}
		const salinan = new Uint8ClampedArray(piksel.length);
		salinan.set(piksel);
		konteks.putImageData(new ImageData(salinan, lebar, tinggi), 0, 0);
		const blob = await kanvas.convertToBlob({ type: 'image/png' });
		return {
			bufferPng: await blob.arrayBuffer(),
			metodePng: 'canvas_fallback'
		};
	}

	throw new Error('Browser tidak mendukung pembuatan file PNG lossless.');
}

/**
 * Mengubah buffer piksel RGBA menjadi Blob PNG untuk preview atau unduhan.
 */
export async function buatBlobPngDariPiksel(
	piksel: Uint8ClampedArray,
	lebar: number,
	tinggi: number
): Promise<Blob> {
	const { bufferPng } = await konversiRgbaKeBufferPng(piksel, lebar, tinggi);
	return new Blob([bufferPng], { type: 'image/png' });
}
