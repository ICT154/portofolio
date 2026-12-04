import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { assertSameOrigin, readJson, toErrorResponse } from '#lib/server/http';
import { rateLimit, RATE_LIMITS } from '#lib/server/rate-limit';
import type { RequestHandler } from './$types';

const echoSchema = z.strictObject({
	message: z.string().trim().min(1).max(500),
	count: z.number().int().min(1).max(100).default(1)
});

export const POST: RequestHandler = async (event) => {
	const { locals } = event;
	const limited = rateLimit(event, 'echo', RATE_LIMITS.write);
	if (limited.response) return limited.response;

	try {
		assertSameOrigin(event);
		const body = await readJson(event.request, echoSchema);

		return json(
			{
				received: body,
				requestId: locals.requestId,
				timestamp: new Date().toISOString()
			},
			{ headers: { 'cache-control': 'no-store', ...limited.headers } }
		);
	} catch (error) {
		return toErrorResponse(error, locals.requestId, limited.headers);
	}
};
