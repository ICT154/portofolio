<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { slide } from 'svelte/transition';
	import { navigation, site } from '#lib/config/site';
	import MotionToggle from './MotionToggle.svelte';
	import ThemeToggle from './ThemeToggle.svelte';

	let menuOpen = $state(false);

	function isActive(href: string): boolean {
		const path = page.url.pathname;
		return href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`);
	}

	function closeMenu() {
		menuOpen = false;
	}

	afterNavigate(() => {
		menuOpen = false;
	});

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && menuOpen) {
			menuOpen = false;
		}
	}
</script>

<svelte:window onkeydown={onKeydown} />

<header class="site-header">
	<div class="container header-inner">
		<a class="brand" href={resolve('/')} aria-label="{site.name} — home">
			<span class="brand-mark">{site.monogram}</span>
			<span>{site.name}</span>
		</a>

		<nav class="nav desktop-nav" aria-label="Primary">
			{#each navigation as item (item.href)}
				<a href={resolve(item.href)} aria-current={isActive(item.href) ? 'page' : undefined}>
					{item.label}
				</a>
			{/each}
			<div class="header-controls">
				<MotionToggle />
				<ThemeToggle />
			</div>
		</nav>

		<div class="mobile-controls">
			<MotionToggle />
			<ThemeToggle />
			<button
				type="button"
				class="menu-toggle"
				aria-expanded={menuOpen}
				aria-controls="mobile-nav"
				aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
				onclick={() => (menuOpen = !menuOpen)}
			>
				{#if menuOpen}
					<svg
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						aria-hidden="true"
					>
						<path d="M18 6 6 18M6 6l12 12"></path>
					</svg>
				{:else}
					<svg
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						aria-hidden="true"
					>
						<path d="M4 7h16M4 12h16M4 17h16"></path>
					</svg>
				{/if}
			</button>
		</div>
	</div>

	{#if menuOpen}
		<nav
			id="mobile-nav"
			class="mobile-nav"
			aria-label="Mobile primary"
			transition:slide={{ duration: 180 }}
		>
			<div class="container mobile-nav-inner">
				{#each navigation as item (item.href)}
					<a
						href={resolve(item.href)}
						aria-current={isActive(item.href) ? 'page' : undefined}
						onclick={closeMenu}
					>
						{item.label}
					</a>
				{/each}
			</div>
		</nav>
	{/if}
</header>

<style>
	.header-controls {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		margin-left: 0.25rem;
	}

	.mobile-controls {
		display: none;
		align-items: center;
		gap: 0.4rem;
	}

	.menu-toggle {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--muted);
	}

	.menu-toggle:hover {
		color: var(--text);
		border-color: var(--border-strong);
	}

	.mobile-nav {
		border-top: 1px solid var(--border);
		background: var(--surface);
	}

	.mobile-nav-inner {
		display: grid;
		padding-block: 0.5rem;
	}

	.mobile-nav a {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		padding-block: 0.5rem;
		border-bottom: 1px solid var(--border);
		color: var(--muted);
		font-size: 0.9375rem;
		text-decoration: none;
	}

	.mobile-nav a:last-child {
		border-bottom: 0;
	}

	.mobile-nav a[aria-current='page'] {
		color: var(--text);
		font-weight: 600;
	}

	@media (max-width: 720px) {
		.desktop-nav {
			display: none;
		}

		.mobile-controls {
			display: flex;
		}
	}
</style>
