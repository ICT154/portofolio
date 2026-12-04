import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: 'src',
	testMatch: '**/*.e2e.{ts,js}',
	use: {
		baseURL: 'http://127.0.0.1:4173'
	},
	webServer: {
		command: 'npm run build && npm run preview -- --host 127.0.0.1',
		url: 'http://127.0.0.1:4173/api/health',
		reuseExistingServer: !process.env.CI,
		timeout: 120_000
	}
});
