import { hitungCrc32 } from '#lib/utilities/crc32';

const SIGNATURE_PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function tulisChunkPng(tipe: string, data: Uint8Array): Uint8Array {
	const tipeBytes = new TextEncoder().encode(tipe);
	const chunk = new Uint8Array(12 + data.byteLength);
	const view = new DataView(chunk.buffer);

	view.setUint32(0, data.byteLength, false);
	chunk.set(tipeBytes, 4);
	chunk.set(data, 8);

	// CRC-32 dihitung atas tipe chunk (4B) + data chunk.
	const crc = hitungCrc32(chunk.subarray(4, 8 + data.byteLength));
	view.setUint32(8 + data.byteLength, crc, false);
	return chunk;
}

async function kompresZlib(data: Uint8Array): Promise<Uint8Array> {
	if (typeof CompressionStream === 'undefined') {
		throw new Error('CompressionStream tidak tersedia untuk penulisan PNG langsung.');
	}

	const salinan = new Uint8Array(data.byteLength);
	salinan.set(data);
	const stream = new Blob([salinan]).stream().pipeThrough(new CompressionStream('deflate'));
	const bufferTerkompresi = await new Response(stream).arrayBuffer();
	return new Uint8Array(bufferTerkompresi);
}

async function dekompresZlib(data: Uint8Array): Promise<Uint8Array> {
	if (typeof DecompressionStream === 'undefined') {
		throw new Error('DecompressionStream tidak tersedia untuk pembacaan PNG langsung.');
	}

	const salinan = new Uint8Array(data.byteLength);
	salinan.set(data);
	const stream = new Blob([salinan]).stream().pipeThrough(new DecompressionStream('deflate'));
	const bufferHasil = await new Response(stream).arrayBuffer();
	return new Uint8Array(bufferHasil);
}

/**
 * Mengodekan buffer RGBA mentah menjadi file PNG 8-bit RGBA lossless secara langsung
 * tanpa melewati Canvas premultiplied-alpha sehingga bit LSB pada piksel transparan tetap utuh 100%.
 */
export async function encodeRgbaKePngBuffer(
	pikselRgba: Uint8ClampedArray,
	lebar: number,
	tinggi: number
): Promise<ArrayBuffer> {
	const panjangScanline = 1 + lebar * 4;
	const dataMentah = new Uint8Array(panjangScanline * tinggi);

	for (let y = 0; y < tinggi; y += 1) {
		const offsetTujuan = y * panjangScanline;
		const offsetSumber = y * lebar * 4;
		dataMentah[offsetTujuan] = 0; // Filter type 0 (None) untuk menjaga integritas deterministik
		dataMentah.set(pikselRgba.subarray(offsetSumber, offsetSumber + lebar * 4), offsetTujuan + 1);
	}

	const dataIdat = await kompresZlib(dataMentah);

	const dataIhdr = new Uint8Array(13);
	const viewIhdr = new DataView(dataIhdr.buffer);
	viewIhdr.setUint32(0, lebar, false);
	viewIhdr.setUint32(4, tinggi, false);
	dataIhdr[8] = 8; // Bit depth: 8
	dataIhdr[9] = 6; // Color type: 6 (Truecolor with alpha / RGBA)
	dataIhdr[10] = 0; // Compression: deflate
	dataIhdr[11] = 0; // Filter: adaptive
	dataIhdr[12] = 0; // Interlace: none

	const chunkIhdr = tulisChunkPng('IHDR', dataIhdr);
	const chunkIdat = tulisChunkPng('IDAT', dataIdat);
	const chunkIend = tulisChunkPng('IEND', new Uint8Array(0));

	const totalByte =
		SIGNATURE_PNG.byteLength + chunkIhdr.byteLength + chunkIdat.byteLength + chunkIend.byteLength;
	const hasilPng = new Uint8Array(totalByte);
	let posisi = 0;

	hasilPng.set(SIGNATURE_PNG, posisi);
	posisi += SIGNATURE_PNG.byteLength;
	hasilPng.set(chunkIhdr, posisi);
	posisi += chunkIhdr.byteLength;
	hasilPng.set(chunkIdat, posisi);
	posisi += chunkIdat.byteLength;
	hasilPng.set(chunkIend, posisi);

	return hasilPng.buffer;
}

function prediksiPaeth(a: number, b: number, c: number): number {
	const p = a + b - c;
	const pa = Math.abs(p - a);
	const pb = Math.abs(p - b);
	const pc = Math.abs(p - c);
	if (pa <= pb && pa <= pc) return a;
	if (pb <= pc) return b;
	return c;
}

/**
 * Mendekode file PNG 8-bit RGB (colorType 2) atau RGBA (colorType 6) non-interlaced
 * secara bit-exact tanpa premultiplied alpha. Mengembalikan null jika varian PNG lain
 * (misalnya indexed palette / interlaced / 16-bit) sehingga pemanggil bisa memakai Canvas fallback.
 */
export async function decodePngLangsungKeRgba(bufferPng: ArrayBuffer): Promise<{
	piksel: Uint8ClampedArray;
	lebar: number;
	tinggi: number;
} | null> {
	const bytes = new Uint8Array(bufferPng);
	if (bytes.byteLength < 33) {
		return null;
	}

	for (let indeks = 0; indeks < SIGNATURE_PNG.length; indeks += 1) {
		if (bytes[indeks] !== SIGNATURE_PNG[indeks]) {
			return null;
		}
	}

	let posisi = 8;
	let lebar = 0;
	let tinggi = 0;
	let tipeWarna = 0;
	let adaIhdr = false;
	const daftarIdat: Uint8Array[] = [];

	while (posisi + 12 <= bytes.byteLength) {
		const view = new DataView(bytes.buffer, bytes.byteOffset + posisi, 8);
		const panjangChunk = view.getUint32(0, false);
		const tipeChunk = String.fromCharCode(
			bytes[posisi + 4],
			bytes[posisi + 5],
			bytes[posisi + 6],
			bytes[posisi + 7]
		);

		const awalData = posisi + 8;
		const akhirData = awalData + panjangChunk;
		if (akhirData + 4 > bytes.byteLength) {
			return null;
		}

		const dataChunk = bytes.subarray(awalData, akhirData);

		if (tipeChunk === 'IHDR') {
			if (panjangChunk !== 13) return null;
			const viewIhdr = new DataView(dataChunk.buffer, dataChunk.byteOffset, 13);
			lebar = viewIhdr.getUint32(0, false);
			tinggi = viewIhdr.getUint32(4, false);
			const bitDepth = dataChunk[8];
			tipeWarna = dataChunk[9];
			const metodeInterlace = dataChunk[12];
			adaIhdr = true;

			// Hanya tangani 8-bit RGB (2) atau RGBA (6) non-interlaced secara langsung.
			if (bitDepth !== 8 || (tipeWarna !== 2 && tipeWarna !== 6) || metodeInterlace !== 0) {
				return null;
			}
		} else if (tipeChunk === 'IDAT') {
			daftarIdat.push(dataChunk);
		} else if (tipeChunk === 'IEND') {
			break;
		}

		posisi = akhirData + 4;
	}

	if (!adaIhdr || daftarIdat.length === 0 || lebar <= 0 || tinggi <= 0) {
		return null;
	}

	const totalIdat = daftarIdat.reduce((total, bagian) => total + bagian.byteLength, 0);
	const gabunganIdat = new Uint8Array(totalIdat);
	let offsetIdat = 0;
	for (const bagian of daftarIdat) {
		gabunganIdat.set(bagian, offsetIdat);
		offsetIdat += bagian.byteLength;
	}

	let dataMentah: Uint8Array;
	try {
		dataMentah = await dekompresZlib(gabunganIdat);
	} catch {
		return null;
	}

	const bytePerPikselSumber = tipeWarna === 6 ? 4 : 3;
	const panjangScanline = lebar * bytePerPikselSumber;
	if (dataMentah.byteLength < (panjangScanline + 1) * tinggi) {
		return null;
	}

	const pikselUnfiltered = new Uint8Array(panjangScanline * tinggi);

	for (let y = 0; y < tinggi; y += 1) {
		const offsetSumber = y * (panjangScanline + 1);
		const jenisFilter = dataMentah[offsetSumber];
		const offsetBaris = y * panjangScanline;
		const offsetBarisSebelumnya = (y - 1) * panjangScanline;

		for (let x = 0; x < panjangScanline; x += 1) {
			const nilaiMentah = dataMentah[offsetSumber + 1 + x];
			const kiri =
				x >= bytePerPikselSumber ? pikselUnfiltered[offsetBaris + x - bytePerPikselSumber] : 0;
			const atas = y > 0 ? pikselUnfiltered[offsetBarisSebelumnya + x] : 0;
			const kiriAtas =
				y > 0 && x >= bytePerPikselSumber
					? pikselUnfiltered[offsetBarisSebelumnya + x - bytePerPikselSumber]
					: 0;

			let hasilByte: number;
			switch (jenisFilter) {
				case 0:
					hasilByte = nilaiMentah;
					break;
				case 1:
					hasilByte = (nilaiMentah + kiri) & 0xff;
					break;
				case 2:
					hasilByte = (nilaiMentah + atas) & 0xff;
					break;
				case 3:
					hasilByte = (nilaiMentah + Math.floor((kiri + atas) / 2)) & 0xff;
					break;
				case 4:
					hasilByte = (nilaiMentah + prediksiPaeth(kiri, atas, kiriAtas)) & 0xff;
					break;
				default:
					return null;
			}

			pikselUnfiltered[offsetBaris + x] = hasilByte;
		}
	}

	if (tipeWarna === 6) {
		return {
			piksel: new Uint8ClampedArray(pikselUnfiltered),
			lebar,
			tinggi
		};
	}

	// Konversi RGB (3 byte) menjadi RGBA (4 byte dengan Alpha = 255).
	const pikselRgba = new Uint8ClampedArray(lebar * tinggi * 4);
	for (let indeks = 0; indeks < lebar * tinggi; indeks += 1) {
		const i3 = indeks * 3;
		const i4 = indeks * 4;
		pikselRgba[i4] = pikselUnfiltered[i3];
		pikselRgba[i4 + 1] = pikselUnfiltered[i3 + 1];
		pikselRgba[i4 + 2] = pikselUnfiltered[i3 + 2];
		pikselRgba[i4 + 3] = 255;
	}

	return {
		piksel: pikselRgba,
		lebar,
		tinggi
	};
}
