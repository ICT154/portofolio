<script lang="ts">
	import Seo from '#lib/components/seo/Seo.svelte';
	import StatusWidget from '#lib/components/home/StatusWidget.svelte';
	import { securityPractices, site, sourceUrl } from '#lib/config/site';

	const headers = [
		[
			'Content-Security-Policy',
			'HTTP header with script hashes, self-only resources, frame-ancestors none'
		],
		['Strict-Transport-Security', 'One year, includeSubDomains, HTTPS only'],
		['X-Content-Type-Options', 'nosniff'],
		['X-Frame-Options', 'DENY'],
		['Referrer-Policy', 'strict-origin-when-cross-origin'],
		['Permissions-Policy', 'Camera, microphone, geolocation, payment, USB disabled'],
		['Cross-Origin-Opener-Policy', 'same-origin'],
		['Cross-Origin-Resource-Policy', 'same-origin (cross-origin on /openapi.json)'],
		['X-Request-Id', 'Propagated or generated UUIDv4 per request for log correlation']
	];
</script>

<Seo
	title="Security"
	description="Implemented security controls, live status, and the responsible-disclosure contact for this portfolio."
/>

<section class="section">
	<div class="container">
		<div class="head-grid">
			<div>
				<h1>Controls you can read in the source</h1>
				<p class="lede page-lede">
					This site is a small production system, not a multi-tenant platform. The controls are
					proportionate, documented, and implemented in code that is public.
				</p>
			</div>
			<StatusWidget />
		</div>
	</div>
</section>

<section class="section">
	<div class="container">
		<h2 class="section-title">Default protections</h2>
		<div class="grid two">
			{#each securityPractices as practice (practice.title)}
				<article class="card practice">
					<h3>{practice.title}</h3>
					<p class="muted">{practice.detail}</p>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a class="mono" href={sourceUrl(practice.source)} rel="noreferrer">{practice.source}</a>
				</article>
			{/each}
		</div>
	</div>
</section>

<section class="section">
	<div class="container">
		<h2 class="section-title">What the browser receives</h2>
		<div class="table-wrap">
			<table>
				<thead>
					<tr>
						<th scope="col">Header</th>
						<th scope="col">Policy</th>
					</tr>
				</thead>
				<tbody>
					{#each headers as [header, policy] (header)}
						<tr>
							<td><code>{header}</code></td>
							<td class="muted">{policy}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="mono muted note">
			Header values live in
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a href={sourceUrl('src/hooks.server.ts')} rel="noreferrer">src/hooks.server.ts</a>
			and the CSP configuration in
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a href={sourceUrl('vite.config.ts')} rel="noreferrer">vite.config.ts</a>.
		</p>
	</div>
</section>

<section class="section">
	<div class="container">
		<h2 class="section-title">Responsible disclosure</h2>
		<div class="callout disclosure">
			<p>
				If you find a security issue, email <a href="mailto:{site.email}">{site.email}</a> with the affected
				URL, a reproduction, and the impact you believe it has. Do not access other users’ data, run denial-of-service
				tests, or modify the system.
			</p>
			<p>
				This is a personal portfolio with no bug-bounty budget. I will acknowledge a valid report,
				investigate it, and credit you if you want credit. No external audit has been performed; the
				source is public for review.
			</p>
		</div>
	</div>
</section>

<style>
	.head-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(17rem, 0.75fr);
		gap: clamp(2rem, 5vw, 4rem);
		align-items: start;
	}

	h1 {
		max-width: 18ch;
		margin-top: 0.75rem;
		font-size: clamp(2.2rem, 5.5vw, 4rem);
		letter-spacing: -0.05em;
	}

	.page-lede {
		margin-top: 1rem;
	}

	.section-title {
		margin-top: 0.5rem;
		font-size: clamp(1.5rem, 3vw, 2.1rem);
	}

	.practice {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1.25rem;
	}

	.practice h3 {
		font-size: 1.05rem;
	}

	.practice p {
		font-size: 0.9375rem;
	}

	.practice a {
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

	.practice a:hover {
		text-decoration-color: var(--accent);
	}

	.table-wrap {
		margin-top: 1.5rem;
		overflow-x: auto;
		border: 1px solid var(--border);
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.875rem;
	}

	th,
	td {
		padding: 0.75rem 1rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
		vertical-align: top;
	}

	th {
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--muted);
		background: var(--surface-2);
	}

	tbody tr:last-child td {
		border-bottom: 0;
	}

	.note {
		margin-top: 0.75rem;
		font-size: 0.75rem;
	}

	.disclosure {
		display: grid;
		gap: 1rem;
		margin-top: 1.5rem;
	}

	@media (max-width: 900px) {
		.head-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
