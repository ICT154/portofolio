<script lang="ts">
	import ProjectArchive from '#lib/components/projects/ProjectArchive.svelte';
	import ProjectCard from '#lib/components/projects/ProjectCard.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import { archivedProjects } from '#lib/config/site';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let activeStack = $state<string | null>(null);

	const stackTags = $derived.by(() => {
		const counts: Record<string, number> = {};
		for (const project of data.projects) {
			for (const tech of project.stack) {
				counts[tech] = (counts[tech] ?? 0) + 1;
			}
		}
		return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
	});

	const visibleProjects = $derived(
		activeStack
			? data.projects.filter((project) => project.stack.includes(activeStack!))
			: data.projects
	);
</script>

<Seo
	title="Projects"
	description="Backend case studies covering self-hosted server tooling, core ERP modules, decoupled retail APIs, and multi-session messaging services."
/>

<section class="section">
	<div class="container">
		<h1>Backend work with the reasoning attached</h1>
		<p class="lede page-lede">
			Each case study covers the constraint, the architecture, the decision, and what I would change
			next — across enterprise ERP systems, decoupled REST APIs, and self-hosted Linux tooling.
		</p>

		{#if stackTags.length > 0}
			<div class="filter-bar" role="group" aria-label="Filter projects by technology">
				<button
					type="button"
					class="filter-chip"
					aria-pressed={activeStack === null}
					onclick={() => (activeStack = null)}
				>
					All ({data.projects.length})
				</button>
				{#each stackTags as [tech, count] (tech)}
					<button
						type="button"
						class="filter-chip"
						aria-pressed={activeStack === tech}
						onclick={() => (activeStack = activeStack === tech ? null : tech)}
					>
						{tech} ({count})
					</button>
				{/each}
			</div>
		{/if}

		<div class="project-grid page-grid">
			{#each visibleProjects as project, index (project.slug)}
				<ProjectCard {project} featured={activeStack === null && index === 0} />
			{/each}
		</div>
	</div>
</section>

<section id="archive" class="section">
	<div class="container rail-layout">
		<div class="rail-head">
			<h2>Client project archive (2021–2023)</h2>
			<p>
				Production systems and institutional portals delivered during my tenure at PT Lintas
				Teknologi Madani. Organization names are anonymized to respect client confidentiality.
			</p>
		</div>

		<ProjectArchive projects={archivedProjects} />
	</div>
</section>

<style>
	h1 {
		max-width: 20ch;
		font-size: clamp(2rem, 5vw, 3.4rem);
		letter-spacing: -0.04em;
	}

	.page-lede {
		margin-top: 1rem;
	}

	.page-grid {
		margin-top: 2rem;
	}
</style>
