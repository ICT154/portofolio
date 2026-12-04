import { listWriting } from '#lib/content';

export function load() {
	return { posts: listWriting() };
}
