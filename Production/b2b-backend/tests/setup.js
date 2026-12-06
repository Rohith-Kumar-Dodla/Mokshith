import { jest, beforeAll, afterAll } from '@jest/globals';
import { setupTestDB, teardownTestDB } from './helpers/testUtils.js';
import { ensureRazorpayMock } from './helpers/razorpayMock.js';

// Environment flags are set in tests/env.setup.js before modules load.

beforeAll(async () => {
  ensureRazorpayMock();
  await setupTestDB();
}, 60000);

afterAll(async () => {
  await teardownTestDB();
}, 60000);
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
