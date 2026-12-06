import { defineConfig } from '@playwright/test';
import { p2WebOrigin } from './tests/e2e/helpers/localBrowser';

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: ['auth.spec.ts', 'navigation.spec.ts', 'p2-portal.spec.ts', 'p2-accessibility.spec.ts'],
  workers: 2,
  retries: 0,
  forbidOnly: true,
  globalSetup: './tests/e2e/helpers/localWebServer.ts',
  reporter: [['list'], ['json', { outputFile: 'test-results/p2/report.json' }]],
  outputDir: 'test-results/p2/artifacts',
  use: {
    browserName: 'chromium',
    baseURL: p2WebOrigin,
    serviceWorkers: 'block',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    launchOptions: {
      executablePath: process.env.P2_CHROMIUM_PATH || undefined,
      args: [
        '--disable-background-networking',
        '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
      ],
    },
  },
});
