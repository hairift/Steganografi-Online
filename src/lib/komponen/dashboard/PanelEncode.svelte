<script lang="ts">
	import { onDestroy } from 'svelte';
	import { OVERHEAD_ENKRIPSI_BYTE } from '#lib/algoritma/lsb';
	import { muatFileFotoContohNusantara } from '#lib/gambar/gambarContoh';
	import { bacaFileGambarKeRgba, type DataGambarTerbaca } from '#lib/gambar/muatGambar';
	import DropzoneGambar from '#lib/komponen/umum/DropzoneGambar.svelte';
	import { stateAplikasi } from '#lib/state/aplikasiState.svelte';
	import type { HasilEncodeLengkap, TabDashboard } from '#lib/types';
	import { formatDurasiMs, formatUkuranByte, hitungUkuranUtf8 } from '#lib/utilities/format';
	import { klienWorker } from '#lib/workers/klienWorker';
	import {
		AlertTriangle,
		ArrowRight,
		CheckCircle2,
		Download,
		Eye,
		EyeOff,
		ImagePlus,
		Lock,
		RefreshCw,
		ShieldCheck,
		Zap
	} from '@lucide/svelte';

	interface Props {
		onHasilEncodeBaru: (data: {
			fileAsli: File;
			pikselAsli: Uint8ClampedArray;
			blobHasil: Blob;
			namaFileHasil: string;
			lebar: number;
			tinggi: number;
		}) => void;
		onPindahTab: (tab: TabDashboard) => void;
	}

	let { onHasilEncodeBaru, onPindahTab }: Props = $props();

	let gambarTerbaca = $state<DataGambarTerbaca | null>(null);
	let fileSumber = $state<File | null>(null);
	let previewAsliUrl = $state<string | null>(null);
	let previewHasilUrl = $state<string | null>(null);

	let pesanRahasia = $state('');
	let aktifkanEnkripsi = $state(true);
	let passwordEnkripsi = $state('');
	let tampilkanPassword = $state(false);

	let sedangMemuatGambar = $state(false);
	let sedangMemproses = $state(false);
	let persenProgres = $state(0);
	let tahapProgres = $state('');
	let pesanError = $state<string | null>(null);
	let hasilEncode = $state<HasilEncodeLengkap | null>(null);

	function cabutUrl(url: string | null): void {
		if (url) {
			URL.revokeObjectURL(url);
		}
	}

	onDestroy(() => {
		cabutUrl(previewAsliUrl);
		cabutUrl(previewHasilUrl);
	});

	let bytePesan = $derived(hitungUkuranUtf8(pesanRahasia));
	let overheadKripto = $derived(aktifkanEnkripsi ? OVERHEAD_ENKRIPSI_BYTE : 0);
	let estimasiPayloadByte = $derived(bytePesan + overheadKripto);
	let kapasitasMaksimal = $derived(gambarTerbaca?.metadata.kapasitasByteBersih ?? 0);
	let kapasitasTersediaUntukTeks = $derived(Math.max(0, kapasitasMaksimal - overheadKripto));
	let persentaseTerpakai = $derived(
		kapasitasMaksimal > 0 ? Math.min(100, (estimasiPayloadByte / kapasitasMaksimal) * 100) : 0
	);
	let melebihiKapasitas = $derived(
		gambarTerbaca !== null && bytePesan > 0 && estimasiPayloadByte > kapasitasMaksimal
	);
	let mendekatiKapasitas = $derived(
		gambarTerbaca !== null &&
			!melebihiKapasitas &&
			stateAplikasi.pengaturan.tampilkanPeringatanKapasitas &&
			persentaseTerpakai >= 80
	);

	async function tanganiPilihFile(file: File): Promise<void> {
		pesanError = null;
		hasilEncode = null;
		cabutUrl(previewHasilUrl);
		previewHasilUrl = null;
		sedangMemuatGambar = true;

		try {
			const data = await bacaFileGambarKeRgba(file);
			cabutUrl(previewAsliUrl);
			previewAsliUrl = URL.createObjectURL(file);
			gambarTerbaca = data;
			fileSumber = file;
		} catch (galat) {
			pesanError = galat instanceof Error ? galat.message : 'Gagal membaca file gambar.';
		} finally {
			sedangMemuatGambar = false;
		}
	}

	async function muatGambarContoh(): Promise<void> {
		sedangMemuatGambar = true;
		pesanError = null;
		try {
			const contoh = await muatFileFotoContohNusantara();
			await tanganiPilihFile(contoh);
		} catch (galat) {
			pesanError = galat instanceof Error ? galat.message : 'Gagal memuat foto contoh.';
			sedangMemuatGambar = false;
		}
	}

	async function jalankanEncode(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		pesanError = null;

		if (!gambarTerbaca || !fileSumber) {
			pesanError = 'Pilih gambar pengangkut (cover image) terlebih dahulu.';
			return;
		}
		if (pesanRahasia.length === 0) {
			pesanError = 'Masukkan pesan rahasia yang ingin disisipkan. Pesan tidak boleh kosong.';
			return;
		}
		if (aktifkanEnkripsi && passwordEnkripsi.trim().length === 0) {
			pesanError = 'Password enkripsi wajib diisi saat opsi AES-256-GCM diaktifkan.';
			return;
		}
		if (melebihiKapasitas) {
			pesanError = `Ukuran pesan (${estimasiPayloadByte} byte termasuk overhead) melebihi kapasitas gambar (${kapasitasMaksimal} byte).`;
			return;
		}

		sedangMemproses = true;
		persenProgres = 5;
		tahapProgres = 'Mengirim data piksel ke Web Worker...';

		try {
			const hasil = await klienWorker.jalankanEncode(
				{
					piksel: gambarTerbaca.piksel,
					lebar: gambarTerbaca.lebar,
					tinggi: gambarTerbaca.tinggi,
					pesan: pesanRahasia,
					password: aktifkanEnkripsi ? passwordEnkripsi : ''
				},
				(persen, tahap) => {
					persenProgres = persen;
					tahapProgres = tahap;
				}
			);

			cabutUrl(previewHasilUrl);
			previewHasilUrl = URL.createObjectURL(hasil.blobPng);
			hasilEncode = hasil;

			const namaDasar = fileSumber.name.replace(/\.[^.]+$/, '');
			const namaFileHasil = `${namaDasar}-stego.png`;

			onHasilEncodeBaru({
				fileAsli: fileSumber,
				pikselAsli: gambarTerbaca.piksel,
				blobHasil: hasil.blobPng,
				namaFileHasil,
				lebar: hasil.lebar,
				tinggi: hasil.tinggi
			});

			stateAplikasi.catatAktivitas({
				jenisOperasi: 'encode',
				namaFile: namaFileHasil,
				dimensi: `${hasil.lebar}x${hasil.tinggi}`,
				ukuranFileByte: hasil.ukuranOutputByte,
				ukuranPayloadByte: hasil.ukuranPayloadByte,
				terenkripsi: hasil.terenkripsi,
				berhasil: true,
				catatanRingkas: `Penyisipan LSB berhasil (${hasil.jumlahBitBerubah} bit dimodifikasi)`
			});
		} catch (galat) {
			const pesanGalat =
				galat instanceof Error ? galat.message : 'Proses penyisipan steganografi gagal.';
			pesanError = pesanGalat;
			stateAplikasi.catatAktivitas({
				jenisOperasi: 'encode',
				namaFile: fileSumber.name,
				dimensi: `${gambarTerbaca.lebar}x${gambarTerbaca.tinggi}`,
				ukuranFileByte: fileSumber.size,
				ukuranPayloadByte: estimasiPayloadByte,
				terenkripsi: aktifkanEnkripsi,
				berhasil: false,
				catatanRingkas: pesanGalat
			});
		} finally {
			sedangMemproses = false;
		}
	}

	function unduhPngHasil(): void {
		if (!hasilEncode || !fileSumber) return;
		const namaDasar = fileSumber.name.replace(/\.[^.]+$/, '');
		const url = URL.createObjectURL(hasilEncode.blobPng);
		const tautan = document.createElement('a');
		tautan.href = url;
		tautan.download = `${namaDasar}-stego.png`;
		document.body.appendChild(tautan);
		tautan.click();
		document.body.removeChild(tautan);
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}

	function resetForm(): void {
		cabutUrl(previewAsliUrl);
		cabutUrl(previewHasilUrl);
		previewAsliUrl = null;
		previewHasilUrl = null;
		gambarTerbaca = null;
		fileSumber = null;
		pesanRahasia = '';
		passwordEnkripsi = '';
		hasilEncode = null;
		pesanError = null;
		persenProgres = 0;
		tahapProgres = '';
	}
</script>

<div class="grid gap-6 lg:grid-cols-12">
	<!-- Panel Kiri: Form Encode -->
	<form
		onsubmit={jalankanEncode}
		class="kartu-panel space-y-5 rounded-2xl p-5 sm:p-6 lg:col-span-6"
	>
		<div class="flex items-start justify-between gap-3 border-b border-[var(--garis-halus)] pb-4">
			<div>
				<h2 class="text-lg font-bold text-[var(--teks-utama)]">Sisipkan Pesan (Encode)</h2>
				<p class="mt-0.5 text-xs text-[var(--teks-sekunder)]">
					Menyisipkan payload ke bit terendah (LSB) kanal R, G, B dan menghasilkan PNG lossless.
				</p>
			</div>
			<span
				class="rounded-md border border-[var(--garis-halus)] bg-[var(--latar-input)] px-2.5 py-1 font-mono text-[11px] text-[var(--aksen-cyan)]"
			>
				STEG v1
			</span>
		</div>

		<DropzoneGambar
			idInput="input-gambar-encode"
			label="1. Pilih Gambar Pengangkut"
			sedangMemuat={sedangMemuatGambar}
			metadata={gambarTerbaca?.metadata ?? null}
			previewUrl={previewAsliUrl}
			onPilihFile={tanganiPilihFile}
			onMuatContoh={muatGambarContoh}
		/>

		{#if gambarTerbaca?.metadata.formatTerdeteksi === 'image/jpeg'}
			<div
				class="flex items-start gap-2.5 rounded-xl border border-[var(--peringatan-garis)] bg-[var(--peringatan-latar)] p-3 text-xs text-[var(--peringatan-teks)]"
			>
				<AlertTriangle class="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
				<p>
					Gambar sumber berformat JPEG. Hasil encode akan selalu diekspor sebagai PNG lossless agar
					bit LSB tidak rusak. Jangan mengonversi ulang PNG hasil ke JPEG.
				</p>
			</div>
		{/if}

		<!-- Input Pesan -->
		<div class="space-y-2">
			<div class="flex items-center justify-between gap-2">
				<label for="input-pesan-rahasia" class="text-sm font-semibold text-[var(--teks-utama)]">
					2. Masukkan Pesan Rahasia
				</label>
				<span
					class={`font-mono text-xs ${
						melebihiKapasitas
							? 'font-semibold text-[var(--galat-teks)]'
							: 'text-[var(--teks-sekunder)]'
					}`}
				>
					{bytePesan.toLocaleString('id-ID')} byte
					{#if gambarTerbaca}
						/ maks {kapasitasTersediaUntukTeks.toLocaleString('id-ID')} byte teks
					{/if}
				</span>
			</div>

			<textarea
				id="input-pesan-rahasia"
				bind:value={pesanRahasia}
				rows={5}
				placeholder="Tulis pesan rahasia Anda di sini (mendukung teks Unicode, aksara daerah, atau JSON)..."
				class="input-bidang w-full rounded-xl px-3.5 py-3 text-sm leading-relaxed"></textarea>

			{#if gambarTerbaca}
				<div class="space-y-1.5">
					<div class="h-1.5 w-full overflow-hidden rounded-full bg-[var(--latar-input)]">
						<div
							class={`h-full transition-all duration-200 ${
								melebihiKapasitas
									? 'bg-[var(--galat-teks)]'
									: mendekatiKapasitas
										? 'bg-[var(--peringatan-teks)]'
										: 'bg-[var(--aksen-cyan)]'
							}`}
							style={`width: ${persentaseTerpakai}%`}
						></div>
					</div>
					<div class="flex flex-wrap justify-between gap-2 text-[11px] text-[var(--teks-sekunder)]">
						<span>
							Estimasi payload total: {formatUkuranByte(estimasiPayloadByte)}
							({aktifkanEnkripsi ? 'termasuk 44B salt/IV/tag AES-GCM' : 'tanpa enkripsi'})
						</span>
						<span>{persentaseTerpakai.toFixed(1)}% kapasitas</span>
					</div>
				</div>
			{/if}
		</div>

		<!-- Opsi Enkripsi -->
		<div
			class="space-y-3 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4"
		>
			<div class="flex items-start justify-between gap-3">
				<label for="cek-enkripsi" class="flex cursor-pointer items-start gap-2.5">
					<input
						id="cek-enkripsi"
						type="checkbox"
						bind:checked={aktifkanEnkripsi}
						class="mt-0.5 h-4 w-4 rounded accent-[var(--aksen-biru)]"
					/>
					<span class="text-sm font-semibold text-[var(--teks-utama)]">
						3. Enkripsi Pesan dengan AES-256-GCM
					</span>
				</label>
				<Lock class="h-4 w-4 shrink-0 text-[var(--aksen-cyan)]" aria-hidden="true" />
			</div>

			<p class="text-xs leading-relaxed text-[var(--teks-sekunder)]">
				Menggunakan Web Crypto API (PBKDF2 SHA-256 310.000 iterasi + salt 16 byte + IV 12 byte
				acak). Enkripsi menjaga kerahasiaan isi payload, namun tidak menyembunyikan keberadaan bit
				LSB dari analisis statistik.
			</p>

			{#if aktifkanEnkripsi}
				<div class="space-y-1.5 pt-1">
					<label for="input-password-encode" class="text-xs font-medium text-[var(--teks-utama)]">
						Password Enkripsi
					</label>
					<div class="relative">
						<input
							id="input-password-encode"
							type={tampilkanPassword ? 'text' : 'password'}
							bind:value={passwordEnkripsi}
							autocomplete="new-password"
							placeholder="Masukkan password yang kuat..."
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
		</div>

		{#if pesanError}
			<div
				role="alert"
				class="flex items-start gap-2.5 rounded-xl border border-[var(--galat-garis)] bg-[var(--galat-latar)] p-3.5 text-xs leading-relaxed text-[var(--galat-teks)]"
			>
				<AlertTriangle class="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
				<p>{pesanError}</p>
			</div>
		{/if}

		{#if sedangMemproses}
			<div
				aria-live="polite"
				class="space-y-2 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-3.5"
			>
				<div class="flex items-center justify-between text-xs">
					<span class="font-medium text-[var(--teks-utama)]">{tahapProgres}</span>
					<span class="font-mono text-[var(--aksen-cyan)]">{persenProgres}%</span>
				</div>
				<div class="h-2 w-full overflow-hidden rounded-full bg-[var(--latar-kartu)]">
					<div
						class="h-full bg-[var(--aksen-biru)] transition-all duration-150"
						style={`width: ${persenProgres}%`}
					></div>
				</div>
			</div>
		{/if}

		<div class="flex flex-wrap gap-3 pt-1">
			<button
				type="submit"
				disabled={sedangMemproses || sedangMemuatGambar || !gambarTerbaca || melebihiKapasitas}
				class="tombol-utama inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
			>
				<Zap class="h-4 w-4" aria-hidden="true" />
				<span>{sedangMemproses ? 'Memproses...' : 'Sisipkan Pesan'}</span>
			</button>

			<button
				type="button"
				onclick={resetForm}
				disabled={sedangMemproses}
				class="tombol-sekunder inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
			>
				<RefreshCw class="h-4 w-4" aria-hidden="true" />
				<span>Reset</span>
			</button>
		</div>
	</form>

	<!-- Panel Kanan: Preview dan Informasi Hasil -->
	<div
		class="kartu-panel flex flex-col justify-between space-y-5 rounded-2xl p-5 sm:p-6 lg:col-span-6"
	>
		<div class="space-y-5">
			<div class="flex items-center justify-between border-b border-[var(--garis-halus)] pb-4">
				<h2 class="text-lg font-bold text-[var(--teks-utama)]">Preview dan Informasi Hasil</h2>
				{#if hasilEncode}
					<span
						class="inline-flex items-center gap-1.5 rounded-md border border-[var(--sukses-garis)] bg-[var(--sukses-latar)] px-2.5 py-1 text-xs font-medium text-[var(--sukses-teks)]"
					>
						<CheckCircle2 class="h-3.5 w-3.5" aria-hidden="true" />
						Siap Diunduh
					</span>
				{/if}
			</div>

			{#if hasilEncode && previewAsliUrl && previewHasilUrl}
				<div class="grid items-center gap-3 sm:grid-cols-2">
					<div
						class="space-y-2 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-3"
					>
						<p class="text-center text-xs font-medium text-[var(--teks-sekunder)]">Gambar Asli</p>
						<img
							src={previewAsliUrl}
							alt="Gambar asli sebelum penyisipan"
							width={hasilEncode.lebar}
							height={hasilEncode.tinggi}
							class="mx-auto h-44 w-full rounded-lg object-contain"
						/>
					</div>
					<div
						class="space-y-2 rounded-xl border border-[var(--garis-tegas)] bg-[var(--latar-input)] p-3"
					>
						<p class="text-center text-xs font-medium text-[var(--aksen-cyan)]">
							Hasil Steganografi (PNG)
						</p>
						<img
							src={previewHasilUrl}
							alt="Gambar hasil steganografi"
							width={hasilEncode.lebar}
							height={hasilEncode.tinggi}
							class="mx-auto h-44 w-full rounded-lg object-contain"
						/>
					</div>
				</div>

				<div class="rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4">
					<h3
						class="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-[var(--teks-sekunder)] uppercase"
					>
						<ShieldCheck class="h-4 w-4 text-[var(--aksen-cyan)]" aria-hidden="true" />
						Metrik Proses Nyata
					</h3>
					<dl class="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
						<div>
							<dt class="text-[var(--teks-sekunder)]">Ukuran Output PNG</dt>
							<dd class="mt-0.5 font-mono font-semibold text-[var(--teks-utama)]">
								{formatUkuranByte(hasilEncode.ukuranOutputByte)}
							</dd>
						</div>
						<div>
							<dt class="text-[var(--teks-sekunder)]">Ukuran Payload</dt>
							<dd class="mt-0.5 font-mono font-semibold text-[var(--teks-utama)]">
								{hasilEncode.ukuranPayloadByte.toLocaleString('id-ID')} byte
							</dd>
						</div>
						<div>
							<dt class="text-[var(--teks-sekunder)]">Bit Dimodifikasi</dt>
							<dd class="mt-0.5 font-mono font-semibold text-[var(--teks-utama)]">
								{hasilEncode.jumlahBitBerubah.toLocaleString('id-ID')} bit
							</dd>
						</div>
						<div>
							<dt class="text-[var(--teks-sekunder)]">Area Piksel Tersentuh</dt>
							<dd class="mt-0.5 font-mono font-semibold text-[var(--teks-utama)]">
								{hasilEncode.persentasePikselBerubah.toFixed(2)}%
							</dd>
						</div>
						<div>
							<dt class="text-[var(--teks-sekunder)]">Durasi Komputasi</dt>
							<dd class="mt-0.5 font-mono font-semibold text-[var(--teks-utama)]">
								{formatDurasiMs(hasilEncode.durasiMs)}
							</dd>
						</div>
						<div>
							<dt class="text-[var(--teks-sekunder)]">Enkripsi</dt>
							<dd class="mt-0.5 font-semibold text-[var(--aksen-cyan)]">
								{hasilEncode.terenkripsi ? 'AES-256-GCM' : 'Tidak Aktif'}
							</dd>
						</div>
					</dl>
				</div>

				<div class="flex flex-wrap gap-3">
					<button
						type="button"
						onclick={unduhPngHasil}
						class="tombol-utama inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
					>
						<Download class="h-4 w-4" aria-hidden="true" />
						<span>Unduh PNG Lossless</span>
					</button>
					<button
						type="button"
						onclick={() => onPindahTab('decode')}
						class="tombol-sekunder inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold"
					>
						<span>Uji di Decode</span>
						<ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
					</button>
					<button
						type="button"
						onclick={() => onPindahTab('analisis')}
						class="tombol-sekunder inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold"
					>
						<span>Bandingkan Piksel</span>
					</button>
				</div>
			{:else}
				<div
					class="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--garis-halus)] bg-[var(--latar-input)] px-6 py-10 text-center"
				>
					<div
						class="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-kartu)] text-[var(--aksen-cyan)]"
					>
						<ImagePlus class="h-6 w-6" aria-hidden="true" />
					</div>
					<p class="text-sm font-semibold text-[var(--teks-utama)]">
						Belum ada gambar hasil penyisipan
					</p>
					<p class="mt-1.5 max-w-sm text-xs leading-relaxed text-[var(--teks-sekunder)]">
						Pilih gambar pengangkut, tulis pesan rahasia, lalu tekan "Sisipkan Pesan". Gambar
						keluaran berformat PNG lossless agar pesan tetap utuh saat diekstrak kembali.
					</p>
				</div>
			{/if}
		</div>

		<p
			class="border-t border-[var(--garis-halus)] pt-3 text-[11px] leading-relaxed text-[var(--teks-redup)]"
		>
			Catatan: Kompresi lossy (seperti unggah foto terkompresi di WhatsApp/Instagram atau konversi
			ke JPEG), resize, maupun crop akan menghancurkan bit LSB sehingga pesan tidak dapat
			dipulihkan.
		</p>
	</div>
</div>
