import type { RequestEvent } from '@sveltejs/kit';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { assertSameOrigin, HttpError, readJson, toErrorResponse } from './http';

const schema = z.object({ name: z.string().min(1) });

function jsonRequest(body: string, contentType = 'application/json'): Request {
	return new Request('https://portfolio.test/api/v1/echo', {
		method: 'POST',
		headers: { 'content-type': contentType },
		body
	});
}

function originEvent(
	origin: string | null,
	extraHeaders: Record<string, string> = {},
	url = 'https://portfolio.test/api/v1/echo'
): RequestEvent {
	const headers = new Headers(extraHeaders);
	if (origin !== null) headers.set('origin', origin);

	return {
		request: new Request(url, { headers }),
		url: new URL(url)
	} as unknown as RequestEvent;
}

describe('readJson', () => {
	it('parses and validates JSON bodies', async () => {
		await expect(
			readJson(jsonRequest('{"name":"Ahmad"}', 'application/json; charset=utf-8'), schema)
		).resolves.toEqual({
			name: 'Ahmad'
		});
	});

	it('accepts +json structured media types', async () => {
		await expect(
			readJson(jsonRequest('{"name":"Ahmad"}', 'application/merge-patch+json'), schema)
		).resolves.toEqual({
			name: 'Ahmad'
		});
	});

	it('rejects non-JSON content types including parameter spoofing', async () => {
		await expect(
			readJson(jsonRequest('{}', 'text/plain; charset=application/json'), schema)
		).rejects.toMatchObject({
			status: 415,
			code: 'unsupported_media_type'
		});
	});

	it('rejects oversized declared bodies before reading them', async () => {
		const request = jsonRequest('{}');
		request.headers.set('content-length', '9000');

		await expect(readJson(request, schema)).rejects.toMatchObject({
			status: 413,
			code: 'payload_too_large'
		});
	});

	it('rejects invalid JSON', async () => {
		await expect(readJson(jsonRequest('{nope'), schema)).rejects.toMatchObject({
			status: 400,
			code: 'invalid_json'
		});
	});

	it('returns validation details for schema failures', async () => {
		await expect(readJson(jsonRequest('{"name":""}'), schema)).rejects.toMatchObject({
			status: 422,
			code: 'validation_failed',
			details: [{ path: 'name' }]
		});
	});
});

describe('assertSameOrigin', () => {
	it('allows requests without an Origin header', () => {
		expect(() => assertSameOrigin(originEvent(null))).not.toThrow();
	});

	it('allows exact matching origin', () => {
		expect(() => assertSameOrigin(originEvent('https://portfolio.test'))).not.toThrow();
	});

	it('rejects cross-origin requests even with a spoofed x-forwarded-host header', () => {
		expect(() =>
			assertSameOrigin(originEvent('https://evil.test', { 'x-forwarded-host': 'evil.test' }))
		).toThrowError(expect.objectContaining({ status: 403, code: 'cross_origin_rejected' }));
	});

	it('rejects scheme downgrade mismatches', () => {
		expect(() => assertSameOrigin(originEvent('http://portfolio.test'))).toThrowError(
			expect.objectContaining({ status: 403, code: 'cross_origin_rejected' })
		);
	});

	it('rejects opaque null origins', () => {
		expect(() => assertSameOrigin(originEvent('null'))).toThrowError(
			expect.objectContaining({ status: 403, code: 'invalid_origin' })
		);
	});

	it('rejects malformed origins', () => {
		expect(() => assertSameOrigin(originEvent('not a url'))).toThrowError(
			expect.objectContaining({ status: 403, code: 'invalid_origin' })
		);
	});
});

describe('toErrorResponse', () => {
	it('serializes known HttpErrors and forwards extra headers', async () => {
		const response = toErrorResponse(
			new HttpError(418, 'Short and stout', 'teapot', { hint: 'brew' }),
			'req-1',
			{ 'x-ratelimit-remaining': '9' }
		);

		expect(response.status).toBe(418);
		expect(response.headers.get('x-ratelimit-remaining')).toBe('9');
		await expect(response.json()).resolves.toEqual({
			error: { code: 'teapot', message: 'Short and stout', details: { hint: 'brew' } },
			requestId: 'req-1'
		});
	});

	it('hides internal error details', async () => {
		const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

		const response = toErrorResponse(new Error('database password leaked'), 'req-2');
		expect(response.status).toBe(500);
		await expect(response.json()).resolves.toEqual({
			error: { code: 'internal_error', message: 'Internal server error' },
			requestId: 'req-2'
		});
		expect(spy).toHaveBeenCalledOnce();
		spy.mockRestore();
	});
});
