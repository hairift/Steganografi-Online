<script lang="ts">
	import { formatUkuranByte } from '#lib/utilities/format';
	import type { MetadataGambar } from '#lib/types';
	import { ImageUp, Sparkles, Upload } from '@lucide/svelte';

	interface Props {
		idInput: string;
		label: string;
		deskripsi?: string;
		sedangMemuat?: boolean;
		metadata?: MetadataGambar | null;
		previewUrl?: string | null;
		onPilihFile: (file: File) => void;
		onMuatContoh?: () => void;
		teksTombolContoh?: string;
	}

	let {
		idInput,
		label,
		deskripsi = 'Format didukung: PNG (disarankan), JPEG, WebP · Maksimal 15 MB (4096x4096 piksel)',
		sedangMemuat = false,
		metadata = null,
		previewUrl = null,
		onPilihFile,
		onMuatContoh,
		teksTombolContoh = 'Muat Gambar Contoh Cirebon'
	}: Props = $props();

	let sedangDiseret = $state(false);
	let inputFileRef: HTMLInputElement | undefined = $state();

	function tanganiInputFile(event: Event): void {
		const target = event.currentTarget as HTMLInputElement;
		const file = target.files?.[0];
		if (file) {
			onPilihFile(file);
		}
		target.value = '';
	}

	function tanganiDrop(event: DragEvent): void {
		event.preventDefault();
		sedangDiseret = false;
		if (sedangMemuat) return;
		const file = event.dataTransfer?.files?.[0];
		if (file) {
			onPilihFile(file);
		}
	}
</script>

<div class="space-y-2.5">
	<div class="flex flex-wrap items-center justify-between gap-2">
		<label for={idInput} class="text-sm font-semibold text-[var(--teks-utama)]">
			{label}
		</label>
		{#if onMuatContoh}
			<button
				type="button"
				onclick={onMuatContoh}
				disabled={sedangMemuat}
				class="inline-flex items-center gap-1.5 rounded-md border border-[var(--garis-halus)] px-2.5 py-1 text-xs font-medium text-[var(--aksen-cyan)] transition-colors hover:border-[var(--garis-tegas)] hover:bg-[var(--aksen-cyan-lembut)] disabled:opacity-50"
			>
				<Sparkles class="h-3.5 w-3.5" aria-hidden="true" />
				<span>{teksTombolContoh}</span>
			</button>
		{/if}
	</div>

	<div
		role="region"
		aria-label={label}
		ondragover={(event) => {
			event.preventDefault();
			sedangDiseret = true;
		}}
		ondragleave={() => (sedangDiseret = false)}
		ondrop={tanganiDrop}
		class={`relative rounded-xl border-2 border-dashed p-5 transition-colors ${
			sedangDiseret
				? 'border-[var(--aksen-cyan)] bg-[var(--aksen-cyan-lembut)]'
				: 'border-[var(--garis-halus)] bg-[var(--latar-input)] hover:border-[var(--garis-tegas)]'
		}`}
	>
		<input
			bind:this={inputFileRef}
			id={idInput}
			type="file"
			accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
			onchange={tanganiInputFile}
			disabled={sedangMemuat}
			class="sr-only"
		/>

		{#if metadata && previewUrl}
			<div class="flex flex-col gap-4 sm:flex-row sm:items-center">
				<img
					src={previewUrl}
					alt={`Preview gambar ${metadata.namaFile}`}
					width={metadata.lebar}
					height={metadata.tinggi}
					class="h-24 w-32 shrink-0 rounded-lg border border-[var(--garis-halus)] bg-[var(--latar-sekunder)] object-contain"
				/>
				<div class="min-w-0 flex-1 space-y-1">
					<p class="truncate text-sm font-semibold text-[var(--teks-utama)]">
						{metadata.namaFile}
					</p>
					<p class="text-xs text-[var(--teks-sekunder)]">
						{metadata.lebar} x {metadata.tinggi} px · {formatUkuranByte(metadata.ukuranByte)} ·
						{metadata.formatTerdeteksi.replace('image/', '').toUpperCase()}
					</p>
					<p class="text-xs text-[var(--aksen-cyan)]">
						Kapasitas bersih: {formatUkuranByte(metadata.kapasitasByteBersih)} ({metadata.kapasitasByteBersih.toLocaleString(
							'id-ID'
						)} byte)
					</p>
				</div>
				<button
					type="button"
					onclick={() => inputFileRef?.click()}
					disabled={sedangMemuat}
					class="tombol-sekunder inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium"
				>
					<Upload class="h-3.5 w-3.5" aria-hidden="true" />
					<span>Ganti Gambar</span>
				</button>
			</div>
		{:else}
			<div class="flex flex-col items-center justify-center py-4 text-center">
				<div
					class="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-kartu)] text-[var(--aksen-cyan)]"
				>
					<ImageUp class="h-5 w-5" aria-hidden="true" />
				</div>
				<p class="text-sm font-medium text-[var(--teks-utama)]">
					{sedangMemuat
						? 'Memvalidasi dan membaca piksel gambar...'
						: 'Tarik dan lepas gambar di sini'}
				</p>
				<p class="mt-1 text-xs text-[var(--teks-sekunder)]">{deskripsi}</p>
				<button
					type="button"
					onclick={() => inputFileRef?.click()}
					disabled={sedangMemuat}
					class="tombol-sekunder mt-3.5 inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
				>
					<Upload class="h-3.5 w-3.5" aria-hidden="true" />
					<span>Pilih File dari Perangkat</span>
				</button>
			</div>
		{/if}
	</div>
</div>
