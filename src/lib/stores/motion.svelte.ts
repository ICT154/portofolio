type MotionPreference = 'auto' | 'paused' | 'running';

const STORAGE_KEY = 'bg-motion';

let preference = $state<MotionPreference>('auto');
let reducedMotion = $state(false);

const active = $derived(
	preference === 'running' ? true : preference === 'paused' ? false : !reducedMotion
);

export const motion = {
	get preference() {
		return preference;
	},
	get reducedMotion() {
		return reducedMotion;
	},
	get active() {
		return active;
	}
};

export function initMotion(): () => void {
	if (typeof window === 'undefined') return () => {};

	try {
		const stored = localStorage.getItem(STORAGE_KEY);
		if (stored === 'paused' || stored === 'running') {
			preference = stored;
		}
	} catch {
		// Ignore storage access errors in restricted browsing contexts.
	}

	const media = window.matchMedia('(prefers-reduced-motion: reduce)');
	reducedMotion = media.matches;

	const handleChange = (event: MediaQueryListEvent) => {
		reducedMotion = event.matches;
	};

	media.addEventListener('change', handleChange);
	return () => media.removeEventListener('change', handleChange);
}

export function toggleMotion(): void {
	const next: MotionPreference = active ? 'paused' : 'running';
	preference = next;

	try {
		localStorage.setItem(STORAGE_KEY, next);
	} catch {
		// Ignore storage access errors; current session still reflects the toggle.
	}
}
