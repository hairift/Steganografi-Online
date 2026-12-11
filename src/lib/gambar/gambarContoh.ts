import { asset } from '$app/paths';

/**
 * Memuat foto heritage asli (Candi Brahu, lisensi CC BY 2.0 oleh Anandajoti Bhikkhu)
 * yang dibundel lokal di static/images/ sebagai gambar contoh nyata steganografi.
 */
export async function muatFileFotoContohNusantara(): Promise<File> {
	const urlFoto = asset('images/contoh-candi-brahu.jpg');
	const respons = await fetch(urlFoto);
	if (!respons.ok) {
		throw new Error('Gagal memuat foto contoh lokal dari berkas statis.');
	}
	const blob = await respons.blob();
	return new File([blob], 'contoh-candi-brahu.jpg', {
		type: blob.type || 'image/jpeg'
	});
}
