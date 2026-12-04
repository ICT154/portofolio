<script lang="ts">
	import { resolve } from '$app/paths';
	import Seo from '#lib/components/seo/Seo.svelte';
	import WritingRow from '#lib/components/writing/WritingRow.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let activeTag = $state<string | null>(null);

	const tags = $derived.by(() => {
		const counts: Record<string, number> = {};
		for (const post of data.posts) {
			for (const tag of post.tags ?? []) {
				counts[tag] = (counts[tag] ?? 0) + 1;
			}
		}
		return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
	});

	const visiblePosts = $derived(
		activeTag ? data.posts.filter((post) => post.tags?.includes(activeTag!)) : data.posts
	);
</script>

<Seo
	title="Writing"
	description="Notes on API design, PostgreSQL performance, rate limiting, and production operations."
/>

<section class="section">
	<div class="container">
		<div class="head-row">
			<div>
				<h1>Notes from production</h1>
			</div>
			<a
				class="rss-link"
				href={resolve('/rss.xml')}
				data-sveltekit-reload
				data-sveltekit-preload-data="off"
			>
				RSS feed
			</a>
		</div>
		<p class="lede page-lede">
			Short essays about the decisions that are easy to get wrong: idempotency, indexes, rate
			limits, and the difference between a control and a safety net.
		</p>

		{#if tags.length > 0}
			<div class="filter-bar" role="group" aria-label="Filter articles by tag">
				<button
					type="button"
					class="filter-chip"
					aria-pressed={activeTag === null}
					onclick={() => (activeTag = null)}
				>
					All ({data.posts.length})
				</button>
				{#each tags as [tag, count] (tag)}
					<button
						type="button"
						class="filter-chip"
						aria-pressed={activeTag === tag}
						onclick={() => (activeTag = activeTag === tag ? null : tag)}
					>
						{tag} ({count})
					</button>
				{/each}
			</div>
		{/if}

		<div class="writing-list page-list">
			{#each visiblePosts as post (post.slug)}
				<WritingRow {post} />
			{/each}
		</div>
	</div>
</section>

<style>
	.head-row {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
	}

	h1 {
		font-size: clamp(2rem, 5vw, 3.4rem);
		letter-spacing: -0.04em;
	}

	.rss-link {
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--accent);
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, var(--accent) 45%, transparent);
		text-underline-offset: 0.25em;
	}

	.rss-link:hover {
		text-decoration-color: var(--accent);
	}

	.page-lede {
		margin-top: 1rem;
	}

	.page-list {
		margin-top: 2rem;
	}
</style>
