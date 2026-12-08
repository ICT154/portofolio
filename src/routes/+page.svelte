<script lang="ts">
	import { resolve } from '$app/paths';
	import { site, securityPractices, sourceUrl, stackGroups } from '#lib/config/site';
	import ProjectCard from '#lib/components/projects/ProjectCard.svelte';
	import StatusWidget from '#lib/components/home/StatusWidget.svelte';
	import CopyEmailButton from '#lib/components/ui/CopyEmailButton.svelte';
	import WritingRow from '#lib/components/writing/WritingRow.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Seo />

<section class="section hero">
	<div class="container hero-grid">
		<div class="hero-copy">
			<p class="hero-context">{site.role} in {site.location}</p>
			<h1>Reliable APIs.<br />Boring deploys.</h1>
			<p class="lede">{site.shortBio}</p>

			<div class="cluster hero-actions">
				<a class="button" href={resolve('/projects')}>View case studies</a>
				<a class="button secondary" href={resolve('/playground')}>Open API playground</a>
			</div>
		</div>

		<div class="hero-aside">
			<StatusWidget />
			<div class="contact-strip">
				<p class="availability-text">{site.availability}</p>
				<div class="email-row">
					<a class="mono email-link" href="mailto:{site.email}">{site.email}</a>
					<CopyEmailButton email={site.email} />
				</div>
			</div>
		</div>
	</div>
</section>

<section class="section">
	<div class="container rail-layout">
		<div class="rail-head">
			<h2>Selected work</h2>
			<p>Architecture decisions, failure modes, and trade-offs from production systems.</p>
			<a class="rail-link" href={resolve('/projects')}>View all projects</a>
		</div>

		<div class="project-grid">
			{#each data.projects as project, index (project.slug)}
				<ProjectCard {project} featured={index === 0} />
			{/each}
		</div>
	</div>
</section>

<section class="section">
	<div class="container rail-layout">
		<div class="rail-head">
			<h2>Core stack</h2>
			<p>Tools I run in production across application services, data stores, and Linux hosts.</p>
		</div>

		<div class="spec-ledger">
			{#each stackGroups as group (group.title)}
				<div class="spec-row">
					<div class="spec-label">
						<h3>{group.title}</h3>
						<p class="muted">{group.detail}</p>
					</div>
					<ul class="tag-list" aria-label={group.title}>
						{#each group.items as item (item)}
							<li class="tag">{item}</li>
						{/each}
					</ul>
				</div>
			{/each}
		</div>
	</div>
</section>

<section class="section">
	<div class="container rail-layout">
		<div class="rail-head">
			<h2>Notes from production</h2>
			<p>Short essays on idempotency, database indexing, and rate-limit design.</p>
			<a class="rail-link" href={resolve('/writing')}>Read all writing</a>
		</div>

		<div class="writing-list">
			{#each data.writing as post (post.slug)}
				<WritingRow {post} />
			{/each}
		</div>
	</div>
</section>

<section class="section">
	<div class="container rail-layout">
		<div class="rail-head">
			<h2>Inspectable controls</h2>
			<p>
				This site runs with public security headers, strict input validation, and per-IP rate
				limits.
			</p>
			<a class="rail-link" href={resolve('/security')}>Read security details</a>
		</div>

		<div class="control-ledger">
			{#each securityPractices.slice(0, 3) as practice (practice.title)}
				<article class="control-row">
					<div class="control-body">
						<h3>{practice.title}</h3>
						<p class="muted">{practice.detail}</p>
					</div>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a class="mono source-link" href={sourceUrl(practice.source)} rel="noreferrer">
						{practice.source}
					</a>
				</article>
			{/each}
		</div>
	</div>
</section>

<section class="section">
	<div class="container rail-layout">
		<div class="rail-head">
			<h2>Contact</h2>
		</div>

		<div class="contact-body">
			<h3>Have a backend problem worth solving?</h3>
			<p class="lede">
				Send a short note about the system, the constraint, and what “better” means. I will reply
				with whether I can help.
			</p>
			<div class="cluster contact-actions">
				<a class="button" href="mailto:{site.email}">Email me</a>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a class="button secondary" href={site.linkedinUrl} rel="noreferrer">LinkedIn</a>
			</div>
		</div>
	</div>
</section>

<style>
	.hero {
		padding-block: clamp(3.5rem, 7.5vw, 6.25rem);
	}

	.hero-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.35fr) minmax(18rem, 0.65fr);
		gap: clamp(2rem, 5vw, 4rem);
		align-items: start;
		animation: rise-in 300ms var(--ease-out) both;
	}

	.hero-copy {
		display: grid;
		gap: 1.4rem;
	}

	.hero-context {
		font-size: 0.9375rem;
		font-weight: 500;
		color: var(--accent);
	}

	.hero h1 {
		max-width: 12ch;
		font-size: clamp(2.85rem, 6.8vw, 5.15rem);
		letter-spacing: -0.04em;
		line-height: 0.98;
	}

	.hero-actions {
		margin-top: 0.4rem;
	}

	.hero-aside {
		display: grid;
		gap: 1rem;
	}

	.contact-strip {
		padding: 1.1rem 1.25rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface-glass);
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
		box-shadow: inset 0 1px 0 var(--surface-highlight);
	}

	.availability-text {
		font-size: 0.9375rem;
		color: var(--text);
	}

	.email-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		margin-top: 0.85rem;
		padding-top: 0.85rem;
		border-top: 1px solid var(--border);
	}

	.email-link {
		font-size: 0.75rem;
		color: var(--muted);
	}

	.spec-ledger,
	.control-ledger {
		border-top: 1px solid var(--border);
	}

	.spec-row {
		display: grid;
		gap: 0.85rem;
		padding-block: 1.35rem;
		border-bottom: 1px solid var(--border);
	}

	.spec-label {
		display: grid;
		gap: 0.35rem;
	}

	.spec-label h3,
	.control-body h3 {
		font-size: 1.05rem;
	}

	.spec-label p,
	.control-body p {
		font-size: 0.9375rem;
		max-width: 58ch;
	}

	.control-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: start;
		gap: 1rem 1.5rem;
		padding-block: 1.35rem;
		border-bottom: 1px solid var(--border);
	}

	.control-body {
		display: grid;
		gap: 0.35rem;
	}

	.source-link {
		font-size: 0.75rem;
		color: var(--accent);
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, var(--accent) 45%, transparent);
		text-underline-offset: 0.25em;
		white-space: nowrap;
	}

	.source-link:hover {
		text-decoration-color: var(--accent);
	}

	.contact-body {
		display: grid;
		gap: 1rem;
	}

	.contact-body h3 {
		font-size: clamp(1.5rem, 2.8vw, 2.1rem);
		letter-spacing: -0.03em;
	}

	.contact-actions {
		margin-top: 0.35rem;
	}

	@media (max-width: 900px) {
		.hero-grid {
			grid-template-columns: 1fr;
		}

		.hero h1 {
			max-width: 15ch;
		}
	}

	@media (max-width: 640px) {
		.control-row {
			grid-template-columns: 1fr;
			gap: 0.65rem;
		}
	}
</style>
