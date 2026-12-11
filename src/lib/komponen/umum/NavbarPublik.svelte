<script lang="ts">
	import { resolve } from '$app/paths';
	import { stateAplikasi } from '#lib/state/aplikasiState.svelte';
	import IkonGithub from '#lib/komponen/brand/IkonGithub.svelte';
	import LogoStegrax from '#lib/komponen/brand/LogoStegrax.svelte';
	import { BookOpen, Menu, Moon, Shield, Sun, X } from '@lucide/svelte';

	interface Props {
		halamanAktif?: 'beranda' | 'dokumentasi';
	}

	let { halamanAktif = 'beranda' }: Props = $props();
	let menuMobileTerbuka = $state(false);

	function tutupMenuMobile(): void {
		menuMobileTerbuka = false;
	}
</script>

<header
	class="sticky top-0 z-40 border-b border-[var(--garis-halus)] bg-[var(--latar-utama)]/95 backdrop-blur-sm"
>
	<div class="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
		<a
			href={resolve('/')}
			class="flex items-center rounded-lg py-1 focus-visible:outline-offset-4"
			aria-label="Beranda StegraX Steganografi Online"
		>
			<LogoStegrax varian="horizontal" ukuranIkon={36} />
		</a>

		<nav class="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
			<a
				href={resolve('/')}
				class={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
					halamanAktif === 'beranda'
						? 'bg-[var(--aksen-cyan-lembut)] text-[var(--aksen-cyan)]'
						: 'text-[var(--teks-sekunder)] hover:text-[var(--teks-utama)]'
				}`}
			>
				Beranda
			</a>
			<a
				href={resolve('/#cara-kerja')}
				class="rounded-lg px-3.5 py-2 text-sm font-medium text-[var(--teks-sekunder)] transition-colors hover:text-[var(--teks-utama)]"
			>
				Cara Kerja
			</a>
			<a
				href={resolve('/#keamanan')}
				class="rounded-lg px-3.5 py-2 text-sm font-medium text-[var(--teks-sekunder)] transition-colors hover:text-[var(--teks-utama)]"
			>
				Keamanan
			</a>
			<a
				href={resolve('/dokumentasi')}
				class={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
					halamanAktif === 'dokumentasi'
						? 'bg-[var(--aksen-cyan-lembut)] text-[var(--aksen-cyan)]'
						: 'text-[var(--teks-sekunder)] hover:text-[var(--teks-utama)]'
				}`}
			>
				<BookOpen class="h-4 w-4" aria-hidden="true" />
				Dokumentasi
			</a>
			<a
				href={resolve('/#faq')}
				class="rounded-lg px-3.5 py-2 text-sm font-medium text-[var(--teks-sekunder)] transition-colors hover:text-[var(--teks-utama)]"
			>
				FAQ
			</a>
		</nav>

		<div class="flex items-center gap-2">
			<button
				type="button"
				onclick={() => stateAplikasi.ubahTema()}
				class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--garis-halus)] text-[var(--teks-sekunder)] transition-colors hover:border-[var(--garis-tegas)] hover:text-[var(--teks-utama)]"
				aria-label={stateAplikasi.pengaturan.tema === 'gelap'
					? 'Aktifkan tema terang'
					: 'Aktifkan tema gelap'}
				title={stateAplikasi.pengaturan.tema === 'gelap' ? 'Tema Terang' : 'Tema Gelap'}
			>
				{#if stateAplikasi.pengaturan.tema === 'gelap'}
					<Sun class="h-4 w-4" aria-hidden="true" />
				{:else}
					<Moon class="h-4 w-4" aria-hidden="true" />
				{/if}
			</button>

			<a
				href="https://github.com/hairift/Steganografi-Online"
				target="_blank"
				rel="noopener noreferrer"
				class="hidden h-10 items-center gap-2 rounded-lg border border-[var(--garis-halus)] px-3 text-sm font-medium text-[var(--teks-sekunder)] transition-colors hover:border-[var(--garis-tegas)] hover:text-[var(--teks-utama)] sm:inline-flex"
				aria-label="Buka repositori GitHub Steganografi Online"
			>
				<IkonGithub kelas="h-4 w-4" />
				<span>GitHub</span>
			</a>

			<a
				href={resolve('/aplikasi')}
				class="tombol-utama hidden h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold sm:inline-flex"
			>
				<Shield class="h-4 w-4" aria-hidden="true" />
				<span>Buka Aplikasi</span>
			</a>

			<button
				type="button"
				onclick={() => (menuMobileTerbuka = !menuMobileTerbuka)}
				class="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--garis-halus)] text-[var(--teks-utama)] md:hidden"
				aria-expanded={menuMobileTerbuka}
				aria-label="Toggle menu navigasi"
			>
				{#if menuMobileTerbuka}
					<X class="h-5 w-5" aria-hidden="true" />
				{:else}
					<Menu class="h-5 w-5" aria-hidden="true" />
				{/if}
			</button>
		</div>
	</div>

	{#if menuMobileTerbuka}
		<div
			class="border-t border-[var(--garis-halus)] bg-[var(--latar-sekunder)] px-4 py-4 md:hidden"
		>
			<nav class="flex flex-col gap-1.5" aria-label="Navigasi mobile">
				<a
					href={resolve('/')}
					onclick={tutupMenuMobile}
					class="rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--teks-utama)] hover:bg-[var(--aksen-cyan-lembut)]"
				>
					Beranda
				</a>
				<a
					href={resolve('/#cara-kerja')}
					onclick={tutupMenuMobile}
					class="rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--teks-sekunder)] hover:bg-[var(--aksen-cyan-lembut)]"
				>
					Cara Kerja Encode dan Decode
				</a>
				<a
					href={resolve('/#keamanan')}
					onclick={tutupMenuMobile}
					class="rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--teks-sekunder)] hover:bg-[var(--aksen-cyan-lembut)]"
				>
					Keamanan dan Privasi
				</a>
				<a
					href={resolve('/dokumentasi')}
					onclick={tutupMenuMobile}
					class="rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--teks-sekunder)] hover:bg-[var(--aksen-cyan-lembut)]"
				>
					Dokumentasi Lengkap
				</a>
				<a
					href={resolve('/#faq')}
					onclick={tutupMenuMobile}
					class="rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--teks-sekunder)] hover:bg-[var(--aksen-cyan-lembut)]"
				>
					FAQ
				</a>
				<div class="mt-2 flex flex-col gap-2 border-t border-[var(--garis-halus)] pt-3">
					<a
						href={resolve('/aplikasi')}
						onclick={tutupMenuMobile}
						class="tombol-utama inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold"
					>
						<Shield class="h-4 w-4" aria-hidden="true" />
						<span>Buka Workspace StegraX</span>
					</a>
					<a
						href="https://github.com/hairift/Steganografi-Online"
						target="_blank"
						rel="noopener noreferrer"
						class="tombol-sekunder inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium"
					>
						<IkonGithub kelas="h-4 w-4" />
						<span>Repositori GitHub</span>
					</a>
				</div>
			</nav>
		</div>
	{/if}
</header>
