<script lang="ts">
	import { resolve } from '$app/paths';
	import IkonGithub from '#lib/komponen/brand/IkonGithub.svelte';
	import LogoStegrax from '#lib/komponen/brand/LogoStegrax.svelte';
	import { Lock } from '@lucide/svelte';
</script>

<footer class="border-t border-[var(--garis-halus)] bg-[var(--latar-sekunder)]">
	<div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
		<div class="grid gap-10 md:grid-cols-12">
			<div class="space-y-4 md:col-span-5">
				<LogoStegrax varian="horizontal" ukuranIkon={38} />
				<p class="max-w-md text-sm leading-relaxed text-[var(--teks-sekunder)]">
					Steganografi Online adalah toolkit penyisipan dan ekstraksi pesan berbasis LSB pada gambar
					dengan enkripsi opsional AES-256-GCM. Seluruh komputasi dijalankan secara lokal di
					perangkat Anda tanpa mengunggah gambar ke server mana pun.
				</p>
				<div
					class="inline-flex items-center gap-2 rounded-lg border border-[var(--garis-halus)] bg-[var(--latar-kartu)] px-3 py-1.5 text-xs text-[var(--teks-sekunder)]"
				>
					<Lock class="h-3.5 w-3.5 text-[var(--aksen-cyan)]" aria-hidden="true" />
					<span>100% Client-Side Processing · Identitas Visual Mega Mendung Cirebon</span>
				</div>
			</div>

			<div class="space-y-3 md:col-span-3">
				<h2 class="text-sm font-semibold text-[var(--teks-utama)]">Navigasi</h2>
				<ul class="space-y-2.5 text-sm text-[var(--teks-sekunder)]">
					<li>
						<a href={resolve('/aplikasi')} class="hover:text-[var(--aksen-cyan)]">
							Workspace Aplikasi
						</a>
					</li>
					<li>
						<a href={resolve('/aplikasi?tab=encode')} class="hover:text-[var(--aksen-cyan)]">
							Encode Pesan LSB
						</a>
					</li>
					<li>
						<a href={resolve('/aplikasi?tab=decode')} class="hover:text-[var(--aksen-cyan)]">
							Decode Pesan
						</a>
					</li>
					<li>
						<a href={resolve('/aplikasi?tab=analisis')} class="hover:text-[var(--aksen-cyan)]">
							Analisis dan Deteksi Piksel
						</a>
					</li>
					<li>
						<a href={resolve('/dokumentasi')} class="hover:text-[var(--aksen-cyan)]">
							Dokumentasi Teknis
						</a>
					</li>
				</ul>
			</div>

			<div class="space-y-3 md:col-span-4">
				<h2 class="text-sm font-semibold text-[var(--teks-utama)]">Open Source dan Lisensi</h2>
				<p class="text-sm leading-relaxed text-[var(--teks-sekunder)]">
					Dikembangkan sebagai perangkat lunak sumber terbuka di bawah lisensi MIT. Audit kode
					sumber, dokumentasi model ancaman, dan riwayat rilis tersedia langsung di GitHub.
				</p>
				<div class="flex flex-wrap gap-3 pt-1">
					<a
						href="https://github.com/hairift/Steganografi-Online"
						target="_blank"
						rel="noopener noreferrer"
						class="tombol-sekunder inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium"
					>
						<IkonGithub kelas="h-4 w-4" />
						<span>hairift/Steganografi-Online</span>
					</a>
				</div>
			</div>
		</div>

		<div
			class="mt-10 flex flex-col gap-3 border-t border-[var(--garis-halus)] pt-6 text-xs text-[var(--teks-redup)] sm:flex-row sm:items-center sm:justify-between"
		>
			<p>
				StegraX · Steganografi Online (MIT). Foto Candi Brahu &amp; Candi Bajang Ratu oleh
				Anandajoti Bhikkhu (CC BY 2.0).
			</p>
			<p>
				Peringatan keamanan: metode LSB ditujukan untuk edukasi dan steganografi dasar, bukan
				pengganti kriptografi kuat.
			</p>
		</div>
	</div>
</footer>
