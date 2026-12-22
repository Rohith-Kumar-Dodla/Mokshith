import { defineConfig } from '@playwright/test';
import { p2WebOrigin } from './tests/e2e/helpers/localBrowser';

const engine = process.env.DAILYDROPP_BROWSER;
const browserName = engine === 'firefox' || engine === 'webkit' ? engine : 'chromium';
const results = browserName === 'chromium' ? '../../testing/artifacts/web/test-results/p2' : `../../testing/artifacts/web/test-results/p2-${browserName}`;

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: ['auth.spec.ts', 'navigation.spec.ts', 'p2-portal.spec.ts', 'p2-accessibility.spec.ts', 'storefront-home.spec.ts', 'superadmin-phase021.spec.ts', 'superadmin-operations.spec.ts', 'superadmin-finalization.spec.ts', 'supplier-dashboard.spec.ts', 'admin-operations.spec.ts', 'admin-products.spec.ts', 'operational-layout.spec.ts'],
  workers: 2,
  retries: 0,
  forbidOnly: true,
  globalSetup: './tests/e2e/helpers/localWebServer.ts',
  reporter: [['list'], ['json', { outputFile: `${results}/report.json` }]],
  outputDir: `${results}/artifacts`,
  use: {
    browserName,
    baseURL: p2WebOrigin,
    serviceWorkers: 'block',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    launchOptions: browserName === 'chromium' ? {
      executablePath: process.env.P2_CHROMIUM_PATH || undefined,
      args: [
        '--disable-background-networking',
        '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
      ],
    } : {},
  },
});
