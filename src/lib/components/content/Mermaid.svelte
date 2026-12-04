<script lang="ts">
	import { onMount } from 'svelte';

	let { chart, caption }: { chart: string; caption?: string } = $props();

	let container = $state<HTMLElement>();
	let svgHtml = $state('');
	let failed = $state(false);
	let rendered = $state(false);

	function themeVariables(theme: 'light' | 'dark') {
		if (theme === 'dark') {
			return {
				background: 'transparent',
				primaryColor: '#18181b',
				primaryTextColor: '#fafafa',
				primaryBorderColor: '#3f3f46',
				lineColor: '#a1a1aa',
				secondaryColor: '#111113',
				tertiaryColor: '#09090b',
				textColor: '#fafafa',
				mainBkg: '#18181b',
				nodeBorder: '#3f3f46',
				clusterBkg: '#111113',
				actorBkg: '#18181b',
				actorBorder: '#3f3f46',
				actorTextColor: '#fafafa',
				signalColor: '#a1a1aa',
				signalTextColor: '#fafafa',
				labelBoxBkgColor: '#111113',
				labelTextColor: '#fafafa',
				fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
				fontSize: '14px'
			};
		}

		return {
			background: 'transparent',
			primaryColor: '#f4f4f5',
			primaryTextColor: '#111113',
			primaryBorderColor: '#d4d4d8',
			lineColor: '#52525b',
			secondaryColor: '#ffffff',
			tertiaryColor: '#fafafa',
			textColor: '#111113',
			mainBkg: '#f4f4f5',
			nodeBorder: '#d4d4d8',
			clusterBkg: '#fafafa',
			actorBkg: '#f4f4f5',
			actorBorder: '#d4d4d8',
			actorTextColor: '#111113',
			signalColor: '#52525b',
			signalTextColor: '#111113',
			labelBoxBkgColor: '#ffffff',
			labelTextColor: '#111113',
			fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
			fontSize: '14px'
		};
	}

	onMount(() => {
		const root = container;
		if (!root) return;

		let active = true;
		let visible = false;
		let renderCounter = 0;

		function currentTheme(): 'light' | 'dark' {
			return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
		}

		async function renderDiagram() {
			if (!active) return;
			const seq = ++renderCounter;

			try {
				const mermaid = (await import('mermaid')).default;
				mermaid.initialize({
					startOnLoad: false,
					securityLevel: 'strict',
					theme: 'base',
					themeVariables: themeVariables(currentTheme())
				});

				const id = `diagram-${crypto.randomUUID()}`;
				const { svg } = await mermaid.render(id, chart);
				if (!active || seq !== renderCounter) return;

				svgHtml = svg;
				failed = false;
				rendered = true;
			} catch {
				if (!active || seq !== renderCounter) return;
				failed = true;
			}
		}

		const intersection = new IntersectionObserver(
			([entry]) => {
				if (!entry?.isIntersecting) return;
				visible = true;
				intersection.disconnect();
				void renderDiagram();
			},
			{ rootMargin: '240px' }
		);
		intersection.observe(root);

		const themeObserver = new MutationObserver(() => {
			if (visible) {
				void renderDiagram();
			}
		});
		themeObserver.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['data-theme']
		});

		return () => {
			active = false;
			intersection.disconnect();
			themeObserver.disconnect();
		};
	});
</script>

<figure class="diagram" bind:this={container}>
	<div class="canvas">
		{#if rendered}
			<div class="svg-host" role="img" aria-label={caption ?? 'Architecture diagram'}>
				<!-- eslint-disable-next-line svelte/no-at-html-tags -->
				{@html svgHtml}
			</div>
		{:else}
			<pre class="fallback">{chart}</pre>
		{/if}
	</div>
	{#if caption}
		<figcaption>{caption}</figcaption>
	{/if}
	{#if failed}
		<p class="note">Diagram renderer unavailable. The source is shown above.</p>
	{/if}
	<noscript>
		<pre class="fallback">{chart}</pre>
	</noscript>
</figure>

<style>
	.diagram {
		margin: 2rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		background: var(--surface);
		overflow-x: auto;
	}

	.canvas {
		display: flex;
		justify-content: center;
		min-height: 4rem;
	}

	.svg-host {
		display: flex;
		justify-content: center;
		width: 100%;
	}

	.svg-host :global(svg) {
		max-width: 100%;
		height: auto;
	}

	.fallback {
		width: 100%;
		margin: 0;
		white-space: pre-wrap;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		line-height: 1.6;
		color: var(--muted);
	}

	figcaption {
		margin-top: 0.75rem;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--muted);
		text-align: center;
	}

	.note {
		margin: 0.75rem 0 0;
		font-size: 0.75rem;
		color: var(--muted);
		text-align: center;
	}
</style>
