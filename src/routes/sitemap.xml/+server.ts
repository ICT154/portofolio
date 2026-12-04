import { site } from '#lib/config/site';
import { listProjects, listWriting } from '#lib/content';
import type { RequestHandler } from './$types';

type Entry = {
	path: string;
	lastmod?: string;
	changefreq?: 'daily' | 'weekly' | 'monthly' | 'yearly';
	priority?: string;
};

function escapeXml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

export const GET: RequestHandler = () => {
	const absolute = (path: string) => new URL(path, site.url).href;
	const entries: Entry[] = [
		{ path: '/', changefreq: 'monthly', priority: '1.0' },
		{ path: '/about', changefreq: 'yearly', priority: '0.6' },
		{ path: '/projects', changefreq: 'monthly', priority: '0.9' },
		{ path: '/writing', changefreq: 'weekly', priority: '0.8' },
		{ path: '/security', changefreq: 'monthly', priority: '0.5' },
		{ path: '/playground', changefreq: 'monthly', priority: '0.5' },
		...listProjects().map((project) => ({
			path: `/projects/${encodeURIComponent(project.slug)}`,
			changefreq: 'yearly' as const,
			priority: '0.7'
		})),
		...listWriting().map((post) => ({
			path: `/writing/${encodeURIComponent(post.slug)}`,
			lastmod: post.publishedAt,
			changefreq: 'yearly' as const,
			priority: '0.7'
		}))
	];

	const urls = entries
		.map((entry) => {
			const lines = [`\t\t<loc>${escapeXml(absolute(entry.path))}</loc>`];
			if (entry.lastmod) lines.push(`\t\t<lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
			if (entry.changefreq) lines.push(`\t\t<changefreq>${entry.changefreq}</changefreq>`);
			if (entry.priority) lines.push(`\t\t<priority>${entry.priority}</priority>`);
			return `\t<url>\n${lines.join('\n')}\n\t</url>`;
		})
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

	return new Response(xml, {
		headers: {
			'content-type': 'application/xml; charset=utf-8',
			'cache-control': 'public, max-age=3600'
		}
	});
};
