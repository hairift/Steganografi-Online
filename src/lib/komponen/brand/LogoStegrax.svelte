<script lang="ts">
	interface Props {
		varian?: 'horizontal' | 'ikon';
		ukuranIkon?: number;
		tampilkanTagline?: boolean;
	}

	let { varian = 'horizontal', ukuranIkon = 38, tampilkanTagline = true }: Props = $props();
</script>

<span class="inline-flex items-center gap-3 select-none">
	<svg
		width={ukuranIkon}
		height={ukuranIkon}
		viewBox="0 0 64 64"
		fill="none"
		aria-hidden="true"
		class="shrink-0"
	>
		<defs>
			<linearGradient
				id="stegrax-shield-grad"
				x1="8"
				y1="6"
				x2="56"
				y2="58"
				gradientUnits="userSpaceOnUse"
			>
				<stop offset="0%" stop-color="#38BDF8" />
				<stop offset="55%" stop-color="#2563EB" />
				<stop offset="100%" stop-color="#06B6D4" />
			</linearGradient>
			<linearGradient
				id="stegrax-cloud-grad"
				x1="16"
				y1="22"
				x2="48"
				y2="46"
				gradientUnits="userSpaceOnUse"
			>
				<stop offset="0%" stop-color="#67E8F9" />
				<stop offset="100%" stop-color="#3B82F6" />
			</linearGradient>
		</defs>
		<path
			d="M32 4L55 15.5V35.5C55 47.2 44.9 56.1 32 60C19.1 56.1 9 47.2 9 35.5V15.5L32 4Z"
			fill="#081022"
			stroke="url(#stegrax-shield-grad)"
			stroke-width="2.6"
			stroke-linejoin="round"
		/>
		<path
			d="M32 9.5L50 18.5V35C50 44.1 42.1 51.1 32 54.4C21.9 51.1 14 44.1 14 35V18.5L32 9.5Z"
			fill="#0D1933"
			stroke="#1E3A8A"
			stroke-width="1"
			stroke-linejoin="round"
		/>
		<path
			d="M17.5 39C17.5 34.3 21.1 30.6 25.6 30.6C27.2 26.8 30.9 24.4 35.1 24.8C39.2 25.2 42.4 28.4 42.9 32.4C45.3 33.2 47 35.5 47 38.2C47 41.6 44.2 44.2 40.7 44.2H22.8C19.8 44.2 17.5 41.9 17.5 39Z"
			stroke="url(#stegrax-cloud-grad)"
			stroke-width="2.4"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M22.5 39.2C22.5 36.8 24.4 34.9 26.8 34.9C27.8 32.1 30.5 30.2 33.6 30.4C36.6 30.6 39 32.8 39.4 35.7C41 36.2 42 37.6 42 39.2"
			stroke="#38BDF8"
			stroke-width="2"
			stroke-linecap="round"
		/>
		<rect x="24" y="18" width="3.5" height="3.5" rx="0.7" fill="#38BDF8" />
		<rect
			x="30.25"
			y="16"
			width="3.5"
			height="3.5"
			rx="0.7"
			fill="#1D4ED8"
			stroke="#38BDF8"
			stroke-width="0.9"
		/>
		<rect x="36.5" y="18" width="3.5" height="3.5" rx="0.7" fill="#06B6D4" />
		<rect x="30.25" y="37" width="3.5" height="3.5" rx="0.7" fill="#67E8F9" />
	</svg>

	{#if varian === 'horizontal'}
		<span class="flex flex-col leading-tight">
			<span class="text-lg font-bold tracking-tight text-[var(--teks-utama)]">
				Stegra<span class="text-[var(--aksen-cyan)]">X</span>
			</span>
			{#if tampilkanTagline}
				<span class="text-[11px] font-medium text-[var(--teks-sekunder)]">
					Hide. Secure. Protect.
				</span>
			{/if}
		</span>
	{/if}
</span>
