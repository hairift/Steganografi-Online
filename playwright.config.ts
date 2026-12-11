import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: './tests/e2e',
	testMatch: '**/*.e2e.ts',
	timeout: 60_000,
	use: {
		baseURL: 'http://localhost:4173',
		headless: true
	},
	webServer: {
		command: 'npm run build && npm run preview -- --port 4173 --bypass-lock',
		port: 4173,
		timeout: 120_000,
		reuseExistingServer: true
	}
});
