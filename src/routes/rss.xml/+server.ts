import { site } from '#lib/config/site';
import { listWriting } from '#lib/content';
import type { RequestHandler } from './$types';

function escapeXml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

export const GET: RequestHandler = () => {
	const base = site.url;
	const posts = listWriting();

	const items = posts
		.map((post) => {
			const link = new URL(`/writing/${encodeURIComponent(post.slug)}`, base).href;
			const pubDate = new Date(`${post.publishedAt}T00:00:00.000Z`).toUTCString();
			const categories = (post.tags ?? [])
				.map((tag) => `\t\t\t<category>${escapeXml(tag)}</category>`)
				.join('\n');

			return [
				'\t\t<item>',
				`\t\t\t<title>${escapeXml(post.title)}</title>`,
				`\t\t\t<link>${escapeXml(link)}</link>`,
				`\t\t\t<guid isPermaLink="true">${escapeXml(link)}</guid>`,
				`\t\t\t<pubDate>${pubDate}</pubDate>`,
				`\t\t\t<description>${escapeXml(post.description)}</description>`,
				...(categories ? [categories] : []),
				'\t\t</item>'
			].join('\n');
		})
		.join('\n');

	const selfUrl = new URL('/rss.xml', base).href;
	const siteUrl = new URL('/', base).href;

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>${escapeXml(`${site.name} — Writing`)}</title>
		<link>${escapeXml(siteUrl)}</link>
		<description>${escapeXml(site.description)}</description>
		<language>en</language>
		<atom:link href="${escapeXml(selfUrl)}" rel="self" type="application/rss+xml" />
${items}
	</channel>
</rss>
`;

	return new Response(xml, {
		headers: {
			'content-type': 'application/rss+xml; charset=utf-8',
			'cache-control': 'public, max-age=3600'
		}
	});
};
