// Tabel lookup CRC-32 IEEE 802.3 dibuat sekali secara deterministik (immutable setelah inisialisasi).
const TABEL_CRC32 = (() => {
	const tabel = new Uint32Array(256);
	for (let indeks = 0; indeks < 256; indeks += 1) {
		let nilai = indeks;
		for (let putaran = 0; putaran < 8; putaran += 1) {
			if ((nilai & 1) === 1) {
				nilai = 0xedb88320 ^ (nilai >>> 1);
			} else {
				nilai = nilai >>> 1;
			}
		}
		tabel[indeks] = nilai >>> 0;
	}
	return tabel;
})();

/**
 * Menghitung checksum CRC-32 (unsigned 32-bit) untuk array byte.
 * Digunakan untuk verifikasi integritas payload steganografi dan chunk PNG.
 */
export function hitungCrc32(data: Uint8Array, crcAwal = 0xffffffff): number {
	let crc = crcAwal >>> 0;
	for (let indeks = 0; indeks < data.length; indeks += 1) {
		const byteSaatIni = data[indeks];
		crc = TABEL_CRC32[(crc ^ byteSaatIni) & 0xff] ^ (crc >>> 8);
	}
	return (crc ^ 0xffffffff) >>> 0;
}
