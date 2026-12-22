import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { randomUUID } from 'node:crypto';
import { Queue, QueueEvents, Worker } from 'bullmq';
import { cleanupQueuesAndWorkers } from '../helpers/testUtils.js';

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT, 10) || 6379,
  db: 15,
};

describe('BullMQ (requires real Redis)', () => {
  let testQueue;
  let testWorker;
  let queueEvents;

  beforeEach(() => {
    testQueue = new Queue(`infra-test-${randomUUID()}`, { connection });
  });

  afterEach(async () => {
    await queueEvents?.close();
    await cleanupQueuesAndWorkers({
      workers: [testWorker].filter(Boolean),
      queues: [testQueue].filter(Boolean),
      obliterate: true,
      timeout: 5000,
    });
    testWorker = null;
    testQueue = null;
    queueEvents = null;
  });

  it('should create queue successfully', () => {
    expect(testQueue).toBeDefined();
    expect(testQueue.name).toContain('infra-test-');
  });

  it('should add job to queue', async () => {
    const job = await testQueue.add('test-job', { data: 'test' });
    expect(job.id).toBeDefined();
    expect(job.data).toEqual({ data: 'test' });
  });

  it('should process job with worker', async () => {
    let processed = false;
    queueEvents = new QueueEvents(testQueue.name, { connection });
    await queueEvents.waitUntilReady();
    testWorker = new Worker(
      testQueue.name,
      async () => {
        processed = true;
        return { success: true };
      },
      { connection }
    );

    const job = await testQueue.add('process-test', { test: true });
    expect(await job.waitUntilFinished(queueEvents, 5000)).toEqual({ success: true });
    expect(processed).toBe(true);
  }, 10000);
});
