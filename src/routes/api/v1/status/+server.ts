import { json } from '@sveltejs/kit';
import { getStatus } from '#lib/server/status';
import { toErrorResponse } from '#lib/server/http';
import { rateLimit, RATE_LIMITS } from '#lib/server/rate-limit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) => {
	const { locals } = event;
	const limited = rateLimit(event, 'status', RATE_LIMITS.status);
	if (limited.response) return limited.response;

	try {
		const snapshot = await getStatus();
		return json(snapshot, {
			headers: {
				'cache-control': 'no-store',
				'x-status': snapshot.status,
				...limited.headers
			}
		});
	} catch (error) {
		return toErrorResponse(error, locals.requestId, limited.headers);
	}
};
