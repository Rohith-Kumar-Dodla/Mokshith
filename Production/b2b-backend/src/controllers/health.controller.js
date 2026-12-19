import { logger } from '../config/logger.js';
import { monitoringService } from '../services/monitoring.service.js';
import { isRedisRequired } from '../config/env.js';
import { checkDatabase, checkRedis, getPlatformHealth } from '../services/platformHealth.service.js';

const publicStatus = (status) => status === 'unavailable' ? 'unhealthy' : status === 'unknown' ? 'degraded' : status;
const publicDatabase = (check) => ({ status: publicStatus(check.status), latencyMs: check.latencyMs });

function publicRedis(check) {
  const status = check.optional && check.status === 'unavailable' ? 'degraded' : publicStatus(check.status);
  return { status, latencyMs: check.latencyMs, connected: check.connected, circuitBreakerState: check.circuitBreakerState, optional: check.optional };
}

export const healthCheck = async (req, res) => {
  const [database, redis] = await Promise.all([checkDatabase(), checkRedis()]);
  const failed = ['unavailable', 'unknown'].includes(database.status) || (!redis.optional && ['unavailable', 'unknown'].includes(redis.status));
  const status = failed ? 'unhealthy' : [database, redis].some((check) => check.status !== 'healthy') ? 'degraded' : 'healthy';
  // Keep the public probe contract shallow. Infrastructure diagnostics require an authenticated operator.
  res.status(failed ? 503 : 200).json({
    status, timestamp: new Date().toISOString(), uptime: process.uptime(),
    checks: {
      database: publicDatabase(database), redis: publicRedis(redis),
      queues: process.env.ENABLE_QUEUE === 'true' ? { status: 'unknown', enabled: true }
        : { status: 'not_configured', enabled: false, details: { waiting: 0, active: 0, failed: 0, delayed: 0 } },
    },
  });
};

export const livenessProbe = (req, res) => {
  res.status(200).json({ status: 'alive', timestamp: new Date().toISOString() });
};

export const readinessProbe = async (req, res) => {
  const [database, redis] = await Promise.all([checkDatabase(), checkRedis()]);
  const redisRequired = isRedisRequired();
  const ready = database.status === 'healthy' && (!redisRequired || redis.status === 'healthy');
  res.status(ready ? 200 : 503).json({
    status: ready ? 'ready' : 'not ready', timestamp: new Date().toISOString(),
    checks: { database: publicDatabase(database), redis: publicRedis(redis), redisRequired },
  });
};

export const platformMonitoring = async (req, res) => {
  const snapshot = await getPlatformHealth();
  res.set('Cache-Control', 'private, no-store').json({ success: true, data: snapshot });
};

export const getMetrics = async (req, res) => {
  try {
    const { metrics, alerts } = await monitoringService.getSystemMetricsAndAlert();
    res.status(200).json({ success: true, metrics, alerts, alertCount: alerts.length });
  } catch {
    logger.error('Failed to retrieve system metrics');
    res.status(500).json({ success: false, error: 'Failed to retrieve system metrics' });
  }
};

export const redisOnlyProbe = async (req, res) => {
  const check = await checkRedis();
  const redisUrl = process.env.REDIS_URL;
  res.status(check.connected ? 200 : 503).json({
    connected: check.connected,
    ...(check.connected ? {
      latency: check.latencyMs + ' ms',
      provider: redisUrl ? (redisUrl.includes('upstash') ? 'upstash' : 'url') : 'standalone',
      tlsEnabled: redisUrl?.startsWith('rediss://') || false,
    } : { error: 'Redis verification failed' }),
  });
};
