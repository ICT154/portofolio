import type { Component } from 'svelte';
import type { MarkdownModule, ProjectMeta, TocHeading, WritingMeta } from './types';

const projectModules = import.meta.glob<MarkdownModule<ProjectMeta>>('/src/content/projects/*.md', {
	eager: true
});

const writingModules = import.meta.glob<MarkdownModule<WritingMeta>>('/src/content/writing/*.md', {
	eager: true
});

export type ProjectSummary = ProjectMeta & {
	slug: string;
	readingMinutes?: number;
	headings: TocHeading[];
};

export type WritingSummary = WritingMeta & {
	slug: string;
	readingMinutes?: number;
	headings: TocHeading[];
};

function slugFromPath(path: string): string {
	return path.split('/').pop()!.replace(/\.md$/, '');
}

function isProjectMeta(value: unknown): value is ProjectMeta {
	if (!value || typeof value !== 'object') return false;
	const meta = value as Record<string, unknown>;
	return (
		typeof meta.title === 'string' &&
		typeof meta.summary === 'string' &&
		typeof meta.role === 'string' &&
		typeof meta.timeframe === 'string' &&
		Array.isArray(meta.stack)
	);
}

function isWritingMeta(value: unknown): value is WritingMeta {
	if (!value || typeof value !== 'object') return false;
	const meta = value as Record<string, unknown>;
	return (
		typeof meta.title === 'string' &&
		typeof meta.description === 'string' &&
		typeof meta.publishedAt === 'string'
	);
}

function extractHeadings(mod: MarkdownModule<unknown>): TocHeading[] {
	return (mod.plugin_data?.toc?.headings ?? [])
		.filter((heading) => heading.depth >= 2 && heading.depth <= 3)
		.map(({ depth, id, text }) => ({ depth, id, text }));
}

function toProject(path: string, mod: MarkdownModule<ProjectMeta>): ProjectSummary | undefined {
	if (!isProjectMeta(mod.metadata)) return undefined;
	return {
		...mod.metadata,
		slug: slugFromPath(path),
		readingMinutes: mod.plugin_data?.page?.minutes,
		headings: extractHeadings(mod)
	};
}

function toWriting(path: string, mod: MarkdownModule<WritingMeta>): WritingSummary | undefined {
	if (!isWritingMeta(mod.metadata)) return undefined;
	return {
		...mod.metadata,
		slug: slugFromPath(path),
		readingMinutes: mod.plugin_data?.page?.minutes,
		headings: extractHeadings(mod)
	};
}

export function listProjects(options: { includeDrafts?: boolean } = {}): ProjectSummary[] {
	const { includeDrafts = false } = options;
	return Object.entries(projectModules)
		.map(([path, mod]) => toProject(path, mod))
		.filter((project): project is ProjectSummary => Boolean(project))
		.filter((project) => includeDrafts || !project.draft)
		.sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.title.localeCompare(b.title));
}

export function listWriting(options: { includeDrafts?: boolean } = {}): WritingSummary[] {
	const { includeDrafts = false } = options;
	return Object.entries(writingModules)
		.map(([path, mod]) => toWriting(path, mod))
		.filter((post): post is WritingSummary => Boolean(post))
		.filter((post) => includeDrafts || !post.draft)
		.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getProjectMeta(slug: string): ProjectSummary | undefined {
	return listProjects({ includeDrafts: true }).find((project) => project.slug === slug);
}

export function getWritingMeta(slug: string): WritingSummary | undefined {
	return listWriting({ includeDrafts: true }).find((post) => post.slug === slug);
}

const projectComponents: Record<string, Component> = Object.fromEntries(
	Object.entries(projectModules).map(([path, mod]) => [slugFromPath(path), mod.default])
);

const writingComponents: Record<string, Component> = Object.fromEntries(
	Object.entries(writingModules).map(([path, mod]) => [slugFromPath(path), mod.default])
);

export function getProjectComponent(slug: string): Component | undefined {
	return projectComponents[slug];
}

export function getWritingComponent(slug: string): Component | undefined {
	return writingComponents[slug];
}
