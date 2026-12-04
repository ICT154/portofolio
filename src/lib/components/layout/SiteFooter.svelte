<script lang="ts">
	import { resolve } from '$app/paths';
	import { site } from '#lib/config/site';

	const year = new Date().getFullYear();
</script>

<footer class="site-footer">
	<div class="container footer-inner">
		<div class="footer-identity">
			<p class="footer-name">{site.name}, {site.role}</p>
			<p class="muted footer-sub">
				{site.location}. Built with SvelteKit; source code is public on GitHub.
			</p>
		</div>

		<nav class="footer-links" aria-label="Footer">
			<a href={resolve('/api/v1/status')} data-sveltekit-reload data-sveltekit-preload-data="off">
				Status
			</a>
			<a href={resolve('/openapi.json')} data-sveltekit-reload data-sveltekit-preload-data="off">
				OpenAPI
			</a>
			<a href={resolve('/rss.xml')} data-sveltekit-reload data-sveltekit-preload-data="off">RSS</a>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a href={site.repoUrl} rel="noreferrer">Source</a>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a href={site.githubUrl} rel="noreferrer">GitHub</a>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a href={site.linkedinUrl} rel="noreferrer">LinkedIn</a>
			<a href="mailto:{site.email}">Email</a>
		</nav>
	</div>
	<div class="container">
		<p class="muted footer-copy">
			© {year}
			{site.name}. All rights reserved.
		</p>
	</div>
</footer>

<style>
	.footer-identity {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.footer-name {
		font-family: var(--font-display);
		font-weight: 600;
		font-size: 0.9375rem;
	}

	.footer-sub {
		font-size: 0.875rem;
	}

	.footer-copy {
		margin-top: 1.5rem;
		font-size: 0.8125rem;
	}
</style>
