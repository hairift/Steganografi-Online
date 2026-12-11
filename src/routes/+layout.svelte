<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { stateAplikasi } from '#lib/state/aplikasiState.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	$effect(() => {
		stateAplikasi.inisialisasiDiBrowser();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
