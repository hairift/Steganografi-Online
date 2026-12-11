import type { EntriRiwayatLokal, PengaturanAplikasi, TemaAplikasi } from '#lib/types';

const KUNCI_PENGATURAN = 'stegrax_pengaturan_v1';
const KUNCI_RIWAYAT = 'stegrax_riwayat_lokal_v1';
const MAKS_ENTRI_RIWAYAT = 30;

const PENGATURAN_BAKU: PengaturanAplikasi = {
	tema: 'gelap',
	simpanRiwayatLokal: false,
	tampilkanPeringatanKapasitas: true,
	modeVisualDiff: 'sorot_cyan'
};

function terapkanTemaKeDokumen(tema: TemaAplikasi): void {
	if (typeof document === 'undefined') return;
	document.documentElement.dataset.tema = tema;
	document.documentElement.style.colorScheme = tema === 'gelap' ? 'dark' : 'light';
}

function bacaPengaturanAwal(): PengaturanAplikasi {
	if (typeof localStorage === 'undefined') {
		return { ...PENGATURAN_BAKU };
	}
	try {
		const mentah = localStorage.getItem(KUNCI_PENGATURAN);
		if (!mentah) return { ...PENGATURAN_BAKU };
		const terurai = JSON.parse(mentah) as Partial<PengaturanAplikasi>;
		return {
			tema: terurai.tema === 'terang' ? 'terang' : 'gelap',
			simpanRiwayatLokal: Boolean(terurai.simpanRiwayatLokal),
			tampilkanPeringatanKapasitas: terurai.tampilkanPeringatanKapasitas ?? true,
			modeVisualDiff:
				terurai.modeVisualDiff === 'heatmap_intensitas' ? 'heatmap_intensitas' : 'sorot_cyan'
		};
	} catch {
		return { ...PENGATURAN_BAKU };
	}
}

function bacaRiwayatAwal(aktif: boolean): EntriRiwayatLokal[] {
	if (!aktif || typeof localStorage === 'undefined') {
		return [];
	}
	try {
		const mentah = localStorage.getItem(KUNCI_RIWAYAT);
		if (!mentah) return [];
		const data: unknown = JSON.parse(mentah);
		if (!Array.isArray(data)) return [];
		return data.slice(0, MAKS_ENTRI_RIWAYAT) as EntriRiwayatLokal[];
	} catch {
		return [];
	}
}

class StateAplikasi {
	pengaturan = $state<PengaturanAplikasi>(bacaPengaturanAwal());
	riwayat = $state<EntriRiwayatLokal[]>([]);
	sudahInisialisasi = $state(false);

	inisialisasiDiBrowser(): void {
		if (this.sudahInisialisasi) return;
		this.pengaturan = bacaPengaturanAwal();
		this.riwayat = bacaRiwayatAwal(this.pengaturan.simpanRiwayatLokal);
		terapkanTemaKeDokumen(this.pengaturan.tema);
		this.sudahInisialisasi = true;
	}

	ubahTema(temaBaru?: TemaAplikasi): void {
		const temaTujuan: TemaAplikasi =
			temaBaru ?? (this.pengaturan.tema === 'gelap' ? 'terang' : 'gelap');
		this.pengaturan.tema = temaTujuan;
		terapkanTemaKeDokumen(temaTujuan);
		this.simpanPengaturan();
	}

	aturSimpanRiwayatLokal(aktif: boolean): void {
		this.pengaturan.simpanRiwayatLokal = aktif;
		this.simpanPengaturan();
		if (!aktif && typeof localStorage !== 'undefined') {
			localStorage.removeItem(KUNCI_RIWAYAT);
		} else if (aktif) {
			this.simpanRiwayatKeStorage();
		}
	}

	aturPeringatanKapasitas(aktif: boolean): void {
		this.pengaturan.tampilkanPeringatanKapasitas = aktif;
		this.simpanPengaturan();
	}

	/**
	 * Mencatat metadata ringkas aktivitas lokal tanpa menyimpan plaintext pesan ataupun password.
	 */
	catatAktivitas(entri: Omit<EntriRiwayatLokal, 'id' | 'waktuIso'>): void {
		const baru: EntriRiwayatLokal = {
			...entri,
			id:
				typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
			waktuIso: new Date().toISOString()
		};
		this.riwayat = [baru, ...this.riwayat].slice(0, MAKS_ENTRI_RIWAYAT);
		if (this.pengaturan.simpanRiwayatLokal) {
			this.simpanRiwayatKeStorage();
		}
	}

	hapusEntriRiwayat(id: string): void {
		this.riwayat = this.riwayat.filter((item) => item.id !== id);
		if (this.pengaturan.simpanRiwayatLokal) {
			this.simpanRiwayatKeStorage();
		}
	}

	hapusSemuaRiwayat(): void {
		this.riwayat = [];
		if (typeof localStorage !== 'undefined') {
			localStorage.removeItem(KUNCI_RIWAYAT);
		}
	}

	private simpanPengaturan(): void {
		if (typeof localStorage === 'undefined') return;
		try {
			localStorage.setItem(KUNCI_PENGATURAN, JSON.stringify(this.pengaturan));
		} catch {
			// Abaikan jika storage penuh atau diblokir oleh mode privasi browser.
		}
	}

	private simpanRiwayatKeStorage(): void {
		if (typeof localStorage === 'undefined') return;
		try {
			localStorage.setItem(KUNCI_RIWAYAT, JSON.stringify(this.riwayat));
		} catch {
			// Abaikan kegagalan penulisan storage.
		}
	}
}

export const stateAplikasi = new StateAplikasi();
