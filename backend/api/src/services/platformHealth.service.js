import { statfs } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';
import mongoose from 'mongoose';
import { Queue } from 'bullmq';
import redis, { redisClient } from '../config/redis.js';
import { isRedisRequired } from '../config/env.js';
import { workers } from '../workers/index.js';
import { QUEUE_NAMES } from '../constants/queueNames.js';
import { memoryMonitor } from './memoryHealth.service.js';
import { s3Service } from './s3.service.js';
import { cloudinaryService } from './cloudinary.service.js';

const { version } = createRequire(import.meta.url)('../../package.json');
const countTypes = ['waiting', 'active', 'failed', 'delayed'];
const emptyCounts = Object.fromEntries(countTypes.map((key) => [key, 0]));
const queueReaders = new Map();
const queueNames = [QUEUE_NAMES.NOTIFICATION, 'post-order', 'post-payment'];
const unavailable = (message) => ({ status: 'unavailable', message });
let scheduler = { status: 'unknown', message: 'Scheduler state has not been reported.' };
let lastBlockedAt = null;
let latest;
let inFlight;
let probeGeneration = 0;

export function reportScheduler(status, message) {
  scheduler = { status, message };
}

export function reportBlockedAccess() {
  lastBlockedAt = new Date().toISOString();
}

export async function withinDeadline(work, timeoutMs, onTimeout) {
  let timer;
  try {
    const limit = new Promise((resolve) => { timer = setTimeout(() => resolve(onTimeout), timeoutMs); });
    return await Promise.race([Promise.resolve().then(work), limit]);
  } finally {
    clearTimeout(timer);
  }
}

async function bounded(work, name, timeout = 1700) {
  try {
    return await withinDeadline(work, timeout, { status: 'unknown', message: name + ' check timed out.' });
  } catch {
    return unavailable(name + ' did not respond to the verification check.');
  }
}

export async function checkDatabase() {
  if (mongoose.connection.readyState !== 1) return unavailable('MongoDB connection is not established.');
  const start = performance.now();
  const result = await bounded(async () => {
    await mongoose.connection.db.admin().ping({ timeoutMS: 1500 });
    return true;
  }, 'MongoDB');
  const latencyMs = Math.round(performance.now() - start);
  if (result !== true) return { ...result, latencyMs };
  return { status: latencyMs >= 1500 ? 'unavailable' : latencyMs >= 100 ? 'degraded' : 'healthy', latencyMs,
    message: latencyMs >= 100 ? 'MongoDB ping is slow.' : 'MongoDB ping succeeded.' };
}

export async function checkRedis() {
  const start = performance.now();
  const result = await bounded(async () => {
    if (await redisClient.ping() !== 'PONG') return unavailable('Redis did not confirm the ping.');
    return true;
  }, 'Redis');
  const latencyMs = Math.round(performance.now() - start);
  const circuitBreakerState = redisClient.getCircuitBreakerStatus().state;
  const common = { latencyMs, circuitBreakerState, optional: !isRedisRequired() };
  if (result !== true) return { ...result, ...common, connected: false };
  const slow = latencyMs >= 50 || circuitBreakerState !== 'CLOSED';
  return { ...common, connected: true, status: slow ? 'degraded' : 'healthy',
    message: slow ? 'Redis is responding slowly or its circuit breaker is recovering.' : 'Redis ping succeeded.' };
}

function queueReader(name) {
  if (!queueReaders.has(name)) {
    const queue = new Queue(name, { connection: redis, skipMetasUpdate: true });
    queue.on('error', () => {}); // Count requests surface errors through their own bounded probe.
    queueReaders.set(name, queue);
  }
  return queueReaders.get(name);
}

export async function closeHealthQueues() {
  const queues = Array.from(queueReaders.values());
  queueReaders.clear();
  await Promise.allSettled(queues.map((queue) => queue.close()));
}

async function checkQueues() {
  if (process.env.ENABLE_QUEUE !== 'true') return { status: 'not_configured', enabled: false, message: 'BullMQ queues are disabled.' };
  if (redis.status !== 'ready') return unavailable('The queue transport is not connected.');
  return bounded(async () => {
    const workerStates = workers.map((worker) => worker.isRunning() && !worker.isPaused() && !worker.closing);
    const names = new Set([...queueNames, ...workers.map((worker) => worker.name)]);
    const results = await Promise.all([...names].map((name) => queueReader(name).getJobCounts(...countTypes)));
    const details = results.reduce((total, counts) => Object.fromEntries(countTypes.map((key) => [key, total[key] + (counts[key] || 0)])), emptyCounts);
    const localFailure = process.env.ENABLE_WORKERS === 'true' && (!workers.length || workerStates.includes(false));
    const failed = results.some((counts) => counts.failed >= 50);
    const delayed = details.waiting + details.delayed > 100 || details.failed > 0;
    const status = localFailure || failed ? 'unavailable' : delayed ? 'degraded' : workers.length ? 'healthy' : 'unknown';
    const message = localFailure ? 'One or more configured local workers are stopped or paused.'
      : failed ? 'A queue has accumulated at least 50 failed jobs.'
        : delayed ? 'Queue backlog or failed jobs require review.'
          : workers.length ? 'Queue counts and local worker state were verified.'
            : 'Queue counts were verified. External worker state is unavailable.';
    return { status, message, enabled: true, details, runningWorkers: workerStates.filter(Boolean).length };
  }, 'BullMQ');
}

async function optionalStorage(provider, name) {
  if (!provider.isEnabled()) return { status: 'not_configured', message: name + ' is disabled or lacks configuration.' };
  return bounded(async () => {
    try {
      await provider.probe();
      return { status: 'healthy', message: name + ' read-only check succeeded.' };
    } catch (error) {
      const code = Number(error?.$metadata?.httpStatusCode ?? error?.http_code);
      if (code === 401 || code === 403) return { status: 'unknown', message: name + ' rejected the diagnostic credentials or permissions.' };
      if (code === 429) return { status: 'degraded', message: name + ' is throttling diagnostic requests.' };
      if (code === 404 || code >= 500) return unavailable(name + ' returned a failure.');
      if (['ENOTFOUND', 'ECONNREFUSED', 'EHOSTUNREACH', 'ENETUNREACH'].includes(error?.code)) {
        return unavailable(name + ' could not be reached.');
      }
      return { status: 'unknown', message: name + ' could not be verified.' };
    }
  }, name, 2500);
}

async function checkDisk() {
  return bounded(async () => {
    const disk = await statfs(process.cwd());
    if (disk.blocks <= 0 || disk.bsize <= 0) return { status: 'unknown', message: 'Filesystem capacity could not be measured.' };
    const capacityBytes = disk.blocks * disk.bsize;
    const availableBytes = disk.bavail * disk.bsize;
    const usedPercent = Math.round((1 - availableBytes / capacityBytes) * 100);
    return { status: usedPercent >= 98 ? 'unavailable' : usedPercent >= 90 ? 'degraded' : 'healthy',
      message: 'Capacity measured on the application volume.', availableBytes, capacityBytes, usedPercent };
  }, 'Local storage');
}

async function checkSecurity() {
  if (redis.status !== 'ready') return { status: 'unknown', message: 'The security audit store could not be verified.' };
  return bounded(async () => {
    const retainedEvents = await redis.llen('security:events');
    return { status: 'healthy', message: 'Security audit storage responded to the check.',
      retainedEvents, lastBlockedAt };
  }, 'Security auditing');
}

async function collect() {
  const start = performance.now();
  const sampleId = ++probeGeneration;
  const [database, redisHealth, queues, disk, s3, cloudinary, security] = await Promise.all([
    checkDatabase(), checkRedis(), checkQueues(), checkDisk(), optionalStorage(s3Service, 'S3'),
    optionalStorage(cloudinaryService, 'Cloudinary'), checkSecurity(),
  ]);
  const memory = memoryMonitor.read();
  const checks = {
    api: { status: 'healthy', message: 'The authenticated monitoring handler responded.' },
    database, redis: redisHealth, queues, jobs: scheduler, memory,
    systemMemory: memory.system || { status: 'unknown', message: 'Waiting for scheduled host memory samples.' },
    disk, s3, cloudinary, security,
  };
  if (lastBlockedAt) checks.security = { ...security, lastBlockedAt };
  const critical = [database, ...(isRedisRequired() ? [redisHealth] : [])];
  const status = critical.some((check) => check.status === 'unavailable') ? 'unavailable'
    : Object.values(checks).some((check) => ['degraded', 'unavailable', 'unknown'].includes(check.status)) ? 'degraded' : 'healthy';
  return {
    status, timestamp: new Date().toISOString(), uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development', version,
    responseTimeMs: Math.round(performance.now() - start), sampleId, checks,
  };
}

export async function getPlatformHealth({ force = false } = {}) {
  if (!force && latest && Date.now() - Date.parse(latest.timestamp) < 5000) return latest;
  inFlight ||= collect().then((snapshot) => { latest = snapshot; return snapshot; }).finally(() => { inFlight = null; });
  return inFlight;
}
