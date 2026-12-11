export interface KonfigurasiKriptografi {
	iterasiPbkdf2: number;
	panjangSaltByte: number;
	panjangIvByte: number;
	panjangTagGcmByte: number;
}

export interface PaketTerenkripsi {
	salt: Uint8Array;
	iv: Uint8Array;
	ciphertext: Uint8Array;
}
