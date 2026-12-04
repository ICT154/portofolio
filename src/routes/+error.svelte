<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Seo from '#lib/components/seo/Seo.svelte';

	const title = $derived(page.status === 404 ? 'Page not found' : 'Something went wrong');
</script>

<Seo {title} description="The requested page could not be loaded." noindex />

<section class="section">
	<div class="container error-page">
		<p class="mono muted">HTTP {page.status}</p>
		<h1>{title}</h1>
		<p class="lede">
			{page.error?.message ?? 'The page you requested does not exist or could not be rendered.'}
		</p>
		<div class="cluster">
			<a class="button" href={resolve('/')}>Back home</a>
			<a class="button secondary" href={resolve('/projects')}>View projects</a>
		</div>
	</div>
</section>

<style>
	.error-page {
		max-width: 680px;
	}

	h1 {
		margin-top: 0.75rem;
		font-size: clamp(2.2rem, 5vw, 3.6rem);
		letter-spacing: -0.045em;
	}

	.lede {
		margin-top: 1rem;
	}

	.cluster {
		margin-top: 1.75rem;
	}
</style>
