import type { RequestEvent } from '@sveltejs/kit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { rateLimit, resetRateLimitsForTests, type RateLimitRule } from './rate-limit';

function makeEvent(client = '127.0.0.1', requestId = 'req-test'): RequestEvent {
	return {
		getClientAddress: () => client,
		locals: { requestId }
	} as unknown as RequestEvent;
}

const rule: RateLimitRule = { limit: 2, windowMs: 60_000 };

describe('rateLimit (sliding window counter)', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));
		resetRateLimitsForTests();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('allows requests up to the limit, then rejects with retry metadata', () => {
		const first = rateLimit(makeEvent(), 'test', rule);
		expect(first.response).toBeNull();
		expect(first.headers['x-ratelimit-remaining']).toBe('1');

		const second = rateLimit(makeEvent(), 'test', rule);
		expect(second.response).toBeNull();
		expect(second.headers['x-ratelimit-remaining']).toBe('0');

		const third = rateLimit(makeEvent(), 'test', rule);
		expect(third.response?.status).toBe(429);
		expect(third.headers['retry-after']).toBe('60');
	});

	it('tracks each client independently', () => {
		rateLimit(makeEvent('10.0.0.1'), 'test', rule);
		rateLimit(makeEvent('10.0.0.1'), 'test', rule);

		const otherClient = rateLimit(makeEvent('10.0.0.2'), 'test', rule);
		expect(otherClient.response).toBeNull();
		expect(otherClient.headers['x-ratelimit-remaining']).toBe('1');
	});

	it('weights the previous window across boundaries to prevent 2x boundary bursts', () => {
		// Use full quota near the end of window 0 (at 00:00:55).
		vi.setSystemTime(new Date('2026-01-01T00:00:55.000Z'));
		expect(rateLimit(makeEvent(), 'test', rule).response).toBeNull();
		expect(rateLimit(makeEvent(), 'test', rule).response).toBeNull();

		// 6 seconds later we are at 00:01:01 (prevWeight = 59/60, estimatedBefore ~ 1.96).
		// Another request would push weighted count to ~2.96 > 2 and must be rejected.
		vi.setSystemTime(new Date('2026-01-01T00:01:01.000Z'));
		const burstAttempt = rateLimit(makeEvent(), 'test', rule);
		expect(burstAttempt.response?.status).toBe(429);

		// Once half the new window has elapsed (prevWeight = 0.5, weighted prev = 1.0), 1 request fits.
		vi.setSystemTime(new Date('2026-01-01T00:01:30.000Z'));
		const allowed = rateLimit(makeEvent(), 'test', rule);
		expect(allowed.response).toBeNull();
		expect(allowed.headers['x-ratelimit-remaining']).toBe('0');
	});

	it('resets completely once two windows have elapsed', () => {
		rateLimit(makeEvent(), 'test', rule);
		rateLimit(makeEvent(), 'test', rule);
		expect(rateLimit(makeEvent(), 'test', rule).response?.status).toBe(429);

		vi.advanceTimersByTime(120_001);

		const afterReset = rateLimit(makeEvent(), 'test', rule);
		expect(afterReset.response).toBeNull();
		expect(afterReset.headers['x-ratelimit-remaining']).toBe('1');
	});
});
