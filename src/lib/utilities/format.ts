/**
 * Memformat ukuran byte menjadi representasi yang mudah dibaca (B, KB, MB).
 */
export function formatUkuranByte(jumlahByte: number): string {
	if (!Number.isFinite(jumlahByte) || jumlahByte < 0) {
		return '0 B';
	}
	if (jumlahByte < 1024) {
		return `${Math.round(jumlahByte)} B`;
	}
	const kilobyte = jumlahByte / 1024;
	if (kilobyte < 1024) {
		return `${kilobyte.toFixed(kilobyte >= 100 ? 0 : 1)} KB`;
	}
	const megabyte = kilobyte / 1024;
	return `${megabyte.toFixed(2)} MB`;
}

/**
 * Memformat durasi pemrosesan dalam milidetik atau detik.
 */
export function formatDurasiMs(durasiMs: number): string {
	if (!Number.isFinite(durasiMs) || durasiMs < 0) {
		return '0 ms';
	}
	if (durasiMs < 1000) {
		return `${Math.round(durasiMs)} ms`;
	}
	return `${(durasiMs / 1000).toFixed(2)} dtk`;
}

/**
 * Memformat stempel waktu ISO menjadi format tanggal lokal Indonesia.
 */
export function formatWaktuIndonesia(waktuIso: string): string {
	const tanggal = new Date(waktuIso);
	if (Number.isNaN(tanggal.getTime())) {
		return waktuIso;
	}
	return new Intl.DateTimeFormat('id-ID', {
		dateStyle: 'medium',
		timeStyle: 'short'
	}).format(tanggal);
}

/**
 * Menghitung ukuran UTF-8 dari sebuah string tanpa mengalokasikan seluruh salinan berulang.
 */
export function hitungUkuranUtf8(teks: string): number {
	return new TextEncoder().encode(teks).byteLength;
}
