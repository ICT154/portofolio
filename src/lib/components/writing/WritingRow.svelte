<script lang="ts">
	import { resolve } from '$app/paths';
	import type { WritingSummary } from '#lib/content';

	let { post }: { post: WritingSummary } = $props();

	const date = $derived(
		new Date(post.publishedAt).toLocaleDateString('en', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
			timeZone: 'UTC'
		})
	);
</script>

<a class="writing-row" href={resolve('/writing/[slug]', { slug: post.slug })}>
	<div class="meta-col">
		<time class="mono date" datetime={post.publishedAt}>{date}</time>
		{#if post.readingMinutes}
			<span class="reading">{post.readingMinutes} min read</span>
		{/if}
	</div>
	<div class="body">
		<h3>{post.title}</h3>
		<p class="muted">{post.description}</p>
		{#if post.tags?.length}
			<div class="row-tags" aria-label="Tags">
				{#each post.tags as tag (tag)}
					<span class="tag">{tag}</span>
				{/each}
			</div>
		{/if}
	</div>
</a>

<style>
	.writing-row {
		display: grid;
		grid-template-columns: 8.5rem minmax(0, 1fr);
		align-items: start;
		gap: 1.5rem;
		padding: 1.35rem 0.75rem;
		margin-inline: -0.75rem;
		border-bottom: 1px solid var(--border);
		border-radius: var(--radius);
		text-decoration: none;
		transition: background-color var(--dur-fast) var(--ease-out);
	}

	.writing-row:hover {
		background: var(--surface);
	}

	.writing-row:hover h3 {
		color: var(--accent);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.meta-col {
		display: grid;
		gap: 0.2rem;
		padding-top: 0.2rem;
	}

	.date,
	.reading {
		color: var(--muted);
		font-size: 0.75rem;
	}

	.body {
		display: grid;
		gap: 0.45rem;
	}

	h3 {
		font-size: 1.1rem;
	}

	.body p {
		font-size: 0.9375rem;
		max-width: 60ch;
	}

	.row-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-top: 0.2rem;
	}

	@media (max-width: 640px) {
		.writing-row {
			grid-template-columns: 1fr;
			gap: 0.5rem;
			padding-inline: 0.5rem;
			margin-inline: -0.5rem;
		}

		.meta-col {
			display: flex;
			align-items: center;
			gap: 0.75rem;
			padding-top: 0;
		}
	}
</style>
