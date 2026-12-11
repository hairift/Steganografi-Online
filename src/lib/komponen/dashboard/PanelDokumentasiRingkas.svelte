<script lang="ts">
	import { resolve } from '$app/paths';
	import { ArrowUpRight, BookOpen } from '@lucide/svelte';
</script>

<div class="kartu-panel space-y-6 rounded-2xl p-5 sm:p-6">
	<div
		class="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--garis-halus)] pb-4"
	>
		<div>
			<h2 class="flex items-center gap-2 text-lg font-bold text-[var(--teks-utama)]">
				<BookOpen class="h-5 w-5 text-[var(--aksen-cyan)]" aria-hidden="true" />
				Ringkasan Dokumentasi Teknis
			</h2>
			<p class="mt-0.5 text-xs text-[var(--teks-sekunder)]">
				Spesifikasi format payload STEG v1, alur enkripsi, dan batasan metode LSB.
			</p>
		</div>
		<a
			href={resolve('/dokumentasi')}
			class="tombol-utama inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
		>
			<span>Buka Halaman Dokumentasi Penuh</span>
			<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
		</a>
	</div>

	<div class="grid gap-5 md:grid-cols-2">
		<div
			class="space-y-2.5 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4"
		>
			<h3 class="text-sm font-bold text-[var(--teks-utama)]">Struktur Framing Payload STEG</h3>
			<p class="text-xs leading-relaxed text-[var(--teks-sekunder)]">
				Setiap penyisipan diawali header biner 14 byte (112 bit) yang disisipkan pada 1 bit terendah
				(LSB) kanal Merah, Hijau, dan Biru secara berurutan (3 bit per piksel). Kanal Alpha tidak
				pernah diubah.
			</p>
			<pre
				class="overflow-x-auto rounded-lg border border-[var(--garis-halus)] bg-[var(--latar-utama)] p-3 font-mono text-[11px] text-[var(--aksen-cyan)]">
[4B Magic: "STEG"] [1B Versi: 0x01] [1B Flags]
[4B Panjang Payload (uint32 BE)] [4B CRC-32]
[N Byte Data Payload (UTF-8 atau Paket AES-GCM)]</pre>
		</div>

		<div
			class="space-y-2.5 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4"
		>
			<h3 class="text-sm font-bold text-[var(--teks-utama)]">Batasan dan Model Ancaman</h3>
			<ul class="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[var(--teks-sekunder)]">
				<li>
					LSB sederhana tidak tahan terhadap kompresi lossy (JPEG), resize, crop, ataupun filter
					gambar di media sosial. Selalu kirim file PNG sebagai dokumen asli.
				</li>
				<li>
					LSB berurutan mudah dideteksi oleh uji statistik steganalisis (misalnya Chi-Square atau
					Pairs of Values).
				</li>
				<li>
					Enkripsi AES-256-GCM melindungi kerahasiaan isi pesan, tetapi tidak menyamarkan keberadaan
					bit LSB itu sendiri.
				</li>
			</ul>
		</div>
	</div>
</div>
