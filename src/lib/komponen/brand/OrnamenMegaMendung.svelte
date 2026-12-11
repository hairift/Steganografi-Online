<script lang="ts">
	interface Props {
		posisi?: 'pembatas' | 'sudut' | 'kosong';
		kelas?: string;
	}

	let { posisi = 'pembatas', kelas = '' }: Props = $props();
</script>

{#if posisi === 'pembatas'}
	<div class={`w-full overflow-hidden py-3 ${kelas}`} aria-hidden="true">
		<svg
			viewBox="0 0 1200 64"
			fill="none"
			preserveAspectRatio="none"
			class="h-10 w-full opacity-45"
		>
			<path
				d="M0 44C60 44 82 22 140 22C184 22 204 42 250 42C298 42 328 16 392 16C448 16 472 44 532 44C588 44 616 20 676 20C732 20 758 44 818 44C874 44 902 18 964 18C1022 18 1052 44 1112 44C1152 44 1176 32 1200 28"
				stroke="var(--aksen-cyan)"
				stroke-opacity="0.45"
				stroke-width="1.6"
				stroke-linecap="round"
			/>
			<path
				d="M0 54C75 54 102 34 166 34C224 34 252 54 316 54C378 54 410 30 478 30C538 30 568 54 634 54C696 54 724 32 790 32C854 32 886 54 948 54C1010 54 1042 30 1104 30C1148 30 1176 42 1200 46"
				stroke="var(--aksen-biru)"
				stroke-opacity="0.45"
				stroke-width="1.4"
				stroke-linecap="round"
			/>
		</svg>
	</div>
{:else if posisi === 'kosong'}
	<svg viewBox="0 0 160 88" fill="none" aria-hidden="true" class={`h-20 w-36 opacity-80 ${kelas}`}>
		<path
			d="M22 62C22 50.5 31 41.2 42.4 41.2C46.5 31.8 55.8 25.8 66.4 26.8C76.7 27.7 84.8 35.6 86 45.7C92 47.6 96.4 53.3 96.4 60.1C96.4 68.5 89.4 75 80.7 75H35.3C27.8 75 22 69.2 22 62Z"
			stroke="var(--aksen-cyan)"
			stroke-opacity="0.65"
			stroke-width="2"
		/>
		<path
			d="M36 62.5C36 56.4 40.9 51.5 47 51.5C49.5 44.5 56.2 39.8 63.9 40.3C71.4 40.8 77.4 46.4 78.4 53.8C82.4 55 85 58.6 85 62.5"
			stroke="var(--aksen-biru)"
			stroke-opacity="0.7"
			stroke-width="1.8"
			stroke-linecap="round"
		/>
		<path
			d="M98 48C102 42.4 109.5 39.2 116.8 40.8C123.5 42.2 128.4 47.4 129.4 54C133.5 55.4 136.5 59.3 136.5 64C136.5 69.8 131.6 74.5 125.6 74.5H100"
			stroke="var(--aksen-cyan)"
			stroke-opacity="0.4"
			stroke-width="1.6"
			stroke-linecap="round"
		/>
		<rect
			x="64"
			y="13"
			width="6"
			height="6"
			rx="1.2"
			fill="var(--aksen-cyan)"
			fill-opacity="0.75"
		/>
		<rect
			x="76"
			y="10"
			width="6"
			height="6"
			rx="1.2"
			fill="var(--aksen-biru)"
			fill-opacity="0.75"
		/>
		<rect
			x="88"
			y="13"
			width="6"
			height="6"
			rx="1.2"
			fill="var(--aksen-cyan)"
			fill-opacity="0.55"
		/>
	</svg>
{:else}
	<svg
		viewBox="0 0 360 180"
		fill="none"
		aria-hidden="true"
		class={`pointer-events-none select-none ${kelas}`}
	>
		<path
			d="M28 152C28 124 50 102 78 102C88 78 111 63 137 66C162 68 182 88 185 113C200 118 211 132 211 148C211 168 194 180 172 180H62C42 180 28 168 28 152Z"
			stroke="var(--aksen-cyan)"
			stroke-opacity="0.22"
			stroke-width="2"
		/>
		<path
			d="M170 158C170 138 186 122 206 122C214 104 232 93 252 95C271 97 286 112 288 131C300 135 308 146 308 159C308 172 296 180 280 180H192"
			stroke="var(--aksen-biru)"
			stroke-opacity="0.28"
			stroke-width="2"
		/>
	</svg>
{/if}
