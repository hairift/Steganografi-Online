import type { RingkasanPerbandinganGambar, StatistikGambar, StatistikKanal } from '#lib/types';

function hitungEntropiBiner(jumlahSatu: number, totalSampel: number): number {
	if (totalSampel <= 0 || jumlahSatu === 0 || jumlahSatu === totalSampel) {
		return 0;
	}
	const p1 = jumlahSatu / totalSampel;
	const p0 = 1 - p1;
	return -(p1 * Math.log2(p1) + p0 * Math.log2(p0));
}

function buatStatistikKanal(
	totalNilai: number,
	minimum: number,
	maksimum: number,
	jumlahLsbSatu: number,
	jumlahGenap: number,
	jumlahGanjil: number,
	jumlahPiksel: number
): StatistikKanal {
	return {
		rataRata: jumlahPiksel > 0 ? totalNilai / jumlahPiksel : 0,
		minimum: jumlahPiksel > 0 ? minimum : 0,
		maksimum: jumlahPiksel > 0 ? maksimum : 0,
		rasioBitLsbSatu: jumlahPiksel > 0 ? jumlahLsbSatu / jumlahPiksel : 0,
		jumlahNilaiGenap: jumlahGenap,
		jumlahNilaiGanjil: jumlahGanjil
	};
}

/**
 * Menghitung statistik piksel, histogram RGB, rasio transparansi, serta peta bit LSB.
 */
export function analisisStatistikGambar(
	piksel: Uint8ClampedArray,
	lebar: number,
	tinggi: number
): {
	statistik: StatistikGambar;
	petaLsbRgba: Uint8ClampedArray;
} {
	const jumlahPiksel = lebar * tinggi;
	const histR = new Uint32Array(256);
	const histG = new Uint32Array(256);
	const histB = new Uint32Array(256);
	const petaLsbRgba = new Uint8ClampedArray(jumlahPiksel * 4);

	let totalR = 0;
	let totalG = 0;
	let totalB = 0;
	let minR = 255;
	let minG = 255;
	let minB = 255;
	let maksR = 0;
	let maksG = 0;
	let maksB = 0;
	let lsbR = 0;
	let lsbG = 0;
	let lsbB = 0;
	let genapR = 0;
	let genapG = 0;
	let genapB = 0;
	let pikselTransparan = 0;

	for (let indeks = 0; indeks < jumlahPiksel; indeks += 1) {
		const offset = indeks * 4;
		const r = piksel[offset];
		const g = piksel[offset + 1];
		const b = piksel[offset + 2];
		const a = piksel[offset + 3];

		if (a < 255) {
			pikselTransparan += 1;
		}

		histR[r] += 1;
		histG[g] += 1;
		histB[b] += 1;

		totalR += r;
		totalG += g;
		totalB += b;

		if (r < minR) minR = r;
		if (g < minG) minG = g;
		if (b < minB) minB = b;
		if (r > maksR) maksR = r;
		if (g > maksG) maksG = g;
		if (b > maksB) maksB = b;

		const bitR = r & 1;
		const bitG = g & 1;
		const bitB = b & 1;

		lsbR += bitR;
		lsbG += bitG;
		lsbB += bitB;

		if (bitR === 0) genapR += 1;
		if (bitG === 0) genapG += 1;
		if (bitB === 0) genapB += 1;

		// Perkuat bit LSB menjadi 0 atau 255 agar pola bit LSB dapat diamati secara visual.
		petaLsbRgba[offset] = bitR * 255;
		petaLsbRgba[offset + 1] = bitG * 255;
		petaLsbRgba[offset + 2] = bitB * 255;
		petaLsbRgba[offset + 3] = 255;
	}

	const entropiLsbRataRata =
		(hitungEntropiBiner(lsbR, jumlahPiksel) +
			hitungEntropiBiner(lsbG, jumlahPiksel) +
			hitungEntropiBiner(lsbB, jumlahPiksel)) /
		3;

	return {
		statistik: {
			lebar,
			tinggi,
			jumlahPiksel,
			merah: buatStatistikKanal(
				totalR,
				minR,
				maksR,
				lsbR,
				genapR,
				jumlahPiksel - genapR,
				jumlahPiksel
			),
			hijau: buatStatistikKanal(
				totalG,
				minG,
				maksG,
				lsbG,
				genapG,
				jumlahPiksel - genapG,
				jumlahPiksel
			),
			biru: buatStatistikKanal(
				totalB,
				minB,
				maksB,
				lsbB,
				genapB,
				jumlahPiksel - genapB,
				jumlahPiksel
			),
			histogram: {
				merah: histR,
				hijau: histG,
				biru: histB
			},
			persentasePikselTransparan: jumlahPiksel > 0 ? (pikselTransparan / jumlahPiksel) * 100 : 0,
			entropiLsbRataRata
		},
		petaLsbRgba
	};
}

/**
 * Membandingkan dua gambar berdimensi sama dan membuat gambar visualisasi perbedaan piksel.
 */
export function bandingkanDuaGambar(
	pikselAsli: Uint8ClampedArray,
	pikselHasil: Uint8ClampedArray,
	lebar: number,
	tinggi: number
): {
	ringkasan: RingkasanPerbandinganGambar;
	pikselDiffRgba: Uint8ClampedArray;
} {
	const jumlahPiksel = lebar * tinggi;
	if (pikselAsli.length < jumlahPiksel * 4 || pikselHasil.length < jumlahPiksel * 4) {
		throw new Error('Kedua gambar harus memiliki dimensi yang sama untuk dibandingkan.');
	}

	const pikselDiffRgba = new Uint8ClampedArray(jumlahPiksel * 4);
	let jumlahPikselBerbeda = 0;
	let jumlahKanalBerubah = 0;
	let maksimumSelisihKanal = 0;
	let totalKuadratSelisih = 0;

	for (let indeks = 0; indeks < jumlahPiksel; indeks += 1) {
		const offset = indeks * 4;
		const dR = Math.abs(pikselAsli[offset] - pikselHasil[offset]);
		const dG = Math.abs(pikselAsli[offset + 1] - pikselHasil[offset + 1]);
		const dB = Math.abs(pikselAsli[offset + 2] - pikselHasil[offset + 2]);
		const dA = Math.abs(pikselAsli[offset + 3] - pikselHasil[offset + 3]);

		if (dR > 0) jumlahKanalBerubah += 1;
		if (dG > 0) jumlahKanalBerubah += 1;
		if (dB > 0) jumlahKanalBerubah += 1;

		const maksPiksel = Math.max(dR, dG, dB, dA);
		if (maksPiksel > maksimumSelisihKanal) {
			maksimumSelisihKanal = maksPiksel;
		}

		totalKuadratSelisih += dR * dR + dG * dG + dB * dB;

		if (dR > 0 || dG > 0 || dB > 0 || dA > 0) {
			jumlahPikselBerbeda += 1;
			// Sorot piksel yang termodifikasi dengan aksen cyan terang agar langsung terlihat.
			pikselDiffRgba[offset] = 34;
			pikselDiffRgba[offset + 1] = 211;
			pikselDiffRgba[offset + 2] = 238;
			pikselDiffRgba[offset + 3] = 255;
		} else {
			// Redupkan piksel yang tidak berubah untuk menjaga konteks bentuk gambar asli.
			pikselDiffRgba[offset] = Math.round(pikselAsli[offset] * 0.22);
			pikselDiffRgba[offset + 1] = Math.round(pikselAsli[offset + 1] * 0.22);
			pikselDiffRgba[offset + 2] = Math.round(pikselAsli[offset + 2] * 0.28);
			pikselDiffRgba[offset + 3] = 255;
		}
	}

	const jumlahPikselSama = jumlahPiksel - jumlahPikselBerbeda;
	const meanSquaredError = jumlahPiksel > 0 ? totalKuadratSelisih / (jumlahPiksel * 3) : 0;
	const psnrDb = meanSquaredError === 0 ? null : 10 * Math.log10((255 * 255) / meanSquaredError);

	return {
		ringkasan: {
			jumlahPikselSama,
			jumlahPikselBerbeda,
			persentasePikselBerubah: jumlahPiksel > 0 ? (jumlahPikselBerbeda / jumlahPiksel) * 100 : 0,
			jumlahKanalBerubah,
			maksimumSelisihKanal,
			meanSquaredError,
			psnrDb,
			lebar,
			tinggi
		},
		pikselDiffRgba
	};
}
