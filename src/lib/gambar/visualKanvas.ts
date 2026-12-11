import { buatBlobPngDariPiksel } from '#lib/gambar/muatGambar';

/**
 * Mengonversi buffer piksel RGBA menjadi Object URL PNG agar dapat dirender oleh tag <img>.
 * Pemanggil wajib memanggil URL.revokeObjectURL saat URL tidak lagi dipakai.
 */
export async function buatObjectUrlDariPiksel(
	piksel: Uint8ClampedArray,
	lebar: number,
	tinggi: number
): Promise<string> {
	const blob = await buatBlobPngDariPiksel(piksel, lebar, tinggi);
	return URL.createObjectURL(blob);
}
