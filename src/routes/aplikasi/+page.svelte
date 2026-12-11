<script lang="ts">
	import { browser } from '$app/env';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import IkonGithub from '#lib/komponen/brand/IkonGithub.svelte';
	import LogoStegrax from '#lib/komponen/brand/LogoStegrax.svelte';
	import OrnamenMegaMendung from '#lib/komponen/brand/OrnamenMegaMendung.svelte';
	import PanelAnalisis from '#lib/komponen/dashboard/PanelAnalisis.svelte';
	import PanelBerandaDashboard from '#lib/komponen/dashboard/PanelBerandaDashboard.svelte';
	import PanelDecode from '#lib/komponen/dashboard/PanelDecode.svelte';
	import PanelDeteksi from '#lib/komponen/dashboard/PanelDeteksi.svelte';
	import PanelDokumentasiRingkas from '#lib/komponen/dashboard/PanelDokumentasiRingkas.svelte';
	import PanelEncode from '#lib/komponen/dashboard/PanelEncode.svelte';
	import PanelPengaturan from '#lib/komponen/dashboard/PanelPengaturan.svelte';
	import PanelRiwayat from '#lib/komponen/dashboard/PanelRiwayat.svelte';
	import { stateAplikasi } from '#lib/state/aplikasiState.svelte';
	import type { TabDashboard } from '#lib/types';
	import {
		ArrowLeft,
		BarChart3,
		BookOpen,
		Download,
		History,
		Home,
		Lock,
		Menu,
		Moon,
		Settings,
		ShieldAlert,
		Sun,
		Upload,
		X
	} from '@lucide/svelte';

	const DAFTAR_TAB: { id: TabDashboard; label: string; ikon: typeof Home }[] = [
		{ id: 'beranda', label: 'Beranda', ikon: Home },
		{ id: 'encode', label: 'Encode Pesan', ikon: Upload },
		{ id: 'decode', label: 'Decode Pesan', ikon: Download },
		{ id: 'analisis', label: 'Analisis Gambar', ikon: BarChart3 },
		{ id: 'deteksi', label: 'Deteksi Steganografi', ikon: ShieldAlert },
		{ id: 'riwayat', label: 'Riwayat Lokal', ikon: History },
		{ id: 'dokumentasi', label: 'Dokumentasi', ikon: BookOpen },
		{ id: 'pengaturan', label: 'Pengaturan', ikon: Settings }
	];

	function parseTabDariUrl(): TabDashboard {
		if (!browser) return 'encode';
		const param = page.url.searchParams.get('tab');
		const cocok = DAFTAR_TAB.find((item) => item.id === param);
		return cocok ? cocok.id : 'encode';
	}

	interface DataHasilEncode {
		fileAsli: File;
		pikselAsli: Uint8ClampedArray;
		blobHasil: Blob;
		namaFileHasil: string;
		lebar: number;
		tinggi: number;
	}

	let tabAktif = $state<TabDashboard>(parseTabDariUrl());
	let sidebarMobileTerbuka = $state(false);
	let hasilEncodeTerakhir = $state<DataHasilEncode | null>(null);

	function simpanHasilEncode(data: DataHasilEncode): void {
		hasilEncodeTerakhir = data;
	}

	$effect(() => {
		if (browser) {
			const param = page.url.searchParams.get('tab');
			const cocok = DAFTAR_TAB.find((item) => item.id === param);
			if (cocok) {
				tabAktif = cocok.id;
			}
		}
	});

	function pilihTab(tab: TabDashboard): void {
		tabAktif = tab;
		sidebarMobileTerbuka = false;
		if (browser) {
			const urlBaru = new URL(window.location.href);
			urlBaru.searchParams.set('tab', tab);
			window.history.replaceState({}, '', urlBaru);
		}
	}
</script>

<svelte:head>
	<title>Workspace Aplikasi - StegraX Steganografi Online</title>
</svelte:head>

<div class="flex min-h-screen bg-[var(--latar-utama)] text-[var(--teks-utama)]">
	<!-- Sidebar Desktop -->
	<aside
		aria-label="Navigasi workspace"
		class="hidden w-68 shrink-0 flex-col justify-between border-r border-[var(--garis-halus)] bg-[var(--latar-sekunder)] lg:flex"
	>
		<div>
			<div class="flex h-16 items-center border-b border-[var(--garis-halus)] px-5">
				<a href={resolve('/')} aria-label="Kembali ke beranda StegraX">
					<LogoStegrax varian="horizontal" ukuranIkon={34} />
				</a>
			</div>

			<nav class="space-y-1 p-3.5">
				{#each DAFTAR_TAB as item (item.id)}
					{@const IkonKomponen = item.ikon}
					<button
						type="button"
						onclick={() => pilihTab(item.id)}
						aria-current={tabAktif === item.id ? 'page' : undefined}
						class={`flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
							tabAktif === item.id
								? 'bg-[var(--aksen-biru)] text-white'
								: 'text-[var(--teks-sekunder)] hover:bg-[var(--aksen-cyan-lembut)] hover:text-[var(--teks-utama)]'
						}`}
					>
						<IkonKomponen class="h-4 w-4 shrink-0" aria-hidden="true" />
						<span>{item.label}</span>
					</button>
				{/each}
			</nav>
		</div>

		<div class="relative overflow-hidden p-4">
			<div
				class="relative z-10 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-kartu)] p-4 text-center"
			>
				<div
					class="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--aksen-cyan-lembut)] text-[var(--aksen-cyan)]"
				>
					<Lock class="h-4 w-4" aria-hidden="true" />
				</div>
				<p class="text-xs font-bold text-[var(--teks-utama)]">Privasi Anda Prioritas Kami</p>
				<p class="mt-1 text-[11px] leading-relaxed text-[var(--teks-sekunder)]">
					Semua proses berjalan di perangkat Anda. Gambar tidak pernah diunggah ke server.
				</p>
			</div>
			<OrnamenMegaMendung
				posisi="sudut"
				kelas="-mx-4 -mb-4 mt-3 h-28 w-[calc(100%+2rem)] opacity-85"
			/>
		</div>
	</aside>

	<!-- Overlay Sidebar Mobile -->
	{#if sidebarMobileTerbuka}
		<div class="fixed inset-0 z-50 flex lg:hidden">
			<button
				type="button"
				aria-label="Tutup menu navigasi"
				onclick={() => (sidebarMobileTerbuka = false)}
				class="fixed inset-0 bg-black/60"
			></button>
			<aside
				aria-label="Navigasi workspace mobile"
				class="relative z-10 flex w-72 max-w-[85vw] flex-col justify-between border-r border-[var(--garis-halus)] bg-[var(--latar-sekunder)] p-4"
			>
				<div>
					<div
						class="mb-4 flex items-center justify-between border-b border-[var(--garis-halus)] pb-3"
					>
						<LogoStegrax varian="horizontal" ukuranIkon={32} />
						<button
							type="button"
							onclick={() => (sidebarMobileTerbuka = false)}
							aria-label="Tutup sidebar"
							class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--garis-halus)]"
						>
							<X class="h-4 w-4" aria-hidden="true" />
						</button>
					</div>

					<nav class="space-y-1">
						{#each DAFTAR_TAB as item (item.id)}
							{@const IkonKomponen = item.ikon}
							<button
								type="button"
								onclick={() => pilihTab(item.id)}
								class={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
									tabAktif === item.id
										? 'bg-[var(--aksen-biru)] text-white'
										: 'text-[var(--teks-sekunder)] hover:bg-[var(--aksen-cyan-lembut)]'
								}`}
							>
								<IkonKomponen class="h-4 w-4 shrink-0" aria-hidden="true" />
								<span>{item.label}</span>
							</button>
						{/each}
					</nav>
				</div>
			</aside>
		</div>
	{/if}

	<!-- Area Konten Utama -->
	<div class="flex min-w-0 flex-1 flex-col">
		<header
			class="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--garis-halus)] bg-[var(--latar-utama)]/95 px-4 backdrop-blur-sm sm:px-6"
		>
			<div class="flex items-center gap-3">
				<button
					type="button"
					onclick={() => (sidebarMobileTerbuka = true)}
					class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--garis-halus)] lg:hidden"
					aria-label="Buka menu workspace"
				>
					<Menu class="h-5 w-5" aria-hidden="true" />
				</button>

				<a
					href={resolve('/')}
					class="inline-flex items-center gap-1.5 rounded-lg border border-[var(--garis-halus)] px-3 py-1.5 text-xs font-medium text-[var(--teks-sekunder)] hover:border-[var(--garis-tegas)] hover:text-[var(--teks-utama)]"
				>
					<ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
					<span class="hidden sm:inline">Halaman Utama</span>
				</a>

				<h1 class="truncate text-sm font-bold text-[var(--teks-utama)] sm:text-base">
					{DAFTAR_TAB.find((t) => t.id === tabAktif)?.label ?? 'Workspace'}
				</h1>
			</div>

			<div class="flex items-center gap-2">
				<span
					class="hidden items-center gap-1.5 rounded-lg border border-[var(--garis-halus)] bg-[var(--latar-sekunder)] px-2.5 py-1 text-[11px] font-medium text-[var(--aksen-cyan)] sm:inline-flex"
				>
					<Lock class="h-3 w-3" aria-hidden="true" />
					Mode Lokal Browser
				</span>

				<button
					type="button"
					onclick={() => stateAplikasi.ubahTema()}
					class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--garis-halus)] text-[var(--teks-sekunder)] hover:border-[var(--garis-tegas)] hover:text-[var(--teks-utama)]"
					aria-label={stateAplikasi.pengaturan.tema === 'gelap'
						? 'Aktifkan tema terang'
						: 'Aktifkan tema gelap'}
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
					class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--garis-halus)] text-[var(--teks-sekunder)] hover:border-[var(--garis-tegas)] hover:text-[var(--teks-utama)]"
					aria-label="Repositori GitHub Steganografi Online"
				>
					<IkonGithub kelas="h-4 w-4" />
				</a>
			</div>
		</header>

		<!-- Quick Tab Bar untuk Mobile/Tablet agar perpindahan fitur inti selalu 1 klik -->
		<div
			class="flex gap-1.5 overflow-x-auto border-b border-[var(--garis-halus)] bg-[var(--latar-sekunder)] px-4 py-2 lg:hidden"
		>
			{#each DAFTAR_TAB.slice(0, 5) as item (item.id)}
				<button
					type="button"
					onclick={() => pilihTab(item.id)}
					class={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
						tabAktif === item.id
							? 'bg-[var(--aksen-biru)] text-white'
							: 'border border-[var(--garis-halus)] text-[var(--teks-sekunder)]'
					}`}
				>
					{item.label}
				</button>
			{/each}
		</div>

		<main class="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
			{#if tabAktif === 'beranda'}
				<PanelBerandaDashboard onPindahTab={pilihTab} />
			{:else if tabAktif === 'encode'}
				<PanelEncode onHasilEncodeBaru={simpanHasilEncode} onPindahTab={pilihTab} />
			{:else if tabAktif === 'decode'}
				<PanelDecode {hasilEncodeTerakhir} />
			{:else if tabAktif === 'analisis'}
				<PanelAnalisis {hasilEncodeTerakhir} />
			{:else if tabAktif === 'deteksi'}
				<PanelDeteksi {hasilEncodeTerakhir} />
			{:else if tabAktif === 'riwayat'}
				<PanelRiwayat />
			{:else if tabAktif === 'dokumentasi'}
				<PanelDokumentasiRingkas />
			{:else if tabAktif === 'pengaturan'}
				<PanelPengaturan />
			{/if}
		</main>
	</div>
</div>
