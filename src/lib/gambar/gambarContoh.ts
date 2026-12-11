import { encodeRgbaKePngBuffer } from '#lib/gambar/codecPng';

/**
 * Menghasilkan gambar contoh PNG asli secara lokal (siluet Mega Mendung Cirebon bergradasi malam)
 * untuk keperluan uji coba cepat tanpa perlu mengunggah file eksternal.
 */
export async function buatFileGambarContohCirebon(lebar = 480, tinggi = 320): Promise<File> {
	const piksel = new Uint8ClampedArray(lebar * tinggi * 4);

	for (let y = 0; y < tinggi; y += 1) {
		const ny = y / tinggi;
		for (let x = 0; x < lebar; x += 1) {
			const nx = x / lebar;
			const offset = (y * lebar + x) * 4;

			// Latar langit malam midnight navy ke biru tua.
			let r = 8 + ny * 18;
			let g = 18 + ny * 34;
			let b = 46 + ny * 68;

			// Efek bulan di kanan atas.
			const dxBulan = (x - lebar * 0.78) / 44;
			const dyBulan = (y - tinggi * 0.24) / 44;
			const jarakBulan = Math.sqrt(dxBulan * dxBulan + dyBulan * dyBulan);
			if (jarakBulan < 1) {
				const intensitas = Math.pow(1 - jarakBulan, 0.45);
				r += intensitas * 180;
				g += intensitas * 210;
				b += intensitas * 205;
			} else if (jarakBulan < 2.2) {
				const halo = (1 - (jarakBulan - 1) / 1.2) * 0.35;
				r += halo * 60;
				g += halo * 140;
				b += halo * 210;
			}

			// Gelombang lapis awan Mega Mendung di bagian bawah.
			const gelombang1 =
				0.72 + 0.06 * Math.sin(nx * Math.PI * 5) + 0.03 * Math.cos(nx * Math.PI * 11);
			const gelombang2 =
				0.82 + 0.05 * Math.cos(nx * Math.PI * 6 + 0.8) + 0.025 * Math.sin(nx * Math.PI * 13);

			if (ny > gelombang1 && ny <= gelombang2) {
				r = 22 + Math.sin(nx * 14) * 8;
				g = 72 + ny * 40;
				b = 155 + ny * 55;
			} else if (ny > gelombang2) {
				r = 12 + ny * 14;
				g = 42 + ny * 35;
				b = 104 + ny * 45;
			}

			// Siluet gerbang candi bentar Cirebon sederhana di tengah-kanan.
			const pusatX = lebar * 0.62;
			const tinggiCandi = tinggi * 0.52;
			const batasBawah = tinggi * 0.86;
			if (y >= batasBawah - tinggiCandi && y <= batasBawah) {
				const progresTinggi = (batasBawah - y) / tinggiCandi;
				const lebarSetengah = (1 - progresTinggi * 0.72) * 48;
				const jarakPusat = Math.abs(x - pusatX);
				const celahTengah = 5 + progresTinggi * 6;
				if (jarakPusat <= lebarSetengah && jarakPusat >= celahTengah) {
					r = 10;
					g = 22;
					b = 52;
				}
			}

			piksel[offset] = Math.max(0, Math.min(255, Math.round(r)));
			piksel[offset + 1] = Math.max(0, Math.min(255, Math.round(g)));
			piksel[offset + 2] = Math.max(0, Math.min(255, Math.round(b)));
			piksel[offset + 3] = 255;
		}
	}

	const bufferPng = await encodeRgbaKePngBuffer(piksel, lebar, tinggi);
	return new File([bufferPng], 'contoh-cirebon-megamendung.png', { type: 'image/png' });
}
