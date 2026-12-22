import rateLimit from 'express-rate-limit';
import { redisClient } from './redis.js';
import { logger } from './logger.js';
import { isAuthStrictMode } from './authStrictMode.js';
import redis from './redis.js';
import { createHash } from 'node:crypto';
import AppError from '../errors/AppError.js';

// Redis-backed rate limiter store for distributed systems
class RedisStore {
  constructor(options = {}) {
    this.prefix = options.prefix || 'rl:';
    this.windowMs = options.windowMs || 60000;
    this.failClosed = options.failClosed || false;
  }

  async increment(key) {
    const redisKey = `${this.prefix}${key}`;
    try {
      if (this.failClosed) {
        const [totalHits, ttl] = await redis.eval(
          "local hits = redis.call('INCR', KEYS[1]); local ttl = redis.call('PTTL', KEYS[1]); if ttl < 0 then redis.call('PEXPIRE', KEYS[1], ARGV[1]); ttl = tonumber(ARGV[1]); end; return {hits, ttl}",
          1, redisKey, this.windowMs);
        return { totalHits: Number(totalHits), resetTime: new Date(Date.now() + Number(ttl)) };
      }
      const current = await redisClient.incr(redisKey);
      if (current === 1) {
        await redisClient.expire(redisKey, Math.ceil(this.windowMs / 1000));
      }
      return { totalHits: current, resetTime: new Date(Date.now() + this.windowMs) };
    } catch (error) {
      logger.error('Redis rate limiter error:', error);
      if (this.failClosed) throw new AppError('Authentication service temporarily unavailable', 503, 'AUTH_RATE_LIMIT_UNAVAILABLE');
      // Fallback to allow request if Redis fails
      return { totalHits: 1, resetTime: new Date(Date.now() + this.windowMs) };
    }
  }

  async decrement(key) {
    try {
      if (this.failClosed) {
        await redis.eval("local count=tonumber(redis.call('GET', KEYS[1]) or '0'); if count > 0 then return redis.call('DECR', KEYS[1]); end; return 0", 1, `${this.prefix}${key}`);
        return;
      }
      await redisClient.decr(`${this.prefix}${key}`);
    } catch (error) {
      logger.error('Redis decrement error:', error);
    }
  }

  async resetKey(key) {
    try {
      await redisClient.del(`${this.prefix}${key}`);
    } catch (error) {
      logger.error('Redis resetKey error:', error);
    }
  }
}

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000, // Reduced from 5000 for better protection
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({ prefix: 'api:', windowMs: 15 * 60 * 1000 }),
  message: {
    success: false,
    message: 'Too many requests, try again later',
  },
  skip: (req) => {
    // Always skip health probes
    if (req.path === '/health' || req.path.startsWith('/health/') || req.path.endsWith('/health/live') || req.path.endsWith('/health/ready')) {
      return true;
    }

    // Test env only — NEVER honor client test headers or loopback bypass in production
    if (process.env.NODE_ENV === 'test') return true;

    if (process.env.NODE_ENV !== 'production') {
      if (req.headers && (req.headers['x-playwright-test'] === '1' || req.headers['x-automated-test'] === '1')) {
        return true;
      }
      if (req.ip === '127.0.0.1' || req.ip === '::1' || req.ip === '::ffff:127.0.0.1') {
        return true;
      }
    }

    return false;
  },
});

export const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Reduced from 10 for stricter payment protection
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({ prefix: 'payment:', windowMs: 15 * 60 * 1000 }),
  message: {
    success: false,
    message: 'Too many payment attempts, please try again after 15 minutes',
  },
  skipSuccessfulRequests: true, // Don't count successful requests
  skip: (req) => {
    // Always skip during automated tests
    if (process.env.NODE_ENV === 'test') return true;
    // In development/testing, bypass payment rate-limiting when AUTH_STRICT_MODE=false.
    // In production (AUTH_STRICT_MODE=true) the limiter remains active.
    return !isAuthStrictMode();
  },
});

const skipAuthLimit = () => {
  if (process.env.NODE_ENV === 'test') return process.env.ENFORCE_AUTH_LIMITS_IN_TESTS !== 'true';
  return !isAuthStrictMode();
};

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes  
  max: 5, // Max 5 failed login attempts
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({ prefix: 'auth:', windowMs: 15 * 60 * 1000, failClosed: true }),
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again after 15 minutes',
  },
  skipSuccessfulRequests: true,
  // RE-ENABLE BEFORE PRODUCTION: auth rate limiting disabled when AUTH_STRICT_MODE=false
  skip: skipAuthLimit,
  keyGenerator: req => `${req.path}:${req.ip}`,
});

export const authAccountLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({ prefix: 'auth:account:', windowMs: 15 * 60 * 1000, failClosed: true }),
  message: { success: false, message: 'Too many authentication attempts, please try again later' },
  skipSuccessfulRequests: true,
  skip: skipAuthLimit,
  keyGenerator: req => `${req.path}:${createHash('sha256').update(String(req.body.identifier || req.body.mobile || req.body.userId || req.ip).trim().toLowerCase()).digest('hex')}`,
});

export const passwordRecoveryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 5, standardHeaders: true, legacyHeaders: false,
  store: new RedisStore({ prefix: 'auth:recovery:', windowMs: 15 * 60 * 1000, failClosed: true }),
  message: { success: false, message: 'Too many recovery requests. Please try again later.' },
  skip: skipAuthLimit,
  keyGenerator: req => createHash('sha256').update(req.body.identifier).digest('hex'),
});

export const refreshLimiter = rateLimit({
  windowMs: 60 * 1000, max: 60, standardHeaders: true, legacyHeaders: false,
  store: new RedisStore({ prefix: 'auth:refresh:', windowMs: 60 * 1000, failClosed: true }),
  message: { success: false, message: 'Too many token requests, please try again later' },
  skipSuccessfulRequests: true, skip: skipAuthLimit,
  keyGenerator: req => `${req.path}:${req.ip}`,
});

// 🔒 PHASE 3: Order creation rate limiter to prevent spam and inventory exhaustion
export const orderLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 10, // Max 10 orders per 5 minutes per user
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({ prefix: 'order:', windowMs: 5 * 60 * 1000 }),
  message: {
    success: false,
    message: 'Too many order creation attempts. Please wait a few minutes before creating more orders.',
  },
  skipSuccessfulRequests: false, // Count all attempts to prevent inventory locking abuse
  skip: (req) => process.env.NODE_ENV === 'test',
  keyGenerator: (req) => {
    // Use user ID if authenticated, otherwise IP address
    return req.user?.id || req.ip;
  },
});
