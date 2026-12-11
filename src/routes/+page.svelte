<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import { hitungKapasitasGambar } from '#lib/algoritma/lsb';
	import IkonGithub from '#lib/komponen/brand/IkonGithub.svelte';
	import FooterPublik from '#lib/komponen/umum/FooterPublik.svelte';
	import NavbarPublik from '#lib/komponen/umum/NavbarPublik.svelte';
	import { formatUkuranByte } from '#lib/utilities/format';
	import {
		AlertTriangle,
		ArrowRight,
		BarChart3,
		BookOpen,
		CheckCircle2,
		ChevronDown,
		Cpu,
		Download,
		KeyRound,
		Layers,
		Lock,
		ShieldAlert,
		Upload
	} from '@lucide/svelte';

	// Kalkulator kapasitas interaktif nyata pada Preview Aplikasi di Landing Page.
	let lebarSimulasi = $state(1280);
	let tinggiSimulasi = $state(720);
	let pakaiEnkripsiSimulasi = $state(true);

	let kapasitasSimulasi = $derived(hitungKapasitasGambar(lebarSimulasi, tinggiSimulasi));
	let kapasitasTeksSimulasi = $derived(
		pakaiEnkripsiSimulasi
			? kapasitasSimulasi.kapasitasDenganEnkripsiByte
			: kapasitasSimulasi.kapasitasByteBersih
	);

	const DAFTAR_FAQ = [
		{
			tanya: 'Mengapa hasil encode harus disimpan dalam format PNG?',
			jawab:
				'Steganografi LSB menyimpan setiap bit pesan pada nilai bit paling rendah kanal merah, hijau, dan biru. PNG menggunakan kompresi lossless sehingga nilai setiap piksel tetap persis sama saat dibuka kembali. Sebaliknya, JPEG membuang detail frekuensi tinggi sehingga bit pesan langsung hancur.'
		},
		{
			tanya:
				'Apakah gambar hasil encode masih bisa dibaca jika dikirim lewat WhatsApp atau Instagram?',
			jawab:
				'Tidak, jika dikirim sebagai foto standar karena aplikasi perpesanan dan media sosial mengompresi ulang serta mengubah dimensi gambar. Jika ingin mengirim lewat chat, kirimlah sebagai Dokumen/File asli tanpa kompresi.'
		},
		{
			tanya: 'Apakah enkripsi AES-256-GCM membuat pesan tidak bisa dideteksi alat steganalisis?',
			jawab:
				'Tidak. Enkripsi melindungi kerahasiaan isi pesan agar tidak dapat dibaca tanpa password yang tepat. Namun perubahan pola bit terendah pada piksel tetap dapat dianalisis oleh metode statistik seperti Pairs of Values atau Chi-Square.'
		},
		{
			tanya: 'Apakah gambar atau password saya pernah dikirim ke server StegraX?',
			jawab:
				'Tidak pernah. Seluruh pembacaan gambar, komputasi kriptografi Web Crypto API, pemrosesan LSB di Web Worker, dan pembuatan PNG dijalankan sepenuhnya secara lokal di memori peramban Anda.'
		},
		{
			tanya: 'Mengapa ukuran file PNG hasil encode bisa lebih besar daripada file JPEG sumber?',
			jawab:
				'JPEG menggunakan kompresi lossy yang jauh lebih kecil dibandingkan PNG lossless. Selain itu, bit LSB yang dimodifikasi menurunkan tingkat kompresi entropi di area gambar yang terisi payload.'
		}
	];

	let faqTerbuka = $state<number | null>(0);

	function toggleFaq(indeks: number): void {
		faqTerbuka = faqTerbuka === indeks ? null : indeks;
	}
</script>

<svelte:head>
	<title>StegraX - Steganografi Online Berbasis Browser dengan Privasi Lokal</title>
</svelte:head>

<div class="flex min-h-screen flex-col bg-[var(--latar-utama)] text-[var(--teks-utama)]">
	<!-- 1. Navigation Bar -->
	<NavbarPublik halamanAktif="beranda" />

	<main class="flex-1">
		<!-- 2. Hero Section & 3. CTA (Mendukung penuh tema gelap dan tema terang) -->
		<section
			class="relative overflow-hidden border-b border-[var(--garis-halus)] bg-[var(--latar-utama)]"
		>
			<div
				class="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-8"
			>
				<div class="space-y-6 lg:col-span-6">
					<h1
						class="text-3xl leading-[1.15] font-extrabold tracking-tight text-[var(--teks-utama)] sm:text-5xl"
					>
						Steganografi Online
						<span class="block text-[var(--aksen-cyan)]">Sembunyikan Pesan di Balik Piksel</span>
					</h1>

					<p class="max-w-xl text-base leading-relaxed text-[var(--teks-sekunder)]">
						Sisipkan dan ekstrak pesan teks tersembunyi di dalam gambar PNG menggunakan algoritma
						LSB dengan enkripsi opsional AES-256-GCM. Seluruh proses berjalan lokal di browser Anda
						tanpa mengunggah file ke server.
					</p>

					<div class="flex flex-wrap gap-3 pt-1">
						<a
							href={resolve('/aplikasi?tab=encode')}
							class="tombol-utama inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
						>
							<Upload class="h-4 w-4" aria-hidden="true" />
							<span>Mulai Sisipkan Pesan</span>
							<ArrowRight class="h-4 w-4" aria-hidden="true" />
						</a>
						<a
							href={resolve('/aplikasi?tab=decode')}
							class="tombol-sekunder inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
						>
							<Download class="h-4 w-4" aria-hidden="true" />
							<span>Ekstrak dari Gambar</span>
						</a>
					</div>

					<dl class="grid grid-cols-3 gap-4 border-t border-[var(--garis-halus)] pt-5 text-xs">
						<div>
							<dt class="text-[var(--teks-sekunder)]">Lokasi Proses</dt>
							<dd class="mt-0.5 font-semibold text-[var(--teks-utama)]">100% Lokal (Worker)</dd>
						</div>
						<div>
							<dt class="text-[var(--teks-sekunder)]">Format Output</dt>
							<dd class="mt-0.5 font-semibold text-[var(--teks-utama)]">PNG Lossless</dd>
						</div>
						<div>
							<dt class="text-[var(--teks-sekunder)]">Enkripsi Opsional</dt>
							<dd class="mt-0.5 font-semibold text-[var(--aksen-cyan)]">AES-256-GCM</dd>
						</div>
					</dl>
				</div>

				<!-- Artwork Cirebon Candi Bentar & Batik Mega Mendung (Nano Banana) -->
				<div class="lg:col-span-6">
					<div class="kartu-panel overflow-hidden rounded-2xl p-2">
						<img
							src={asset('images/hero-cirebon-megamendung.jpg')}
							alt="Ilustrasi gapura heritage Cirebon dengan sinar bulan malam dan ornamen Batik Mega Mendung"
							width={1408}
							height={792}
							fetchpriority="high"
							class="aspect-video w-full rounded-xl object-cover"
						/>
					</div>
				</div>
			</div>
		</section>

		<!-- 4. Preview Aplikasi Nyata (Foto Asli Candi Brahu & Kalkulator Kapasitas Nyata) -->
		<section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
			<div class="kartu-panel grid gap-8 rounded-2xl p-6 sm:p-8 lg:grid-cols-12">
				<div class="space-y-4 lg:col-span-5">
					<h2 class="text-2xl font-bold tracking-tight">Preview Hasil dan Kalkulator Kapasitas</h2>
					<div
						class="overflow-hidden rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-2.5"
					>
						<img
							src={asset('images/contoh-candi-brahu.jpg')}
							alt="Contoh gambar uji Candi Brahu untuk penyisipan pesan steganografi LSB"
							width={960}
							height={640}
							class="h-40 w-full rounded-lg object-cover"
						/>
						<p class="mt-2 px-1 text-[11px] text-[var(--teks-sekunder)]">
							Foto contoh bawaan: Candi Brahu (960x640 px, tersedia langsung di panel Encode).
						</p>
					</div>
					<p class="text-sm leading-relaxed text-[var(--teks-sekunder)]">
						Perhitungan memakai 3 bit per piksel (kanal R, G, B) dikurangi header STEG 14 byte dan
						overhead enkripsi 44 byte bila aktif.
					</p>
					<div class="flex flex-wrap gap-2.5">
						<a
							href={resolve('/aplikasi?tab=encode')}
							class="tombol-utama inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
						>
							Buka Panel Encode
						</a>
						<a
							href={resolve('/aplikasi?tab=analisis')}
							class="tombol-sekunder inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
						>
							Buka Analisis Piksel
						</a>
					</div>
				</div>

				<div
					class="space-y-4 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] p-5 lg:col-span-7"
				>
					<div class="grid gap-4 sm:grid-cols-2">
						<div class="space-y-1.5">
							<label for="simulasi-lebar" class="text-xs font-semibold text-[var(--teks-utama)]">
								Lebar Gambar (piksel)
							</label>
							<input
								id="simulasi-lebar"
								type="number"
								min={16}
								max={4096}
								bind:value={lebarSimulasi}
								class="input-bidang w-full rounded-lg px-3 py-2 font-mono text-sm"
							/>
						</div>
						<div class="space-y-1.5">
							<label for="simulasi-tinggi" class="text-xs font-semibold text-[var(--teks-utama)]">
								Tinggi Gambar (piksel)
							</label>
							<input
								id="simulasi-tinggi"
								type="number"
								min={16}
								max={4096}
								bind:value={tinggiSimulasi}
								class="input-bidang w-full rounded-lg px-3 py-2 font-mono text-sm"
							/>
						</div>
					</div>

					<label
						class="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[var(--teks-utama)]"
					>
						<input
							type="checkbox"
							bind:checked={pakaiEnkripsiSimulasi}
							class="h-4 w-4 rounded accent-[var(--aksen-biru)]"
						/>
						<span>Sertakan overhead enkripsi AES-256-GCM (salt 16B + IV 12B + tag 16B)</span>
					</label>

					<dl
						class="grid grid-cols-2 gap-4 border-t border-[var(--garis-halus)] pt-4 text-xs sm:grid-cols-3"
					>
						<div>
							<dt class="text-[var(--teks-sekunder)]">Total Piksel</dt>
							<dd class="mt-0.5 font-mono text-base font-bold text-[var(--teks-utama)]">
								{kapasitasSimulasi.jumlahPiksel.toLocaleString('id-ID')}
							</dd>
						</div>
						<div>
							<dt class="text-[var(--teks-sekunder)]">Kapasitas Kotor</dt>
							<dd class="mt-0.5 font-mono text-base font-bold text-[var(--teks-utama)]">
								{formatUkuranByte(kapasitasSimulasi.totalByteKotor)}
							</dd>
						</div>
						<div>
							<dt class="text-[var(--teks-sekunder)]">Kapasitas Teks Bersih</dt>
							<dd class="mt-0.5 font-mono text-base font-bold text-[var(--aksen-cyan)]">
								{formatUkuranByte(kapasitasTeksSimulasi)}
							</dd>
						</div>
					</dl>
				</div>
			</div>
		</section>

		<!-- 5. Penjelasan Steganografi & 6. Cara Kerja Encode dan Decode -->
		<section id="cara-kerja" class="scroll-mt-20 border-t border-[var(--garis-halus)]">
			<div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
				<div class="grid gap-10 lg:grid-cols-12">
					<div class="space-y-4 lg:col-span-5">
						<h2 class="text-2xl font-bold tracking-tight sm:text-3xl">
							Apa Itu Steganografi Gambar dan Bagaimana Cara Kerjanya?
						</h2>
						<p class="text-sm leading-relaxed text-[var(--teks-sekunder)]">
							Berbeda dengan kriptografi yang mengacak pesan menjadi teks sandi yang mencolok,
							steganografi menyembunyikan pesan di dalam media pembawa seperti citra digital agar
							keberadaannya tidak langsung terlihat oleh mata manusia.
						</p>
						<p class="text-sm leading-relaxed text-[var(--teks-sekunder)]">
							StegraX menggabungkan keduanya secara terpisah: payload dapat dienkripsi terlebih
							dahulu dengan AES-256-GCM, lalu bitnya disisipkan ke bit terendah (Least Significant
							Bit) masing-masing kanal Merah, Hijau, dan Biru.
						</p>
					</div>

					<div class="space-y-4 lg:col-span-7">
						<div class="kartu-panel flex gap-4 rounded-2xl p-5">
							<div
								class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--aksen-cyan-lembut)] font-mono text-sm font-bold text-[var(--aksen-cyan)]"
							>
								01
							</div>
							<div>
								<h3 class="text-sm font-bold">Validasi Biner dan Pembacaan Piksel</h3>
								<p class="mt-1 text-xs leading-relaxed text-[var(--teks-sekunder)]">
									File gambar diperiksa magic bytes-nya (PNG, JPEG, WebP) serta batas resolusi untuk
									mencegah alokasi memori berlebih, lalu diekstrak menjadi buffer RGBA di Web
									Worker.
								</p>
							</div>
						</div>

						<div class="kartu-panel flex gap-4 rounded-2xl p-5">
							<div
								class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--aksen-cyan-lembut)] font-mono text-sm font-bold text-[var(--aksen-cyan)]"
							>
								02
							</div>
							<div>
								<h3 class="text-sm font-bold">Enkripsi Opsional AES-256-GCM dan Framing STEG</h3>
								<p class="mt-1 text-xs leading-relaxed text-[var(--teks-sekunder)]">
									Bila password diisi, Web Crypto API menurunkan kunci lewat PBKDF2-SHA256 (310.000
									iterasi) dengan salt dan IV acak. Hasilnya dibungkus header STEG, panjang payload,
									dan checksum CRC-32.
								</p>
							</div>
						</div>

						<div class="kartu-panel flex gap-4 rounded-2xl p-5">
							<div
								class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--aksen-cyan-lembut)] font-mono text-sm font-bold text-[var(--aksen-cyan)]"
							>
								03
							</div>
							<div>
								<h3 class="text-sm font-bold">Penyisipan LSB (RGB) dan Penulisan PNG Lossless</h3>
								<p class="mt-1 text-xs leading-relaxed text-[var(--teks-sekunder)]">
									Setiap piksel menampung 3 bit pesan pada kanal R, G, dan B tanpa menyentuh kanal
									Alpha. Gambar lalu dikodekan ke PNG lossless secara langsung agar bit tetap utuh.
								</p>
							</div>
						</div>

						<div class="kartu-panel flex gap-4 rounded-2xl p-5">
							<div
								class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--aksen-cyan-lembut)] font-mono text-sm font-bold text-[var(--aksen-cyan)]"
							>
								04
							</div>
							<div>
								<h3 class="text-sm font-bold">Ekstraksi Terverifikasi pada Sisi Decode</h3>
								<p class="mt-1 text-xs leading-relaxed text-[var(--teks-sekunder)]">
									Decoder membaca 14 byte header, mencocokkan magic "STEG" dan checksum CRC-32, lalu
									meminta password jika bendera enkripsi aktif sebelum memulihkan teks asli.
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>

		<!-- 7. Fitur Unggulan (Komposisi Editorial Terstruktur) -->
		<section class="border-y border-[var(--garis-halus)] bg-[var(--latar-sekunder)] py-14">
			<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				<div class="mb-8 max-w-2xl space-y-2">
					<h2 class="text-2xl font-bold tracking-tight sm:text-3xl">Kemampuan Utama Toolkit</h2>
					<p class="text-sm text-[var(--teks-sekunder)]">
						Dirancang untuk kebutuhan praktikum keamanan siber, pengujian integritas citra, dan
						edukasi steganografi yang transparan.
					</p>
				</div>

				<div class="grid gap-5 lg:grid-cols-12">
					<div class="kartu-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-6">
						<div class="space-y-3">
							<div
								class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--aksen-cyan-lembut)] text-[var(--aksen-cyan)]"
							>
								<Layers class="h-5 w-5" aria-hidden="true" />
							</div>
							<h3 class="text-lg font-bold">Codec PNG Bit-Exact untuk RGBA</h3>
							<p class="text-sm leading-relaxed text-[var(--teks-sekunder)]">
								Penulisan PNG langsung memakai CompressionStream menghindari distorsi premultiplied
								alpha bawaan Canvas pada piksel semi-transparan, menjaga pesan tetap dapat
								dipulihkan 100% pada gambar ber-alpha.
							</p>
						</div>
						<div
							class="mt-5 border-t border-[var(--garis-halus)] pt-3 font-mono text-xs text-[var(--aksen-cyan)]"
						>
							IHDR (RGBA 8-bit) + Deflate IDAT + CRC-32
						</div>
					</div>

					<div class="grid gap-5 lg:col-span-6">
						<div class="kartu-panel flex items-start gap-4 rounded-2xl p-5">
							<KeyRound
								class="mt-0.5 h-5 w-5 shrink-0 text-[var(--aksen-cyan)]"
								aria-hidden="true"
							/>
							<div>
								<h3 class="text-sm font-bold">Enkripsi Web Crypto API Terisolasi</h3>
								<p class="mt-1 text-xs leading-relaxed text-[var(--teks-sekunder)]">
									Kunci diturunkan dari password melalui PBKDF2-SHA256 dan dienkripsi menggunakan
									AES-256-GCM tanpa menyimpan password di memori persisten.
								</p>
							</div>
						</div>

						<div class="kartu-panel flex items-start gap-4 rounded-2xl p-5">
							<BarChart3
								class="mt-0.5 h-5 w-5 shrink-0 text-[var(--aksen-cyan)]"
								aria-hidden="true"
							/>
							<div>
								<h3 class="text-sm font-bold">Analisis Histogram, Peta LSB, dan Diff Piksel</h3>
								<p class="mt-1 text-xs leading-relaxed text-[var(--teks-sekunder)]">
									Menampilkan grafik distribusi RGB, peta bit terendah, nilai MSE, PSNR, serta
									visualisasi piksel yang berubah antara gambar asli dan hasil.
								</p>
							</div>
						</div>

						<div class="kartu-panel flex items-start gap-4 rounded-2xl p-5">
							<ShieldAlert
								class="mt-0.5 h-5 w-5 shrink-0 text-[var(--aksen-cyan)]"
								aria-hidden="true"
							/>
							<div>
								<h3 class="text-sm font-bold">Deteksi Heuristik yang Jujur dan Transparan</h3>
								<p class="mt-1 text-xs leading-relaxed text-[var(--teks-sekunder)]">
									Membedakan temuan signature pasti dengan indikasi statistik PoV dan keseimbangan
									LSB, lengkap dengan penjelasan false positive dan false negative.
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>

		<!-- 8. Keamanan & Privasi + 9. Perbandingan Lokal vs Server-Side -->
		<section id="keamanan" class="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8">
			<div class="grid gap-10 lg:grid-cols-12">
				<div class="space-y-5 lg:col-span-5">
					<h2 class="text-2xl font-bold tracking-tight sm:text-3xl">
						Keamanan, Privasi, dan Kejujuran Batasan Algoritma
					</h2>
					<p class="text-sm leading-relaxed text-[var(--teks-sekunder)]">
						Banyak layanan steganografi daring mengunggah gambar pengguna ke server tanpa kejelasan
						retensi data. StegraX membalik pendekatan tersebut dengan memindahkan seluruh pemrosesan
						ke perangkat pengguna.
					</p>
					<div class="space-y-2.5 text-xs leading-relaxed text-[var(--teks-sekunder)]">
						<div class="flex items-start gap-2.5">
							<CheckCircle2
								class="mt-0.5 h-4 w-4 shrink-0 text-[var(--sukses-teks)]"
								aria-hidden="true"
							/>
							<p>Validasi magic bytes file dan batas dimensi maksimal 4096x4096 piksel.</p>
						</div>
						<div class="flex items-start gap-2.5">
							<CheckCircle2
								class="mt-0.5 h-4 w-4 shrink-0 text-[var(--sukses-teks)]"
								aria-hidden="true"
							/>
							<p>Riwayat lokal bersifat opsional (nonaktif bawaan) dan bebas plaintext/password.</p>
						</div>
						<div class="flex items-start gap-2.5">
							<AlertTriangle
								class="mt-0.5 h-4 w-4 shrink-0 text-[var(--peringatan-teks)]"
								aria-hidden="true"
							/>
							<p>
								LSB sederhana mudah terdeteksi secara statistik dan rusak bila terkena kompresi
								JPEG, resize, maupun crop.
							</p>
						</div>
					</div>
				</div>

				<div class="kartu-panel overflow-hidden rounded-2xl lg:col-span-7">
					<div class="border-b border-[var(--garis-halus)] px-5 py-4">
						<h3 class="text-sm font-bold">Perbandingan Arsitektur Lokal vs Server-Side</h3>
					</div>
					<div class="overflow-x-auto">
						<table class="w-full border-collapse text-left text-xs">
							<thead>
								<tr
									class="border-b border-[var(--garis-halus)] bg-[var(--latar-input)] text-[var(--teks-sekunder)]"
								>
									<th class="px-4 py-3 font-semibold">Aspek</th>
									<th class="px-4 py-3 font-semibold text-[var(--aksen-cyan)]">
										StegraX (Lokal Browser)
									</th>
									<th class="px-4 py-3 font-semibold">Layanan Server-Side Umum</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-[var(--garis-halus)]">
								<tr>
									<td class="px-4 py-3 font-medium">Transfer Gambar ke Jaringan</td>
									<td class="px-4 py-3 text-[var(--sukses-teks)]">Tidak ada unggahan file</td>
									<td class="px-4 py-3 text-[var(--teks-sekunder)]">
										File dikirim lewat HTTP ke server
									</td>
								</tr>
								<tr>
									<td class="px-4 py-3 font-medium">Kerahasiaan Password</td>
									<td class="px-4 py-3 text-[var(--sukses-teks)]">
										Hanya di memori Web Crypto lokal
									</td>
									<td class="px-4 py-3 text-[var(--teks-sekunder)]">
										Berisiko tercatat di log server
									</td>
								</tr>
								<tr>
									<td class="px-4 py-3 font-medium">Pemakaian Offline</td>
									<td class="px-4 py-3 text-[var(--sukses-teks)]">Bisa setelah halaman dimuat</td>
									<td class="px-4 py-3 text-[var(--teks-sekunder)]">
										Membutuhkan koneksi internet terus-menerus
									</td>
								</tr>
								<tr>
									<td class="px-4 py-3 font-medium">Batas Komputasi</td>
									<td class="px-4 py-3 text-[var(--teks-sekunder)]">
										Dibatasi RAM browser (maks 15 MB)
									</td>
									<td class="px-4 py-3 text-[var(--teks-sekunder)]">
										Dibatasi kuota server dan antrean
									</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			</div>
		</section>

		<!-- 10. Contoh Workflow -->
		<section class="border-t border-[var(--garis-halus)] bg-[var(--latar-sekunder)] py-14">
			<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				<h2 class="mb-6 text-2xl font-bold tracking-tight">Contoh Alur Kerja Nyata</h2>
				<div class="grid gap-5 md:grid-cols-3">
					<div class="kartu-panel space-y-2 rounded-2xl p-5">
						<span class="font-mono text-xs font-bold text-[var(--aksen-cyan)]">
							SKENARIO A · ENCODE
						</span>
						<h3 class="text-sm font-bold">Menyisipkan Catatan Terenkripsi</h3>
						<p class="text-xs leading-relaxed text-[var(--teks-sekunder)]">
							Pilih gambar PNG resolusi cukup, aktifkan AES-256-GCM dengan password yang disepakati
							secara terpisah, lalu unduh file PNG hasil penyisipan.
						</p>
					</div>
					<div class="kartu-panel space-y-2 rounded-2xl p-5">
						<span class="font-mono text-xs font-bold text-[var(--aksen-cyan)]">
							SKENARIO B · DISTRIBUSI
						</span>
						<h3 class="text-sm font-bold">Mengirim Tanpa Kompresi Lossy</h3>
						<p class="text-xs leading-relaxed text-[var(--teks-sekunder)]">
							Kirim file PNG hasil sebagai lampiran dokumen asli (email, arsip ZIP, atau opsi
							Dokumen) agar struktur bit LSB tidak berubah oleh kompresi otomatis.
						</p>
					</div>
					<div class="kartu-panel space-y-2 rounded-2xl p-5">
						<span class="font-mono text-xs font-bold text-[var(--aksen-cyan)]">
							SKENARIO C · AUDIT
						</span>
						<h3 class="text-sm font-bold">Memverifikasi Perubahan Piksel</h3>
						<p class="text-xs leading-relaxed text-[var(--teks-sekunder)]">
							Gunakan tab Analisis Gambar untuk memeriksa jumlah bit yang berubah, PSNR, serta
							visualisasi peta LSB guna memahami jejak modifikasi spasial.
						</p>
					</div>
				</div>
			</div>
		</section>

		<!-- 11. FAQ & 12. Dokumentasi / 13. GitHub -->
		<section id="faq" class="scroll-mt-20 border-t border-[var(--garis-halus)]">
			<div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
				<div class="grid gap-10 lg:grid-cols-12">
					<div class="space-y-4 lg:col-span-7">
						<h2 class="text-2xl font-bold tracking-tight">Pertanyaan yang Sering Diajukan</h2>
						<div class="space-y-3">
							{#each DAFTAR_FAQ as item, indeks (item.tanya)}
								<div class="kartu-panel overflow-hidden rounded-xl">
									<button
										type="button"
										onclick={() => toggleFaq(indeks)}
										aria-expanded={faqTerbuka === indeks}
										class="flex min-h-[48px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-sm font-semibold text-[var(--teks-utama)]"
									>
										<span>{item.tanya}</span>
										<ChevronDown
											class={`h-4 w-4 shrink-0 text-[var(--aksen-cyan)] transition-transform ${
												faqTerbuka === indeks ? 'rotate-180' : ''
											}`}
											aria-hidden="true"
										/>
									</button>
									{#if faqTerbuka === indeks}
										<div
											class="border-t border-[var(--garis-halus)] px-5 py-3.5 text-xs leading-relaxed text-[var(--teks-sekunder)]"
										>
											{item.jawab}
										</div>
									{/if}
								</div>
							{/each}
						</div>
					</div>

					<div class="space-y-5 lg:col-span-5">
						<div class="kartu-panel space-y-4 rounded-2xl p-6">
							<div class="flex items-center gap-2 text-sm font-bold text-[var(--aksen-cyan)]">
								<BookOpen class="h-4 w-4" aria-hidden="true" />
								<span>Dokumentasi dan Kode Sumber Terbuka</span>
							</div>
							<p class="text-xs leading-relaxed text-[var(--teks-sekunder)]">
								Pelajari detail format biner STEG v1, struktur Web Worker, parameter PBKDF2-AES-GCM,
								serta panduan pengembangan dan pengujian di repositori resmi GitHub.
							</p>
							<div class="flex flex-col gap-2.5">
								<a
									href={resolve('/dokumentasi')}
									class="tombol-utama inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
								>
									<Cpu class="h-4 w-4" aria-hidden="true" />
									<span>Baca Dokumentasi Teknis</span>
								</a>
								<a
									href="https://github.com/hairift/Steganografi-Online"
									target="_blank"
									rel="noopener noreferrer"
									class="tombol-sekunder inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
								>
									<IkonGithub kelas="h-4 w-4" />
									<span>Lihat Repositori di GitHub</span>
								</a>
							</div>
						</div>

						<div
							class="kartu-panel flex items-start gap-3 rounded-2xl p-5 text-xs text-[var(--teks-sekunder)]"
						>
							<Lock class="mt-0.5 h-4 w-4 shrink-0 text-[var(--aksen-cyan)]" aria-hidden="true" />
							<p>
								Siap mencoba langsung? Buka workspace lengkap untuk menyisipkan, mengekstrak, dan
								menganalisis gambar secara lokal.
							</p>
						</div>
					</div>
				</div>
			</div>
		</section>
	</main>

	<!-- 14. Footer Profesional -->
	<FooterPublik />
</div>
