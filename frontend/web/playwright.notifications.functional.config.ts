import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  outputDir: '../../testing/artifacts/web/test-results/notifications-functional',
  testDir: './tests/functional',
  testIgnore: [
    '**/integration/**',
    '**/__tests__/**',
    '**/tests/unit/**',
    '../../tools/**',
    '../../backend/api/tests/**',
  ],
  testMatch: ['**/notifications.functional.spec.ts'],
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  timeout: 120000,
  globalSetup: './tests/functional/global-setup.ts',
  reporter: [
    ['html', { outputFolder: '../../testing/reports/web/current/playwright-report-notifications-functional' }],
    ['junit', { outputFile: '../../testing/reports/web/current/test-results/junit-notifications-functional.xml' }],
    ['json', { outputFile: '../../testing/reports/web/current/test-results/notifications-functional-results.json' }],
    ['list'],
  ],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'node ./tools/start-dev-with-backend.cjs',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 180000,
  },
});
