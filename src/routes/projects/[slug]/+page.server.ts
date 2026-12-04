import { error } from '@sveltejs/kit';
import { getProjectMeta, listProjects } from '#lib/content';
import type { PageServerLoad } from './$types';

export function load({ params }: Parameters<PageServerLoad>[0]) {
	const meta = getProjectMeta(params.slug);
	if (!meta || meta.draft) {
		error(404, 'Project not found');
	}

	const all = listProjects();
	const index = all.findIndex((project) => project.slug === meta.slug);
	const prev = index > 0 ? all[index - 1] : null;
	const next = index >= 0 && index < all.length - 1 ? all[index + 1] : null;

	return {
		meta,
		prev: prev ? { slug: prev.slug, title: prev.title } : null,
		next: next ? { slug: next.slug, title: next.title } : null
	};
}
