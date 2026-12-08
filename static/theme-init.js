(function () {
	var theme = 'light';
	try {
		var stored = localStorage.getItem('theme');
		if (stored === 'dark' || stored === 'light') {
			theme = stored;
		} else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
			theme = 'dark';
		}
	} catch {
		theme = 'light';
	}

	document.documentElement.dataset.theme = theme;

	var meta = document.querySelector('meta[name="theme-color"]');
	if (meta) {
		meta.setAttribute('content', theme === 'dark' ? '#0d1412' : '#ecefea');
	}
})();
