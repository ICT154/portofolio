import { listProjects, listWriting } from '#lib/content';

export function load() {
	const projects = listProjects()
		.filter((project) => project.featured)
		.slice(0, 2);
	const writing = listWriting().slice(0, 3);

	return { projects, writing };
}
