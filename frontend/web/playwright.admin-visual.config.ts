import { defineConfig } from '@playwright/test';
import portalConfig from './playwright.p2.config';

export default defineConfig({
  ...portalConfig,
  testMatch: 'admin-visual.spec.ts',
  outputDir: '../../testing/artifacts/web/test-results/admin-visual',
  reporter: 'list',
  timeout: 180000,
  workers: 2,
});
