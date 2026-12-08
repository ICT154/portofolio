<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';

	type TargetStatus = {
		name: string;
		host?: string;
		status: 'up' | 'down' | 'degraded';
		statusCode?: number;
		latencyMs?: number;
	};

	type StatusPayload = {
		status: 'operational' | 'degraded' | 'down';
		checkedAt: string;
		uptimeSeconds: number;
		cached?: boolean;
		targets: TargetStatus[];
	};

	let data = $state<StatusPayload | null>(null);
	let error = $state('');
	let loading = $state(true);
	let refreshing = $state(false);
	let controller: AbortController | null = null;

	async function load(manual = false) {
		controller?.abort();
		const current = new AbortController();
		controller = current;
		if (manual) refreshing = true;

		try {
			const response = await fetch('/api/v1/status', {
				headers: { accept: 'application/json' },
				signal: current.signal
			});
			if (!response.ok) throw new Error(`Status endpoint returned ${response.status}`);
			data = (await response.json()) as StatusPayload;
			error = '';
		} catch (cause) {
			if (cause instanceof DOMException && cause.name === 'AbortError') return;
			error = cause instanceof Error ? cause.message : 'Status endpoint unreachable';
		} finally {
			if (controller === current) {
				loading = false;
				refreshing = false;
			}
		}
	}

	onMount(() => {
		void load();

		const timer = setInterval(() => {
			if (!document.hidden) void load();
		}, 60_000);

		const onVisibility = () => {
			if (!document.hidden) void load();
		};
		document.addEventListener('visibilitychange', onVisibility);

		return () => {
			clearInterval(timer);
			document.removeEventListener('visibilitychange', onVisibility);
			controller?.abort();
		};
	});

	function label(status: StatusPayload['status'] | TargetStatus['status']) {
		return status === 'up' || status === 'operational'
			? 'Operational'
			: status === 'degraded'
				? 'Degraded'
				: 'Down';
	}

	function dotClass(status: StatusPayload['status'] | TargetStatus['status']) {
		return status === 'up' || status === 'operational'
			? 'ok'
			: status === 'degraded'
				? 'warn'
				: 'fail';
	}

	function formatUptime(seconds: number) {
		const days = Math.floor(seconds / 86_400);
		const hours = Math.floor((seconds % 86_400) / 3_600);
		const minutes = Math.floor((seconds % 3_600) / 60);
		if (days > 0) return `${days}d ${hours}h`;
		if (hours > 0) return `${hours}h ${minutes}m`;
		if (minutes > 0) return `${minutes}m`;
		return `${Math.max(0, seconds)}s`;
	}
</script>

<section class="telemetry" aria-labelledby="status-title">
	<header class="telemetry-head">
		<div>
			<h2 id="status-title">Live service status</h2>
			<p class="mono muted endpoint">GET /api/v1/status</p>
		</div>
		<div class="telemetry-actions">
			<button
				type="button"
				class="action-btn"
				onclick={() => void load(true)}
				disabled={refreshing}
				aria-label="Refresh service status"
			>
				{refreshing ? 'Checking…' : 'Refresh'}
			</button>
			<a
				class="action-link"
				href={resolve('/api/v1/status')}
				data-sveltekit-reload
				data-sveltekit-preload-data="off"
			>
				JSON
			</a>
		</div>
	</header>

	<div class="telemetry-body" aria-live="polite">
		{#if loading}
			<div class="skeleton" role="status" aria-label="Checking services">
				<div class="skel-line wide"></div>
				<div class="skel-line"></div>
				<div class="skel-line short"></div>
			</div>
		{:else if error}
			<p class="muted">Status check failed: {error}</p>
		{:else if data}
			<div class="overall">
				<span class="overall-state">
					<span class="status-dot {dotClass(data.status)}"></span>
					<strong>{label(data.status)}</strong>
				</span>
				<span class="mono muted">uptime {formatUptime(data.uptimeSeconds)}</span>
			</div>

			<ul class="targets">
				{#each data.targets as target (target.name)}
					<li>
						<span class="status-dot {dotClass(target.status)}"></span>
						<span class="target-name">
							{target.name}
							{#if target.host}
								<span class="mono target-host">{target.host}</span>
							{/if}
						</span>
						<span class="mono latency">
							{target.latencyMs !== undefined ? `${target.latencyMs} ms` : '—'}
						</span>
					</li>
				{/each}
			</ul>

			<p class="mono muted updated">
				Checked {new Date(data.checkedAt).toLocaleTimeString()}{#if data.cached}
					(cached){/if}
			</p>
		{/if}
	</div>
</section>

<style>
	.telemetry {
		border: 1px solid var(--border);
		border-left: 3px solid var(--accent);
		border-radius: var(--radius);
		background: var(--surface-glass);
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
		box-shadow: inset 0 1px 0 var(--surface-highlight);
		padding: 1.25rem;
	}

	.telemetry-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
	}

	.telemetry-head h2 {
		font-size: 1rem;
		letter-spacing: -0.015em;
	}

	.endpoint {
		margin-top: 0.25rem;
		font-size: 0.75rem;
	}

	.telemetry-actions {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	.action-btn,
	.action-link {
		display: inline-flex;
		align-items: center;
		min-height: 2rem;
		padding: 0.2rem 0.5rem;
		border-radius: var(--radius);
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--muted);
		text-decoration: none;
		transition:
			color var(--dur-fast) var(--ease-out),
			background-color var(--dur-fast) var(--ease-out);
	}

	.action-btn {
		border: 0;
		background: transparent;
	}

	.action-btn:hover,
	.action-link:hover {
		color: var(--accent);
		background: var(--surface-2);
	}

	.action-btn:disabled {
		opacity: 0.5;
		cursor: wait;
	}

	.telemetry-body {
		margin-top: 1rem;
		padding-top: 1rem;
		border-top: 1px solid var(--border);
	}

	.overall {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem;
		font-size: 0.9375rem;
	}

	.overall-state {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
	}

	.targets {
		display: grid;
		gap: 0.6rem;
		margin: 1rem 0 0;
		padding: 0;
		list-style: none;
	}

	.targets li {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 0.6rem;
		font-size: 0.875rem;
	}

	.target-name {
		color: var(--text);
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.4rem;
	}

	.target-host {
		color: var(--muted);
		font-size: 0.75rem;
	}

	.latency {
		color: var(--muted);
		font-size: 0.75rem;
	}

	.updated {
		margin-top: 0.9rem;
		font-size: 0.75rem;
	}

	.skeleton {
		display: grid;
		gap: 0.65rem;
	}

	.skel-line {
		height: 0.85rem;
		width: 78%;
		border-radius: var(--radius);
		background: var(--surface-2);
	}

	.skel-line.wide {
		width: 92%;
		height: 1rem;
	}

	.skel-line.short {
		width: 48%;
		height: 0.7rem;
		margin-top: 0.35rem;
	}
</style>
