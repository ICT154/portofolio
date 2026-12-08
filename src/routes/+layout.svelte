<script lang="ts">
	import '@fontsource/archivo/600.css';
	import '@fontsource/archivo/700.css';
	import '@fontsource/ibm-plex-sans/400.css';
	import '@fontsource/ibm-plex-sans/500.css';
	import '@fontsource/ibm-plex-sans/600.css';
	import '@fontsource/ibm-plex-sans/700.css';
	import '@fontsource/ibm-plex-mono/400.css';
	import '@fontsource/ibm-plex-mono/500.css';
	import '@fontsource/ibm-plex-mono/600.css';
	import { onNavigate } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import favicon from '#lib/assets/favicon.svg';
	import '../app.css';
	import SiteFooter from '#lib/components/layout/SiteFooter.svelte';
	import SiteHeader from '#lib/components/layout/SiteHeader.svelte';
	import TelemetryBackground from '#lib/components/layout/TelemetryBackground.svelte';
	import { initMotion } from '#lib/stores/motion.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const isReadingRoute = $derived(/^\/(projects|writing)\/.+/.test(page.url.pathname));

	$effect(() => {
		return initMotion();
	});

	onNavigate((navigation) => {
		if (!document.startViewTransition) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		if (navigation.from?.url.pathname === navigation.to?.url.pathname) return;

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<TelemetryBackground quiet={isReadingRoute} />
{#if navigating.to}
	<div class="nav-progress" aria-hidden="true"></div>
{/if}
<a class="skip-link" href="#main-content">Skip to content</a>
<SiteHeader />
<main id="main-content">
	{@render children()}
</main>
<SiteFooter />
