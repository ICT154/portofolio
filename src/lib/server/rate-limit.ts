import type { RequestEvent } from '@sveltejs/kit';

export type RateLimitRule = {
	limit: number;
	windowMs: number;
};

export type RateLimitResult = {
	response: Response | null;
	headers: Record<string, string>;
};

export const RATE_LIMITS = {
	read: { limit: 60, windowMs: 60_000 },
	write: { limit: 10, windowMs: 60_000 },
	status: { limit: 30, windowMs: 60_000 }
} satisfies Record<string, RateLimitRule>;

const MAX_BUCKETS = 10_000;

type SlidingWindow = {
	windowStart: number;
	prevCount: number;
	currCount: number;
	windowMs: number;
};

const buckets = new Map<string, SlidingWindow>();

function prune(now: number) {
	if (buckets.size < MAX_BUCKETS) return;

	for (const [key, entry] of buckets) {
		if (now - entry.windowStart >= entry.windowMs * 2) {
			buckets.delete(key);
		}
	}

	while (buckets.size >= MAX_BUCKETS) {
		const oldestKey = buckets.keys().next().value;
		if (!oldestKey) break;
		buckets.delete(oldestKey);
	}
}

export function rateLimit(
	event: RequestEvent,
	name: string,
	rule: RateLimitRule = RATE_LIMITS.read
): RateLimitResult {
	const now = Date.now();
	prune(now);

	let client = 'unknown';
	try {
		client = event.getClientAddress();
	} catch {
		// Some adapters do not expose a client address; the shared fallback is intentional.
	}

	const key = `${name}:${client}`;
	const currentWindowStart = Math.floor(now / rule.windowMs) * rule.windowMs;
	let entry = buckets.get(key);

	if (!entry || currentWindowStart - entry.windowStart >= rule.windowMs * 2) {
		entry = {
			windowStart: currentWindowStart,
			prevCount: 0,
			currCount: 0,
			windowMs: rule.windowMs
		};
	} else if (currentWindowStart > entry.windowStart) {
		entry = {
			windowStart: currentWindowStart,
			prevCount: entry.currCount,
			currCount: 0,
			windowMs: rule.windowMs
		};
	}

	// Refresh insertion order for LRU-style eviction under memory pressure.
	buckets.delete(key);
	buckets.set(key, entry);

	const elapsed = now - entry.windowStart;
	const prevWeight = Math.max(0, 1 - elapsed / rule.windowMs);
	const estimatedBefore = entry.prevCount * prevWeight + entry.currCount;
	const resetAt = entry.windowStart + rule.windowMs;
	const resetSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));

	if (estimatedBefore + 1 > rule.limit) {
		const headers: Record<string, string> = {
			'x-ratelimit-limit': String(rule.limit),
			'x-ratelimit-remaining': '0',
			'x-ratelimit-reset': String(Math.ceil(resetAt / 1000)),
			'retry-after': String(resetSeconds)
		};

		return {
			response: new Response(
				JSON.stringify({
					error: {
						code: 'rate_limited',
						message: `Too many requests. Retry in ${resetSeconds} seconds.`
					},
					requestId: event.locals.requestId
				}),
				{
					status: 429,
					headers: {
						...headers,
						'content-type': 'application/json; charset=utf-8',
						'cache-control': 'no-store'
					}
				}
			),
			headers
		};
	}

	entry.currCount += 1;
	const estimatedAfter = Math.ceil(entry.prevCount * prevWeight + entry.currCount);
	const remaining = Math.max(0, rule.limit - estimatedAfter);

	const headers: Record<string, string> = {
		'x-ratelimit-limit': String(rule.limit),
		'x-ratelimit-remaining': String(remaining),
		'x-ratelimit-reset': String(Math.ceil(resetAt / 1000))
	};

	return { response: null, headers };
}

export function resetRateLimitsForTests() {
	buckets.clear();
}
