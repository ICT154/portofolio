import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { listProjects } from '#lib/content';
import { HttpError, toErrorResponse } from '#lib/server/http';
import { rateLimit, RATE_LIMITS } from '#lib/server/rate-limit';
import type { RequestHandler } from './$types';

const querySchema = z.object({
	tag: z.string().trim().max(32, 'tag must be at most 32 characters').optional(),
	limit: z.coerce
		.number()
		.int('limit must be an integer')
		.min(1, 'limit must be at least 1')
		.max(12, 'limit must be at most 12')
		.default(12)
});

export const GET: RequestHandler = (event) => {
	const { url, locals } = event;
	const limited = rateLimit(event, 'projects', RATE_LIMITS.read);
	if (limited.response) return limited.response;

	try {
		const rawTag = url.searchParams.get('tag') ?? undefined;
		const rawLimit = url.searchParams.get('limit') ?? undefined;
		const parsed = querySchema.safeParse({
			tag: rawTag,
			limit: rawLimit === '' ? undefined : rawLimit
		});

		if (!parsed.success) {
			throw new HttpError(
				400,
				'Invalid query parameters',
				'invalid_query',
				parsed.error.issues.map((issue) => ({
					path: issue.path.join('.'),
					message: issue.message
				}))
			);
		}

		const tag = parsed.data.tag?.toLowerCase();
		const limit = parsed.data.limit;

		const all = listProjects();
		const filtered = tag
			? all.filter((project) => project.stack.some((item) => item.toLowerCase() === tag))
			: all;

		const data = filtered.slice(0, limit).map((project) => ({
			slug: project.slug,
			title: project.title,
			summary: project.summary,
			role: project.role,
			timeframe: project.timeframe,
			stack: project.stack,
			...(project.repoUrl ? { repoUrl: project.repoUrl } : {}),
			...(project.liveUrl ? { liveUrl: project.liveUrl } : {})
		}));

		return json(
			{ data, meta: { count: data.length, total: filtered.length } },
			{
				headers: {
					'cache-control': 'private, max-age=60',
					...limited.headers
				}
			}
		);
	} catch (error) {
		return toErrorResponse(error, locals.requestId, limited.headers);
	}
};
