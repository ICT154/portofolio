export type Metric = {
	label: string;
	value: string;
	note?: string;
};

export type ProjectMeta = {
	title: string;
	summary: string;
	role: string;
	timeframe: string;
	stack: string[];
	featured?: boolean;
	order?: number;
	draft?: boolean;
	repoUrl?: string;
	liveUrl?: string;
	metrics?: Metric[];
};

export type WritingMeta = {
	title: string;
	description: string;
	publishedAt: string;
	updatedAt?: string;
	tags?: string[];
	draft?: boolean;
};

export type PageData = {
	title?: string;
	excerpt?: string;
	words?: number;
	minutes?: number;
};

export type TocHeading = {
	depth: number;
	id: string;
	text: string;
};

export type MarkdownModule<T> = {
	default: import('svelte').Component;
	metadata?: T;
	plugin_data?: {
		page?: PageData;
		toc?: { headings?: TocHeading[] };
	};
};
