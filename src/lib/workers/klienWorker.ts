import type {
	HasilDecodeLengkap,
	HasilDeteksiHeuristik,
	HasilEncodeLengkap,
	PermintaanWorker,
	ResponsWorker,
	RingkasanPerbandinganGambar,
	StatistikGambar
} from '#lib/types';

type CallbackProgres = (persen: number, tahap: string) => void;

interface PermintaanTertunda {
	resolve: (nilai: ResponsWorker) => void;
	reject: (alasan: Error) => void;
	onProgres?: CallbackProgres;
}

class KlienWorkerSteganografi {
	private worker: Worker | null = null;
	private antrean = new Map<string, PermintaanTertunda>();

	private pastikanWorker(): Worker {
		if (typeof Worker === 'undefined') {
			throw new Error('Web Worker tidak didukung pada lingkungan browser ini.');
		}
		if (!this.worker) {
			this.worker = new Worker(new URL('./steganografi.worker.ts', import.meta.url), {
				type: 'module'
			});
			this.worker.onmessage = (event: MessageEvent<ResponsWorker>) => {
				const respons = event.data;
				const entri = this.antrean.get(respons.idPermintaan);
				if (!entri) return;

				if (respons.jenis === 'progres') {
					entri.onProgres?.(respons.persen, respons.tahap);
					return;
				}

				this.antrean.delete(respons.idPermintaan);
				if (respons.jenis === 'gagal') {
					entri.reject(new Error(respons.pesanKesalahan));
					return;
				}
				entri.resolve(respons);
			};

			this.worker.onerror = () => {
				for (const [, entri] of this.antrean) {
					entri.reject(
						new Error('Web Worker mengalami kesalahan tak terduga saat memproses gambar.')
					);
				}
				this.antrean.clear();
				this.tutup();
			};
		}
		return this.worker;
	}

	private kirimPermintaan(
		permintaan: PermintaanWorker,
		onProgres?: CallbackProgres
	): Promise<ResponsWorker> {
		const worker = this.pastikanWorker();
		return new Promise<ResponsWorker>((resolve, reject) => {
			this.antrean.set(permintaan.idPermintaan, { resolve, reject, onProgres });
			// Kirim salinan aman tanpa mentransfer buffer UI yang masih dipakai preview.
			worker.postMessage(permintaan);
		});
	}

	async jalankanEncode(
		parameter: {
			piksel: Uint8ClampedArray;
			lebar: number;
			tinggi: number;
			pesan: string;
			password: string;
		},
		onProgres?: CallbackProgres
	): Promise<HasilEncodeLengkap> {
		const idPermintaan = crypto.randomUUID();
		const respons = await this.kirimPermintaan(
			{
				idPermintaan,
				jenis: 'encode',
				...parameter
			},
			onProgres
		);

		if (respons.jenis !== 'sukses_encode') {
			throw new Error('Respons worker tidak sesuai untuk operasi encode.');
		}

		const { bufferPng, ...sisaHasil } = respons.hasil;
		return {
			...sisaHasil,
			blobPng: new Blob([bufferPng], { type: 'image/png' })
		};
	}

	async jalankanDecode(
		parameter: {
			piksel: Uint8ClampedArray;
			lebar: number;
			tinggi: number;
			password: string;
		},
		onProgres?: CallbackProgres
	): Promise<HasilDecodeLengkap> {
		const idPermintaan = crypto.randomUUID();
		const respons = await this.kirimPermintaan(
			{
				idPermintaan,
				jenis: 'decode',
				...parameter
			},
			onProgres
		);

		if (respons.jenis !== 'sukses_decode') {
			throw new Error('Respons worker tidak sesuai untuk operasi decode.');
		}
		return respons.hasil;
	}

	async jalankanAnalisis(
		parameter: {
			piksel: Uint8ClampedArray;
			lebar: number;
			tinggi: number;
			pikselPembanding?: Uint8ClampedArray;
		},
		onProgres?: CallbackProgres
	): Promise<{
		statistik: StatistikGambar;
		perbandingan?: RingkasanPerbandinganGambar;
		pikselDiffRgba?: Uint8ClampedArray;
		petaLsbRgba: Uint8ClampedArray;
	}> {
		const idPermintaan = crypto.randomUUID();
		const respons = await this.kirimPermintaan(
			{
				idPermintaan,
				jenis: 'analisis',
				...parameter
			},
			onProgres
		);

		if (respons.jenis !== 'sukses_analisis') {
			throw new Error('Respons worker tidak sesuai untuk operasi analisis.');
		}
		return {
			statistik: respons.statistik,
			perbandingan: respons.perbandingan,
			pikselDiffRgba: respons.pikselDiffRgba,
			petaLsbRgba: respons.petaLsbRgba
		};
	}

	async jalankanDeteksi(
		parameter: {
			piksel: Uint8ClampedArray;
			lebar: number;
			tinggi: number;
		},
		onProgres?: CallbackProgres
	): Promise<HasilDeteksiHeuristik> {
		const idPermintaan = crypto.randomUUID();
		const respons = await this.kirimPermintaan(
			{
				idPermintaan,
				jenis: 'deteksi',
				...parameter
			},
			onProgres
		);

		if (respons.jenis !== 'sukses_deteksi') {
			throw new Error('Respons worker tidak sesuai untuk operasi deteksi.');
		}
		return respons.hasil;
	}

	tutup(): void {
		if (this.worker) {
			this.worker.terminate();
			this.worker = null;
		}
	}
}

export const klienWorker = new KlienWorkerSteganografi();
