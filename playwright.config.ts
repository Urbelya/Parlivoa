import { defineConfig, devices } from '@playwright/test';

/**
 * Tests de bout en bout sur le build de production (vite preview), en émulation iPhone dans Chromium.
 * ⚠️ Ce n'est PAS un test sur un vrai iPhone ni dans WebKit/Safari : voir docs/TEST_REPORT.md.
 */
const iphone = devices['iPhone 13'];
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4173', trace: 'off', locale: 'fr-FR', serviceWorkers: 'allow' },
  projects: [
    { name: 'iphone-13-chromium', use: { ...iphone, browserName: 'chromium', defaultBrowserType: 'chromium' } },
    { name: 'iphone-se-chromium', use: { ...devices['iPhone SE'], browserName: 'chromium', defaultBrowserType: 'chromium' }, grep: /@layout/ },
  ],
  webServer: { command: 'npx vite build && npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: true, timeout: 120_000 },
});
