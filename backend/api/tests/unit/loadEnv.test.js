import { afterEach, describe, expect, it } from '@jest/globals';
import { loadEnv } from '../../src/config/loadEnv.js';

const original = { ...process.env };

afterEach(() => {
  for (const key of ['TEST_SKIP_DOTENV', 'AUTH_LOAD_REAL_REDIS', 'REDIS_URL']) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
});

describe('isolated real Redis tests', () => {
  it('preserves an explicitly selected loopback database without loading dotenv', () => {
    process.env.TEST_SKIP_DOTENV = 'true';
    process.env.AUTH_LOAD_REAL_REDIS = 'true';
    process.env.REDIS_URL = 'redis://127.0.0.1:6379/15';

    expect(loadEnv().envPath).toBeNull();
    expect(process.env.REDIS_URL).toBe('redis://127.0.0.1:6379/15');
  });

  it.each(['redis://127.0.0.1:6379/0', 'rediss://example.invalid/15', 'redis://user:password@127.0.0.1/15'])('rejects an unsafe test Redis URL: %s', (url) => {
    process.env.TEST_SKIP_DOTENV = 'true';
    process.env.AUTH_LOAD_REAL_REDIS = 'true';
    process.env.REDIS_URL = url;

    expect(() => loadEnv()).toThrow('dedicated non-default database');
  });

  it('removes configured Redis URLs from ordinary tests', () => {
    process.env.TEST_SKIP_DOTENV = 'true';
    delete process.env.AUTH_LOAD_REAL_REDIS;
    process.env.REDIS_URL = 'redis://example.invalid/15';

    loadEnv();
    expect(process.env.REDIS_URL).toBeUndefined();
  });
});
