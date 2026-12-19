import { afterEach, jest } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import { redisClient } from '../../src/config/redis.js';
import { getPlatformHealth } from '../../src/services/platformHealth.service.js';
import { s3Service } from '../../src/services/s3.service.js';
import Notification from '../../src/modules/notification/notification.model.js';
import { publishSuperAdminEvent } from '../../src/modules/notification/businessNotification.service.js';
import { seedAdminUser, seedSuperAdminUser } from '../helpers/integrationFixtures.js';

const origin = 'http://localhost:5173';
const route = '/api/v1/super-admin/monitoring';

afterEach(() => jest.restoreAllMocks());

it('serves public probes to the approved browser origin without exposing detailed diagnostics', async () => {
  const preflight = await request(app).options('/api/v1/health').set('Origin', origin)
    .set('Access-Control-Request-Method', 'GET').set('Access-Control-Request-Headers', 'authorization,content-type');
  expect(preflight.status).toBe(204);
  expect(preflight.headers['access-control-allow-origin']).toBe(origin);
  for (const path of ['/health', '/api/health', '/api/v1/health', '/api/v1/health/ready']) {
    const probe = await request(app).get(path).set('Origin', origin);
    expect([200, 503]).toContain(probe.status);
    expect(probe.headers['access-control-allow-origin']).toBe(origin);
    expect(probe.body.environment).toBeUndefined();
    expect(probe.body.checks?.memory).toBeUndefined();
  }
  const live = await request(app).get('/health/live').set('Origin', origin).expect(200);
  expect(live.headers['access-control-allow-origin']).toBe(origin);
  const foreign = await request(app).get('/api/v1/health').set('Origin', 'https://untrusted.example');
  expect(foreign.headers['access-control-allow-origin']).toBeUndefined();
});

it('restricts detailed monitoring to a verified Super Admin and reports actual services', async () => {
  const admin = await seedAdminUser({ email: 'monitor-admin@example.invalid' });
  const superAdmin = await seedSuperAdminUser({ email: 'monitor-superadmin@example.invalid' });
  await request(app).get(route).expect(401);
  await request(app).get(route).set('Authorization', 'Bearer ' + admin.accessToken).expect(403);
  const response = await request(app).get(route).set('Origin', origin)
    .set('Authorization', 'Bearer ' + superAdmin.accessToken).expect(200);
  expect(response.headers['access-control-allow-origin']).toBe(origin);
  expect(response.headers['cache-control']).toBe('private, no-store');
  const { checks, timestamp, responseTimeMs } = response.body.data;
  expect(Date.parse(timestamp)).toBeGreaterThan(0);
  expect(responseTimeMs).toBeGreaterThanOrEqual(0);
  expect(checks.api.status).toBe('healthy');
  expect(checks.database).toMatchObject({ status: 'healthy', latencyMs: expect.any(Number) });
  expect(checks.redis).toMatchObject({ connected: true, latencyMs: expect.any(Number) });
  expect(checks.queues.status).toBe('not_configured');
  expect(checks.s3.status).toBe('not_configured');
  expect(checks.cloudinary.status).toBe('not_configured');
  expect(checks.disk.usedPercent).toEqual(expect.any(Number));
  expect(checks.memory.metrics.rssBytes).toBeGreaterThan(0);
  const m = checks.memory.metrics;
  process.stdout.write('Isolated monitoring memory ' + JSON.stringify(m) + '\n');
});

it('coalesces bounded checks and retains independent service results when MongoDB times out and Redis fails', async () => {
  const admin = await seedSuperAdminUser({ email: 'monitor-outage@example.invalid' });
  const ping = jest.fn(() => new Promise(() => {}));
  jest.spyOn(mongoose.connection.db, 'admin').mockReturnValue({ ping });
  jest.spyOn(redisClient, 'ping').mockRejectedValue(new Error('private diagnostic details'));
  const [first, second] = await Promise.all([getPlatformHealth({ force: true }), getPlatformHealth({ force: true })]);
  expect(ping).toHaveBeenCalledTimes(1);
  expect(first).toBe(second);
  expect(first.responseTimeMs).toBeLessThan(3000);
  expect(first.checks.database.status).toBe('unknown');
  expect(first.checks.redis.status).toBe('unavailable');
  expect(first.checks.disk.usedPercent).toEqual(expect.any(Number));
  expect(first.checks.memory.metrics.rssBytes).toBeGreaterThan(0);

  const response = await request(app).get(route).set('Authorization', 'Bearer ' + admin.accessToken).expect(200);
  expect(response.body.data.sampleId).toBe(first.sampleId);
  expect(JSON.stringify(response.body)).not.toContain('private diagnostic details');
  expect(ping).toHaveBeenCalledTimes(1);
  await request(app).get('/health/live').expect(200);
  await request(app).get('/health/ready').expect(503);
});

it('reports an optional storage failure without reporting a critical outage', async () => {
  jest.spyOn(s3Service, 'isEnabled').mockReturnValue(true);
  jest.spyOn(s3Service, 'probe').mockRejectedValue({ $metadata: { httpStatusCode: 503 } });
  const snapshot = await getPlatformHealth({ force: true });
  expect(snapshot.checks.s3.status).toBe('unavailable');
  expect(snapshot.checks.database.status).toBe('healthy');
  expect(snapshot.status).toBe('degraded');
});

it('deduplicates platform alerts per recipient and persists the paired recovery', async () => {
  const account = await seedSuperAdminUser({ email: 'monitor-notifications@example.invalid' });
  const details = { entityType: 'PLATFORM', entityKey: 'database', businessKey: 'monitor-notification-test' };
  await publishSuperAdminEvent('PLATFORM_INCIDENT', { ...details, message: 'MongoDB could not be reached.' });
  await publishSuperAdminEvent('PLATFORM_INCIDENT', { ...details, message: 'MongoDB could not be reached.' });
  await publishSuperAdminEvent('PLATFORM_RECOVERY', { ...details, message: 'MongoDB is responding again.' });
  const notifications = await Notification.find({ userId: account.user._id, entityType: 'PLATFORM' }).lean();
  expect(notifications).toHaveLength(2);
  expect(notifications.map((item) => item.eventType)).toEqual(expect.arrayContaining(['PLATFORM_INCIDENT', 'PLATFORM_RECOVERY']));
  expect(notifications.every((item) => item.actionUrl === '/super-admin/platform')).toBe(true);
});
