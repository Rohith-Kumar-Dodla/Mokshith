import { defineConfig, devices } from '@playwright/test';

// Prefer local Redis for this certification suite so Upstash quota cannot block runs.
// dotenv in the backend uses override:false, so a pre-set REDIS_URL is preserved.
process.env.REDIS_URL =
  process.env.PLAYWRIGHT_REDIS_URL || process.env.REDIS_URL || 'redis://127.0.0.1:6379';

export default defineConfig({
  outputDir: '../../testing/artifacts/web/test-results/admin-authorization',
  testDir: './tests/functional',
  testIgnore: [
    '**/integration/**',
    '**/__tests__/**',
    '**/tests/unit/**',
    '../../tools/**',
    '../../backend/api/tests/**',
  ],
  testMatch: ['**/admin.authorization.spec.ts'],
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  timeout: 120000,
  globalSetup: './tests/functional/global-setup.ts',
  reporter: [
    ['html', { outputFolder: '../../testing/reports/web/current/playwright-report-admin-authorization' }],
    ['junit', { outputFile: '../../testing/reports/web/current/test-results/junit-admin-authorization.xml' }],
    ['json', { outputFile: '../../testing/reports/web/current/test-results/admin-authorization-results.json' }],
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
    env: {
      ...process.env,
      REDIS_URL:
        process.env.PLAYWRIGHT_REDIS_URL ||
        process.env.REDIS_URL ||
        'redis://127.0.0.1:6379',
      ENABLE_QUEUE: process.env.ENABLE_QUEUE || 'false',
      ENABLE_WORKERS: process.env.ENABLE_WORKERS || 'false',
    },
  },
});
