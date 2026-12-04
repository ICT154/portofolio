import type { RequestEvent } from '@sveltejs/kit';
import { z } from 'zod';

export class HttpError extends Error {
	constructor(
		public readonly status: number,
		message: string,
		public readonly code = 'request_error',
		public readonly details?: unknown
	) {
		super(message);
		this.name = 'HttpError';
	}
}

function isJsonMediaType(headerValue: string): boolean {
	const mediaType = headerValue.split(';', 1)[0]?.trim().toLowerCase() ?? '';
	return mediaType === 'application/json' || mediaType.endsWith('+json');
}

export async function readJson<S extends z.ZodType>(
	request: Request,
	schema: S,
	maxBytes = 8 * 1024
): Promise<z.infer<S>> {
	const contentType = request.headers.get('content-type') ?? '';
	if (!isJsonMediaType(contentType)) {
		throw new HttpError(415, 'Content-Type must be application/json', 'unsupported_media_type');
	}

	const declaredHeader = request.headers.get('content-length');
	if (declaredHeader !== null) {
		const declared = Number(declaredHeader);
		if (Number.isFinite(declared) && declared > maxBytes) {
			throw new HttpError(
				413,
				`Request body must be at most ${maxBytes} bytes`,
				'payload_too_large'
			);
		}
	}

	const body = request.body;
	if (!body) throw new HttpError(400, 'Request body is required', 'missing_body');

	const reader = body.getReader();
	const chunks: Uint8Array[] = [];
	let total = 0;

	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		total += value.byteLength;
		if (total > maxBytes) {
			await reader.cancel();
			throw new HttpError(
				413,
				`Request body must be at most ${maxBytes} bytes`,
				'payload_too_large'
			);
		}
		chunks.push(value);
	}

	const bytes = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		bytes.set(chunk, offset);
		offset += chunk.byteLength;
	}

	let parsed: unknown;
	try {
		const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
		parsed = JSON.parse(text);
	} catch {
		throw new HttpError(400, 'Request body must be valid JSON', 'invalid_json');
	}

	const result = schema.safeParse(parsed);
	if (!result.success) {
		throw new HttpError(
			422,
			'Request body failed validation',
			'validation_failed',
			result.error.issues.map((issue) => ({
				path: issue.path.join('.'),
				message: issue.message
			}))
		);
	}

	return result.data;
}

export function assertSameOrigin(event: RequestEvent): void {
	const origin = event.request.headers.get('origin');
	if (!origin) return;

	let parsedOrigin: string;
	try {
		parsedOrigin = new URL(origin).origin;
	} catch {
		throw new HttpError(403, 'Invalid origin', 'invalid_origin');
	}

	if (parsedOrigin === 'null' || parsedOrigin !== event.url.origin) {
		throw new HttpError(403, 'Cross-origin request rejected', 'cross_origin_rejected');
	}
}

export function toErrorResponse(
	error: unknown,
	requestId: string,
	extraHeaders: Record<string, string> = {}
): Response {
	const known = error instanceof HttpError;
	const status = known ? error.status : 500;

	if (!known) {
		console.error(
			JSON.stringify({
				level: 'error',
				requestId,
				message: error instanceof Error ? error.message : 'Unknown error'
			})
		);
	}

	return new Response(
		JSON.stringify({
			error: {
				code: known ? error.code : 'internal_error',
				message: known ? error.message : 'Internal server error',
				...(known && error.details ? { details: error.details } : {})
			},
			requestId
		}),
		{
			status,
			headers: {
				...extraHeaders,
				'content-type': 'application/json; charset=utf-8',
				'cache-control': 'no-store'
			}
		}
	);
}
