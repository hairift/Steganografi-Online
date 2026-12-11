<script lang="ts">
	import { resolve } from '$app/paths';
	import OrnamenMegaMendung from '#lib/komponen/brand/OrnamenMegaMendung.svelte';
	import FooterPublik from '#lib/komponen/umum/FooterPublik.svelte';
	import NavbarPublik from '#lib/komponen/umum/NavbarPublik.svelte';
	import { AlertTriangle, BookOpen, Cpu, Lock, Shield } from '@lucide/svelte';
</script>

<svelte:head>
	<title>Dokumentasi Teknis - StegraX Steganografi Online</title>
</svelte:head>

<div class="flex min-h-screen flex-col bg-[var(--latar-utama)] text-[var(--teks-utama)]">
	<NavbarPublik halamanAktif="dokumentasi" />

	<main class="mx-auto w-full max-w-5xl flex-1 space-y-10 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
		<header class="space-y-4 border-b border-[var(--garis-halus)] pb-8">
			<span
				class="inline-flex items-center gap-2 rounded-lg border border-[var(--garis-tegas)] bg-[var(--aksen-cyan-lembut)] px-3 py-1 text-xs font-semibold text-[var(--aksen-cyan)]"
			>
				<BookOpen class="h-3.5 w-3.5" aria-hidden="true" />
				Dokumentasi Teknis dan Keamanan
			</span>
			<h1 class="text-3xl font-bold tracking-tight sm:text-4xl">
				Spesifikasi Steganografi LSB, Enkripsi AES-GCM, dan Model Ancaman
			</h1>
			<p class="max-w-3xl text-sm leading-relaxed text-[var(--teks-sekunder)] sm:text-base">
				Halaman ini menjelaskan arsitektur pemrosesan lokal, struktur biner payload STEG v1,
				parameter kriptografi, serta batasan nyata yang perlu dipahami sebelum menggunakan aplikasi.
			</p>
		</header>

		<section class="kartu-panel space-y-4 rounded-2xl p-6">
			<h2 class="flex items-center gap-2 text-xl font-bold">
				<Cpu class="h-5 w-5 text-[var(--aksen-cyan)]" aria-hidden="true" />
				1. Arsitektur Client-Side-First
			</h2>
			<p class="text-sm leading-relaxed text-[var(--teks-sekunder)]">
				Seluruh proses pembacaan piksel, penyisipan bit LSB, komputasi kriptografi Web Crypto API,
				dan penulisan ulang file PNG dijalankan di peramban pengguna melalui Web Worker terpisah.
				Aplikasi tidak memiliki backend server maupun basis data eksternal.
			</p>
			<div class="grid gap-4 pt-2 sm:grid-cols-3">
				<div class="rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4">
					<h3 class="text-xs font-bold text-[var(--aksen-cyan)] uppercase">Validasi Masukan</h3>
					<p class="mt-1.5 text-xs leading-relaxed text-[var(--teks-sekunder)]">
						Memeriksa magic bytes PNG/JPEG/WebP, ukuran maksimal 15 MB, dan batas resolusi 4096x4096
						piksel sebelum alokasi buffer.
					</p>
				</div>
				<div class="rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4">
					<h3 class="text-xs font-bold text-[var(--aksen-cyan)] uppercase">Codec PNG Langsung</h3>
					<p class="mt-1.5 text-xs leading-relaxed text-[var(--teks-sekunder)]">
						Menulis chunk IHDR, IDAT, dan IEND memakai CompressionStream agar nilai bit RGB pada
						piksel ber-alpha tetap bit-exact.
					</p>
				</div>
				<div class="rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-4">
					<h3 class="text-xs font-bold text-[var(--aksen-cyan)] uppercase">Web Worker</h3>
					<p class="mt-1.5 text-xs leading-relaxed text-[var(--teks-sekunder)]">
						Komputasi piksel berjalan di thread latar belakang sehingga antarmuka tetap responsif
						dan menyediakan progres nyata.
					</p>
				</div>
			</div>
		</section>

		<OrnamenMegaMendung posisi="pembatas" />

		<section class="kartu-panel space-y-4 rounded-2xl p-6">
			<h2 class="flex items-center gap-2 text-xl font-bold">
				<Shield class="h-5 w-5 text-[var(--aksen-cyan)]" aria-hidden="true" />
				2. Spesifikasi Format Payload STEG v1
			</h2>
			<p class="text-sm leading-relaxed text-[var(--teks-sekunder)]">
				StegraX menyisipkan 1 bit paling tidak signifikan (LSB) pada kanal Merah, Hijau, dan Biru (3
				bit per piksel), dengan urutan bit MSB-first per byte. Kanal Alpha tidak dimodifikasi.
			</p>
			<div class="overflow-x-auto">
				<table class="w-full border-collapse text-left text-xs">
					<thead>
						<tr class="border-b border-[var(--garis-halus)] text-[var(--teks-sekunder)]">
							<th class="py-2.5 pr-4 font-semibold">Offset Byte</th>
							<th class="py-2.5 pr-4 font-semibold">Ukuran</th>
							<th class="py-2.5 pr-4 font-semibold">Bidang</th>
							<th class="py-2.5 font-semibold">Keterangan</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-[var(--garis-halus)] font-mono">
						<tr>
							<td class="py-2.5 pr-4">0 - 3</td>
							<td class="py-2.5 pr-4">4 byte</td>
							<td class="py-2.5 pr-4 text-[var(--aksen-cyan)]">Magic</td>
							<td class="py-2.5 font-sans text-[var(--teks-sekunder)]">
								ASCII "STEG" (0x53 0x54 0x45 0x47)
							</td>
						</tr>
						<tr>
							<td class="py-2.5 pr-4">4</td>
							<td class="py-2.5 pr-4">1 byte</td>
							<td class="py-2.5 pr-4 text-[var(--aksen-cyan)]">Versi</td>
							<td class="py-2.5 font-sans text-[var(--teks-sekunder)]">
								Versi protokol format saat ini (0x01)
							</td>
						</tr>
						<tr>
							<td class="py-2.5 pr-4">5</td>
							<td class="py-2.5 pr-4">1 byte</td>
							<td class="py-2.5 pr-4 text-[var(--aksen-cyan)]">Flags</td>
							<td class="py-2.5 font-sans text-[var(--teks-sekunder)]">
								Bit 0 bernilai 1 jika terenkripsi AES-GCM
							</td>
						</tr>
						<tr>
							<td class="py-2.5 pr-4">6 - 9</td>
							<td class="py-2.5 pr-4">4 byte</td>
							<td class="py-2.5 pr-4 text-[var(--aksen-cyan)]">Panjang</td>
							<td class="py-2.5 font-sans text-[var(--teks-sekunder)]">
								Unsigned 32-bit integer (big-endian)
							</td>
						</tr>
						<tr>
							<td class="py-2.5 pr-4">10 - 13</td>
							<td class="py-2.5 pr-4">4 byte</td>
							<td class="py-2.5 pr-4 text-[var(--aksen-cyan)]">CRC-32</td>
							<td class="py-2.5 font-sans text-[var(--teks-sekunder)]">
								Checksum integritas atas versi, flags, panjang, dan payload
							</td>
						</tr>
						<tr>
							<td class="py-2.5 pr-4">14+</td>
							<td class="py-2.5 pr-4">N byte</td>
							<td class="py-2.5 pr-4 text-[var(--aksen-cyan)]">Payload</td>
							<td class="py-2.5 font-sans text-[var(--teks-sekunder)]">
								Teks UTF-8 atau paket biner terenkripsi
							</td>
						</tr>
					</tbody>
				</table>
			</div>
		</section>

		<section class="kartu-panel space-y-4 rounded-2xl p-6">
			<h2 class="flex items-center gap-2 text-xl font-bold">
				<Lock class="h-5 w-5 text-[var(--aksen-cyan)]" aria-hidden="true" />
				3. Lapisan Enkripsi AES-256-GCM
			</h2>
			<p class="text-sm leading-relaxed text-[var(--teks-sekunder)]">
				Saat enkripsi diaktifkan, aplikasi memisahkan enkripsi dari steganografi. Pesan UTF-8
				terlebih dahulu dienkripsi memakai Web Crypto API sebelum dibungkus header STEG:
			</p>
			<ul class="list-disc space-y-2 pl-5 text-sm text-[var(--teks-sekunder)]">
				<li>Derivasi kunci: PBKDF2-HMAC-SHA256 sebanyak 310.000 iterasi.</li>
				<li>Salt acak 16 byte dan Initialization Vector (IV) acak 12 byte per operasi encode.</li>
				<li>Cipher terautentikasi AES-256-GCM menghasilkan tag integritas 16 byte.</li>
				<li>
					Password salah atau modifikasi 1 bit pada ciphertext otomatis ditolak saat dekripsi.
				</li>
			</ul>
		</section>

		<section class="kartu-panel space-y-4 rounded-2xl border border-[var(--peringatan-garis)] p-6">
			<h2 class="flex items-center gap-2 text-xl font-bold text-[var(--peringatan-teks)]">
				<AlertTriangle class="h-5 w-5" aria-hidden="true" />
				4. Batasan Algoritma LSB dan Peringatan Keamanan
			</h2>
			<ul class="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--teks-sekunder)]">
				<li>
					<strong>Tidak aman terhadap steganalisis:</strong> Metode LSB sekuensial mudah dideteksi oleh
					uji statistik seperti Chi-Square, RS Analysis, atau pemeriksaan distribusi pasangan nilai.
				</li>
				<li>
					<strong>Rentan terhadap pemrosesan ulang:</strong> Mengirim gambar melalui platform yang melakukan
					re-kompresi JPEG, pengubahan resolusi (resize), atau pemotongan (crop) akan menghancurkan payload
					secara permanen.
				</li>
				<li>
					<strong>Enkripsi bukan penyamaran keberadaan:</strong> AES-GCM hanya melindungi isi pesan agar
					tidak terbaca tanpa password, bukan menyembunyikan fakta bahwa bit LSB telah diubah.
				</li>
			</ul>

			<div class="pt-2">
				<a
					href={resolve('/aplikasi')}
					class="tombol-utama inline-flex min-h-[44px] items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold"
				>
					Coba Langsung di Workspace
				</a>
			</div>
		</section>
	</main>

	<FooterPublik />
</div>
