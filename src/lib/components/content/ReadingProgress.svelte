<script lang="ts">
	import { onMount } from 'svelte';

	let progress = $state(0);

	onMount(() => {
		let frame = 0;

		function update() {
			frame = 0;
			const scrollable = document.documentElement.scrollHeight - window.innerHeight;
			progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
		}

		function onScroll() {
			if (frame) return;
			frame = requestAnimationFrame(update);
		}

		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });

		return () => {
			if (frame) cancelAnimationFrame(frame);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	});
</script>

<div class="reading-progress" aria-hidden="true">
	<div class="reading-bar" style:transform="scaleX({progress})"></div>
</div>

<style>
	.reading-progress {
		position: fixed;
		top: 4rem;
		left: 0;
		right: 0;
		z-index: 35;
		height: 2px;
		pointer-events: none;
	}

	.reading-bar {
		height: 100%;
		background: var(--accent);
		transform-origin: 0 50%;
		will-change: transform;
	}

	@media (max-width: 860px) {
		.reading-progress {
			top: 3.5rem;
		}
	}
</style>
