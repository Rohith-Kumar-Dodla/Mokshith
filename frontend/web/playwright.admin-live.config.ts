import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: 'admin-live.spec.ts',
  workers: 1,
  globalSetup: './tests/e2e/helpers/adminLiveServer.ts',
  outputDir: '../../testing/artifacts/web/test-results/admin-live',
  use: {
    baseURL: 'http://127.0.0.1:45193',
    browserName: 'chromium',
    serviceWorkers: 'block',
    launchOptions: { executablePath: process.env.P2_CHROMIUM_PATH || undefined },
  },
});
