<script lang="ts">
	import { KONFIGURASI_KRIPTO_BAKU } from '#lib/enkripsi/kriptografi';
	import {
		BATAS_LEBAR_MAKSIMAL,
		BATAS_TINGGI_MAKSIMAL,
		BATAS_UKURAN_FILE_BYTE
	} from '#lib/validasi/validasiFile';
	import { stateAplikasi } from '#lib/state/aplikasiState.svelte';
	import { formatUkuranByte } from '#lib/utilities/format';
	import { Moon, Settings, Shield, Sun } from '@lucide/svelte';
</script>

<div class="grid gap-6 lg:grid-cols-12">
	<div class="kartu-panel space-y-5 rounded-2xl p-5 sm:p-6 lg:col-span-7">
		<div class="border-b border-[var(--garis-halus)] pb-4">
			<h2 class="flex items-center gap-2 text-lg font-bold text-[var(--teks-utama)]">
				<Settings class="h-5 w-5 text-[var(--aksen-cyan)]" aria-hidden="true" />
				Pengaturan Tampilan dan Privasi
			</h2>
			<p class="mt-0.5 text-xs text-[var(--teks-sekunder)]">
				Seluruh preferensi hanya disimpan secara lokal di perangkat Anda.
			</p>
		</div>

		<!-- Tema -->
		<div
			class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4"
		>
			<div>
				<p class="text-sm font-semibold text-[var(--teks-utama)]">Tema Antarmuka</p>
				<p class="text-xs text-[var(--teks-sekunder)]">
					Pilih tampilan gelap midnight navy atau tampilan terang dengan kontras tinggi.
				</p>
			</div>
			<div class="flex gap-2">
				<button
					type="button"
					onclick={() => stateAplikasi.ubahTema('gelap')}
					class={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
						stateAplikasi.pengaturan.tema === 'gelap'
							? 'border-[var(--aksen-cyan)] bg-[var(--aksen-cyan-lembut)] text-[var(--aksen-cyan)]'
							: 'border-[var(--garis-halus)] text-[var(--teks-sekunder)]'
					}`}
				>
					<Moon class="h-3.5 w-3.5" aria-hidden="true" />
					<span>Gelap</span>
				</button>
				<button
					type="button"
					onclick={() => stateAplikasi.ubahTema('terang')}
					class={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
						stateAplikasi.pengaturan.tema === 'terang'
							? 'border-[var(--aksen-cyan)] bg-[var(--aksen-cyan-lembut)] text-[var(--aksen-cyan)]'
							: 'border-[var(--garis-halus)] text-[var(--teks-sekunder)]'
					}`}
				>
					<Sun class="h-3.5 w-3.5" aria-hidden="true" />
					<span>Terang</span>
				</button>
			</div>
		</div>

		<!-- Peringatan Kapasitas -->
		<label
			class="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4"
		>
			<div>
				<span class="block text-sm font-semibold text-[var(--teks-utama)]">
					Peringatan Kapasitas Mendekati Batas
				</span>
				<span class="mt-0.5 block text-xs text-[var(--teks-sekunder)]">
					Tampilkan penanda warna kuning saat estimasi payload mencapai 80% kapasitas maksimal
					gambar.
				</span>
			</div>
			<input
				type="checkbox"
				checked={stateAplikasi.pengaturan.tampilkanPeringatanKapasitas}
				onchange={(event) => stateAplikasi.aturPeringatanKapasitas(event.currentTarget.checked)}
				class="mt-1 h-4 w-4 shrink-0 rounded accent-[var(--aksen-biru)]"
			/>
		</label>

		<!-- Persistence Riwayat -->
		<label
			class="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4"
		>
			<div>
				<span class="block text-sm font-semibold text-[var(--teks-utama)]">
					Simpan Riwayat Metadata di Browser (localStorage)
				</span>
				<span class="mt-0.5 block text-xs text-[var(--teks-sekunder)]">
					Bawaan nonaktif demi privasi maksimal. Menonaktifkan opsi ini akan menghapus catatan
					tersimpan di localStorage seketika.
				</span>
			</div>
			<input
				type="checkbox"
				checked={stateAplikasi.pengaturan.simpanRiwayatLokal}
				onchange={(event) => stateAplikasi.aturSimpanRiwayatLokal(event.currentTarget.checked)}
				class="mt-1 h-4 w-4 shrink-0 rounded accent-[var(--aksen-biru)]"
			/>
		</label>
	</div>

	<!-- Spesifikasi Kripto dan Batasan Keamanan -->
	<div class="kartu-panel space-y-4 rounded-2xl p-5 sm:p-6 lg:col-span-5">
		<h3 class="flex items-center gap-2 text-sm font-bold text-[var(--teks-utama)]">
			<Shield class="h-4 w-4 text-[var(--aksen-cyan)]" aria-hidden="true" />
			Parameter Keamanan Aktif
		</h3>

		<dl
			class="space-y-3 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4 text-xs"
		>
			<div class="flex justify-between gap-2">
				<dt class="text-[var(--teks-sekunder)]">Algoritma Enkripsi</dt>
				<dd class="font-mono font-semibold text-[var(--teks-utama)]">AES-256-GCM</dd>
			</div>
			<div class="flex justify-between gap-2">
				<dt class="text-[var(--teks-sekunder)]">Derivasi Kunci</dt>
				<dd class="font-mono font-semibold text-[var(--teks-utama)]">
					PBKDF2-SHA256 ({KONFIGURASI_KRIPTO_BAKU.iterasiPbkdf2.toLocaleString('id-ID')} iterasi)
				</dd>
			</div>
			<div class="flex justify-between gap-2">
				<dt class="text-[var(--teks-sekunder)]">Salt dan IV Acak</dt>
				<dd class="font-mono font-semibold text-[var(--teks-utama)]">
					{KONFIGURASI_KRIPTO_BAKU.panjangSaltByte} B salt / {KONFIGURASI_KRIPTO_BAKU.panjangIvByte} B
					IV
				</dd>
			</div>
			<div class="flex justify-between gap-2">
				<dt class="text-[var(--teks-sekunder)]">Batas Ukuran File</dt>
				<dd class="font-mono font-semibold text-[var(--teks-utama)]">
					{formatUkuranByte(BATAS_UKURAN_FILE_BYTE)}
				</dd>
			</div>
			<div class="flex justify-between gap-2">
				<dt class="text-[var(--teks-sekunder)]">Batas Dimensi Gambar</dt>
				<dd class="font-mono font-semibold text-[var(--teks-utama)]">
					{BATAS_LEBAR_MAKSIMAL} x {BATAS_TINGGI_MAKSIMAL} px
				</dd>
			</div>
		</dl>
	</div>
</div>
