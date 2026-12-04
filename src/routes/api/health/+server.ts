import { json } from '@sveltejs/kit';
import { appVersion } from '#lib/server/status';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
	return json(
		{
			status: 'ok',
			uptimeSeconds: Math.floor(process.uptime()),
			version: appVersion(),
			timestamp: new Date().toISOString()
		},
		{ headers: { 'cache-control': 'no-store' } }
	);
};
