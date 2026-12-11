<script lang="ts">
	import { asset } from '$app/paths';

	interface Props {
		kelas?: string;
	}
	let { kelas = '' }: Props = $props();
</script>

<!-- Komposisi visual Hero: Foto asli Candi Bajang Ratu (CC BY 2.0) dipadukan atmosfer malam biru & ornamen Batik Mega Mendung Cirebon berlapis -->
<div class={`relative overflow-hidden rounded-xl bg-[#050C1F] ${kelas}`}>
	<!-- Foto heritage nyata dengan pemetaan tonal malam biru -->
	<div class="relative aspect-[16/10] w-full overflow-hidden">
		<!-- Pendar cahaya bulan malam di belakang puncak gerbang -->
		<div
			aria-hidden="true"
			class="pointer-events-none absolute top-[8%] right-[22%] h-24 w-24 rounded-full sm:h-28 sm:w-28"
			style="background: radial-gradient(circle at 38% 35%, #f8fafc 0%, #dbeafe 55%, #93c5fd 100%); box-shadow: 0 0 56px 18px rgba(56, 189, 248, 0.35), 0 0 110px 36px rgba(37, 99, 235, 0.32);"
		></div>

		<img
			src={asset('images/latar-gapura-bajang-ratu.jpg')}
			alt="Gapura Candi Bajang Ratu berbalut suasana malam biru dan motif awan Mega Mendung Cirebon"
			width={960}
			height={1440}
			fetchpriority="high"
			class="relative z-10 h-full w-full scale-105 object-cover object-[50%_24%] opacity-80 mix-blend-luminosity brightness-[0.76] contrast-[1.3]"
		/>

		<!-- Gradasi warna midnight navy + electric blue -->
		<div
			class="pointer-events-none absolute inset-0 z-10"
			style="background: radial-gradient(circle at 60% 24%, rgba(56, 189, 248, 0.28) 0%, rgba(29, 78, 216, 0.35) 38%, rgba(6, 15, 38, 0.9) 82%); mix-blend-mode: color;"
		></div>
		<div
			class="pointer-events-none absolute inset-0 z-10"
			style="background: linear-gradient(110deg, rgba(5, 12, 31, 0.88) 0%, rgba(8, 22, 56, 0.42) 48%, rgba(11, 31, 78, 0.28) 100%), linear-gradient(180deg, rgba(5, 12, 31, 0.25) 0%, rgba(5, 12, 31, 0.1) 45%, rgba(5, 12, 31, 0.94) 100%);"
		></div>

		<!-- Ornamen SVG Batik Mega Mendung Cirebon berlapis konsentris dengan ujung ukelan spiral -->
		<svg
			viewBox="0 0 760 440"
			fill="none"
			preserveAspectRatio="xMidYMax slice"
			aria-hidden="true"
			class="pointer-events-none absolute inset-0 z-20 h-full w-full"
		>
			<defs>
				<linearGradient
					id="mm-lapis-gelap"
					x1="0"
					y1="220"
					x2="760"
					y2="440"
					gradientUnits="userSpaceOnUse"
				>
					<stop offset="0%" stop-color="#071536" />
					<stop offset="50%" stop-color="#0D265C" />
					<stop offset="100%" stop-color="#071330" />
				</linearGradient>
				<linearGradient
					id="mm-lapis-biru"
					x1="120"
					y1="260"
					x2="740"
					y2="440"
					gradientUnits="userSpaceOnUse"
				>
					<stop offset="0%" stop-color="#102E6E" />
					<stop offset="55%" stop-color="#1B4AA8" />
					<stop offset="100%" stop-color="#0C2152" />
				</linearGradient>
				<linearGradient
					id="mm-lapis-terang"
					x1="180"
					y1="300"
					x2="750"
					y2="440"
					gradientUnits="userSpaceOnUse"
				>
					<stop offset="0%" stop-color="#1D4ED8" />
					<stop offset="60%" stop-color="#2563EB" />
					<stop offset="100%" stop-color="#0E7490" />
				</linearGradient>
				<linearGradient
					id="mm-rim-cyan"
					x1="0"
					y1="240"
					x2="760"
					y2="430"
					gradientUnits="userSpaceOnUse"
				>
					<stop offset="0%" stop-color="#38BDF8" stop-opacity="0.5" />
					<stop offset="50%" stop-color="#60A5FA" stop-opacity="0.85" />
					<stop offset="100%" stop-color="#22D3EE" stop-opacity="0.9" />
				</linearGradient>
			</defs>

			<!-- Awan Mega Mendung pojok kanan atas (bingkai langit malam) -->
			<g opacity="0.72">
				<path
					d="M520 -10 C534 22 572 34 606 20 C622 48 662 56 694 38 C714 66 746 72 770 58 V-10 Z"
					fill="#081738"
					stroke="#2563EB"
					stroke-opacity="0.65"
					stroke-width="1.6"
				/>
				<path
					d="M554 -10 C566 14 596 22 622 12 C636 34 668 40 694 26 C710 46 738 52 764 42"
					stroke="#38BDF8"
					stroke-opacity="0.5"
					stroke-width="1.3"
					stroke-linecap="round"
				/>
			</g>

			<!-- Gugusan Mega Mendung kiri bawah (lapis belakang ke depan) -->
			<path
				d="M-20 330 C16 284 74 282 114 314 C138 272 198 266 236 300 C266 280 310 286 334 316 C358 312 384 326 394 352 V450 H-20 Z"
				fill="url(#mm-lapis-gelap)"
				stroke="#2563EB"
				stroke-opacity="0.7"
				stroke-width="1.8"
			/>
			<path
				d="M-10 352 C24 312 74 310 108 338 C132 300 186 294 220 324 C248 306 286 312 308 340 C330 336 352 348 362 372 V450 H-10 Z"
				fill="url(#mm-lapis-biru)"
				stroke="#38BDF8"
				stroke-opacity="0.65"
				stroke-width="1.5"
			/>
			<path
				d="M0 374 C32 338 76 336 106 360 C128 326 178 322 208 348 C234 332 268 338 286 362 C306 358 324 370 332 392 V450 H0 Z"
				fill="url(#mm-lapis-terang)"
				fill-opacity="0.5"
				stroke="#67E8F9"
				stroke-opacity="0.6"
				stroke-width="1.3"
			/>
			<!-- Ukelan spiral Mega Mendung kiri -->
			<path
				d="M104 348 C94 342 93 328 103 322 C113 316 126 324 124 336 C122 345 112 346 108 340"
				stroke="#67E8F9"
				stroke-opacity="0.8"
				stroke-width="1.6"
				stroke-linecap="round"
			/>
			<path
				d="M284 364 C294 358 295 344 285 338 C275 332 262 340 264 352 C266 360 276 361 280 356"
				stroke="#38BDF8"
				stroke-opacity="0.8"
				stroke-width="1.5"
				stroke-linecap="round"
			/>

			<!-- Gugusan Mega Mendung utama kanan bawah (menjulang seperti ombak awan bertingkat pada referensi) -->
			<path
				d="M350 450 C354 398 394 364 442 374 C462 326 518 302 568 324 C590 278 654 260 704 288 C726 258 760 256 782 278 V450 Z"
				fill="url(#mm-lapis-gelap)"
				stroke="url(#mm-rim-cyan)"
				stroke-width="2"
			/>
			<path
				d="M378 450 C384 406 418 378 460 386 C480 342 530 322 576 340 C596 298 654 282 698 308 C718 282 748 282 770 302 V450 Z"
				fill="url(#mm-lapis-biru)"
				stroke="#38BDF8"
				stroke-opacity="0.75"
				stroke-width="1.7"
			/>
			<path
				d="M408 450 C414 414 442 390 480 398 C498 358 544 340 584 356 C604 318 656 304 694 328 C712 306 738 306 760 324 V450 Z"
				fill="url(#mm-lapis-terang)"
				fill-opacity="0.58"
				stroke="#7DD3FC"
				stroke-opacity="0.8"
				stroke-width="1.4"
			/>
			<path
				d="M442 450 C448 422 470 404 502 410 C518 376 558 362 592 376 C610 342 656 330 688 350 C704 332 728 334 748 348"
				stroke="#BAE6FD"
				stroke-opacity="0.65"
				stroke-width="1.2"
				stroke-linecap="round"
			/>

			<!-- Detail ukelan spiral batik di puncak Mega Mendung kanan -->
			<path
				d="M454 396 C442 390 440 374 452 366 C464 358 479 368 476 382 C474 392 462 393 458 386"
				stroke="#7DD3FC"
				stroke-opacity="0.9"
				stroke-width="1.6"
				stroke-linecap="round"
			/>
			<path
				d="M578 352 C568 342 572 324 586 320 C600 316 610 330 603 342 C598 350 587 348 585 341"
				stroke="#67E8F9"
				stroke-opacity="0.9"
				stroke-width="1.6"
				stroke-linecap="round"
			/>
			<path
				d="M694 328 C706 320 712 304 700 294 C688 284 672 294 676 308 C679 318 690 318 693 311"
				stroke="#7DD3FC"
				stroke-opacity="0.9"
				stroke-width="1.6"
				stroke-linecap="round"
			/>
		</svg>
	</div>
</div>
