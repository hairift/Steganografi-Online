<script lang="ts">
	interface Props {
		kelas?: string;
	}
	let { kelas = '' }: Props = $props();
</script>

<!-- Ilustrasi vector original bernuansa malam Cirebon dengan siluet Candi Bentar dan lapisan Mega Mendung -->
<svg
	viewBox="0 0 560 360"
	fill="none"
	aria-hidden="true"
	class={`pointer-events-none select-none ${kelas}`}
>
	<defs>
		<radialGradient id="cirebon-bulan-halo" cx="50%" cy="50%" r="50%">
			<stop offset="0%" stop-color="#BAE6FD" stop-opacity="0.95" />
			<stop offset="32%" stop-color="#38BDF8" stop-opacity="0.35" />
			<stop offset="100%" stop-color="#1D4ED8" stop-opacity="0" />
		</radialGradient>
		<linearGradient
			id="cirebon-awan-depan"
			x1="0"
			y1="220"
			x2="560"
			y2="350"
			gradientUnits="userSpaceOnUse"
		>
			<stop offset="0%" stop-color="#0C214D" />
			<stop offset="55%" stop-color="#143778" />
			<stop offset="100%" stop-color="#09183A" />
		</linearGradient>
		<linearGradient
			id="cirebon-awan-belakang"
			x1="0"
			y1="150"
			x2="560"
			y2="310"
			gradientUnits="userSpaceOnUse"
		>
			<stop offset="0%" stop-color="#091533" />
			<stop offset="100%" stop-color="#10295B" />
		</linearGradient>
		<linearGradient
			id="cirebon-candi"
			x1="360"
			y1="100"
			x2="360"
			y2="310"
			gradientUnits="userSpaceOnUse"
		>
			<stop offset="0%" stop-color="#173C82" />
			<stop offset="100%" stop-color="#07122B" />
		</linearGradient>
	</defs>

	<!-- Halo bulan malam -->
	<circle cx="360" cy="108" r="102" fill="url(#cirebon-bulan-halo)" />
	<circle cx="360" cy="108" r="42" fill="#E0F2FE" fill-opacity="0.92" />
	<circle cx="348" cy="96" r="9" fill="#BAE6FD" fill-opacity="0.55" />
	<circle cx="375" cy="118" r="6" fill="#BAE6FD" fill-opacity="0.45" />

	<!-- Lapis awan Mega Mendung belakang -->
	<path
		d="M0 245C28 214 68 206 102 222C118 190 156 178 192 194C212 166 254 166 280 192C312 178 348 192 364 220C398 202 442 212 464 242C496 226 534 234 560 256V360H0V245Z"
		fill="url(#cirebon-awan-belakang)"
		stroke="#2563EB"
		stroke-opacity="0.42"
		stroke-width="1.4"
	/>

	<!-- Siluet Gerbang Candi Bentar Cirebon -->
	<g>
		<!-- Sayap kiri gerbang -->
		<path
			d="M286 286L298 164L316 144L324 118L334 118L336 286H286Z"
			fill="url(#cirebon-candi)"
			stroke="#38BDF8"
			stroke-opacity="0.55"
			stroke-width="1.3"
		/>
		<!-- Sayap kanan gerbang -->
		<path
			d="M384 286L386 118L396 118L404 144L422 164L434 286H384Z"
			fill="url(#cirebon-candi)"
			stroke="#38BDF8"
			stroke-opacity="0.55"
			stroke-width="1.3"
		/>
		<!-- Undakan gerbang -->
		<rect
			x="272"
			y="286"
			width="176"
			height="14"
			rx="2"
			fill="#0B1B3E"
			stroke="#38BDF8"
			stroke-opacity="0.4"
		/>
		<rect
			x="256"
			y="300"
			width="208"
			height="16"
			rx="2"
			fill="#081330"
			stroke="#2563EB"
			stroke-opacity="0.4"
		/>
		<!-- Aksen cahaya bit steganografi pada gerbang -->
		<rect x="309" y="176" width="5" height="5" rx="1" fill="#38BDF8" fill-opacity="0.85" />
		<rect x="309" y="196" width="5" height="5" rx="1" fill="#06B6D4" fill-opacity="0.65" />
		<rect x="406" y="176" width="5" height="5" rx="1" fill="#38BDF8" fill-opacity="0.85" />
		<rect x="406" y="196" width="5" height="5" rx="1" fill="#06B6D4" fill-opacity="0.65" />
	</g>

	<!-- Lapis awan Mega Mendung depan dengan garis kontur khas bertingkat -->
	<path
		d="M0 302C34 268 82 268 112 292C136 254 188 248 220 278C250 260 288 268 308 296C344 276 388 286 408 314C440 282 496 276 534 302C544 298 553 296 560 298V360H0V302Z"
		fill="url(#cirebon-awan-depan)"
		stroke="#38BDF8"
		stroke-opacity="0.72"
		stroke-width="1.8"
	/>
	<path
		d="M16 328C46 298 92 300 120 322C146 290 194 288 222 314C254 296 290 304 310 328C344 310 386 316 408 338C440 310 492 306 532 328"
		stroke="#67E8F9"
		stroke-opacity="0.45"
		stroke-width="1.5"
		stroke-linecap="round"
	/>

	<!-- Node bit tersembunyi di langit -->
	<rect x="128" y="88" width="4" height="4" rx="1" fill="#38BDF8" fill-opacity="0.75" />
	<rect x="196" y="64" width="4" height="4" rx="1" fill="#67E8F9" fill-opacity="0.55" />
	<rect x="478" y="84" width="4" height="4" rx="1" fill="#38BDF8" fill-opacity="0.7" />
	<rect x="514" y="138" width="4" height="4" rx="1" fill="#2563EB" fill-opacity="0.85" />
</svg>
