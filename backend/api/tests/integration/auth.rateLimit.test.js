import request from 'supertest';
import { jest } from '@jest/globals';
import app from '../../src/app.js';
import { clearDatabase } from '../helpers/testUtils.js';
import redis, { redisClient } from '../../src/config/redis.js';

describe('Auth rate limiter', () => {
  beforeEach(async () => {
    await clearDatabase();
    await redisClient.flushdb();
  });

  it('returns 429 after many failed login attempts', async () => {
    const original = process.env.ENFORCE_AUTH_LIMITS_IN_TESTS;
    process.env.ENFORCE_AUTH_LIMITS_IN_TESTS = 'true';
    try {
      const agent = request(app);
      for (let i = 0; i < 5; i++) {
        await agent.post('/api/v1/auth/login').set('x-forwarded-for', `192.0.2.${i + 1}`)
          .send({ identifier: i % 2 ? 'NOONE@X.COM' : 'noone@x.com', password: 'bad' }).expect(401);
      }
      const blocked = await agent.post('/api/v1/auth/login').set('x-forwarded-for', '192.0.2.10')
        .send({ identifier: 'noone@x.com', password: 'bad' }).expect(429);
      expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0);
    } finally {
      if (original === undefined) delete process.env.ENFORCE_AUTH_LIMITS_IN_TESTS;
      else process.env.ENFORCE_AUTH_LIMITS_IN_TESTS = original;
    }
  }, 20000);

  it('fails closed when the distributed authentication limiter is unavailable', async () => {
    const original = process.env.ENFORCE_AUTH_LIMITS_IN_TESTS;
    process.env.ENFORCE_AUTH_LIMITS_IN_TESTS = 'true';
    const evaluation = jest.spyOn(redis, 'eval').mockRejectedValueOnce(new Error('Fixture Redis unavailable'));
    try {
      const response = await request(app).post('/api/v1/auth/login')
        .send({ identifier: 'unknown@example.com', password: 'invalid-fixture' }).expect(503);
      expect(response.body.error.code).toBe('AUTH_RATE_LIMIT_UNAVAILABLE');
      expect(response.text).not.toContain('Fixture Redis unavailable');
    } finally {
      evaluation.mockRestore();
      if (original === undefined) delete process.env.ENFORCE_AUTH_LIMITS_IN_TESTS;
      else process.env.ENFORCE_AUTH_LIMITS_IN_TESTS = original;
    }
  });
});
