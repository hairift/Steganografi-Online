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
			viewBox="0 0 1200 72"
			fill="none"
			preserveAspectRatio="none"
			class="h-12 w-full opacity-65"
		>
			<!-- Lapis luar Mega Mendung dengan ujung ikalan khas Cirebon -->
			<path
				d="M0 54 C38 54 58 28 98 28 C126 28 134 48 164 46 C194 44 214 14 268 14 C318 14 334 46 376 46 C408 46 420 26 456 26 C496 26 518 52 568 52 C618 52 638 16 694 16 C746 16 764 46 808 46 C842 46 856 24 894 24 C934 24 956 50 1006 50 C1054 50 1076 18 1128 18 C1164 18 1182 38 1200 42"
				stroke="var(--aksen-cyan)"
				stroke-opacity="0.45"
				stroke-width="1.5"
				stroke-linecap="round"
			/>
			<!-- Lapis konsentris kedua mengikuti kontur -->
			<path
				d="M0 62 C44 62 64 36 102 36 C126 36 138 54 168 52 C202 50 220 22 268 22 C312 22 332 54 378 54 C412 54 426 34 458 34 C494 34 516 60 568 60 C620 60 640 24 694 24 C742 24 764 54 810 54 C846 54 862 32 896 32 C932 32 954 58 1006 58 C1056 58 1080 26 1128 26 C1160 26 1180 46 1200 50"
				stroke="var(--aksen-biru)"
				stroke-opacity="0.55"
				stroke-width="1.3"
				stroke-linecap="round"
			/>
			<!-- Ikalan spiral kecil pada puncak awan -->
			<path
				d="M254 29 C264 25 276 28 278 36 C280 43 272 47 266 44 C261 41 263 35 268 35"
				stroke="var(--aksen-cyan)"
				stroke-opacity="0.5"
				stroke-width="1.2"
				stroke-linecap="round"
			/>
			<path
				d="M680 31 C690 27 702 30 704 38 C706 45 698 49 692 46 C687 43 689 37 694 37"
				stroke="var(--aksen-cyan)"
				stroke-opacity="0.5"
				stroke-width="1.2"
				stroke-linecap="round"
			/>
		</svg>
	</div>
{:else if posisi === 'kosong'}
	<svg viewBox="0 0 220 110" fill="none" aria-hidden="true" class={`h-24 w-48 opacity-90 ${kelas}`}>
		<!-- Lapis 1 (luar) Mega Mendung dengan spiral ukelan kiri dan kanan -->
		<path
			d="M46 82 C26 82 14 68 18 52 C21 40 34 35 45 41 C49 26 65 18 82 22 C93 12 114 10 128 20 C145 14 166 22 172 39 C186 36 200 44 202 58 C204 72 191 82 174 82 Z"
			fill="#0B1E47"
			fill-opacity="0.45"
			stroke="var(--aksen-cyan)"
			stroke-opacity="0.7"
			stroke-width="1.7"
			stroke-linejoin="round"
		/>
		<!-- Lapis 2 (konsentris tengah) -->
		<path
			d="M52 77 C36 77 27 66 30 55 C33 46 43 43 51 48 C56 35 69 29 83 32 C94 23 113 21 126 30 C141 25 159 32 164 46 C175 44 186 50 187 61 C188 71 178 77 165 77 Z"
			fill="#133475"
			fill-opacity="0.45"
			stroke="#3B82F6"
			stroke-opacity="0.8"
			stroke-width="1.4"
			stroke-linejoin="round"
		/>
		<!-- Lapis 3 (dalam) -->
		<path
			d="M62 72 C51 72 44 64 47 56 C49 50 57 48 63 52 C68 42 78 38 89 40 C98 34 112 33 122 39 C134 36 147 41 151 52 C159 51 166 55 167 62 C168 68 161 72 152 72 Z"
			fill="#1E4FB0"
			fill-opacity="0.4"
			stroke="#7DD3FC"
			stroke-opacity="0.65"
			stroke-width="1.2"
		/>
		<!-- Ikalan spiral kiri dan kanan khas batik Cirebon -->
		<path
			d="M37 64 C32 61 32 54 37 51 C42 48 48 52 47 58 C46 62 41 63 39 59"
			stroke="var(--aksen-cyan)"
			stroke-opacity="0.85"
			stroke-width="1.4"
			stroke-linecap="round"
		/>
		<path
			d="M179 64 C184 61 184 54 179 51 C174 48 168 52 169 58 C170 62 175 63 177 59"
			stroke="var(--aksen-cyan)"
			stroke-opacity="0.85"
			stroke-width="1.4"
			stroke-linecap="round"
		/>
	</svg>
{:else}
	<!-- Ornamen sudut bertumpuk khas Batik Mega Mendung Cirebon -->
	<svg
		viewBox="0 0 420 220"
		fill="none"
		aria-hidden="true"
		class={`pointer-events-none select-none ${kelas}`}
	>
		<!-- Awan belakang -->
		<path
			d="M18 220 C12 184 36 154 70 156 C82 124 118 106 154 118 C176 92 222 92 246 118 C276 106 314 118 326 148 C356 142 388 162 392 192 C394 205 388 214 380 220 Z"
			fill="#0A1A3E"
			fill-opacity="0.72"
			stroke="#1D4ED8"
			stroke-opacity="0.5"
			stroke-width="1.6"
		/>
		<!-- Garis kontur bertingkat awan belakang -->
		<path
			d="M36 220 C32 192 52 168 80 170 C92 142 122 126 154 136 C176 114 218 114 240 136 C268 126 300 136 312 162 C338 158 364 174 368 198"
			stroke="#38BDF8"
			stroke-opacity="0.35"
			stroke-width="1.3"
			stroke-linecap="round"
		/>
		<!-- Awan depan sudut dengan ikalan spiral -->
		<path
			d="M92 220 C88 192 108 172 134 176 C148 152 180 142 208 154 C228 134 268 134 290 156 C318 148 348 162 356 188 C374 186 392 198 394 220 Z"
			fill="#0E2558"
			fill-opacity="0.82"
			stroke="#38BDF8"
			stroke-opacity="0.55"
			stroke-width="1.6"
		/>
		<path
			d="M114 220 C112 198 128 184 148 187 C162 167 188 160 212 170 C230 152 264 152 282 170 C306 164 330 176 336 198"
			stroke="#60A5FA"
			stroke-opacity="0.45"
			stroke-width="1.3"
			stroke-linecap="round"
		/>
		<path
			d="M126 196 C118 192 117 182 124 177 C131 172 140 177 139 185 C138 191 131 193 128 188"
			stroke="#38BDF8"
			stroke-opacity="0.65"
			stroke-width="1.4"
			stroke-linecap="round"
		/>
		<path
			d="M342 196 C350 192 351 182 344 177 C337 172 328 177 329 185 C330 191 337 193 340 188"
			stroke="#38BDF8"
			stroke-opacity="0.65"
			stroke-width="1.4"
			stroke-linecap="round"
		/>
	</svg>
{/if}
