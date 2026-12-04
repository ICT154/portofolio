<script lang="ts">
	import { page } from '$app/state';
	import { site } from '#lib/config/site';

	type Props = {
		title?: string;
		description?: string;
		type?: 'website' | 'article';
		publishedTime?: string;
		noindex?: boolean;
	};

	let {
		title,
		description = site.description,
		type = 'website',
		publishedTime,
		noindex = false
	}: Props = $props();

	const fullTitle = $derived(title ? `${title} — ${site.name}` : `${site.name} — ${site.role}`);
	const canonical = $derived(new URL(page.url.pathname, site.url).href);
	const rssHref = $derived(new URL('/rss.xml', site.url).href);
	const ogImage = $derived(new URL('/og-image.png', site.url).href);
	const robotsContent = $derived(noindex ? 'noindex,nofollow' : 'index,follow');

	const jsonLdScript = $derived.by(() => {
		if (noindex) return '';

		const personId = `${site.url}/#person`;
		const person = {
			'@type': 'Person',
			'@id': personId,
			name: site.name,
			jobTitle: site.role,
			url: site.url,
			email: `mailto:${site.email}`,
			address: {
				'@type': 'PostalAddress',
				addressLocality: 'Bandung',
				addressCountry: 'ID'
			},
			alumniOf: {
				'@type': 'CollegeOrUniversity',
				name: 'Politeknik Praktisi Bandung'
			},
			sameAs: [site.githubUrl, site.linkedinUrl]
		};

		const data =
			type === 'article'
				? {
						'@context': 'https://schema.org',
						'@type': 'TechArticle',
						headline: title ?? fullTitle,
						description,
						url: canonical,
						image: ogImage,
						author: person,
						...(publishedTime ? { datePublished: publishedTime } : {})
					}
				: {
						'@context': 'https://schema.org',
						'@graph': [
							person,
							{
								'@type': 'WebSite',
								'@id': `${site.url}/#website`,
								name: `${site.name} — ${site.role}`,
								url: site.url,
								description: site.description,
								publisher: { '@id': personId }
							}
						]
					};

		const safeJson = JSON.stringify(data).replaceAll('<', '\\u003c');
		return `<script type="application/ld+json">${safeJson}</` + 'script>';
	});
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />
	<link rel="alternate" type="application/rss+xml" title="{site.name} — Writing" href={rssHref} />
	<meta name="robots" content={robotsContent} />
	<meta property="og:site_name" content={site.name} />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="{site.name} — {site.role}" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={ogImage} />
	{#if publishedTime}
		<meta property="article:published_time" content={publishedTime} />
	{/if}
	{#if jsonLdScript}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html jsonLdScript}
	{/if}
</svelte:head>
