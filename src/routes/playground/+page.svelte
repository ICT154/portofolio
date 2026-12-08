<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Seo from '#lib/components/seo/Seo.svelte';
	import { site } from '#lib/config/site';
	import { defaultBody, endpoints, type PlaygroundEndpoint } from '#lib/playground/endpoints';

	type Result = {
		status: number;
		statusText: string;
		ms: number;
		size: number;
		body: string;
		headers: Array<[string, string]>;
	};

	const HIGHLIGHTED_HEADERS = new Set([
		'x-request-id',
		'x-ratelimit-limit',
		'x-ratelimit-remaining',
		'x-ratelimit-reset',
		'retry-after',
		'cache-control',
		'content-type'
	]);

	let selectedId = $state(endpoints[0].id);
	let body = $state(defaultBody(endpoints[0]));
	let tagFilter = $state('');
	let limitFilter = $state('');
	let loading = $state(false);
	let error = $state('');
	let result = $state<Result | null>(null);
	let activeTab = $state<'body' | 'headers'>('body');
	let copied = $state(false);
	let copiedResponse = $state(false);

	const selected = $derived(
		endpoints.find((endpoint) => endpoint.id === selectedId) ?? endpoints[0]
	);

	const origin = $derived(
		page.url.hostname === 'localhost' || page.url.hostname === '127.0.0.1'
			? page.url.origin
			: site.url
	);

	const requestPath = $derived.by(() => {
		if (!selected.supportsProjectQuery) return selected.path;
		const pairs: string[] = [];
		if (tagFilter.trim()) pairs.push(`tag=${encodeURIComponent(tagFilter.trim())}`);
		if (limitFilter.trim()) pairs.push(`limit=${encodeURIComponent(limitFilter.trim())}`);
		return pairs.length > 0 ? `${selected.path}?${pairs.join('&')}` : selected.path;
	});

	function choose(event: Event) {
		const id = (event.currentTarget as HTMLSelectElement).value;
		selectedId = id;
		const endpoint = endpoints.find((item) => item.id === id) ?? endpoints[0];
		body = defaultBody(endpoint);
		tagFilter = '';
		limitFilter = '';
		result = null;
		error = '';
		activeTab = 'body';
	}

	function shellQuote(value: string) {
		return `'${value.replaceAll("'", "'\\''")}'`;
	}

	function buildCurl(endpoint: PlaygroundEndpoint = selected) {
		const parts = [`curl -i ${shellQuote(`${origin}${requestPath}`)}`];
		if (endpoint.method === 'POST') {
			parts.push('-X POST');
			parts.push(`-H ${shellQuote('content-type: application/json')}`);
			parts.push(`--data ${shellQuote(body)}`);
		}
		return parts.join(' \\\n  ');
	}

	async function send() {
		error = '';
		result = null;

		let payload: string | undefined;
		if (selected.method === 'POST') {
			try {
				JSON.parse(body);
			} catch {
				error = 'Request body must be valid JSON before it can be sent.';
				return;
			}
			payload = body;
		}

		loading = true;
		const started = performance.now();

		try {
			const response = await fetch(requestPath, {
				method: selected.method,
				headers: {
					accept: 'application/json',
					...(payload ? { 'content-type': 'application/json' } : {})
				},
				body: payload,
				credentials: 'same-origin'
			});

			const text = await response.text();
			let pretty = text;
			try {
				pretty = JSON.stringify(JSON.parse(text), null, 2);
			} catch {
				// Non-JSON responses are displayed verbatim.
			}

			result = {
				status: response.status,
				statusText: response.statusText,
				ms: Math.round(performance.now() - started),
				size: new TextEncoder().encode(text).byteLength,
				body: pretty,
				headers: [...response.headers.entries()].sort(([a], [b]) => a.localeCompare(b))
			};
		} catch (cause) {
			error = cause instanceof Error ? cause.message : 'Request failed';
		} finally {
			loading = false;
		}
	}

	async function copyCurl() {
		try {
			await navigator.clipboard.writeText(buildCurl());
			copied = true;
			setTimeout(() => (copied = false), 1_500);
		} catch {
			copied = false;
		}
	}

	async function copyResponse() {
		if (!result) return;
		try {
			await navigator.clipboard.writeText(result.body);
			copiedResponse = true;
			setTimeout(() => (copiedResponse = false), 1_500);
		} catch {
			copiedResponse = false;
		}
	}

	function onBodyKeydown(event: KeyboardEvent) {
		if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !loading) {
			event.preventDefault();
			void send();
		}
	}

	function headerValue(name: string) {
		return result?.headers.find(([key]) => key === name)?.[1];
	}
</script>

<Seo
	title="API playground"
	description="Try the portfolio's rate-limited, validated API endpoints directly from the browser."
/>

<section class="section">
	<div class="container">
		<h1>API playground</h1>
		<p class="lede page-lede">
			These endpoints run on the same server. They validate input, enforce a per-IP sliding-window
			rate limit, and return a request ID for tracing. The write endpoint is limited to 10 requests
			per minute.
		</p>

		<div class="playground">
			<form
				class="card controls"
				onsubmit={(event) => {
					event.preventDefault();
					void send();
				}}
			>
				<div class="field">
					<label for="endpoint">Endpoint</label>
					<select id="endpoint" class="select" value={selectedId} onchange={choose}>
						{#each endpoints as endpoint (endpoint.id)}
							<option value={endpoint.id}>{endpoint.label}</option>
						{/each}
					</select>
				</div>

				<div class="endpoint-meta">
					<span class="tag">{selected.method}</span>
					<code>{requestPath}</code>
				</div>
				<p class="muted endpoint-description">{selected.description}</p>

				{#if selected.supportsProjectQuery}
					<div class="query-grid">
						<div class="field">
							<label for="query-tag">Tag (optional)</label>
							<input
								id="query-tag"
								class="input"
								type="text"
								autocomplete="off"
								placeholder="e.g. TypeScript…"
								maxlength="32"
								bind:value={tagFilter}
							/>
						</div>
						<div class="field">
							<label for="query-limit">Limit (1–12)</label>
							<input
								id="query-limit"
								class="input"
								type="text"
								inputmode="numeric"
								autocomplete="off"
								placeholder="12"
								bind:value={limitFilter}
							/>
						</div>
					</div>
				{/if}

				{#if selected.method === 'POST'}
					<div class="field">
						<label for="body">JSON body</label>
						{#if selected.presets?.length}
							<div class="preset-bar" aria-label="Payload presets">
								{#each selected.presets as preset (preset.label)}
									<button
										type="button"
										class="filter-chip"
										aria-pressed={body === preset.body}
										onclick={() => {
											body = preset.body;
											error = '';
										}}
									>
										{preset.label}
									</button>
								{/each}
							</div>
						{/if}
						<textarea
							id="body"
							class="textarea"
							bind:value={body}
							onkeydown={onBodyKeydown}
							spellcheck="false"
							aria-describedby="body-help"></textarea>
						<p id="body-help" class="mono muted help">
							Maximum 8 KB. Unknown fields are rejected. Press Ctrl+Enter to send.
						</p>
					</div>
				{/if}

				<div class="cluster actions">
					<button class="button" type="submit" disabled={loading}>
						{loading ? 'Sending…' : 'Send request'}
					</button>
					<button class="button secondary small" type="button" onclick={copyCurl}>
						{copied ? 'Copied' : 'Copy cURL'}
					</button>
				</div>

				<pre class="curl mono">{buildCurl()}</pre>
			</form>

			<div class="card response" aria-live="polite">
				<div class="response-head">
					<div>
						<h2>Response</h2>
					</div>
					{#if result}
						<div class="status-line mono">
							<span class="status-dot {result.status < 400 ? 'ok' : 'fail'}"></span>
							<span>{result.status} {result.statusText}</span>
							<span class="muted">{result.ms} ms</span>
							<span class="muted">{result.size} B</span>
						</div>
					{/if}
				</div>

				{#if error}
					<p class="error">{error}</p>
				{:else if loading}
					<p class="muted">Waiting for the server…</p>
				{:else if result}
					<div class="meta-bar mono muted">
						{#if headerValue('x-request-id')}
							<span>Request ID: <code>{headerValue('x-request-id')}</code></span>
						{/if}
						{#if headerValue('x-ratelimit-remaining')}
							<span>
								Quota: {headerValue('x-ratelimit-remaining')} / {headerValue('x-ratelimit-limit')}
							</span>
						{/if}
					</div>

					<div class="tabs-row">
						<div class="tabs" role="tablist" aria-label="Response view">
							<button
								type="button"
								role="tab"
								class="filter-chip"
								aria-selected={activeTab === 'body'}
								onclick={() => (activeTab = 'body')}
							>
								Body
							</button>
							<button
								type="button"
								role="tab"
								class="filter-chip"
								aria-selected={activeTab === 'headers'}
								onclick={() => (activeTab = 'headers')}
							>
								Headers ({result.headers.length})
							</button>
						</div>
						{#if activeTab === 'body'}
							<button type="button" class="filter-chip" onclick={copyResponse}>
								{copiedResponse ? 'Copied' : 'Copy JSON'}
							</button>
						{/if}
					</div>

					{#if activeTab === 'body'}
						<pre class="output">{result.body}</pre>
					{:else}
						<div class="headers-table-wrap">
							<table class="headers-table">
								<thead>
									<tr>
										<th scope="col">Header</th>
										<th scope="col">Value</th>
									</tr>
								</thead>
								<tbody>
									{#each result.headers as [name, value] (name)}
										<tr class:highlighted={HIGHLIGHTED_HEADERS.has(name)}>
											<td><code>{name}</code></td>
											<td class="mono muted">{value}</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					{/if}
				{:else}
					<p class="muted">
						Choose an endpoint and send a request. Responses are shown without rendering untrusted
						HTML.
					</p>
				{/if}
			</div>
		</div>

		<div class="notes">
			<div>
				<h3>Contract</h3>
				<p class="muted">
					The OpenAPI 3.1 document is available at
					<a
						href={resolve('/openapi.json')}
						data-sveltekit-reload
						data-sveltekit-preload-data="off"
					>
						/openapi.json
					</a>. Error responses share a stable
					<code>{'{ error: { code, message }, requestId }'}</code> shape.
				</p>
			</div>
			<div>
				<h3>Limits</h3>
				<p class="muted">
					Read endpoints: 60/min. Status: 30/min (15s cache). Echo: 10/min. Nginx adds separate edge
					zones in production. Rate-limit state is in-memory and resets on deploy.
				</p>
			</div>
		</div>
	</div>
</section>

<style>
	h1 {
		font-size: clamp(2rem, 5vw, 3.4rem);
		letter-spacing: -0.04em;
	}

	.page-lede {
		margin-top: 1rem;
	}

	.playground {
		display: grid;
		grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
		gap: 1rem;
		margin-top: 2.5rem;
		align-items: start;
	}

	.controls {
		display: grid;
		gap: 1rem;
		padding: 1.25rem;
	}

	.endpoint-meta {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		font-size: 0.8125rem;
		overflow-wrap: anywhere;
	}

	.endpoint-description {
		font-size: 0.875rem;
	}

	.query-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.75rem;
	}

	.preset-bar,
	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.tabs-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.help {
		font-size: 0.6875rem;
	}

	.actions {
		margin-top: 0.25rem;
	}

	.curl {
		overflow-x: auto;
		margin: 0;
		padding: 0.75rem;
		border: 1px solid var(--border);
		background: var(--surface-2);
		font-size: 0.6875rem;
		line-height: 1.6;
		white-space: pre-wrap;
		word-break: break-word;
	}

	.response {
		position: sticky;
		top: 5rem;
		display: grid;
		gap: 1rem;
		padding: 1.25rem;
	}

	.response-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
	}

	.response-head h2 {
		margin-top: 0.3rem;
		font-size: 1.1rem;
	}

	.status-line {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.75rem;
		color: var(--muted);
	}

	.meta-bar {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1.25rem;
		font-size: 0.6875rem;
	}

	.output {
		max-height: 32rem;
	}

	.headers-table-wrap {
		max-height: 32rem;
		overflow: auto;
		border: 1px solid var(--border);
	}

	.headers-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.75rem;
	}

	.headers-table th,
	.headers-table td {
		padding: 0.5rem 0.65rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
		vertical-align: top;
		word-break: break-word;
	}

	.headers-table th {
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--muted);
		background: var(--surface-2);
	}

	.headers-table tr.highlighted td:first-child {
		color: var(--accent);
	}

	.headers-table tbody tr:last-child td {
		border-bottom: 0;
	}

	.error {
		padding: 0.75rem;
		border: 1px solid var(--border);
		border-left: 3px solid var(--danger);
		color: var(--danger);
		font-size: 0.875rem;
	}

	.notes {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 2rem;
		margin-top: 3rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--border);
	}

	.notes h3 {
		font-size: 0.9375rem;
	}

	.notes p {
		margin-top: 0.5rem;
		font-size: 0.875rem;
	}

	@media (max-width: 900px) {
		.playground {
			grid-template-columns: 1fr;
		}

		.response {
			position: static;
		}
	}

	@media (max-width: 640px) {
		.notes,
		.query-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
