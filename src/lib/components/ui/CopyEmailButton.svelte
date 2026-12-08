<script lang="ts">
	let { email }: { email: string } = $props();

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	$effect(() => {
		return () => clearTimeout(timer);
	});

	async function copy() {
		try {
			await navigator.clipboard.writeText(email);
			copied = true;
			clearTimeout(timer);
			timer = setTimeout(() => {
				copied = false;
			}, 1_800);
		} catch {
			copied = false;
		}
	}
</script>

<button
	type="button"
	class="copy-email mono"
	onclick={copy}
	aria-label={copied ? 'Email copied to clipboard' : `Copy ${email}`}
>
	{copied ? 'Copied' : 'Copy'}
</button>
<span class="visually-hidden" role="status" aria-live="polite">
	{copied ? `${email} copied to clipboard` : ''}
</span>

<style>
	.copy-email {
		display: inline-flex;
		align-items: center;
		padding: 0.15rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface-2);
		color: var(--muted);
		font-size: 0.6875rem;
		line-height: 1.5;
		transition:
			color var(--dur-fast) var(--ease-out),
			border-color var(--dur-fast) var(--ease-out),
			transform var(--dur-fast) var(--ease-out);
	}

	.copy-email:hover {
		color: var(--text);
		border-color: var(--border-strong);
	}

	.copy-email:active {
		transform: translateY(1px);
	}
</style>
