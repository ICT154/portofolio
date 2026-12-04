import { error } from '@sveltejs/kit';
import { getWritingMeta, listWriting } from '#lib/content';
import type { PageServerLoad } from './$types';

export function load({ params }: Parameters<PageServerLoad>[0]) {
	const meta = getWritingMeta(params.slug);
	if (!meta || meta.draft) {
		error(404, 'Article not found');
	}

	const all = listWriting();
	const index = all.findIndex((post) => post.slug === meta.slug);
	const prev = index > 0 ? all[index - 1] : null;
	const next = index >= 0 && index < all.length - 1 ? all[index + 1] : null;

	return {
		meta,
		prev: prev ? { slug: prev.slug, title: prev.title } : null,
		next: next ? { slug: next.slug, title: next.title } : null
	};
}
