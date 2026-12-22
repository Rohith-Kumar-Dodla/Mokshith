// Isolated authentication capacity probe. Never connects to the configured application database.
import { randomBytes } from 'node:crypto';
import { monitorEventLoopDelay, performance } from 'node:perf_hooks';
import { setTimeout as delay } from 'node:timers/promises';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Redis from 'ioredis';

const population = Number(process.env.AUTH_PROBE_VUS || 10000);
const peakArrivalRate = Number(process.env.AUTH_PROBE_ARRIVAL_RATE || 100);
const maxInflight = Number(process.env.AUTH_PROBE_MAX_INFLIGHT || 48);
const redisPort = Number(process.env.AUTH_PROBE_REDIS_PORT || 6379);
if (!Number.isInteger(redisPort) || redisPort < 1 || redisPort > 65535 ||
    !Number.isInteger(population) || population < 1 || population > 10000 ||
    !Number.isFinite(peakArrivalRate) || peakArrivalRate < 1 || peakArrivalRate > 200 ||
    !Number.isInteger(maxInflight) || maxInflight < 1 || maxInflight > 100) {
  throw new Error('Use a valid local Redis port and a bounded probe configuration.');
}

const keyPrefix = `auth-load:${randomBytes(16).toString('hex')}:`;
const redis = new Redis({ host: '127.0.0.1', port: redisPort, connectTimeout: 1000, retryStrategy: () => null });
redis.on('error', () => {});
let mongo;
let appRedis;
let server;
try {
  await redis.ping();
  mongo = await MongoMemoryServer.create({ instance: { dbName: 'auth_load_fixture', args: ['--setParameter', 'enableTestCommands=1'] } });
  Object.assign(process.env, {
    NODE_ENV: 'test', TEST_SKIP_DOTENV: 'true', AUTH_LOAD_REAL_REDIS: 'true',
    AUTH_STRICT_MODE: 'true', ENFORCE_AUTH_LIMITS_IN_TESTS: 'true', ENFORCE_CSRF_IN_TESTS: 'true',
    APP_DATABASE_NAME: 'auth_load_fixture', MONGO_URI: mongo.getUri('auth_load_fixture'), MONGO_URI_DIRECT: '',
    REDIS_HOST: '127.0.0.1', REDIS_PORT: String(redisPort), REDIS_URL: '', REDIS_PASSWORD: '', AUTH_LOAD_KEY_PREFIX: keyPrefix,
    JWT_SECRET: randomBytes(48).toString('hex'), JWT_REFRESH_SECRET: randomBytes(48).toString('hex'),
    ENABLE_QUEUE: 'false', ENABLE_WORKERS: 'false', ENABLE_CRON: 'false', ENABLE_FILE_LOGGING: 'false',
    LOG_LEVEL: 'error', ENABLE_HTTP_LOGGING: 'false', SENTRY_DSN: '',
    RAZORPAY_KEY_ID: 'load-test-only', RAZORPAY_KEY_SECRET: randomBytes(16).toString('hex'),
  });
  await mongoose.connect(mongo.getUri('auth_load_fixture'), { maxPoolSize: 10, serverSelectionTimeoutMS: 5000 });
  const { default: app } = await import('../../src/app.js');
  appRedis = (await import('../../src/config/redis.js')).default;
  const { default: User } = await import('../../src/modules/user/user.model.js');
  const { default: RefreshToken } = await import('../../src/models/RefreshToken.model.js');
  const { hashPassword } = await import('../../src/utils/hashPassword.js');
  await Promise.all([User.init(), RefreshToken.init()]);
  const password = randomBytes(24).toString('hex') + 'Az!9';
  const hash = await hashPassword(password);
  const count = population + 500;
  for (let offset = 0; offset < count; offset += 500) {
    const rows = Array.from({ length: Math.min(500, count - offset) }, (_, index) => {
      const id = offset + index;
      return { name: 'Load Fixture', email: `load-${id}@example.com`, mobile: String(9000000000 + id), password: hash, role: 'B2B_CUSTOMER', status: 'ACTIVE' };
    });
    await User.insertMany(rows);
  }
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const port = server.address().port;
  const origin = `http://127.0.0.1:${port}`;
  let checkedOut = 0;
  let poolPeak = 0;
  mongoose.connection.getClient().on('connectionCheckedOut', () => { checkedOut += 1; poolPeak = Math.max(poolPeak, checkedOut); });
  mongoose.connection.getClient().on('connectionCheckedIn', () => { checkedOut = Math.max(0, checkedOut - 1); });
  let sequence = 0;
  const request = async (endpoint, payload, id) => {
    const start = performance.now();
    try {
      const response = await fetch(`${origin}/api/v1/auth/${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `198.18.${Math.floor(id / 250) % 250}.${id % 250 + 1}` },
        body: JSON.stringify(payload), signal: AbortSignal.timeout(30000),
      });
      const data = await response.json();
      return { status: response.status, ms: performance.now() - start, data: data.data };
    } catch { return { status: 0, ms: performance.now() - start }; }
  };

  async function stage(label, users, arrivalRate) {
    const loop = monitorEventLoopDelay({ resolution: 20 });
    loop.enable();
    const start = performance.now();
    const cpuStart = process.cpuUsage();
    let peakRss = process.memoryUsage().rss;
    let dropped = 0;
    let peakInflight = 0;
    const samples = [];
    const inflight = new Set();
    for (let index = 0; index < users; index += 1) {
      const scheduled = start + index * 1000 / arrivalRate;
      if (scheduled > performance.now()) await delay(scheduled - performance.now());
      const id = sequence++;
      if (inflight.size >= maxInflight || performance.now() - scheduled > 1000) { dropped += 1; continue; }
      const task = request('login', { identifier: `load-${id}@example.com`, password }, id)
        .then(({ status, ms }) => { samples.push({ status, ms }); })
        .finally(() => inflight.delete(task));
      inflight.add(task);
      peakInflight = Math.max(peakInflight, inflight.size);
      peakRss = Math.max(peakRss, process.memoryUsage().rss);
    }
    await Promise.all(inflight);
    const elapsed = (performance.now() - start) / 1000;
    const cpu = process.cpuUsage(cpuStart);
    const values = samples.map(row => row.ms).sort((a, b) => a - b);
    const percentile = p => values.length ? Math.round(values[Math.ceil(values.length * p / 100) - 1]) : null;
    const statuses = {};
    for (const sample of samples) statuses[sample.status] = (statuses[sample.status] || 0) + 1;
    const success = statuses[200] || 0;
    console.log(JSON.stringify({ label, virtualUsers: users, arrivalRate, attempted: samples.length, dropped, peakInflight,
      elapsedSec: Number(elapsed.toFixed(2)), rps: Number((samples.length / elapsed).toFixed(2)),
      avgMs: values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null,
      p50: percentile(50), p95: percentile(95), p99: percentile(99), statuses, successRate: samples.length ? success / samples.length : 0,
      errorRate: samples.length ? 1 - success / samples.length : 0,
      serverErrorRate: samples.length ? samples.filter(sample => sample.status >= 500).length / samples.length : 0,
      cpuCorePercent: Math.round((cpu.user + cpu.system) / (elapsed * 10000)), peakRssMb: Math.round(peakRss / 1048576),
      eventLoopP99Ms: Math.round(loop.percentile(99) / 1e6), poolPeak, poolMax: 10 }));
    loop.disable();
  }

  const preflight = await request('login', { identifier: `load-${count - 2}@example.com`, password }, 10522);
  if (preflight.status !== 200) throw new Error(`Isolated login preflight returned ${preflight.status}`);
  await stage('normal', 30, 5);
  await stage('ramp', 90, 15);
  await stage('high', 180, 30);
  await stage('target-cohort', population, peakArrivalRate);
  const invalid = [];
  for (let index = 0; index < 6; index += 1) invalid.push((await request('login', { identifier: 'unknown@example.com', password: 'incorrect' }, 10501 + index)).status);
  const login = await request('login', { identifier: `load-${count - 1}@example.com`, password }, 10520);
  const refresh = login.status === 200 ? await Promise.all([request('refresh-token', { refreshToken: login.data.refreshToken }, 10520), request('refresh-token', { refreshToken: login.data.refreshToken }, 10520)]) : [];
  const admin = mongoose.connection.db.admin();
  await admin.command({ configureFailPoint: 'failCommand', mode: { times: 1 }, data: { failCommands: ['find'], blockConnection: true, blockTimeMS: 200 } });
  const delayed = await request('login', { identifier: `load-${count - 1}@example.com`, password }, 10521);
  await mongoose.disconnect();
  const unavailable = await request('login', { identifier: `load-${count - 1}@example.com`, password }, 10521);
  await mongoose.connect(mongo.getUri('auth_load_fixture'), { maxPoolSize: 10, serverSelectionTimeoutMS: 5000 });
  const recovered = await request('login', { identifier: `load-${count - 1}@example.com`, password }, 10521);
  await new Promise(resolve => server.close(resolve));
  server = null;
  const stopped = await request('login', { identifier: `load-${count - 1}@example.com`, password }, 10521);
  server = app.listen(port, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const restarted = await request('login', { identifier: `load-${count - 1}@example.com`, password }, 10521);
  console.log(JSON.stringify({ label: 'security-failure-probes', invalidStatuses: invalid, concurrentRefreshStatuses: refresh.map(row => row.status),
    databaseDelayMs: Math.round(delayed.ms), databaseDelayStatus: delayed.status, databaseUnavailable: unavailable.status,
    databaseRecovered: recovered.status, listenerStopped: stopped.status, listenerRestarted: restarted.status }));
} finally {
  if (server) await new Promise(resolve => server.close(resolve));
  appRedis?.disconnect();
  try {
    let cursor = '0';
    do {
      const [next, keys] = await redis.scan(cursor, 'MATCH', `${keyPrefix}*`, 'COUNT', 200);
      cursor = next;
      if (keys.length) await redis.unlink(...keys);
    } while (cursor !== '0');
  } finally {
    redis.disconnect();
    await mongoose.disconnect();
    if (mongo) await mongo.stop();
  }
}
