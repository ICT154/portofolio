<script lang="ts">
	import type { ArchivedProject } from '#lib/config/site';

	type CategoryFilter = 'all' | ArchivedProject['category'];

	let { projects }: { projects: ArchivedProject[] } = $props();
	let activeCategory = $state<CategoryFilter>('all');

	const systemCount = $derived(
		projects.filter((project) => project.category === 'Operational System').length
	);
	const profileCount = $derived(
		projects.filter((project) => project.category === 'Company Profile').length
	);

	const filtered = $derived(
		activeCategory === 'all'
			? projects
			: projects.filter((project) => project.category === activeCategory)
	);

	const groupedByYear = $derived.by(() => {
		const groups: Record<number, ArchivedProject[]> = {};
		for (const project of filtered) {
			(groups[project.year] ??= []).push(project);
		}
		return Object.entries(groups)
			.map(([year, items]) => [Number(year), items] as const)
			.sort((a, b) => b[0] - a[0]);
	});
</script>

<div class="archive">
	<div class="filter-bar archive-filters" role="group" aria-label="Filter archived projects">
		<button
			type="button"
			class="filter-chip"
			aria-pressed={activeCategory === 'all'}
			onclick={() => (activeCategory = 'all')}
		>
			All ({projects.length})
		</button>
		<button
			type="button"
			class="filter-chip"
			aria-pressed={activeCategory === 'Operational System'}
			onclick={() => (activeCategory = 'Operational System')}
		>
			Operational systems ({systemCount})
		</button>
		<button
			type="button"
			class="filter-chip"
			aria-pressed={activeCategory === 'Company Profile'}
			onclick={() => (activeCategory = 'Company Profile')}
		>
			Company profiles ({profileCount})
		</button>
	</div>

	<div class="year-groups">
		{#each groupedByYear as [year, items] (year)}
			<div class="year-block">
				<h3 class="mono year-heading">{year}</h3>
				<ul class="archive-list">
					{#each items as item (item.year + item.title + item.client)}
						<li class="archive-row">
							<div class="archive-main">
								<p class="archive-title">{item.title}</p>
								<p class="archive-client">{item.client}</p>
								<p class="muted archive-summary">{item.summary}</p>
							</div>
							<span class="tag archive-domain">{item.domain}</span>
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
</div>

<style>
	.archive {
		display: grid;
		gap: 1.75rem;
	}

	.archive-filters {
		margin-top: 0;
	}

	.year-groups {
		display: grid;
		gap: 2rem;
	}

	.year-block {
		display: grid;
		grid-template-columns: 4.5rem minmax(0, 1fr);
		gap: 0.75rem 1.5rem;
		align-items: start;
		border-top: 1px solid var(--border);
		padding-top: 1.25rem;
	}

	.year-heading {
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--accent);
		padding-top: 0.15rem;
	}

	.archive-list {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.archive-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: start;
		gap: 0.75rem 1.5rem;
		padding-block: 0.95rem;
		border-bottom: 1px solid var(--border);
	}

	.archive-row:first-child {
		padding-top: 0;
	}

	.archive-row:last-child {
		border-bottom: 0;
		padding-bottom: 0;
	}

	.archive-main {
		display: grid;
		gap: 0.2rem;
	}

	.archive-title {
		font-family: var(--font-display);
		font-size: 1rem;
		font-weight: 600;
		color: var(--text);
		line-height: 1.25;
	}

	.archive-client {
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--muted);
	}

	.archive-summary {
		margin-top: 0.2rem;
		font-size: 0.875rem;
		max-width: 56ch;
	}

	.archive-domain {
		justify-self: end;
		margin-top: 0.1rem;
	}

	@media (max-width: 680px) {
		.year-block {
			grid-template-columns: 1fr;
			gap: 0.85rem;
		}

		.archive-row {
			grid-template-columns: 1fr;
			gap: 0.5rem;
		}

		.archive-domain {
			justify-self: start;
		}
	}
</style>
