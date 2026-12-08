<script lang="ts">
	import { onMount } from 'svelte';

	let theme = $state<'light' | 'dark'>('light');

	function applyTheme(next: 'light' | 'dark') {
		theme = next;
		document.documentElement.dataset.theme = next;
		const meta = document.querySelector('meta[name="theme-color"]');
		if (meta) {
			meta.setAttribute('content', next === 'dark' ? '#0d1412' : '#ecefea');
		}
	}

	onMount(() => {
		const current = document.documentElement.dataset.theme;
		theme = current === 'dark' ? 'dark' : 'light';

		const media = window.matchMedia('(prefers-color-scheme: dark)');
		const handleChange = (event: MediaQueryListEvent) => {
			try {
				if (localStorage.getItem('theme')) return;
			} catch {
				// Ignore storage access errors.
			}
			applyTheme(event.matches ? 'dark' : 'light');
		};

		media.addEventListener('change', handleChange);
		return () => media.removeEventListener('change', handleChange);
	});

	function toggle() {
		const next = theme === 'dark' ? 'light' : 'dark';
		applyTheme(next);
		try {
			localStorage.setItem('theme', next);
		} catch {
			// Storage can be unavailable in private modes; the current page still updates.
		}
	}
</script>

<button
	type="button"
	class="theme-toggle"
	onclick={toggle}
	aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
	title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
>
	{#if theme === 'dark'}
		<svg
			width="16"
			height="16"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.6"
			aria-hidden="true"
		>
			<circle cx="12" cy="12" r="4"></circle>
			<path
				d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"
			></path>
		</svg>
	{:else}
		<svg
			width="16"
			height="16"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.6"
			aria-hidden="true"
		>
			<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5Z"></path>
		</svg>
	{/if}
</button>

<style>
	.theme-toggle {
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
			border-color var(--dur-fast) var(--ease-out);
	}

	.theme-toggle svg {
		transition: transform var(--dur-fast) var(--ease-out);
	}

	.theme-toggle:hover {
		color: var(--text);
		border-color: var(--border-strong);
	}

	.theme-toggle:active svg {
		transform: rotate(-18deg) scale(0.92);
	}
</style>
