import { listProjects } from '#lib/content';

export function load() {
	return { projects: listProjects() };
}
