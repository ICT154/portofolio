<script lang="ts">
	import { resolve } from '$app/paths';
	import ReadingProgress from '#lib/components/content/ReadingProgress.svelte';
	import TableOfContents from '#lib/components/content/TableOfContents.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import { getWritingComponent } from '#lib/content';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const Post = $derived(getWritingComponent(data.meta.slug));
	const date = $derived(
		new Date(data.meta.publishedAt).toLocaleDateString('en', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
			timeZone: 'UTC'
		})
	);
</script>

<Seo
	title={data.meta.title}
	description={data.meta.description}
	type="article"
	publishedTime={data.meta.publishedAt}
/>
<ReadingProgress />

<article class="section">
	<div class="container article-shell">
		<div class="article">
			<a class="back" href={resolve('/writing')}>All writing</a>

			<header class="head">
				<div class="meta muted">
					<time class="mono" datetime={data.meta.publishedAt}>{date}</time>
					{#if data.meta.readingMinutes}
						<span>{data.meta.readingMinutes} min read</span>
					{/if}
				</div>
				<h1>{data.meta.title}</h1>
				<p class="lede">{data.meta.description}</p>

				{#if data.meta.tags?.length}
					<ul class="tag-list" aria-label="Tags">
						{#each data.meta.tags as tag (tag)}
							<li class="tag">{tag}</li>
						{/each}
					</ul>
				{/if}
			</header>

			{#if Post}
				<div class="prose">
					<Post />
				</div>
			{:else}
				<p class="callout">The article body could not be loaded.</p>
			{/if}

			{#if data.prev || data.next}
				<nav class="pager" aria-label="More articles">
					{#if data.prev}
						<a href={resolve('/writing/[slug]', { slug: data.prev.slug })}>
							<span class="pager-label">Newer</span>
							<span class="pager-title">{data.prev.title}</span>
						</a>
					{/if}
					{#if data.next}
						<a class="next" href={resolve('/writing/[slug]', { slug: data.next.slug })}>
							<span class="pager-label">Older</span>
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
		max-width: 760px;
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
		font-size: clamp(2.1rem, 5vw, 3.5rem);
		letter-spacing: -0.045em;
	}

	.meta {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.85rem;
		font-size: 0.8125rem;
	}

	.prose {
		margin-top: 2rem;
	}

	@media (max-width: 1080px) {
		.article-shell {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
