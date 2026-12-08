<script lang="ts">
	import { motion } from '#lib/stores/motion.svelte';

	type Props = {
		quiet?: boolean;
	};

	let { quiet = false }: Props = $props();

	let canvas: HTMLCanvasElement | undefined = $state();

	type AccentKind = 'primary' | 'secondary';

	type Point = {
		x: number;
		y: number;
	};

	type Pulse = {
		x: number;
		y: number;
		dir: 0 | 1 | 2 | 3;
		speed: number;
		tailLength: number;
		accent: AccentKind;
		life: number;
		maxLife: number;
		stepsUntilTurn: number;
		history: Point[];
	};

	type NodeRipple = {
		x: number;
		y: number;
		progress: number;
		accent: AccentKind;
	};

	type Palette = {
		gridLine: string;
		crosshair: string;
		nodeDot: string;
		primaryRgb: readonly [number, number, number];
		secondaryRgb: readonly [number, number, number];
		trailAlpha: number;
		headAlpha: number;
		pointerAlpha: number;
	};

	const LIGHT_PALETTE: Palette = {
		gridLine: 'rgba(18, 28, 25, 0.058)',
		crosshair: 'rgba(15, 92, 72, 0.24)',
		nodeDot: 'rgba(15, 92, 72, 0.16)',
		primaryRgb: [15, 92, 72],
		secondaryRgb: [184, 74, 26],
		trailAlpha: 0.52,
		headAlpha: 0.88,
		pointerAlpha: 0.11
	};

	const DARK_PALETTE: Palette = {
		gridLine: 'rgba(232, 237, 233, 0.055)',
		crosshair: 'rgba(90, 196, 164, 0.24)',
		nodeDot: 'rgba(90, 196, 164, 0.16)',
		primaryRgb: [90, 196, 164],
		secondaryRgb: [229, 138, 92],
		trailAlpha: 0.62,
		headAlpha: 0.94,
		pointerAlpha: 0.14
	};

	const DIRS: ReadonlyArray<readonly [number, number]> = [
		[1, 0],
		[0, 1],
		[-1, 0],
		[0, -1]
	];

	function rgba(rgb: readonly [number, number, number], alpha: number): string {
		return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
	}

	$effect(() => {
		const target = canvas;
		if (!target) return;

		const rawCtx = target.getContext('2d');
		if (!rawCtx) return;

		const el: HTMLCanvasElement = target;
		const ctx: CanvasRenderingContext2D = rawCtx;

		const isActive = motion.active;
		let width = 0;
		let height = 0;
		let step = 64;
		let offsetX = 0;
		let offsetY = 0;
		let cols = 0;
		let rows = 0;
		let palette: Palette =
			document.documentElement.dataset.theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;

		let pulses: Pulse[] = [];
		let ripples: NodeRipple[] = [];
		let rafId: number | null = null;
		let lastTime = 0;

		const finePointer = window.matchMedia('(pointer: fine)').matches;
		let pointerTargetX = -999;
		let pointerTargetY = -999;
		let pointerX = -999;
		let pointerY = -999;
		let pointerOpacity = 0;
		let pointerInside = false;

		function gridX(col: number): number {
			return offsetX + col * step;
		}

		function gridY(row: number): number {
			return offsetY + row * step;
		}

		function spawnPulse(staggerLife = false): Pulse {
			const maxCol = Math.max(2, cols - 2);
			const maxRow = Math.max(2, rows - 2);
			const col = 1 + Math.floor(Math.random() * maxCol);
			const row = 1 + Math.floor(Math.random() * maxRow);
			const x = gridX(col);
			const y = gridY(row);
			const dir = Math.floor(Math.random() * 4) as 0 | 1 | 2 | 3;
			const maxLife = 6.5 + Math.random() * 5.5;
			const accent: AccentKind = Math.random() < 0.16 ? 'secondary' : 'primary';

			return {
				x,
				y,
				dir,
				speed: 30 + Math.random() * 20,
				tailLength: 96 + Math.random() * 72,
				accent,
				life: staggerLife ? Math.random() * maxLife * 0.65 : 0,
				maxLife,
				stepsUntilTurn: 2 + Math.floor(Math.random() * 4),
				history: [{ x, y }]
			};
		}

		function seedPulses() {
			const targetCount = width < 768 ? 4 : 8;
			pulses = Array.from({ length: targetCount }, () => spawnPulse(true));
			ripples = [];
		}

		function resize() {
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = window.innerWidth;
			height = window.innerHeight;
			step = width < 768 ? 56 : 64;
			cols = Math.ceil(width / step) + 1;
			rows = Math.ceil(height / step) + 1;
			offsetX = ((width % step) * 0.5) | 0;
			offsetY = ((height % step) * 0.5) | 0;

			el.width = Math.round(width * dpr);
			el.height = Math.round(height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

			seedPulses();
			renderStaticOrFrame(0);
		}

		function drawGrid() {
			ctx.strokeStyle = palette.gridLine;
			ctx.lineWidth = 1;
			ctx.beginPath();

			for (let c = 0; c <= cols; c++) {
				const x = Math.floor(gridX(c)) + 0.5;
				ctx.moveTo(x, 0);
				ctx.lineTo(x, height);
			}

			for (let r = 0; r <= rows; r++) {
				const y = Math.floor(gridY(r)) + 0.5;
				ctx.moveTo(0, y);
				ctx.lineTo(width, y);
			}
			ctx.stroke();

			// Architectural registration crosshairs at periodic intersections
			ctx.strokeStyle = palette.crosshair;
			ctx.lineWidth = 1;
			ctx.beginPath();
			const arm = 3.5;

			for (let c = 1; c < cols; c += 3) {
				const x = Math.floor(gridX(c)) + 0.5;
				for (let r = 1; r < rows; r += 3) {
					const y = Math.floor(gridY(r)) + 0.5;
					ctx.moveTo(x - arm, y);
					ctx.lineTo(x + arm, y);
					ctx.moveTo(x, y - arm);
					ctx.lineTo(x, y + arm);
				}
			}
			ctx.stroke();
		}

		function drawPointerGlow() {
			if (!finePointer || pointerOpacity < 0.01) return;

			const radius = 210;
			const grad = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, radius);
			grad.addColorStop(0, rgba(palette.primaryRgb, palette.pointerAlpha * pointerOpacity));
			grad.addColorStop(
				0.55,
				rgba(palette.primaryRgb, palette.pointerAlpha * 0.35 * pointerOpacity)
			);
			grad.addColorStop(1, rgba(palette.primaryRgb, 0));

			ctx.fillStyle = grad;
			ctx.beginPath();
			ctx.arc(pointerX, pointerY, radius, 0, Math.PI * 2);
			ctx.fill();

			// Highlight nearest grid nodes around pointer
			const minCol = Math.max(0, Math.floor((pointerX - radius - offsetX) / step));
			const maxCol = Math.min(cols, Math.ceil((pointerX + radius - offsetX) / step));
			const minRow = Math.max(0, Math.floor((pointerY - radius - offsetY) / step));
			const maxRow = Math.min(rows, Math.ceil((pointerY + radius - offsetY) / step));

			for (let c = minCol; c <= maxCol; c++) {
				const nx = gridX(c);
				for (let r = minRow; r <= maxRow; r++) {
					const ny = gridY(r);
					const dist = Math.hypot(nx - pointerX, ny - pointerY);
					if (dist > radius) continue;

					const strength = (1 - dist / radius) * pointerOpacity;
					ctx.fillStyle = rgba(palette.primaryRgb, 0.38 * strength);
					ctx.beginPath();
					ctx.arc(nx, ny, 1.6, 0, Math.PI * 2);
					ctx.fill();
				}
			}
		}

		function drawStaticAccents() {
			// Calm architectural telemetry accents when motion is paused or reduced
			const anchors: Array<{
				c: number;
				r: number;
				len: number;
				horiz: boolean;
				accent: AccentKind;
			}> = [
				{
					c: Math.max(1, Math.floor(cols * 0.2)),
					r: Math.max(1, Math.floor(rows * 0.25)),
					len: 2,
					horiz: true,
					accent: 'primary'
				},
				{
					c: Math.max(2, Math.floor(cols * 0.72)),
					r: Math.max(1, Math.floor(rows * 0.32)),
					len: 2,
					horiz: false,
					accent: 'primary'
				},
				{
					c: Math.max(1, Math.floor(cols * 0.56)),
					r: Math.max(2, Math.floor(rows * 0.68)),
					len: 1.5,
					horiz: true,
					accent: 'secondary'
				}
			];

			for (const a of anchors) {
				const rgb = a.accent === 'primary' ? palette.primaryRgb : palette.secondaryRgb;
				const x1 = Math.floor(gridX(a.c)) + 0.5;
				const y1 = Math.floor(gridY(a.r)) + 0.5;
				const x2 = a.horiz ? x1 + step * a.len : x1;
				const y2 = a.horiz ? y1 : y1 + step * a.len;

				const grad = ctx.createLinearGradient(x1, y1, x2, y2);
				grad.addColorStop(0, rgba(rgb, 0));
				grad.addColorStop(1, rgba(rgb, palette.trailAlpha * 0.7));

				ctx.strokeStyle = grad;
				ctx.lineWidth = 1.5;
				ctx.beginPath();
				ctx.moveTo(x1, y1);
				ctx.lineTo(x2, y2);
				ctx.stroke();

				ctx.fillStyle = rgba(rgb, palette.headAlpha * 0.65);
				ctx.beginPath();
				ctx.arc(x2, y2, 2.2, 0, Math.PI * 2);
				ctx.fill();
			}
		}

		function advancePulse(p: Pulse, dt: number): boolean {
			p.life += dt;
			if (p.life >= p.maxLife) return false;

			const [dx, dy] = DIRS[p.dir];
			const move = p.speed * dt;
			const prevX = p.x;
			const prevY = p.y;
			const nextX = prevX + dx * move;
			const nextY = prevY + dy * move;

			// Detect crossing a grid line along axis of travel
			let crossedIntersection = false;
			let snapX = nextX;
			let snapY = nextY;

			if (dx !== 0) {
				const prevIndex = Math.floor((prevX - offsetX) / step);
				const nextIndex = Math.floor((nextX - offsetX) / step);
				if (prevIndex !== nextIndex) {
					const crossCol = dx > 0 ? nextIndex : prevIndex;
					snapX = gridX(crossCol);
					crossedIntersection = true;
				}
			} else if (dy !== 0) {
				const prevIndex = Math.floor((prevY - offsetY) / step);
				const nextIndex = Math.floor((nextY - offsetY) / step);
				if (prevIndex !== nextIndex) {
					const crossRow = dy > 0 ? nextIndex : prevIndex;
					snapY = gridY(crossRow);
					crossedIntersection = true;
				}
			}

			if (crossedIntersection) {
				p.stepsUntilTurn -= 1;
				if (p.stepsUntilTurn <= 0) {
					p.history.push({ x: snapX, y: snapY });
					const turnOffset = Math.random() < 0.5 ? 1 : 3;
					p.dir = ((p.dir + turnOffset) % 4) as 0 | 1 | 2 | 3;
					p.stepsUntilTurn = 2 + Math.floor(Math.random() * 4);

					if (ripples.length < 18) {
						ripples.push({ x: snapX, y: snapY, progress: 0, accent: p.accent });
					}

					const remaining = Math.max(0, move - Math.hypot(snapX - prevX, snapY - prevY));
					const [ndx, ndy] = DIRS[p.dir];
					p.x = snapX + ndx * remaining;
					p.y = snapY + ndy * remaining;
				} else {
					p.x = nextX;
					p.y = nextY;
				}
			} else {
				p.x = nextX;
				p.y = nextY;
			}

			if (p.x < -step || p.x > width + step || p.y < -step || p.y > height + step) {
				return false;
			}

			// Trim history so total polyline length stays bounded to p.tailLength
			const pts = [...p.history, { x: p.x, y: p.y }];
			let accum = 0;
			const trimmed: Point[] = [{ x: p.x, y: p.y }];

			for (let i = pts.length - 1; i > 0; i--) {
				const a = pts[i];
				const b = pts[i - 1];
				const seg = Math.hypot(a.x - b.x, a.y - b.y);
				if (accum + seg >= p.tailLength) {
					const ratio = seg > 0 ? (p.tailLength - accum) / seg : 0;
					trimmed.push({
						x: a.x + (b.x - a.x) * ratio,
						y: a.y + (b.y - a.y) * ratio
					});
					break;
				}
				accum += seg;
				trimmed.push(b);
			}

			trimmed.reverse();
			// Store history without the live head point (which we always append when drawing)
			p.history = trimmed.slice(0, -1);
			if (p.history.length === 0) {
				p.history.push({ x: p.x, y: p.y });
			}

			return true;
		}

		function drawPulses() {
			for (const p of pulses) {
				const fadeIn = Math.min(1, p.life / 1.1);
				const fadeOut = Math.min(1, (p.maxLife - p.life) / 1.2);
				const envelope = Math.max(0, Math.min(fadeIn, fadeOut));
				if (envelope <= 0.01) continue;

				const rgb = p.accent === 'primary' ? palette.primaryRgb : palette.secondaryRgb;
				const pts = [...p.history, { x: p.x, y: p.y }];
				if (pts.length < 2) continue;

				// Draw segmented polyline with smoothly increasing opacity toward head
				let totalLen = 0;
				const segLens: number[] = [];
				for (let i = 1; i < pts.length; i++) {
					const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
					segLens.push(l);
					totalLen += l;
				}
				if (totalLen < 1) continue;

				let walked = 0;
				ctx.lineWidth = 1.6;
				ctx.lineCap = 'round';
				ctx.lineJoin = 'round';

				for (let i = 1; i < pts.length; i++) {
					const a = pts[i - 1];
					const b = pts[i];
					const t0 = walked / totalLen;
					walked += segLens[i - 1];
					const t1 = walked / totalLen;

					const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
					grad.addColorStop(0, rgba(rgb, t0 * t0 * palette.trailAlpha * envelope));
					grad.addColorStop(1, rgba(rgb, t1 * t1 * palette.trailAlpha * envelope));

					ctx.strokeStyle = grad;
					ctx.beginPath();
					ctx.moveTo(a.x, a.y);
					ctx.lineTo(b.x, b.y);
					ctx.stroke();
				}

				// Soft halo + crisp signal head
				const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 9);
				halo.addColorStop(0, rgba(rgb, 0.34 * envelope));
				halo.addColorStop(1, rgba(rgb, 0));
				ctx.fillStyle = halo;
				ctx.beginPath();
				ctx.arc(p.x, p.y, 9, 0, Math.PI * 2);
				ctx.fill();

				ctx.fillStyle = rgba(rgb, palette.headAlpha * envelope);
				ctx.beginPath();
				ctx.arc(p.x, p.y, 2.1, 0, Math.PI * 2);
				ctx.fill();
			}
		}

		function drawRipples(dt: number) {
			const nextRipples: NodeRipple[] = [];
			for (const r of ripples) {
				r.progress += dt / 1.15;
				if (r.progress >= 1) continue;

				const ease = 1 - Math.pow(1 - r.progress, 3);
				const alpha = (1 - r.progress) * 0.42;
				const rgb = r.accent === 'primary' ? palette.primaryRgb : palette.secondaryRgb;
				const radius = 3 + ease * 13;

				ctx.strokeStyle = rgba(rgb, alpha);
				ctx.lineWidth = 1;
				ctx.beginPath();
				ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
				ctx.stroke();

				nextRipples.push(r);
			}
			ripples = nextRipples;
		}

		function renderStaticOrFrame(dt: number) {
			ctx.clearRect(0, 0, width, height);
			drawGrid();

			if (!isActive) {
				drawStaticAccents();
				return;
			}

			if (finePointer) {
				if (pointerInside) {
					pointerX += (pointerTargetX - pointerX) * Math.min(1, dt * 8);
					pointerY += (pointerTargetY - pointerY) * Math.min(1, dt * 8);
					pointerOpacity += (1 - pointerOpacity) * Math.min(1, dt * 5);
				} else {
					pointerOpacity += (0 - pointerOpacity) * Math.min(1, dt * 3.5);
				}
				drawPointerGlow();
			}

			const targetCount = width < 768 ? 4 : 8;
			const alive: Pulse[] = [];
			for (const p of pulses) {
				if (advancePulse(p, dt)) {
					alive.push(p);
				}
			}
			while (alive.length < targetCount) {
				alive.push(spawnPulse(false));
			}
			pulses = alive;

			drawRipples(dt);
			drawPulses();
		}

		function loop(now: number) {
			if (!isActive || document.hidden) {
				rafId = null;
				return;
			}
			const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
			lastTime = now;
			renderStaticOrFrame(dt);
			rafId = window.requestAnimationFrame(loop);
		}

		function startLoop() {
			if (!isActive || document.hidden || rafId !== null) return;
			lastTime = 0;
			rafId = window.requestAnimationFrame(loop);
		}

		function stopLoop() {
			if (rafId !== null) {
				window.cancelAnimationFrame(rafId);
				rafId = null;
			}
		}

		const onVisibility = () => {
			if (document.hidden) stopLoop();
			else startLoop();
		};

		const onPointerMove = (event: PointerEvent) => {
			if (!finePointer) return;
			pointerTargetX = event.clientX;
			pointerTargetY = event.clientY;
			if (!pointerInside) {
				pointerX = event.clientX;
				pointerY = event.clientY;
				pointerInside = true;
			}
		};

		const onPointerLeave = () => {
			pointerInside = false;
		};

		const themeObserver = new MutationObserver(() => {
			palette = document.documentElement.dataset.theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
			if (!isActive) {
				renderStaticOrFrame(0);
			}
		});
		themeObserver.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['data-theme']
		});

		let resizeTimer: ReturnType<typeof setTimeout> | undefined;
		const onResize = () => {
			clearTimeout(resizeTimer);
			resizeTimer = setTimeout(resize, 120);
		};

		resize();
		if (isActive) {
			startLoop();
		}

		window.addEventListener('resize', onResize, { passive: true });
		document.addEventListener('visibilitychange', onVisibility);
		if (finePointer && isActive) {
			window.addEventListener('pointermove', onPointerMove, { passive: true });
			document.addEventListener('pointerleave', onPointerLeave);
		}

		return () => {
			stopLoop();
			clearTimeout(resizeTimer);
			themeObserver.disconnect();
			window.removeEventListener('resize', onResize);
			document.removeEventListener('visibilitychange', onVisibility);
			window.removeEventListener('pointermove', onPointerMove);
			document.removeEventListener('pointerleave', onPointerLeave);
		};
	});
</script>

<div
	class="telemetry-bg"
	class:quiet
	class:paused={!motion.active}
	aria-hidden="true"
	data-motion={motion.active ? 'active' : 'paused'}
>
	<div class="ambient-layer">
		<div class="ambient-orb primary"></div>
		<div class="ambient-orb secondary"></div>
	</div>
	<canvas bind:this={canvas} class="grid-canvas"></canvas>
</div>

<style>
	.telemetry-bg {
		position: fixed;
		inset: 0;
		z-index: 0;
		pointer-events: none;
		overflow: hidden;
		opacity: 1;
		transition: opacity 420ms var(--ease-out);
	}

	.telemetry-bg.quiet {
		opacity: 0.42;
	}

	.ambient-layer {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}

	.ambient-orb {
		position: absolute;
		border-radius: 50%;
		will-change: transform;
	}

	.ambient-orb.primary {
		top: -18vh;
		right: -10vw;
		width: min(74vw, 760px);
		height: min(74vw, 760px);
		background: radial-gradient(circle, var(--bg-glow-1) 0%, transparent 68%);
		animation: ambient-drift-a 28s ease-in-out infinite alternate;
	}

	.ambient-orb.secondary {
		bottom: -22vh;
		left: -12vw;
		width: min(64vw, 640px);
		height: min(64vw, 640px);
		background: radial-gradient(circle, var(--bg-glow-2) 0%, transparent 70%);
		animation: ambient-drift-b 34s ease-in-out infinite alternate;
	}

	.telemetry-bg.paused .ambient-orb {
		animation-play-state: paused;
	}

	.grid-canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		mask-image: radial-gradient(
			ellipse 92% 84% at 50% 34%,
			#000 32%,
			rgba(0, 0, 0, 0.5) 74%,
			transparent 100%
		);
		-webkit-mask-image: radial-gradient(
			ellipse 92% 84% at 50% 34%,
			#000 32%,
			rgba(0, 0, 0, 0.5) 74%,
			transparent 100%
		);
	}

	@keyframes ambient-drift-a {
		0% {
			transform: translate3d(0, 0, 0) scale(1);
		}
		50% {
			transform: translate3d(-4vw, 5vh, 0) scale(1.06);
		}
		100% {
			transform: translate3d(2vw, 9vh, 0) scale(0.96);
		}
	}

	@keyframes ambient-drift-b {
		0% {
			transform: translate3d(0, 0, 0) scale(1);
		}
		50% {
			transform: translate3d(5vw, -4vh, 0) scale(1.08);
		}
		100% {
			transform: translate3d(-2vw, -8vh, 0) scale(0.95);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.ambient-orb {
			animation: none;
		}
	}
</style>
