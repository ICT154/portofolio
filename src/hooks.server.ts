import type { Handle } from '@sveltejs/kit/hooks';

const REQUEST_ID = /^[a-zA-Z0-9-]{8,64}$/;

export const handle: Handle = async ({ event, resolve }) => {
	const incoming = event.request.headers.get('x-request-id');
	event.locals.requestId = incoming && REQUEST_ID.test(incoming) ? incoming : crypto.randomUUID();

	const start = performance.now();
	const response = await resolve(event);
	const durationMs = Math.round(performance.now() - start);

	response.headers.set('x-request-id', event.locals.requestId);
	response.headers.set('x-content-type-options', 'nosniff');
	response.headers.set('x-frame-options', 'DENY');
	response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
	response.headers.set(
		'permissions-policy',
		'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
	);
	response.headers.set('cross-origin-opener-policy', 'same-origin');
	if (!response.headers.has('cross-origin-resource-policy')) {
		response.headers.set('cross-origin-resource-policy', 'same-origin');
	}
	response.headers.set('x-dns-prefetch-control', 'off');

	const proto =
		event.request.headers.get('x-forwarded-proto') ?? event.url.protocol.replace(':', '');
	if (proto === 'https') {
		response.headers.set('strict-transport-security', 'max-age=31536000; includeSubDomains');
	}

	const path = event.url.pathname;
	if (!path.startsWith('/_app/') && !path.startsWith('/favicon') && path !== '/api/health') {
		const line = JSON.stringify({
			level: response.status >= 500 ? 'error' : 'info',
			requestId: event.locals.requestId,
			method: event.request.method,
			path,
			status: response.status,
			durationMs
		});
		if (response.status >= 500) console.error(line);
		else console.log(line);
	}

	return response;
};
