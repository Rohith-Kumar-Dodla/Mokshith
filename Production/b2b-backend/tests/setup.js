import { jest, expect, beforeAll, afterAll } from '@jest/globals';
import { setupTestDB, teardownTestDB } from './helpers/testUtils.js';
import { ensureRazorpayMock } from './helpers/razorpayMock.js';

// Environment flags are set in tests/env.setup.js before modules load.

beforeAll(() => {
  ensureRazorpayMock();
});

const integrationSuite = /[\\/]tests[\\/]integration[\\/]/.test(expect.getState().testPath || '');
if (integrationSuite) {
  beforeAll(setupTestDB, 60000);
  afterAll(teardownTestDB, 60000);
}
// Suppress console logs in tests (optional - can be disabled for debugging)
const SUPPRESS_LOGS = process.env.SUPPRESS_TEST_LOGS !== 'false';

if (SUPPRESS_LOGS) {
  global.console = {
    ...console,
    log: jest.fn(),
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  };
}
