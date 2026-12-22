import { afterEach, describe, expect, it } from '@jest/globals';
import cron from 'node-cron';
import { startCronJobs, stopCronJobs } from '../../src/jobs/cron.js';

const initial = { NODE_ENV: process.env.NODE_ENV, ENABLE_CRON: process.env.ENABLE_CRON };

afterEach(async () => {
  await stopCronJobs();
  for (const [key, value] of Object.entries(initial)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe('local cron lifecycle', () => {
  it('registers nothing when disabled', () => {
    const count = cron.getTasks().size;
    process.env.ENABLE_CRON = 'false';
    startCronJobs();
    expect(cron.getTasks().size).toBe(count);
  });

  it('registers each existing schedule once, destroys both, and can restart', async () => {
    const count = cron.getTasks().size;
    process.env.NODE_ENV = 'development';
    process.env.ENABLE_CRON = 'true';
    startCronJobs();
    startCronJobs();
    expect(cron.getTasks().size).toBe(count + 2);
    await stopCronJobs();
    expect(cron.getTasks().size).toBe(count);
    startCronJobs();
    expect(cron.getTasks().size).toBe(count + 2);
  });
});
