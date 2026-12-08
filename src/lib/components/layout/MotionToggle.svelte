<script lang="ts">
	import { motion, toggleMotion } from '#lib/stores/motion.svelte';

	const label = $derived(
		motion.active ? 'Pause background animation' : 'Resume background animation'
	);
</script>

<button
	type="button"
	class="motion-toggle"
	onclick={toggleMotion}
	aria-pressed={!motion.active}
	aria-label={label}
	title={label}
>
	{#if motion.active}
		<svg
			width="15"
			height="15"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.8"
			stroke-linecap="round"
			aria-hidden="true"
		>
			<path d="M9 6v12M15 6v12"></path>
		</svg>
	{:else}
		<svg
			width="15"
			height="15"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.8"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M8 6.5v11l9-5.5-9-5.5Z"></path>
		</svg>
	{/if}
</button>

<style>
	.motion-toggle {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--muted);
		transition:
			color var(--dur-fast) var(--ease-out),
			border-color var(--dur-fast) var(--ease-out),
			background-color var(--dur-fast) var(--ease-out);
	}

	.motion-toggle svg {
		transition: transform var(--dur-fast) var(--ease-out);
	}

	.motion-toggle:hover {
		color: var(--text);
		border-color: var(--border-strong);
	}

	.motion-toggle[aria-pressed='true'] {
		color: var(--accent);
		border-color: color-mix(in srgb, var(--accent) 45%, var(--border));
	}

	.motion-toggle:active svg {
		transform: scale(0.9);
	}
</style>
