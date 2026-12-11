<script lang="ts">
	import OrnamenMegaMendung from '#lib/komponen/brand/OrnamenMegaMendung.svelte';
	import type { TabDashboard } from '#lib/types';
	import {
		BarChart3,
		Download,
		FileSearch,
		Lock,
		ShieldAlert,
		ShieldCheck,
		Upload
	} from '@lucide/svelte';

	interface Props {
		onPindahTab: (tab: TabDashboard) => void;
	}

	let { onPindahTab }: Props = $props();
</script>

<div class="space-y-6">
	<!-- Ringkasan Workspace -->
	<div class="kartu-panel relative overflow-hidden rounded-2xl p-6 sm:p-8">
		<OrnamenMegaMendung posisi="sudut" kelas="absolute -right-6 -bottom-6 h-40 w-80 opacity-60" />

		<div class="relative z-10 max-w-2xl space-y-3">
			<span
				class="inline-flex items-center gap-2 rounded-lg border border-[var(--garis-tegas)] bg-[var(--aksen-cyan-lembut)] px-3 py-1 text-xs font-semibold text-[var(--aksen-cyan)]"
			>
				<ShieldCheck class="h-3.5 w-3.5" aria-hidden="true" />
				Pemrosesan Lokal di Browser
			</span>
			<h2 class="text-2xl font-bold tracking-tight text-[var(--teks-utama)]">
				Workspace Steganografi Gambar StegraX
			</h2>
			<p class="text-sm leading-relaxed text-[var(--teks-sekunder)]">
				Pilih alat yang Anda butuhkan di bawah ini. Gambar, pesan rahasia, dan kunci dekripsi Anda
				diproses sepenuhnya oleh Web Worker dan Web Crypto API di perangkat Anda sendiri tanpa
				pernah dikirim ke server eksternal.
			</p>
		</div>
	</div>

	<!-- Kartu Aksi Utama -->
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		<button
			type="button"
			onclick={() => onPindahTab('encode')}
			class="kartu-panel group flex flex-col items-start gap-3 rounded-2xl p-5 text-left transition-colors hover:border-[var(--garis-tegas)]"
		>
			<div
				class="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--aksen-cyan-lembut)] text-[var(--aksen-cyan)]"
			>
				<Upload class="h-5 w-5" aria-hidden="true" />
			</div>
			<div>
				<h3 class="text-sm font-bold text-[var(--teks-utama)] group-hover:text-[var(--aksen-cyan)]">
					Encode Pesan
				</h3>
				<p class="mt-1 text-xs leading-relaxed text-[var(--teks-sekunder)]">
					Sisipkan pesan ke bit LSB gambar dengan opsi enkripsi AES-256-GCM dan keluaran PNG
					lossless.
				</p>
			</div>
		</button>

		<button
			type="button"
			onclick={() => onPindahTab('decode')}
			class="kartu-panel group flex flex-col items-start gap-3 rounded-2xl p-5 text-left transition-colors hover:border-[var(--garis-tegas)]"
		>
			<div
				class="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--aksen-cyan-lembut)] text-[var(--aksen-cyan)]"
			>
				<Download class="h-5 w-5" aria-hidden="true" />
			</div>
			<div>
				<h3 class="text-sm font-bold text-[var(--teks-utama)] group-hover:text-[var(--aksen-cyan)]">
					Decode Pesan
				</h3>
				<p class="mt-1 text-xs leading-relaxed text-[var(--teks-sekunder)]">
					Baca header STEG, verifikasi integritas CRC-32, dan ekstrak teks rahasia secara aman.
				</p>
			</div>
		</button>

		<button
			type="button"
			onclick={() => onPindahTab('analisis')}
			class="kartu-panel group flex flex-col items-start gap-3 rounded-2xl p-5 text-left transition-colors hover:border-[var(--garis-tegas)]"
		>
			<div
				class="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--aksen-cyan-lembut)] text-[var(--aksen-cyan)]"
			>
				<BarChart3 class="h-5 w-5" aria-hidden="true" />
			</div>
			<div>
				<h3 class="text-sm font-bold text-[var(--teks-utama)] group-hover:text-[var(--aksen-cyan)]">
					Analisis Gambar
				</h3>
				<p class="mt-1 text-xs leading-relaxed text-[var(--teks-sekunder)]">
					Inspeksi histogram RGB, peta bit LSB, kapasitas nyata, serta diff piksel sebelum dan
					sesudah.
				</p>
			</div>
		</button>

		<button
			type="button"
			onclick={() => onPindahTab('deteksi')}
			class="kartu-panel group flex flex-col items-start gap-3 rounded-2xl p-5 text-left transition-colors hover:border-[var(--garis-tegas)]"
		>
			<div
				class="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--aksen-cyan-lembut)] text-[var(--aksen-cyan)]"
			>
				<ShieldAlert class="h-5 w-5" aria-hidden="true" />
			</div>
			<div>
				<h3 class="text-sm font-bold text-[var(--teks-utama)] group-hover:text-[var(--aksen-cyan)]">
					Deteksi Steganografi
				</h3>
				<p class="mt-1 text-xs leading-relaxed text-[var(--teks-sekunder)]">
					Pemeriksaan heuristik indikatif untuk distribusi LSB dan signature payload internal.
				</p>
			</div>
		</button>
	</div>

	<!-- Penjelasan Arsitektur Lokal -->
	<div class="grid gap-4 md:grid-cols-2">
		<div class="kartu-panel flex items-start gap-3.5 rounded-2xl p-5">
			<Lock class="mt-0.5 h-5 w-5 shrink-0 text-[var(--aksen-cyan)]" aria-hidden="true" />
			<div>
				<h3 class="text-sm font-bold text-[var(--teks-utama)]">Kerahasiaan Payload Terpisah</h3>
				<p class="mt-1 text-xs leading-relaxed text-[var(--teks-sekunder)]">
					Enkripsi AES-256-GCM dengan PBKDF2 310.000 iterasi berjalan di atas payload sebelum
					disisipkan ke piksel. Password salah ditolak dengan aman melalui tag autentikasi GCM.
				</p>
			</div>
		</div>

		<div class="kartu-panel flex items-start gap-3.5 rounded-2xl p-5">
			<FileSearch class="mt-0.5 h-5 w-5 shrink-0 text-[var(--aksen-cyan)]" aria-hidden="true" />
			<div>
				<h3 class="text-sm font-bold text-[var(--teks-utama)]">Encoder PNG Bit-Exact</h3>
				<p class="mt-1 text-xs leading-relaxed text-[var(--teks-sekunder)]">
					Menggunakan penulisan chunk PNG langsung untuk menjaga keutuhan bit LSB pada gambar RGB
					maupun RGBA transparan tanpa distorsi premultiplied alpha Canvas.
				</p>
			</div>
		</div>
	</div>
</div>
