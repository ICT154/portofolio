import { json } from '@sveltejs/kit';
import { site } from '#lib/config/site';
import { buildOpenApi } from '#lib/server/openapi';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ url }) => {
	const origin =
		url.hostname === 'localhost' || url.hostname === '127.0.0.1' ? url.origin : site.url;
	return json(buildOpenApi(origin), {
		headers: {
			'cache-control': 'public, max-age=300',
			'access-control-allow-origin': '*',
			'cross-origin-resource-policy': 'cross-origin'
		}
	});
};
