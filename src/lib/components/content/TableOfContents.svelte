<script lang="ts">
	import { onMount } from 'svelte';
	import type { TocHeading } from '#lib/content/types';

	let { headings }: { headings: TocHeading[] } = $props();

	let activeId = $state('');

	onMount(() => {
		if (!headings.length) return;
		activeId = headings[0].id;

		const elements = headings
			.map((heading) => document.getElementById(heading.id))
			.filter((el): el is HTMLElement => Boolean(el));

		if (!elements.length) return;

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						activeId = entry.target.id;
					}
				}
			},
			{
				rootMargin: '-96px 0px -68% 0px',
				threshold: 0
			}
		);

		for (const el of elements) observer.observe(el);
		return () => observer.disconnect();
	});
</script>

{#if headings.length > 1}
	<aside class="toc" aria-label="On this page">
		<p class="toc-title mono">On this page</p>
		<ol>
			{#each headings as heading (heading.id)}
				<li class:nested={heading.depth > 2}>
					<a
						href="#{heading.id}"
						aria-current={activeId === heading.id ? 'location' : undefined}
						onclick={() => (activeId = heading.id)}
					>
						{heading.text}
					</a>
				</li>
			{/each}
		</ol>
	</aside>
{/if}

<style>
	.toc {
		position: sticky;
		top: 6rem;
		align-self: start;
		border-left: 1px solid var(--border);
		padding-left: 1rem;
	}

	.toc-title {
		font-size: 0.6875rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--muted);
	}

	ol {
		display: grid;
		gap: 0.45rem;
		margin: 0.85rem 0 0;
		padding: 0;
		list-style: none;
	}

	li.nested {
		padding-left: 0.75rem;
	}

	a {
		display: block;
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--muted);
		text-decoration: none;
		transition: color var(--dur-fast) var(--ease-out);
	}

	a:hover {
		color: var(--text);
	}

	a[aria-current='location'] {
		color: var(--accent);
		font-weight: 500;
	}

	@media (max-width: 1080px) {
		.toc {
			display: none;
		}
	}
</style>
