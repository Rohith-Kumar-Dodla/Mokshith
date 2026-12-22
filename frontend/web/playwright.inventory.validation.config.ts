import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  outputDir: '../../testing/artifacts/web/test-results/inventory-validation',
  testDir: './tests/validation',
  testIgnore: [
    '**/integration/**',
    '**/__tests__/**',
    '**/tests/unit/**',
    '../../tools/**',
    '../../backend/api/tests/**',
  ],
  testMatch: ['**/inventory.validation.spec.ts'],
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  timeout: 120000,
  globalSetup: './tests/validation/global-setup.ts',
  reporter: [
    ['html', { outputFolder: '../../testing/reports/web/current/playwright-report-inventory-validation' }],
    ['junit', { outputFile: '../../testing/reports/web/current/test-results/junit-inventory-validation.xml' }],
    ['json', { outputFile: '../../testing/reports/web/current/test-results/inventory-validation-results.json' }],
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
