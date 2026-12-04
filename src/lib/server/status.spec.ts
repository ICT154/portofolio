import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getStatus, resetStatusCacheForTests } from './status';

describe('getStatus', () => {
	const originalTargets = process.env.STATUS_TARGETS;

	beforeEach(() => {
		resetStatusCacheForTests();
		process.env.STATUS_TARGETS = JSON.stringify([
			{ name: 'Upstream API', url: 'https://api.example.com/internal/health?token=secret' }
		]);
	});

	afterEach(() => {
		process.env.STATUS_TARGETS = originalTargets;
		vi.restoreAllMocks();
	});

	it('caches results for the TTL window and omits raw target URLs', async () => {
		const fetchMock = vi
			.spyOn(globalThis, 'fetch')
			.mockResolvedValue(new Response('ok', { status: 200 }));

		const first = await getStatus();
		expect(first.cached).toBe(false);
		expect(first.status).toBe('operational');
		expect(first.targets).toHaveLength(2);
		expect(first.targets[1]).toMatchObject({
			name: 'Upstream API',
			host: 'api.example.com',
			status: 'up',
			statusCode: 200
		});
		expect('url' in first.targets[1]).toBe(false);

		const second = await getStatus();
		expect(second.cached).toBe(true);
		expect(fetchMock).toHaveBeenCalledTimes(1);
	});

	it('deduplicates concurrent in-flight probes (singleflight)', async () => {
		const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(
			() =>
				new Promise((resolve) => {
					setTimeout(() => resolve(new Response('ok', { status: 200 })), 20);
				})
		);

		const [a, b, c] = await Promise.all([getStatus(), getStatus(), getStatus()]);
		expect(fetchMock).toHaveBeenCalledTimes(1);
		expect(a.status).toBe('operational');
		expect(b.status).toBe('operational');
		expect(c.status).toBe('operational');
	});
});
