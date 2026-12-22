import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  outputDir: '../../testing/artifacts/web/test-results/e2e',
  // Limit test discovery to the e2e folder only to avoid picking up unit tests from other runners.
  // Enterprise policy: only discover Playwright E2E specs under tests/e2e.
  testDir: './tests/e2e',
  // Ignore patterns to prevent traversal of non-e2e code and other test frameworks
  testIgnore: [
    '**/integration/**',
    '**/__tests__/**',
    '**/tests/unit/**',
    '../../tools/**',
    '../../backend/api/tests/**',
    // avoid scanning other source directories
  ],
  // match specs under the configured testDir only
  testMatch: ['**/*.spec.{ts,tsx,js,jsx}'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html', { outputFolder: '../../testing/reports/web/current/playwright-report' }],
    ['junit', { outputFile: '../../testing/reports/web/current/test-results/junit.xml' }],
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
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
