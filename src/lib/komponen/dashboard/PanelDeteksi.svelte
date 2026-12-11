<script lang="ts">
	import { onDestroy } from 'svelte';
	import { bacaFileGambarKeRgba, type DataGambarTerbaca } from '#lib/gambar/muatGambar';
	import DropzoneGambar from '#lib/komponen/umum/DropzoneGambar.svelte';
	import type { HasilDeteksiHeuristik, TingkatIndikasi } from '#lib/types';
	import { formatDurasiMs } from '#lib/utilities/format';
	import { klienWorker } from '#lib/workers/klienWorker';
	import { AlertTriangle, Info, ShieldAlert, ShieldCheck } from '@lucide/svelte';

	interface Props {
		hasilEncodeTerakhir?: {
			blobHasil: Blob;
			namaFileHasil: string;
		} | null;
	}

	let { hasilEncodeTerakhir = null }: Props = $props();

	let gambarTerbaca = $state<DataGambarTerbaca | null>(null);
	let previewUrl = $state<string | null>(null);
	let sedangMemuat = $state(false);
	let sedangMendeteksi = $state(false);
	let pesanError = $state<string | null>(null);
	let hasilDeteksi = $state<HasilDeteksiHeuristik | null>(null);

	function cabutUrl(url: string | null): void {
		if (url) URL.revokeObjectURL(url);
	}

	onDestroy(() => {
		cabutUrl(previewUrl);
	});

	async function periksaGambar(file: File): Promise<void> {
		sedangMemuat = true;
		pesanError = null;
		hasilDeteksi = null;
		try {
			const data = await bacaFileGambarKeRgba(file);
			cabutUrl(previewUrl);
			previewUrl = URL.createObjectURL(file);
			gambarTerbaca = data;

			sedangMendeteksi = true;
			hasilDeteksi = await klienWorker.jalankanDeteksi({
				piksel: data.piksel,
				lebar: data.lebar,
				tinggi: data.tinggi
			});
		} catch (galat) {
			pesanError =
				galat instanceof Error ? galat.message : 'Gagal menjalankan pemeriksaan heuristik.';
		} finally {
			sedangMemuat = false;
			sedangMendeteksi = false;
		}
	}

	async function ujiHasilEncodeTerakhir(): Promise<void> {
		if (!hasilEncodeTerakhir) return;
		const file = new File([hasilEncodeTerakhir.blobHasil], hasilEncodeTerakhir.namaFileHasil, {
			type: 'image/png'
		});
		await periksaGambar(file);
	}

	function kelasBadgeIndikasi(tingkat: TingkatIndikasi): string {
		if (tingkat === 'tinggi') {
			return 'border-[var(--galat-garis)] bg-[var(--galat-latar)] text-[var(--galat-teks)]';
		}
		if (tingkat === 'sedang') {
			return 'border-[var(--peringatan-garis)] bg-[var(--peringatan-latar)] text-[var(--peringatan-teks)]';
		}
		return 'border-[var(--sukses-garis)] bg-[var(--sukses-latar)] text-[var(--sukses-teks)]';
	}
</script>

<div class="space-y-6">
	<div class="kartu-panel space-y-5 rounded-2xl p-5 sm:p-6">
		<div
			class="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--garis-halus)] pb-4"
		>
			<div>
				<h2 class="text-lg font-bold text-[var(--teks-utama)]">Deteksi Steganografi Heuristik</h2>
				<p class="mt-0.5 text-xs text-[var(--teks-sekunder)]">
					Evaluasi indikatif berbasis pemeriksaan header STEG, keseimbangan bit LSB, dan simetri
					Pairs of Values (PoV).
				</p>
			</div>
			{#if hasilEncodeTerakhir}
				<button
					type="button"
					onclick={ujiHasilEncodeTerakhir}
					disabled={sedangMemuat || sedangMendeteksi}
					class="tombol-sekunder inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-[var(--aksen-cyan)]"
				>
					<ShieldAlert class="h-4 w-4" aria-hidden="true" />
					<span>Periksa Hasil Encode Terakhir</span>
				</button>
			{/if}
		</div>

		<DropzoneGambar
			idInput="input-deteksi-heuristik"
			label="Pilih Gambar untuk Pemeriksaan Heuristik"
			{sedangMemuat}
			metadata={gambarTerbaca?.metadata ?? null}
			{previewUrl}
			onPilihFile={periksaGambar}
		/>

		{#if pesanError}
			<div
				role="alert"
				class="flex items-start gap-2.5 rounded-xl border border-[var(--galat-garis)] bg-[var(--galat-latar)] p-3.5 text-xs text-[var(--galat-teks)]"
			>
				<AlertTriangle class="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
				<p>{pesanError}</p>
			</div>
		{/if}
	</div>

	{#if sedangMendeteksi}
		<div
			aria-live="polite"
			class="kartu-panel rounded-2xl p-8 text-center text-sm text-[var(--teks-sekunder)]"
		>
			Menghitung metrik heuristik LSB dan Pairs of Values...
		</div>
	{:else if hasilDeteksi}
		<div class="grid gap-6 lg:grid-cols-12">
			<div class="kartu-panel space-y-5 rounded-2xl p-5 lg:col-span-5">
				<div class="flex items-center justify-between">
					<h3 class="text-sm font-bold text-[var(--teks-utama)]">Ringkasan Indikasi</h3>
					<span
						class={`rounded-md border px-2.5 py-1 text-xs font-semibold uppercase ${kelasBadgeIndikasi(
							hasilDeteksi.tingkatIndikasiKeseluruhan
						)}`}
					>
						Indikasi {hasilDeteksi.tingkatIndikasiKeseluruhan}
					</span>
				</div>

				<div
					class="space-y-2 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4"
				>
					<div class="flex items-baseline justify-between">
						<span class="text-xs text-[var(--teks-sekunder)]">Skor Heuristik Indikatif</span>
						<span class="font-mono text-2xl font-bold text-[var(--teks-utama)]">
							{hasilDeteksi.skorHeuristik}<span
								class="text-xs font-normal text-[var(--teks-sekunder)]"
							>
								/100
							</span>
						</span>
					</div>
					<div class="h-2 w-full overflow-hidden rounded-full bg-[var(--latar-kartu)]">
						<div
							class={`h-full transition-all ${
								hasilDeteksi.tingkatIndikasiKeseluruhan === 'tinggi'
									? 'bg-red-400'
									: hasilDeteksi.tingkatIndikasiKeseluruhan === 'sedang'
										? 'bg-amber-400'
										: 'bg-emerald-400'
							}`}
							style={`width: ${hasilDeteksi.skorHeuristik}%`}
						></div>
					</div>
					<p class="pt-1 text-xs leading-relaxed text-[var(--teks-sekunder)]">
						{hasilDeteksi.ringkasan}
					</p>
				</div>

				<div
					class="rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4 text-xs"
				>
					<div class="mb-2 flex items-center gap-2 font-semibold text-[var(--teks-utama)]">
						{#if hasilDeteksi.headerStegraxTerdeteksi}
							<ShieldAlert class="h-4 w-4 text-[var(--aksen-cyan)]" aria-hidden="true" />
							<span>Deteksi Deterministik (Signature Cocok)</span>
						{:else}
							<ShieldCheck class="h-4 w-4 text-[var(--aksen-cyan)]" aria-hidden="true" />
							<span>Analisis Statistik Probabilistik</span>
						{/if}
					</div>
					<p class="leading-relaxed text-[var(--teks-sekunder)]">
						{#if hasilDeteksi.headerStegraxTerdeteksi}
							Signature STEG dengan checksum CRC-32 valid ditemukan ({hasilDeteksi.panjangHeaderStegraxByte ??
								0}
							byte, {hasilDeteksi.headerStegraxTerenkripsi ? 'terenkripsi AES-GCM' : 'plaintext'}).
						{:else}
							Signature STEG tidak ditemukan, sehingga skor di atas murni merupakan indikasi
							statistik heuristik pada plane LSB, bukan kepastian mutlak.
						{/if}
					</p>
					<p class="mt-2 font-mono text-[11px] text-[var(--teks-redup)]">
						Durasi pemindaian: {formatDurasiMs(hasilDeteksi.durasiMs)}
					</p>
				</div>
			</div>

			<div class="kartu-panel space-y-4 rounded-2xl p-5 lg:col-span-7">
				<h3 class="text-sm font-bold text-[var(--teks-utama)]">Rincian Indikator Pengukuran</h3>
				<div class="space-y-3">
					{#each hasilDeteksi.indikator as item (item.kode)}
						<div class="rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4">
							<div class="flex flex-wrap items-center justify-between gap-2">
								<span class="text-xs font-bold text-[var(--teks-utama)]">{item.nama}</span>
								<div class="flex items-center gap-2">
									<span class="font-mono text-xs text-[var(--aksen-cyan)]">
										{item.nilaiTerkukur}
									</span>
									<span
										class={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${kelasBadgeIndikasi(
											item.indikasi
										)}`}
									>
										{item.indikasi}
									</span>
								</div>
							</div>
							<p class="mt-2 text-xs leading-relaxed text-[var(--teks-sekunder)]">
								{item.penjelasan}
							</p>
						</div>
					{/each}
				</div>
			</div>
		</div>

		<div class="kartu-panel space-y-2.5 rounded-2xl border border-[var(--peringatan-garis)] p-5">
			<h3 class="flex items-center gap-2 text-sm font-bold text-[var(--peringatan-teks)]">
				<Info class="h-4 w-4" aria-hidden="true" />
				Keterbatasan Deteksi, False Positive, dan False Negative
			</h3>
			<ul class="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[var(--teks-sekunder)]">
				{#each hasilDeteksi.catatanKeterbatasan as catatan (catatan)}
					<li>{catatan}</li>
				{/each}
			</ul>
		</div>
	{:else}
		<div
			class="kartu-panel flex min-h-[250px] flex-col items-center justify-center rounded-2xl px-6 py-10 text-center"
		>
			<div
				class="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] text-[var(--aksen-cyan)]"
			>
				<ShieldAlert class="h-6 w-6" aria-hidden="true" />
			</div>
			<p class="text-sm font-semibold text-[var(--teks-utama)]">
				Unggah Gambar untuk Memeriksa Indikasi Steganografi
			</p>
			<p class="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--teks-sekunder)]">
				Deteksi ini memeriksa signature internal STEG serta anomali distribusi bit terendah secara
				lokal, lengkap dengan penjelasan batasan false positive dan false negative.
			</p>
		</div>
	{/if}
</div>
