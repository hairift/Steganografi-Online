import { ekstrakLsbDariPiksel } from '#lib/algoritma/lsb';
import type { HasilDeteksiHeuristik, IndikatorHeuristik, TingkatIndikasi } from '#lib/types';

/**
 * Menghitung rasio pasangan nilai (Pairs of Values / PoV) pada area sampel awal piksel.
 * Pada penyisipan LSB berurutan, frekuensi nilai 2k dan 2k+1 cenderung mendekati seimbang.
 * Mengembalikan rasio kesamaan pasangan bernilai 0..1 (semakin dekat ke 1 berarti semakin simetris).
 */
function hitungKesimetrianPasanganNilai(
	piksel: Uint8ClampedArray,
	jumlahPikselSampel: number
): number {
	const frekuensi = new Uint32Array(256);
	for (let indeks = 0; indeks < jumlahPikselSampel; indeks += 1) {
		const offset = indeks * 4;
		frekuensi[piksel[offset]] += 1;
		frekuensi[piksel[offset + 1]] += 1;
		frekuensi[piksel[offset + 2]] += 1;
	}

	let pasanganTerisi = 0;
	let totalDeviasiRelatif = 0;

	for (let pasangan = 0; pasangan < 128; pasangan += 1) {
		const genap = frekuensi[pasangan * 2];
		const ganjil = frekuensi[pasangan * 2 + 1];
		const jumlah = genap + ganjil;

		// Hanya evaluasi pasangan yang punya sampel statistik memadai.
		if (jumlah >= 20) {
			pasanganTerisi += 1;
			const selisihRelatif = Math.abs(genap - ganjil) / jumlah;
			totalDeviasiRelatif += selisihRelatif;
		}
	}

	if (pasanganTerisi === 0) {
		return 0;
	}

	const rataDeviasi = totalDeviasiRelatif / pasanganTerisi;
	return Math.max(0, Math.min(1, 1 - rataDeviasi));
}

/**
 * Menghitung rasio bit LSB bernilai 1 pada segmen awal vs segmen akhir gambar.
 */
function hitungRasioLsbRentang(
	piksel: Uint8ClampedArray,
	mulaiPiksel: number,
	akhirPiksel: number
): number {
	let jumlahSatu = 0;
	let totalBit = 0;
	for (let indeks = mulaiPiksel; indeks < akhirPiksel; indeks += 1) {
		const offset = indeks * 4;
		jumlahSatu += (piksel[offset] & 1) + (piksel[offset + 1] & 1) + (piksel[offset + 2] & 1);
		totalBit += 3;
	}
	return totalBit > 0 ? jumlahSatu / totalBit : 0;
}

/**
 * Menjalankan analisis heuristik indikatif untuk mendeteksi kemungkinan anomali LSB.
 * Metode ini bersifat indikatif dan bukan bukti pasti keberadaan steganografi.
 */
export function jalankanDeteksiHeuristik(
	piksel: Uint8ClampedArray,
	lebar: number,
	tinggi: number
): HasilDeteksiHeuristik {
	const waktuMulai = performance.now();
	const jumlahPiksel = lebar * tinggi;
	const indikator: IndikatorHeuristik[] = [];

	// 1. Cek apakah gambar mengandung format payload StegraX yang valid secara struktural.
	const hasilEkstrak = ekstrakLsbDariPiksel(piksel, lebar, tinggi);
	const headerStegraxTerdeteksi = hasilEkstrak.ditemukan && Boolean(hasilEkstrak.header);
	const headerStegraxTerenkripsi = Boolean(hasilEkstrak.header?.terenkripsi);

	indikator.push({
		kode: 'SIGNATURE_STEG',
		nama: 'Pemeriksaan Header StegraX (STEG)',
		nilaiTerkukur: headerStegraxTerdeteksi
			? `Terdeteksi (${hasilEkstrak.header?.panjangDataByte ?? 0} byte)`
			: 'Tidak ditemukan',
		indikasi: headerStegraxTerdeteksi ? 'tinggi' : 'rendah',
		penjelasan: headerStegraxTerdeteksi
			? 'Header STEG dan checksum CRC-32 cocok, menandakan payload dibuat menggunakan format StegraX.'
			: 'Header internal STEG tidak ditemukan. Ini tidak menutup kemungkinan adanya payload dari alat lain atau metode berbeda.'
	});

	// 2. Uji keseimbangan LSB 0 vs 1 pada 15% piksel pertama.
	const batasSampelAwal = Math.max(1, Math.min(jumlahPiksel, Math.floor(jumlahPiksel * 0.15)));
	const rasioLsbAwal = hitungRasioLsbRentang(piksel, 0, batasSampelAwal);
	const simpanganDariSetengah = Math.abs(rasioLsbAwal - 0.5);
	let indikasiKeseimbangan: TingkatIndikasi = 'rendah';
	if (simpanganDariSetengah < 0.012 && jumlahPiksel >= 1000) {
		indikasiKeseimbangan = 'tinggi';
	} else if (simpanganDariSetengah < 0.03 && jumlahPiksel >= 1000) {
		indikasiKeseimbangan = 'sedang';
	}

	indikator.push({
		kode: 'KESEIMBANGAN_LSB_AWAL',
		nama: 'Keseimbangan Bit LSB pada Area Awal',
		nilaiTerkukur: `${(rasioLsbAwal * 100).toFixed(2)}% bit bernilai 1`,
		indikasi: indikasiKeseimbangan,
		penjelasan:
			'Data teks terenkripsi atau terkompresi yang disisipkan secara sekuensial membuat rasio bit 0 dan 1 pada area awal mendekati 50%.'
	});

	// 3. Uji kesimetrian pasangan nilai (Pairs of Values) pada 25% piksel awal.
	const batasPov = Math.max(1, Math.min(jumlahPiksel, Math.floor(jumlahPiksel * 0.25)));
	const skorPov = hitungKesimetrianPasanganNilai(piksel, batasPov);
	let indikasiPov: TingkatIndikasi = 'rendah';
	if (skorPov >= 0.88 && jumlahPiksel >= 2500) {
		indikasiPov = 'tinggi';
	} else if (skorPov >= 0.75 && jumlahPiksel >= 2500) {
		indikasiPov = 'sedang';
	}

	indikator.push({
		kode: 'KESIMETRIAN_POV',
		nama: 'Kesimetrian Pasangan Nilai (PoV)',
		nilaiTerkukur: `${(skorPov * 100).toFixed(1)}% simetris`,
		indikasi: indikasiPov,
		penjelasan:
			'Pada penyisipan LSB klasik, frekuensi nilai piksel berpasangan (2k dan 2k+1) cenderung merata karena bit acak menggantikan bit terendah.'
	});

	// 4. Perbandingan zona awal vs zona akhir gambar (asimetri penyisipan sekuensial).
	const mulaiAkhir = Math.floor(jumlahPiksel * 0.75);
	const rasioLsbAkhir =
		jumlahPiksel > 100 ? hitungRasioLsbRentang(piksel, mulaiAkhir, jumlahPiksel) : rasioLsbAwal;
	const selisihZona = Math.abs(rasioLsbAwal - rasioLsbAkhir);
	let indikasiZona: TingkatIndikasi = 'rendah';
	if (selisihZona >= 0.045 && simpanganDariSetengah < 0.02 && jumlahPiksel >= 2000) {
		indikasiZona = 'tinggi';
	} else if (selisihZona >= 0.02 && jumlahPiksel >= 2000) {
		indikasiZona = 'sedang';
	}

	indikator.push({
		kode: 'ASIMETRI_ZONA',
		nama: 'Perbedaan Distribusi LSB Awal vs Akhir',
		nilaiTerkukur: `Selisih ${(selisihZona * 100).toFixed(2)}%`,
		indikasi: indikasiZona,
		penjelasan:
			'Penyisipan berurutan dari piksel awal sering meninggalkan pola LSB yang lebih acak di bagian atas gambar dibandingkan bagian bawah gambar.'
	});

	// Hitung skor agregat heuristik 0..100.
	let skorHeuristik: number;
	if (headerStegraxTerdeteksi) {
		skorHeuristik = 95;
	} else {
		const bobot = (tingkat: TingkatIndikasi, tinggiVal: number, sedangVal: number): number => {
			if (tingkat === 'tinggi') return tinggiVal;
			if (tingkat === 'sedang') return sedangVal;
			return 5;
		};
		skorHeuristik = Math.min(
			85,
			bobot(indikasiKeseimbangan, 32, 16) + bobot(indikasiPov, 35, 18) + bobot(indikasiZona, 25, 12)
		);
	}

	let tingkatIndikasiKeseluruhan: TingkatIndikasi = 'rendah';
	if (headerStegraxTerdeteksi || skorHeuristik >= 65) {
		tingkatIndikasiKeseluruhan = 'tinggi';
	} else if (skorHeuristik >= 35) {
		tingkatIndikasiKeseluruhan = 'sedang';
	}

	const ringkasan = headerStegraxTerdeteksi
		? 'Terdeteksi signature STEG yang valid pada LSB gambar ini. Gambar hampir pasti mengandung payload StegraX.'
		: tingkatIndikasiKeseluruhan === 'tinggi'
			? 'Statistik LSB menunjukkan indikasi tinggi adanya penyisipan atau noise acak merata di area awal gambar. Hasil ini bersifat indikatif.'
			: tingkatIndikasiKeseluruhan === 'sedang'
				? 'Ditemukan beberapa anomali ringan pada distribusi LSB, tetapi belum cukup kuat untuk menyimpulkan keberadaan pesan rahasia.'
				: 'Distribusi LSB tampak wajar dan tidak ditemukan signature STEG. Hal ini belum menjamin gambar sepenuhnya bebas dari teknik steganografi lain.';

	return {
		headerStegraxTerdeteksi,
		headerStegraxTerenkripsi,
		panjangHeaderStegraxByte: hasilEkstrak.header?.panjangDataByte,
		tingkatIndikasiKeseluruhan,
		skorHeuristik,
		ringkasan,
		indikator,
		catatanKeterbatasan: [
			'Analisis ini tidak mampu mendeteksi semua metode steganografi (misalnya steganografi berbasis domain frekuensi DCT/DWT, penyisipan acak PRNG, atau payload sangat kecil).',
			'False positive dapat terjadi pada foto dengan noise kamera tinggi, hasil rendering sintetis, atau gambar penuh tekstur acak.',
			'False negative dapat terjadi bila pesan sangat pendek relatif terhadap ukuran gambar atau disisipkan tidak mulai dari piksel pertama.',
			'Bedakan antara deteksi signature deterministik (header STEG cocok) dengan indikasi statistik heuristik yang bersifat probabilistik.'
		],
		durasiMs: performance.now() - waktuMulai
	};
}
