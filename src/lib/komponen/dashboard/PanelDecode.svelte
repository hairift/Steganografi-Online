<script lang="ts">
	import { onDestroy } from 'svelte';
	import { bacaFileGambarKeRgba, type DataGambarTerbaca } from '#lib/gambar/muatGambar';
	import DropzoneGambar from '#lib/komponen/umum/DropzoneGambar.svelte';
	import { stateAplikasi } from '#lib/state/aplikasiState.svelte';
	import type { HasilDecodeLengkap } from '#lib/types';
	import { formatDurasiMs } from '#lib/utilities/format';
	import { klienWorker } from '#lib/workers/klienWorker';
	import {
		AlertTriangle,
		Check,
		Copy,
		Download,
		Eye,
		EyeOff,
		FileSearch,
		KeyRound,
		Lock,
		Unlock
	} from '@lucide/svelte';

	interface Props {
		hasilEncodeTerakhir?: {
			blobHasil: Blob;
			namaFileHasil: string;
		} | null;
	}

	let { hasilEncodeTerakhir = null }: Props = $props();

	let gambarTerbaca = $state<DataGambarTerbaca | null>(null);
	let fileSumber = $state<File | null>(null);
	let previewUrl = $state<string | null>(null);
	let passwordDekripsi = $state('');
	let tampilkanPassword = $state(false);

	let sedangMemuatGambar = $state(false);
	let sedangMemproses = $state(false);
	let pesanError = $state<string | null>(null);
	let hasilDecode = $state<HasilDecodeLengkap | null>(null);
	let berhasilDisalin = $state(false);

	function cabutUrl(url: string | null): void {
		if (url) URL.revokeObjectURL(url);
	}

	onDestroy(() => {
		cabutUrl(previewUrl);
	});

	async function jalankanEkstraksi(data: DataGambarTerbaca, namaFile: string): Promise<void> {
		sedangMemproses = true;
		pesanError = null;
		try {
			const hasil = await klienWorker.jalankanDecode({
				piksel: data.piksel,
				lebar: data.lebar,
				tinggi: data.tinggi,
				password: passwordDekripsi
			});
			hasilDecode = hasil;

			if (hasil.ditemukan && !hasil.butuhPassword) {
				stateAplikasi.catatAktivitas({
					jenisOperasi: 'decode',
					namaFile,
					dimensi: `${data.lebar}x${data.tinggi}`,
					ukuranFileByte: data.metadata.ukuranByte,
					ukuranPayloadByte: hasil.ukuranPayloadByte ?? 0,
					terenkripsi: hasil.terenkripsi,
					berhasil: true,
					catatanRingkas: 'Ekstraksi payload berhasil'
				});
			} else if (hasil.passwordSalah) {
				stateAplikasi.catatAktivitas({
					jenisOperasi: 'decode',
					namaFile,
					dimensi: `${data.lebar}x${data.tinggi}`,
					ukuranFileByte: data.metadata.ukuranByte,
					ukuranPayloadByte: hasil.ukuranPayloadByte ?? 0,
					terenkripsi: true,
					berhasil: false,
					catatanRingkas: 'Gagal dekripsi: password salah atau data korup'
				});
			}
		} catch (galat) {
			pesanError = galat instanceof Error ? galat.message : 'Gagal mengekstrak pesan dari gambar.';
		} finally {
			sedangMemproses = false;
		}
	}

	async function tanganiPilihFile(file: File): Promise<void> {
		pesanError = null;
		hasilDecode = null;
		sedangMemuatGambar = true;
		try {
			const data = await bacaFileGambarKeRgba(file);
			cabutUrl(previewUrl);
			previewUrl = URL.createObjectURL(file);
			gambarTerbaca = data;
			fileSumber = file;
			await jalankanEkstraksi(data, file.name);
		} catch (galat) {
			pesanError = galat instanceof Error ? galat.message : 'Gagal memuat file gambar.';
		} finally {
			sedangMemuatGambar = false;
		}
	}

	async function muatDariHasilEncode(): Promise<void> {
		if (!hasilEncodeTerakhir) return;
		const file = new File([hasilEncodeTerakhir.blobHasil], hasilEncodeTerakhir.namaFileHasil, {
			type: 'image/png'
		});
		await tanganiPilihFile(file);
	}

	async function tanganiSubmitDekripsi(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		if (!gambarTerbaca || !fileSumber) return;
		if (hasilDecode?.butuhPassword && passwordDekripsi.trim().length === 0) {
			pesanError = 'Masukkan password untuk mendekripsi payload AES-256-GCM.';
			return;
		}
		await jalankanEkstraksi(gambarTerbaca, fileSumber.name);
	}

	async function salinPesan(): Promise<void> {
		if (!hasilDecode?.pesan) return;
		try {
			await navigator.clipboard.writeText(hasilDecode.pesan);
			berhasilDisalin = true;
			setTimeout(() => {
				berhasilDisalin = false;
			}, 2000);
		} catch {
			pesanError = 'Clipboard tidak dapat diakses oleh browser.';
		}
	}

	function eksporTxt(): void {
		if (!hasilDecode?.pesan) return;
		const blob = new Blob([hasilDecode.pesan], { type: 'text/plain;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const tautan = document.createElement('a');
		tautan.href = url;
		tautan.download = 'pesan-ekstraksi-stegrax.txt';
		document.body.appendChild(tautan);
		tautan.click();
		document.body.removeChild(tautan);
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}
</script>

<div class="grid gap-6 lg:grid-cols-12">
	<!-- Panel Kiri: Input Gambar dan Password -->
	<div class="kartu-panel space-y-5 rounded-2xl p-5 sm:p-6 lg:col-span-5">
		<div class="flex items-start justify-between gap-3 border-b border-[var(--garis-halus)] pb-4">
			<div>
				<h2 class="text-lg font-bold text-[var(--teks-utama)]">Ekstrak Pesan (Decode)</h2>
				<p class="mt-0.5 text-xs text-[var(--teks-sekunder)]">
					Membaca header STEG, memverifikasi checksum CRC-32, dan mendekripsi AES-256-GCM bila
					aktif.
				</p>
			</div>
		</div>

		{#if hasilEncodeTerakhir}
			<button
				type="button"
				onclick={muatDariHasilEncode}
				disabled={sedangMemuatGambar || sedangMemproses}
				class="tombol-sekunder flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-[var(--aksen-cyan)]"
			>
				<FileSearch class="h-4 w-4" aria-hidden="true" />
				<span>Gunakan Hasil Encode Terakhir ({hasilEncodeTerakhir.namaFileHasil})</span>
			</button>
		{/if}

		<DropzoneGambar
			idInput="input-gambar-decode"
			label="Pilih Gambar Steganografi (PNG)"
			deskripsi="Gunakan file PNG lossless hasil penyisipan StegraX · Maksimal 15 MB"
			sedangMemuat={sedangMemuatGambar}
			metadata={gambarTerbaca?.metadata ?? null}
			{previewUrl}
			onPilihFile={tanganiPilihFile}
		/>

		{#if gambarTerbaca && (!hasilDecode || hasilDecode.butuhPassword)}
			<form
				onsubmit={tanganiSubmitDekripsi}
				class="space-y-4 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4"
			>
				<div class="flex items-center gap-2 text-sm font-semibold text-[var(--teks-utama)]">
					<KeyRound class="h-4 w-4 text-[var(--aksen-cyan)]" aria-hidden="true" />
					<span>
						{hasilDecode?.terenkripsi ? 'Dekripsi Payload Terenkripsi' : 'Periksa Gambar'}
					</span>
				</div>

				{#if hasilDecode?.terenkripsi}
					<p class="text-xs text-[var(--teks-sekunder)]">
						Gambar ini memuat payload berbendera AES-256-GCM ({hasilDecode.ukuranPayloadByte ?? 0} byte).
						Masukkan password yang digunakan saat encode.
					</p>
					<div class="space-y-1.5">
						<label for="input-password-decode" class="text-xs font-medium text-[var(--teks-utama)]">
							Password Dekripsi
						</label>
						<div class="relative">
							<input
								id="input-password-decode"
								type={tampilkanPassword ? 'text' : 'password'}
								bind:value={passwordDekripsi}
								autocomplete="current-password"
								placeholder="Masukkan password dekripsi..."
								class="input-bidang w-full rounded-lg py-2.5 pr-11 pl-3.5 text-sm"
							/>
							<button
								type="button"
								onclick={() => (tampilkanPassword = !tampilkanPassword)}
								class="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-[var(--teks-sekunder)] hover:text-[var(--teks-utama)]"
								aria-label={tampilkanPassword ? 'Sembunyikan password' : 'Tampilkan password'}
							>
								{#if tampilkanPassword}
									<EyeOff class="h-4 w-4" aria-hidden="true" />
								{:else}
									<Eye class="h-4 w-4" aria-hidden="true" />
								{/if}
							</button>
						</div>
					</div>
				{/if}

				<button
					type="submit"
					disabled={sedangMemproses || sedangMemuatGambar}
					class="tombol-utama inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
				>
					<Unlock class="h-4 w-4" aria-hidden="true" />
					<span>{sedangMemproses ? 'Mengekstrak...' : 'Ekstrak dan Dekripsi'}</span>
				</button>
			</form>
		{/if}

		{#if pesanError}
			<div
				role="alert"
				class="flex items-start gap-2.5 rounded-xl border border-[var(--galat-garis)] bg-[var(--galat-latar)] p-3.5 text-xs leading-relaxed text-[var(--galat-teks)]"
			>
				<AlertTriangle class="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
				<p>{pesanError}</p>
			</div>
		{/if}
	</div>

	<!-- Panel Kanan: Hasil Ekstraksi -->
	<div
		class="kartu-panel flex flex-col justify-between space-y-5 rounded-2xl p-5 sm:p-6 lg:col-span-7"
	>
		<div class="space-y-5">
			<div
				class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--garis-halus)] pb-4"
			>
				<h2 class="text-lg font-bold text-[var(--teks-utama)]">Hasil Ekstraksi Pesan</h2>
				{#if hasilDecode?.ditemukan && !hasilDecode.butuhPassword}
					<span
						class="inline-flex items-center gap-1.5 rounded-md border border-[var(--sukses-garis)] bg-[var(--sukses-latar)] px-2.5 py-1 text-xs font-medium text-[var(--sukses-teks)]"
					>
						<Lock class="h-3.5 w-3.5" aria-hidden="true" />
						{hasilDecode.terenkripsi ? 'Terdekripsi AES-256-GCM' : 'Payload Plaintext Valid'}
					</span>
				{/if}
			</div>

			{#if sedangMemproses}
				<div
					aria-live="polite"
					class="flex min-h-[300px] items-center justify-center rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-6 text-sm text-[var(--teks-sekunder)]"
				>
					Memindai bit LSB dan memverifikasi integritas payload...
				</div>
			{:else if hasilDecode && hasilDecode.ditemukan && !hasilDecode.butuhPassword && hasilDecode.pesan !== undefined}
				<div class="space-y-4">
					<div
						class="flex flex-wrap gap-4 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] px-4 py-3 text-xs text-[var(--teks-sekunder)]"
					>
						<span>
							Ukuran Payload: <strong class="font-mono text-[var(--teks-utama)]">
								{hasilDecode.ukuranPayloadByte ?? 0} byte
							</strong>
						</span>
						<span>
							Durasi: <strong class="font-mono text-[var(--teks-utama)]">
								{formatDurasiMs(hasilDecode.durasiMs)}
							</strong>
						</span>
						<span>
							Checksum CRC-32: <strong class="text-[var(--sukses-teks)]">Cocok</strong>
						</span>
					</div>

					<div class="space-y-2">
						<label
							for="output-pesan-ekstrak"
							class="text-xs font-semibold tracking-wide text-[var(--teks-sekunder)] uppercase"
						>
							Isi Pesan Tersembunyi
						</label>
						<textarea
							id="output-pesan-ekstrak"
							readonly
							rows={8}
							value={hasilDecode.pesan}
							class="input-bidang w-full rounded-xl px-4 py-3 font-mono text-sm leading-relaxed"
						></textarea>
					</div>

					<div class="flex flex-wrap gap-3">
						<button
							type="button"
							onclick={salinPesan}
							class="tombol-utama inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
						>
							{#if berhasilDisalin}
								<Check class="h-4 w-4" aria-hidden="true" />
								<span>Tersalin ke Clipboard</span>
							{:else}
								<Copy class="h-4 w-4" aria-hidden="true" />
								<span>Salin Pesan</span>
							{/if}
						</button>
						<button
							type="button"
							onclick={eksporTxt}
							class="tombol-sekunder inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
						>
							<Download class="h-4 w-4" aria-hidden="true" />
							<span>Ekspor TXT</span>
						</button>
					</div>
				</div>
			{:else if hasilDecode && hasilDecode.passwordSalah}
				<div
					role="alert"
					class="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-[var(--galat-garis)] bg-[var(--galat-latar)] px-6 py-10 text-center"
				>
					<AlertTriangle class="mb-3 h-9 w-9 text-[var(--galat-teks)]" aria-hidden="true" />
					<p class="text-sm font-bold text-[var(--galat-teks)]">Dekripsi Ditolak</p>
					<p class="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--teks-utama)]">
						{hasilDecode.alasan}
					</p>
				</div>
			{:else if hasilDecode && hasilDecode.butuhPassword}
				<div
					class="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-[var(--peringatan-garis)] bg-[var(--peringatan-latar)] px-6 py-10 text-center"
				>
					<Lock class="mb-3 h-9 w-9 text-[var(--peringatan-teks)]" aria-hidden="true" />
					<p class="text-sm font-bold text-[var(--teks-utama)]">Payload Terenkripsi Ditemukan</p>
					<p class="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--teks-sekunder)]">
						{hasilDecode.alasan}
					</p>
				</div>
			{:else if hasilDecode && !hasilDecode.ditemukan}
				<div
					class="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--garis-halus)] bg-[var(--latar-input)] px-6 py-10 text-center"
				>
					<div
						class="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-kartu)] text-[var(--teks-sekunder)]"
					>
						<FileSearch class="h-6 w-6" aria-hidden="true" />
					</div>
					<p class="text-sm font-bold text-[var(--teks-utama)]">Pesan Tidak Ditemukan</p>
					<p class="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--teks-sekunder)]">
						{hasilDecode.alasan}
					</p>
				</div>
			{:else}
				<div
					class="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--garis-halus)] bg-[var(--latar-input)] px-6 py-10 text-center"
				>
					<div
						class="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-kartu)] text-[var(--aksen-cyan)]"
					>
						<FileSearch class="h-6 w-6" aria-hidden="true" />
					</div>
					<p class="text-sm font-semibold text-[var(--teks-utama)]">
						Menunggu Gambar untuk Diekstrak
					</p>
					<p class="mt-1.5 max-w-sm text-xs leading-relaxed text-[var(--teks-sekunder)]">
						Unggah file PNG hasil StegraX di panel sebelah kiri. Sistem akan langsung membaca header
						STEG dan memverifikasi integritas CRC-32 secara lokal.
					</p>
				</div>
			{/if}
		</div>
	</div>
</div>
