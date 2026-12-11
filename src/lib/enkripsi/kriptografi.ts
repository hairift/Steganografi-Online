import type { KonfigurasiKriptografi, PaketTerenkripsi } from '#lib/types';

// Parameter standar OWASP terkini untuk PBKDF2-HMAC-SHA256 + AES-256-GCM.
export const KONFIGURASI_KRIPTO_BAKU: KonfigurasiKriptografi = {
	iterasiPbkdf2: 310_000,
	panjangSaltByte: 16,
	panjangIvByte: 12,
	panjangTagGcmByte: 16
};

function dapatkanWebCrypto(): Crypto {
	if (typeof globalThis.crypto === 'undefined' || !globalThis.crypto.subtle) {
		throw new Error('Web Crypto API tidak tersedia di lingkungan eksekusi saat ini.');
	}
	return globalThis.crypto;
}

/**
 * Mengonversi Uint8Array menjadi ArrayBuffer murni agar kompatibel ketat dengan TypeScript Web Crypto API.
 */
function keArrayBufferMurni(data: Uint8Array): ArrayBuffer {
	const salinan = new Uint8Array(data.byteLength);
	salinan.set(data);
	return salinan.buffer;
}

/**
 * Menurunkan kunci AES-GCM 256-bit dari password menggunakan PBKDF2-HMAC-SHA256.
 */
async function turunkanKunciDariPassword(
	password: string,
	salt: Uint8Array,
	iterasi: number
): Promise<CryptoKey> {
	const webCrypto = dapatkanWebCrypto();
	const encoderTeks = new TextEncoder();
	const materiKunci = await webCrypto.subtle.importKey(
		'raw',
		encoderTeks.encode(password),
		{ name: 'PBKDF2' },
		false,
		['deriveKey']
	);

	return webCrypto.subtle.deriveKey(
		{
			name: 'PBKDF2',
			salt: keArrayBufferMurni(salt),
			iterations: iterasi,
			hash: 'SHA-256'
		},
		materiKunci,
		{
			name: 'AES-GCM',
			length: 256
		},
		false,
		['encrypt', 'decrypt']
	);
}

/**
 * Mengenkripsi pesan plaintext UTF-8 menggunakan AES-256-GCM dengan salt dan IV acak unik.
 * Format biner keluaran: [16 byte salt][12 byte IV][N + 16 byte ciphertext+tag].
 */
export async function enkripsiPesan(
	pesanPlaintext: string,
	password: string,
	konfigurasi: KonfigurasiKriptografi = KONFIGURASI_KRIPTO_BAKU
): Promise<Uint8Array> {
	if (!password) {
		throw new Error('Password wajib diisi untuk mengaktifkan enkripsi AES-GCM.');
	}

	const webCrypto = dapatkanWebCrypto();
	const salt = webCrypto.getRandomValues(new Uint8Array(konfigurasi.panjangSaltByte));
	const iv = webCrypto.getRandomValues(new Uint8Array(konfigurasi.panjangIvByte));
	const kunci = await turunkanKunciDariPassword(password, salt, konfigurasi.iterasiPbkdf2);

	const dataPlaintext = new TextEncoder().encode(pesanPlaintext);
	const hasilEnkripsiBuffer = await webCrypto.subtle.encrypt(
		{
			name: 'AES-GCM',
			iv: keArrayBufferMurni(iv)
		},
		kunci,
		dataPlaintext
	);

	const ciphertext = new Uint8Array(hasilEnkripsiBuffer);
	const paketGabungan = new Uint8Array(salt.byteLength + iv.byteLength + ciphertext.byteLength);
	paketGabungan.set(salt, 0);
	paketGabungan.set(iv, salt.byteLength);
	paketGabungan.set(ciphertext, salt.byteLength + iv.byteLength);

	return paketGabungan;
}

/**
 * Memecah paket biner terenkripsi menjadi salt, IV, dan ciphertext.
 */
export function bongkarPaketTerenkripsi(
	paket: Uint8Array,
	konfigurasi: KonfigurasiKriptografi = KONFIGURASI_KRIPTO_BAKU
): PaketTerenkripsi {
	const panjangMinimal =
		konfigurasi.panjangSaltByte + konfigurasi.panjangIvByte + konfigurasi.panjangTagGcmByte;
	if (paket.byteLength < panjangMinimal) {
		throw new Error('Struktur paket terenkripsi tidak lengkap atau korup.');
	}

	const batasSalt = konfigurasi.panjangSaltByte;
	const batasIv = batasSalt + konfigurasi.panjangIvByte;

	return {
		salt: paket.subarray(0, batasSalt),
		iv: paket.subarray(batasSalt, batasIv),
		ciphertext: paket.subarray(batasIv)
	};
}

/**
 * Mendekripsi paket biner AES-256-GCM menjadi string UTF-8.
 * Melempar kesalahan terklasifikasi bila password salah atau tag autentikasi gagal.
 */
export async function dekripsiPesan(
	paket: Uint8Array,
	password: string,
	konfigurasi: KonfigurasiKriptografi = KONFIGURASI_KRIPTO_BAKU
): Promise<string> {
	if (!password) {
		throw new Error('Password dekripsi tidak boleh kosong.');
	}

	const { salt, iv, ciphertext } = bongkarPaketTerenkripsi(paket, konfigurasi);
	const kunci = await turunkanKunciDariPassword(password, salt, konfigurasi.iterasiPbkdf2);
	const webCrypto = dapatkanWebCrypto();

	try {
		const bufferPlaintext = await webCrypto.subtle.decrypt(
			{
				name: 'AES-GCM',
				iv: keArrayBufferMurni(iv)
			},
			kunci,
			keArrayBufferMurni(ciphertext)
		);
		return new TextDecoder('utf-8', { fatal: true }).decode(bufferPlaintext);
	} catch {
		throw new Error('PASSWORD_SALAH_ATAU_DATA_RUSAK');
	}
}
