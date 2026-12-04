import { site } from '#lib/config/site';

export type TargetStatus = {
	name: string;
	host?: string;
	status: 'up' | 'degraded' | 'down';
	statusCode?: number;
	latencyMs?: number;
};

export type StatusSnapshot = {
	status: 'operational' | 'degraded' | 'down';
	checkedAt: string;
	uptimeSeconds: number;
	cached: boolean;
	targets: TargetStatus[];
};

type ConfiguredTarget = {
	name: string;
	url: string;
	host: string;
};

const CACHE_TTL_MS = 15_000;

let cachedSnapshot: {
	data: Omit<StatusSnapshot, 'cached' | 'uptimeSeconds'>;
	expiresAt: number;
} | null = null;
let inFlight: Promise<Omit<StatusSnapshot, 'cached' | 'uptimeSeconds'>> | null = null;

function configuredTargets(): ConfiguredTarget[] {
	const raw = process.env.STATUS_TARGETS;
	if (!raw) return [];

	let parsed: unknown;
	try {
		parsed = JSON.parse(raw);
	} catch {
		return [];
	}

	if (!Array.isArray(parsed)) return [];

	return parsed.slice(0, 5).flatMap((value): ConfiguredTarget[] => {
		if (!value || typeof value !== 'object') return [];
		const item = value as Record<string, unknown>;
		if (typeof item.name !== 'string' || typeof item.url !== 'string') return [];

		try {
			const url = new URL(item.url);
			if (url.protocol !== 'https:' && url.protocol !== 'http:') return [];
			if (url.username || url.password) return [];
			return [{ name: item.name.slice(0, 60), url: url.href, host: url.host }];
		} catch {
			return [];
		}
	});
}

async function checkTarget(target: ConfiguredTarget): Promise<TargetStatus> {
	const start = performance.now();

	try {
		const response = await fetch(target.url, {
			method: 'GET',
			redirect: 'manual',
			cache: 'no-store',
			headers: { accept: 'application/json, text/plain;q=0.9, */*;q=0.1' },
			signal: AbortSignal.timeout(3_000)
		});

		await response.body?.cancel();
		const latencyMs = Math.round(performance.now() - start);
		return {
			name: target.name,
			host: target.host,
			status: response.status >= 500 ? 'down' : response.ok ? 'up' : 'degraded',
			statusCode: response.status,
			latencyMs
		};
	} catch {
		return {
			name: target.name,
			host: target.host,
			status: 'down',
			latencyMs: Math.round(performance.now() - start)
		};
	}
}

async function probeAll(): Promise<Omit<StatusSnapshot, 'cached' | 'uptimeSeconds'>> {
	const appTarget: TargetStatus = {
		name: 'Portfolio API',
		status: 'up',
		statusCode: 200,
		latencyMs: 0
	};

	const targets = [appTarget, ...(await Promise.all(configuredTargets().map(checkTarget)))];
	const down = targets.filter((target) => target.status === 'down').length;
	const degraded = targets.filter((target) => target.status === 'degraded').length;

	const status: StatusSnapshot['status'] =
		down === targets.length ? 'down' : down > 0 || degraded > 0 ? 'degraded' : 'operational';

	return {
		status,
		checkedAt: new Date().toISOString(),
		targets
	};
}

export async function getStatus(): Promise<StatusSnapshot> {
	const now = Date.now();
	const uptimeSeconds = Math.floor(process.uptime());

	if (cachedSnapshot && now < cachedSnapshot.expiresAt) {
		return {
			...cachedSnapshot.data,
			uptimeSeconds,
			cached: true
		};
	}

	if (!inFlight) {
		inFlight = probeAll()
			.then((result) => {
				cachedSnapshot = {
					data: result,
					expiresAt: Date.now() + CACHE_TTL_MS
				};
				return result;
			})
			.finally(() => {
				inFlight = null;
			});
	}

	const fresh = await inFlight;
	return {
		...fresh,
		uptimeSeconds: Math.floor(process.uptime()),
		cached: false
	};
}

export function resetStatusCacheForTests() {
	cachedSnapshot = null;
	inFlight = null;
}

export function appVersion(): string {
	return process.env.APP_VERSION ?? site.version;
}
