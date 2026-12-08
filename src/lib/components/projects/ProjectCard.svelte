<script lang="ts">
	import { resolve } from '$app/paths';
	import type { ProjectSummary } from '#lib/content';

	type Props = {
		project: ProjectSummary;
		featured?: boolean;
	};

	let { project, featured = false }: Props = $props();

	const visibleStack = $derived(project.stack.slice(0, 5));
	const extraCount = $derived(Math.max(0, project.stack.length - visibleStack.length));
	const highlight = $derived(project.metrics?.[0]);
</script>

<article class="project-entry" class:featured>
	<div class="entry-meta">
		<span class="timeframe">{project.timeframe}</span>
		<span class="role muted">{project.role}</span>
		{#if highlight}
			<div class="metric-callout">
				<strong class="metric-value">{highlight.value}</strong>
				<span class="metric-label muted">{highlight.label}</span>
			</div>
		{/if}
	</div>

	<div class="entry-main">
		<h3>
			<a href={resolve('/projects/[slug]', { slug: project.slug })}>
				{project.title}
			</a>
		</h3>
		<p class="summary muted">{project.summary}</p>

		<ul class="tag-list" aria-label="Stack">
			{#each visibleStack as tech (tech)}
				<li class="tag">{tech}</li>
			{/each}
			{#if extraCount > 0}
				<li class="tag">+{extraCount}</li>
			{/if}
		</ul>
	</div>
</article>

<style>
	.project-entry {
		position: relative;
		display: grid;
		grid-template-columns: minmax(10.5rem, 13rem) minmax(0, 1fr);
		gap: 1rem 2rem;
		padding: 1.5rem 0.75rem;
		margin-inline: -0.75rem;
		border-bottom: 1px solid var(--border);
		border-radius: var(--radius);
		transition: background-color var(--dur-fast) var(--ease-out);
	}

	.project-entry.featured {
		padding: 1.75rem 1.25rem;
		margin-inline: 0;
		margin-bottom: 0.25rem;
		border: 1px solid var(--border);
		border-left: 3px solid var(--accent);
		background: var(--surface-glass);
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
		box-shadow: inset 0 1px 0 var(--surface-highlight);
	}

	.project-entry:hover {
		background: var(--surface-glass);
	}

	.project-entry.featured:hover {
		border-color: var(--border-strong);
		border-left-color: var(--accent);
	}

	.entry-meta {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding-top: 0.2rem;
		font-size: 0.8125rem;
	}

	.timeframe {
		font-weight: 600;
		color: var(--text);
	}

	.metric-callout {
		display: grid;
		gap: 0.1rem;
		margin-top: 0.75rem;
		padding-top: 0.75rem;
		border-top: 1px solid var(--border);
	}

	.metric-value {
		font-family: var(--font-display);
		font-size: 1.05rem;
		font-weight: 700;
		color: var(--warning);
		letter-spacing: -0.02em;
	}

	.metric-label {
		font-size: 0.75rem;
		line-height: 1.35;
	}

	.entry-main {
		display: grid;
		gap: 0.65rem;
		align-content: start;
	}

	.project-entry h3 {
		font-size: clamp(1.2rem, 2vw, 1.4rem);
	}

	.project-entry.featured h3 {
		font-size: clamp(1.35rem, 2.4vw, 1.65rem);
	}

	.project-entry h3 a {
		text-decoration: none;
	}

	.project-entry h3 a::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.project-entry:hover h3 a {
		color: var(--accent);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.summary {
		font-size: 0.9375rem;
		max-width: 58ch;
	}

	@media (max-width: 680px) {
		.project-entry {
			grid-template-columns: 1fr;
			gap: 0.75rem;
			padding-inline: 0.5rem;
			margin-inline: -0.5rem;
		}

		.project-entry.featured {
			padding: 1.25rem;
			margin-inline: 0;
		}

		.metric-callout {
			margin-top: 0.4rem;
			padding-top: 0.5rem;
		}
	}
</style>
