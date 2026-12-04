<script lang="ts">
	import { resolve } from '$app/paths';
	import ReadingProgress from '#lib/components/content/ReadingProgress.svelte';
	import TableOfContents from '#lib/components/content/TableOfContents.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import { getProjectComponent } from '#lib/content';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const Project = $derived(getProjectComponent(data.meta.slug));
</script>

<Seo title={data.meta.title} description={data.meta.summary} type="article" />
<ReadingProgress />

<article class="section">
	<div class="container article-shell">
		<div class="article">
			<a class="back" href={resolve('/projects')}>All projects</a>

			<header class="head">
				<p class="section-meta">{data.meta.timeframe}, {data.meta.role}</p>
				<h1>{data.meta.title}</h1>
				<p class="lede">{data.meta.summary}</p>

				<ul class="tag-list" aria-label="Stack">
					{#each data.meta.stack as tech (tech)}
						<li class="tag">{tech}</li>
					{/each}
				</ul>

				{#if data.meta.repoUrl || data.meta.liveUrl}
					<div class="cluster links">
						{#if data.meta.repoUrl}
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
							<a href={data.meta.repoUrl} rel="noreferrer">Repository</a>
						{/if}
						{#if data.meta.liveUrl}
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
							<a href={data.meta.liveUrl} rel="noreferrer">Live system</a>
						{/if}
					</div>
				{/if}
			</header>

			{#if data.meta.metrics?.length}
				<dl class="metrics">
					{#each data.meta.metrics as metric (metric.label)}
						<div>
							<dt>{metric.label}</dt>
							<dd>{metric.value}</dd>
							{#if metric.note}
								<dd class="mono muted metric-note">{metric.note}</dd>
							{/if}
						</div>
					{/each}
				</dl>
			{/if}

			{#if Project}
				<div class="prose">
					<Project />
				</div>
			{:else}
				<p class="callout">The case study body could not be loaded.</p>
			{/if}

			{#if data.prev || data.next}
				<nav class="pager" aria-label="More case studies">
					{#if data.prev}
						<a href={resolve('/projects/[slug]', { slug: data.prev.slug })}>
							<span class="pager-label">Previous</span>
							<span class="pager-title">{data.prev.title}</span>
						</a>
					{/if}
					{#if data.next}
						<a class="next" href={resolve('/projects/[slug]', { slug: data.next.slug })}>
							<span class="pager-label">Next</span>
							<span class="pager-title">{data.next.title}</span>
						</a>
					{/if}
				</nav>
			{/if}
		</div>
		<TableOfContents headings={data.meta.headings} />
	</div>
</article>

<style>
	.article-shell {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 13.5rem;
		gap: 3rem;
		align-items: start;
	}

	.article {
		max-width: 800px;
	}

	.back {
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--accent);
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, var(--accent) 45%, transparent);
		text-underline-offset: 0.25em;
	}

	.head {
		display: grid;
		gap: 1rem;
		margin-top: 2rem;
		padding-bottom: 2rem;
		border-bottom: 1px solid var(--border);
	}

	.head h1 {
		max-width: 20ch;
		font-size: clamp(2.1rem, 5vw, 3.6rem);
		letter-spacing: -0.045em;
	}

	.links {
		margin-top: 0.25rem;
	}

	.links a {
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--accent);
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, var(--accent) 45%, transparent);
		text-underline-offset: 0.25em;
	}

	.metrics {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1px;
		margin: 2rem 0;
		padding: 0;
		border: 1px solid var(--border);
		background: var(--border);
	}

	.metrics > div {
		padding: 1rem;
		background: var(--surface);
	}

	.metrics dt {
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--muted);
	}

	.metrics dd {
		margin: 0.35rem 0 0;
		font-family: var(--font-display);
		font-size: 1.5rem;
		font-weight: 700;
		letter-spacing: -0.03em;
		color: var(--warning);
	}

	.metrics .metric-note {
		margin-top: 0.25rem;
		font-size: 0.6875rem;
		font-weight: 400;
		letter-spacing: 0;
	}

	.prose {
		margin-top: 2rem;
	}

	@media (max-width: 1080px) {
		.article-shell {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (max-width: 640px) {
		.metrics {
			grid-template-columns: 1fr;
		}
	}
</style>
