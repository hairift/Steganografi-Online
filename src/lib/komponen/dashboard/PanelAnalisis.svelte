<script lang="ts">
	import { onDestroy } from 'svelte';
	import { muatFileFotoContohNusantara } from '#lib/gambar/gambarContoh';
	import { bacaFileGambarKeRgba, type DataGambarTerbaca } from '#lib/gambar/muatGambar';
	import { buatObjectUrlDariPiksel } from '#lib/gambar/visualKanvas';
	import DropzoneGambar from '#lib/komponen/umum/DropzoneGambar.svelte';
	import type { HasilHistogram, RingkasanPerbandinganGambar, StatistikGambar } from '#lib/types';
	import { formatUkuranByte } from '#lib/utilities/format';
	import { klienWorker } from '#lib/workers/klienWorker';
	import { AlertTriangle, BarChart3, GitCompare, Info } from '@lucide/svelte';

	interface Props {
		hasilEncodeTerakhir?: {
			fileAsli: File;
			blobHasil: Blob;
			namaFileHasil: string;
		} | null;
	}

	let { hasilEncodeTerakhir = null }: Props = $props();

	let gambarUtama = $state<DataGambarTerbaca | null>(null);
	let previewUtamaUrl = $state<string | null>(null);
	let gambarPembanding = $state<DataGambarTerbaca | null>(null);
	let previewPembandingUrl = $state<string | null>(null);

	let sedangMemuat = $state(false);
	let sedangMenganalisis = $state(false);
	let pesanError = $state<string | null>(null);

	let statistik = $state<StatistikGambar | null>(null);
	let perbandingan = $state<RingkasanPerbandinganGambar | null>(null);
	let petaLsbUrl = $state<string | null>(null);
	let diffPikselUrl = $state<string | null>(null);
	let kanvasHistogram: HTMLCanvasElement | undefined = $state();

	function cabutUrl(url: string | null): void {
		if (url) URL.revokeObjectURL(url);
	}

	onDestroy(() => {
		cabutUrl(previewUtamaUrl);
		cabutUrl(previewPembandingUrl);
		cabutUrl(petaLsbUrl);
		cabutUrl(diffPikselUrl);
	});

	function gambarHistogramDiKanvas(histogram: HasilHistogram): void {
		if (!kanvasHistogram) return;
		const konteks = kanvasHistogram.getContext('2d');
		if (!konteks) return;

		const lebar = kanvasHistogram.width;
		const tinggi = kanvasHistogram.height;
		konteks.clearRect(0, 0, lebar, tinggi);

		let nilaiMaksimal = 1;
		for (let i = 0; i < 256; i += 1) {
			if (histogram.merah[i] > nilaiMaksimal) nilaiMaksimal = histogram.merah[i];
			if (histogram.hijau[i] > nilaiMaksimal) nilaiMaksimal = histogram.hijau[i];
			if (histogram.biru[i] > nilaiMaksimal) nilaiMaksimal = histogram.biru[i];
		}

		const gambarKurva = (data: Uint32Array, warna: string) => {
			konteks.beginPath();
			konteks.strokeStyle = warna;
			konteks.lineWidth = 1.6;
			for (let i = 0; i < 256; i += 1) {
				const x = (i / 255) * lebar;
				const y = tinggi - (data[i] / nilaiMaksimal) * (tinggi - 8) - 4;
				if (i === 0) konteks.moveTo(x, y);
				else konteks.lineTo(x, y);
			}
			konteks.stroke();
		};

		gambarKurva(histogram.merah, 'rgba(248, 113, 113, 0.9)');
		gambarKurva(histogram.hijau, 'rgba(52, 211, 153, 0.9)');
		gambarKurva(histogram.biru, 'rgba(56, 189, 248, 0.95)');
	}

	$effect(() => {
		if (statistik && kanvasHistogram) {
			gambarHistogramDiKanvas(statistik.histogram);
		}
	});

	async function jalankanAnalisis(
		utama: DataGambarTerbaca,
		pembanding: DataGambarTerbaca | null
	): Promise<void> {
		sedangMenganalisis = true;
		pesanError = null;
		try {
			const bisaBandingkan =
				pembanding !== null &&
				pembanding.lebar === utama.lebar &&
				pembanding.tinggi === utama.tinggi;

			if (pembanding !== null && !bisaBandingkan) {
				pesanError = `Dimensi gambar pembanding (${pembanding.lebar}x${pembanding.tinggi}) berbeda dengan gambar utama (${utama.lebar}x${utama.tinggi}), sehingga visualisasi diff piksel dilewati.`;
			}

			const hasil = await klienWorker.jalankanAnalisis({
				piksel: utama.piksel,
				lebar: utama.lebar,
				tinggi: utama.tinggi,
				pikselPembanding: bisaBandingkan ? pembanding.piksel : undefined
			});

			statistik = hasil.statistik;
			perbandingan = hasil.perbandingan ?? null;

			cabutUrl(petaLsbUrl);
			petaLsbUrl = await buatObjectUrlDariPiksel(hasil.petaLsbRgba, utama.lebar, utama.tinggi);

			cabutUrl(diffPikselUrl);
			diffPikselUrl = hasil.pikselDiffRgba
				? await buatObjectUrlDariPiksel(hasil.pikselDiffRgba, utama.lebar, utama.tinggi)
				: null;
		} catch (galat) {
			pesanError = galat instanceof Error ? galat.message : 'Gagal menganalisis piksel gambar.';
		} finally {
			sedangMenganalisis = false;
		}
	}

	async function pilihGambarUtama(file: File): Promise<void> {
		sedangMemuat = true;
		pesanError = null;
		try {
			const data = await bacaFileGambarKeRgba(file);
			cabutUrl(previewUtamaUrl);
			previewUtamaUrl = URL.createObjectURL(file);
			gambarUtama = data;
			await jalankanAnalisis(data, gambarPembanding);
		} catch (galat) {
			pesanError = galat instanceof Error ? galat.message : 'Gagal membaca gambar utama.';
		} finally {
			sedangMemuat = false;
		}
	}

	async function pilihGambarPembanding(file: File): Promise<void> {
		sedangMemuat = true;
		pesanError = null;
		try {
			const data = await bacaFileGambarKeRgba(file);
			cabutUrl(previewPembandingUrl);
			previewPembandingUrl = URL.createObjectURL(file);
			gambarPembanding = data;
			if (gambarUtama) {
				await jalankanAnalisis(gambarUtama, data);
			}
		} catch (galat) {
			pesanError = galat instanceof Error ? galat.message : 'Gagal membaca gambar pembanding.';
		} finally {
			sedangMemuat = false;
		}
	}

	async function muatContohDanBandingkan(): Promise<void> {
		if (hasilEncodeTerakhir) {
			sedangMemuat = true;
			pesanError = null;
			try {
				const dataAsli = await bacaFileGambarKeRgba(hasilEncodeTerakhir.fileAsli);
				const fileHasil = new File(
					[hasilEncodeTerakhir.blobHasil],
					hasilEncodeTerakhir.namaFileHasil,
					{ type: 'image/png' }
				);
				const dataHasil = await bacaFileGambarKeRgba(fileHasil);

				cabutUrl(previewUtamaUrl);
				cabutUrl(previewPembandingUrl);
				previewUtamaUrl = URL.createObjectURL(hasilEncodeTerakhir.fileAsli);
				previewPembandingUrl = URL.createObjectURL(fileHasil);
				gambarUtama = dataAsli;
				gambarPembanding = dataHasil;
				await jalankanAnalisis(dataAsli, dataHasil);
			} catch (galat) {
				pesanError =
					galat instanceof Error ? galat.message : 'Gagal memuat pasangan gambar terakhir.';
			} finally {
				sedangMemuat = false;
			}
			return;
		}

		const contoh = await muatFileFotoContohNusantara();
		await pilihGambarUtama(contoh);
	}
</script>

<div class="space-y-6">
	<!-- Input Area -->
	<div class="kartu-panel space-y-5 rounded-2xl p-5 sm:p-6">
		<div
			class="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--garis-halus)] pb-4"
		>
			<div>
				<h2 class="text-lg font-bold text-[var(--teks-utama)]">
					Analisis Gambar dan Perbandingan Piksel
				</h2>
				<p class="mt-0.5 text-xs text-[var(--teks-sekunder)]">
					Inspeksi dimensi, kapasitas LSB, statistik kanal RGB, histogram, serta visualisasi
					perubahan piksel antara gambar asli dan hasil steganografi.
				</p>
			</div>
			{#if hasilEncodeTerakhir}
				<button
					type="button"
					onclick={muatContohDanBandingkan}
					disabled={sedangMemuat || sedangMenganalisis}
					class="tombol-utama inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
				>
					<GitCompare class="h-4 w-4" aria-hidden="true" />
					<span>Bandingkan Hasil Encode Terakhir</span>
				</button>
			{/if}
		</div>

		<div class="grid gap-5 lg:grid-cols-2">
			<DropzoneGambar
				idInput="input-analisis-utama"
				label="Gambar Utama (Original / Tunggal)"
				{sedangMemuat}
				metadata={gambarUtama?.metadata ?? null}
				previewUrl={previewUtamaUrl}
				onPilihFile={pilihGambarUtama}
				onMuatContoh={!hasilEncodeTerakhir ? muatContohDanBandingkan : undefined}
			/>

			<DropzoneGambar
				idInput="input-analisis-pembanding"
				label="Gambar Pembanding Opsional (Hasil Steganografi)"
				deskripsi="Unggah gambar berdimensi identik untuk menghitung MSE, PSNR, dan peta selisih piksel"
				{sedangMemuat}
				metadata={gambarPembanding?.metadata ?? null}
				previewUrl={previewPembandingUrl}
				onPilihFile={pilihGambarPembanding}
			/>
		</div>

		{#if pesanError}
			<div
				role="alert"
				class="flex items-start gap-2.5 rounded-xl border border-[var(--peringatan-garis)] bg-[var(--peringatan-latar)] p-3.5 text-xs text-[var(--peringatan-teks)]"
			>
				<AlertTriangle class="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
				<p>{pesanError}</p>
			</div>
		{/if}
	</div>

	{#if sedangMenganalisis}
		<div
			aria-live="polite"
			class="kartu-panel rounded-2xl p-8 text-center text-sm text-[var(--teks-sekunder)]"
		>
			Menghitung histogram RGB, entropi bit LSB, dan perbandingan piksel di Web Worker...
		</div>
	{:else if statistik && gambarUtama}
		<!-- Ringkasan Metadata dan Statistik -->
		<div class="grid gap-6 lg:grid-cols-12">
			<div class="kartu-panel space-y-4 rounded-2xl p-5 lg:col-span-5">
				<h3 class="flex items-center gap-2 text-sm font-bold text-[var(--teks-utama)]">
					<BarChart3 class="h-4 w-4 text-[var(--aksen-cyan)]" aria-hidden="true" />
					Statistik Piksel dan Kapasitas
				</h3>

				<dl
					class="grid grid-cols-2 gap-3 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4 text-xs"
				>
					<div>
						<dt class="text-[var(--teks-sekunder)]">Dimensi</dt>
						<dd class="mt-0.5 font-mono font-semibold">
							{statistik.lebar} x {statistik.tinggi} px
						</dd>
					</div>
					<div>
						<dt class="text-[var(--teks-sekunder)]">Total Piksel</dt>
						<dd class="mt-0.5 font-mono font-semibold">
							{statistik.jumlahPiksel.toLocaleString('id-ID')}
						</dd>
					</div>
					<div>
						<dt class="text-[var(--teks-sekunder)]">Format Magic Bytes</dt>
						<dd class="mt-0.5 font-mono font-semibold">{gambarUtama.metadata.formatTerdeteksi}</dd>
					</div>
					<div>
						<dt class="text-[var(--teks-sekunder)]">Ukuran File</dt>
						<dd class="mt-0.5 font-mono font-semibold">
							{formatUkuranByte(gambarUtama.metadata.ukuranByte)}
						</dd>
					</div>
					<div>
						<dt class="text-[var(--teks-sekunder)]">Kapasitas Bersih</dt>
						<dd class="mt-0.5 font-mono font-semibold text-[var(--aksen-cyan)]">
							{formatUkuranByte(gambarUtama.metadata.kapasitasByteBersih)}
						</dd>
					</div>
					<div>
						<dt class="text-[var(--teks-sekunder)]">Entropi LSB Rata-rata</dt>
						<dd class="mt-0.5 font-mono font-semibold">
							{statistik.entropiLsbRataRata.toFixed(4)} bit
						</dd>
					</div>
				</dl>

				<div class="space-y-2 text-xs">
					<div class="flex justify-between rounded-lg border border-[var(--garis-halus)] px-3 py-2">
						<span class="text-[var(--teks-sekunder)]">Kanal Merah (R) · Rasio LSB=1</span>
						<span class="font-mono font-semibold">
							{(statistik.merah.rasioBitLsbSatu * 100).toFixed(2)}%
						</span>
					</div>
					<div class="flex justify-between rounded-lg border border-[var(--garis-halus)] px-3 py-2">
						<span class="text-[var(--teks-sekunder)]">Kanal Hijau (G) · Rasio LSB=1</span>
						<span class="font-mono font-semibold">
							{(statistik.hijau.rasioBitLsbSatu * 100).toFixed(2)}%
						</span>
					</div>
					<div class="flex justify-between rounded-lg border border-[var(--garis-halus)] px-3 py-2">
						<span class="text-[var(--teks-sekunder)]">Kanal Biru (B) · Rasio LSB=1</span>
						<span class="font-mono font-semibold">
							{(statistik.biru.rasioBitLsbSatu * 100).toFixed(2)}%
						</span>
					</div>
					<div class="flex justify-between rounded-lg border border-[var(--garis-halus)] px-3 py-2">
						<span class="text-[var(--teks-sekunder)]">Piksel Alpha Transparan (&lt;255)</span>
						<span class="font-mono font-semibold">
							{statistik.persentasePikselTransparan.toFixed(2)}%
						</span>
					</div>
				</div>
			</div>

			<!-- Histogram & Peta LSB -->
			<div class="kartu-panel space-y-5 rounded-2xl p-5 lg:col-span-7">
				<div class="space-y-2">
					<div class="flex flex-wrap items-center justify-between gap-2">
						<h3 class="text-sm font-bold text-[var(--teks-utama)]">
							Histogram Intensitas RGB (0 - 255)
						</h3>
						<div class="flex items-center gap-3 text-[11px] text-[var(--teks-sekunder)]">
							<span class="inline-flex items-center gap-1">
								<span class="h-2 w-2 rounded-full bg-red-400"></span> Merah
							</span>
							<span class="inline-flex items-center gap-1">
								<span class="h-2 w-2 rounded-full bg-emerald-400"></span> Hijau
							</span>
							<span class="inline-flex items-center gap-1">
								<span class="h-2 w-2 rounded-full bg-sky-400"></span> Biru
							</span>
						</div>
					</div>
					<canvas
						bind:this={kanvasHistogram}
						width={640}
						height={170}
						aria-label="Grafik histogram distribusi nilai intensitas warna RGB"
						class="h-44 w-full rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)]"
					></canvas>
				</div>

				{#if petaLsbUrl}
					<div class="grid gap-4 sm:grid-cols-2">
						<div class="space-y-2">
							<h4 class="text-xs font-semibold text-[var(--teks-utama)]">
								Visualisasi Bit Plane LSB
							</h4>
							<img
								src={petaLsbUrl}
								alt="Peta bit terendah LSB pada setiap kanal RGB"
								width={statistik.lebar}
								height={statistik.tinggi}
								class="h-44 w-full rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] object-contain"
							/>
							<p class="text-[11px] text-[var(--teks-sekunder)]">
								Bit 0 diperkuat menjadi 0 atau 255. Area dengan penyisipan LSB tampak lebih
								berbintik.
							</p>
						</div>

						{#if diffPikselUrl && perbandingan}
							<div class="space-y-2">
								<h4 class="text-xs font-semibold text-[var(--aksen-cyan)]">
									Peta Perubahan Piksel (Cyan)
								</h4>
								<img
									src={diffPikselUrl}
									alt="Visualisasi piksel yang berubah antara gambar asli dan hasil"
									width={perbandingan.lebar}
									height={perbandingan.tinggi}
									class="h-44 w-full rounded-xl border border-[var(--garis-tegas)] bg-[var(--latar-input)] object-contain"
								/>
								<p class="text-[11px] text-[var(--teks-sekunder)]">
									{perbandingan.jumlahPikselBerbeda.toLocaleString('id-ID')} piksel berubah ({perbandingan.persentasePikselBerubah.toFixed(
										2
									)}%) · PSNR:
									{perbandingan.psnrDb === null
										? 'Identik (∞ dB)'
										: `${perbandingan.psnrDb.toFixed(2)} dB`}
								</p>
							</div>
						{/if}
					</div>
				{/if}

				{#if perbandingan}
					<dl
						class="grid grid-cols-2 gap-3 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-3.5 text-xs sm:grid-cols-4"
					>
						<div>
							<dt class="text-[var(--teks-sekunder)]">Piksel Sama</dt>
							<dd class="mt-0.5 font-mono font-semibold">
								{perbandingan.jumlahPikselSama.toLocaleString('id-ID')}
							</dd>
						</div>
						<div>
							<dt class="text-[var(--teks-sekunder)]">Piksel Berubah</dt>
							<dd class="mt-0.5 font-mono font-semibold text-[var(--aksen-cyan)]">
								{perbandingan.jumlahPikselBerbeda.toLocaleString('id-ID')}
							</dd>
						</div>
						<div>
							<dt class="text-[var(--teks-sekunder)]">Maks Selisih Kanal</dt>
							<dd class="mt-0.5 font-mono font-semibold">
								{perbandingan.maksimumSelisihKanal} level
							</dd>
						</div>
						<div>
							<dt class="text-[var(--teks-sekunder)]">MSE</dt>
							<dd class="mt-0.5 font-mono font-semibold">
								{perbandingan.meanSquaredError.toFixed(5)}
							</dd>
						</div>
					</dl>
				{/if}
			</div>
		</div>

		<div
			class="flex items-start gap-3 rounded-2xl border border-[var(--garis-halus)] bg-[var(--latar-sekunder)] p-4 text-xs leading-relaxed text-[var(--teks-sekunder)]"
		>
			<Info class="mt-0.5 h-4 w-4 shrink-0 text-[var(--aksen-cyan)]" aria-hidden="true" />
			<p>
				<strong class="text-[var(--teks-utama)]">Keterbatasan Analisis:</strong> Visualisasi LSB dan perbandingan
				piksel membantu memahami dampak spasial penyisipan LSB pada gambar PNG lossless. Nilai PSNR tinggi
				(biasanya di atas 50 dB pada LSB 1-bit) hanya menunjukkan kemiripan visual bagi mata manusia,
				bukan ketahanan terhadap steganalisis statistik.
			</p>
		</div>
	{:else}
		<div
			class="kartu-panel flex min-h-[260px] flex-col items-center justify-center rounded-2xl px-6 py-10 text-center"
		>
			<div
				class="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] text-[var(--aksen-cyan)]"
			>
				<BarChart3 class="h-6 w-6" aria-hidden="true" />
			</div>
			<p class="text-sm font-semibold text-[var(--teks-utama)]">Pilih Gambar untuk Dianalisis</p>
			<p class="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--teks-sekunder)]">
				Unggah satu gambar untuk melihat histogram RGB, statistik bit LSB, dan kapasitas nyata, atau
				unggah dua gambar untuk membandingkan selisih piksel secara langsung.
			</p>
		</div>
	{/if}
</div>
