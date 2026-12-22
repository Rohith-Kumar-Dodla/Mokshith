import { defineConfig } from '@playwright/test';
import portal from './playwright.p2.config';
export default defineConfig({ ...portal, testMatch: 'vendor-storefront.spec.ts', outputDir: '../../testing/artifacts/web/test-results/vendor-storefront', reporter: 'list', workers: 1 });
