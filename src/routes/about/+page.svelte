<script lang="ts">
	import { resolve } from '$app/paths';
	import Seo from '#lib/components/seo/Seo.svelte';
	import CopyEmailButton from '#lib/components/ui/CopyEmailButton.svelte';
	import {
		credentials,
		experience,
		securityPractices,
		site,
		sourceUrl,
		stackGroups
	} from '#lib/config/site';

	const principles = [
		{
			title: 'Make the failure mode obvious',
			detail:
				'A timeout, a retry, or a partial write should have one explainable outcome. I prefer explicit state over clever recovery.'
		},
		{
			title: 'Put policy in one place',
			detail:
				'Authentication, authorization, and validation should not be scattered across handlers. One boundary is easier to test and change.'
		},
		{
			title: 'Own the path to production',
			detail:
				'Application code is half the job. Linux, Nginx, TLS, database replication, and pre-release QA decide whether it survives real traffic.'
		}
	];
</script>

<Seo
	title="About"
	description="Ahmad Ghozali — Backend engineer in Bandung, Indonesia focused on ERP systems, decoupled REST APIs, and Linux/Nginx production operations."
/>

<section class="section">
	<div class="container about">
		<div class="intro">
			<h1>Backend engineering with the operating model included</h1>
			<p class="lede">
				I’m {site.name}, a {site.role.toLowerCase()} based in {site.location} with 5+ years of experience
				building production web applications, ERP transaction modules, and REST APIs.
			</p>
			<p class="lede">
				My default is to make systems legible: clear transactional boundaries, typed API contracts,
				replicated databases, and Linux/Nginx deployments that stay predictable under load.
			</p>
		</div>

		<aside class="card facts">
			<h2 class="facts-title">At a glance</h2>
			<dl>
				<div>
					<dt>Experience</dt>
					<dd>5+ years (since Nov 2020)</dd>
				</div>
				<div>
					<dt>Focus</dt>
					<dd>ERP systems, REST APIs, Linux/Nginx ops</dd>
				</div>
				<div>
					<dt>Location</dt>
					<dd>{site.location}</dd>
				</div>
				<div>
					<dt>Status</dt>
					<dd>{site.availability}</dd>
				</div>
				<div>
					<dt>Contact</dt>
					<dd class="contact-dd">
						<a href="mailto:{site.email}">{site.email}</a>
						<CopyEmailButton email={site.email} />
					</dd>
				</div>
			</dl>
		</aside>
	</div>
</section>

<section class="section">
	<div class="container">
		<h2 class="section-title">Where I’ve built production systems</h2>
		<div class="timeline">
			{#each experience as item (item.company + item.period)}
				<article class="timeline-row">
					<div class="timeline-meta">
						<p class="mono muted period">{item.period}</p>
						<p class="company">{item.company}</p>
					</div>
					<div class="timeline-body">
						<h3>{item.role}</h3>
						<p class="muted">{item.summary}</p>
						<ul class="highlights">
							{#each item.highlights as point (point)}
								<li class="muted">{point}</li>
							{/each}
						</ul>
						<ul class="tag-list" aria-label="Technologies used">
							{#each item.stack as tech (tech)}
								<li class="tag">{tech}</li>
							{/each}
						</ul>
					</div>
				</article>
			{/each}
		</div>
		<p class="muted footer-note">
			An anonymized archive of 11 client systems delivered between 2021 and 2023 is listed on the
			<a href="{resolve('/projects')}#archive">projects archive</a>.
		</p>
	</div>
</section>

<section class="section">
	<div class="container">
		<h2 class="section-title">Education & certifications</h2>
		<div class="grid two credentials-grid">
			{#each credentials as item (item.title + item.period)}
				<article class="card credential">
					<div class="credential-head">
						<span class="mono muted">{item.kind}</span>
						<span class="mono muted">{item.period}</span>
					</div>
					<h3>{item.title}</h3>
					<p class="muted">{item.issuer}</p>
					{#if item.note}
						<p class="mono muted credential-note">{item.note}</p>
					{/if}
				</article>
			{/each}
		</div>
	</div>
</section>

<section class="section">
	<div class="container">
		<h2 class="section-title">How I approach backend work</h2>
		<div class="grid three principles-grid">
			{#each principles as principle (principle.title)}
				<article class="card principle">
					<h3>{principle.title}</h3>
					<p class="muted">{principle.detail}</p>
				</article>
			{/each}
		</div>
	</div>
</section>

<section class="section">
	<div class="container">
		<h2 class="section-title">Technologies I reach for</h2>
		<div class="toolbox">
			{#each stackGroups as group (group.title)}
				<div class="toolbox-row">
					<div>
						<p class="mono muted">{group.kicker}</p>
						<h3>{group.title}</h3>
					</div>
					<ul class="tag-list">
						{#each group.items as item (item)}
							<li class="tag">{item}</li>
						{/each}
					</ul>
					<p class="muted">{group.detail}</p>
				</div>
			{/each}
		</div>
	</div>
</section>

<section class="section">
	<div class="container">
		<h2 class="section-title">Default controls, not slogans</h2>
		<div class="grid two principles-grid">
			{#each securityPractices.slice(0, 4) as practice (practice.title)}
				<article class="card principle">
					<h3>{practice.title}</h3>
					<p class="muted">{practice.detail}</p>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a class="mono" href={sourceUrl(practice.source)} rel="noreferrer">{practice.source}</a>
				</article>
			{/each}
		</div>
		<p class="mono muted footer-note">
			Full security notes and the responsible-disclosure contact are on the <a
				href={resolve('/security')}
			>
				security page
			</a>.
		</p>
	</div>
</section>

<section class="section">
	<div class="container contact">
		<div>
			<h2>Tell me what is breaking, or what is about to.</h2>
			<p class="lede">
				A short note about the system, the constraint, and the outcome you need is enough to start.
			</p>
		</div>
		<div class="cluster">
			<a class="button" href="mailto:{site.email}">Email me</a>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a class="button secondary" href={site.linkedinUrl} rel="noreferrer">LinkedIn</a>
		</div>
	</div>
</section>

<style>
	.about {
		display: grid;
		grid-template-columns: minmax(0, 1.3fr) minmax(17rem, 0.7fr);
		gap: clamp(2rem, 5vw, 4rem);
		align-items: start;
	}

	.intro {
		display: grid;
		gap: 1.25rem;
	}

	.intro h1 {
		max-width: 18ch;
		font-size: clamp(2.2rem, 5.5vw, 4rem);
		letter-spacing: -0.05em;
	}

	.facts {
		padding: 1.25rem;
		border-left: 3px solid var(--accent);
	}

	.facts-title {
		font-size: 1rem;
		letter-spacing: -0.015em;
	}

	.facts dl {
		display: grid;
		gap: 0.9rem;
		margin: 1rem 0 0;
	}

	.facts dl > div {
		display: grid;
		gap: 0.15rem;
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--border);
	}

	.facts dl > div:last-child {
		padding-bottom: 0;
		border-bottom: 0;
	}

	.facts dt {
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--muted);
	}

	.facts dd {
		margin: 0;
		font-size: 0.9375rem;
	}

	.contact-dd {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.section-title {
		margin-top: 0.5rem;
		font-size: clamp(1.5rem, 3vw, 2.1rem);
	}

	.timeline {
		display: grid;
		margin-top: 1.75rem;
		border-top: 1px solid var(--border);
	}

	.timeline-row {
		display: grid;
		grid-template-columns: minmax(12rem, 0.34fr) minmax(0, 1fr);
		gap: 1.5rem 2.5rem;
		padding: 1.5rem 0;
		border-bottom: 1px solid var(--border);
		align-items: start;
	}

	.timeline-meta {
		display: grid;
		gap: 0.3rem;
	}

	.period {
		font-size: 0.75rem;
	}

	.company {
		font-weight: 600;
		font-size: 0.9375rem;
	}

	.timeline-body {
		display: grid;
		gap: 0.85rem;
	}

	.timeline-body h3 {
		font-size: 1.15rem;
	}

	.timeline-body > p {
		font-size: 0.9375rem;
	}

	.highlights {
		display: grid;
		gap: 0.45rem;
		font-size: 0.9375rem;
	}

	.credentials-grid,
	.principles-grid {
		margin-top: 1.75rem;
	}

	.credential {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 1.25rem;
	}

	.credential-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		font-size: 0.75rem;
	}

	.credential h3 {
		font-size: 1.05rem;
		margin-top: 0.15rem;
	}

	.credential p {
		font-size: 0.9375rem;
	}

	.credential-note {
		margin-top: auto;
		padding-top: 0.5rem;
		font-size: 0.75rem;
	}

	.principle {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1.25rem;
	}

	.principle h3 {
		font-size: 1.05rem;
	}

	.principle p {
		font-size: 0.9375rem;
	}

	.principle a {
		color: var(--accent);
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, var(--accent) 45%, transparent);
		text-underline-offset: 0.25em;
		margin-top: auto;
		align-self: start;
		transition:
			color var(--dur-fast) var(--ease-out),
			text-decoration-color var(--dur-fast) var(--ease-out);
	}

	.principle a:hover {
		text-decoration-color: var(--accent);
	}

	.toolbox {
		display: grid;
		margin-top: 1.75rem;
		border-top: 1px solid var(--border);
	}

	.toolbox-row {
		display: grid;
		grid-template-columns: minmax(13rem, 0.7fr) minmax(12rem, 0.8fr) minmax(0, 1.5fr);
		align-items: start;
		gap: 1.5rem;
		padding: 1.25rem 0;
		border-bottom: 1px solid var(--border);
	}

	.toolbox-row h3 {
		margin-top: 0.35rem;
		font-size: 1rem;
	}

	.toolbox-row p {
		font-size: 0.875rem;
	}

	.footer-note {
		margin-top: 1.25rem;
		font-size: 0.75rem;
	}

	.contact {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) auto;
		align-items: end;
		gap: 2rem;
	}

	.contact h2 {
		margin-top: 0.5rem;
		font-size: clamp(1.6rem, 3.2vw, 2.3rem);
	}

	.contact .lede {
		margin-top: 1rem;
	}

	@media (max-width: 900px) {
		.about,
		.contact,
		.toolbox-row,
		.timeline-row {
			grid-template-columns: 1fr;
		}
	}
</style>
