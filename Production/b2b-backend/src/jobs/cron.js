import cron from 'node-cron';
import { logger } from '../config/logger.js';
import { reconcilePayments } from './paymentReconcile.job.js';
import { reportScheduler } from '../services/platformHealth.service.js';

let tasks = [];
const running = new Set();
const jobFailures = new Set();

function reportJob(name, failed) {
  if (failed) jobFailures.add(name);
  else jobFailures.delete(name);
  reportScheduler(jobFailures.size ? 'unavailable' : 'healthy',
    jobFailures.size ? 'One or more scheduled jobs failed on their last run.' : 'Scheduled jobs are registered and no last-run failures are recorded.');
}

function trackRun(run) {
  return async () => {
    const work = run();
    running.add(work);
    try {
      await work;
    } finally {
      running.delete(work);
    }
  };
}

/**
 * 🔥 CRITICAL: Payment Timeout Reconciliation
 * Runs every 5 minutes to mark stuck payments as FAILED
 * 
 * 🔥 PHASE 2.5: Enhanced environment checks
 */
export const startCronJobs = () => {
  if (tasks.length) return;
  // 🔥 CRITICAL: Multiple layers of protection
  if (process.env.NODE_ENV === 'test') {
    logger.info('🧪 Test environment detected - cron jobs disabled');
    return;
  }

  if (process.env.ENABLE_CRON === 'false') {
    logger.info('⏸️ Cron jobs disabled via environment flag');
    return;
  }

  // Only run cron jobs in production or when explicitly enabled
  if (process.env.ENABLE_CRON !== 'true' && process.env.NODE_ENV !== 'production') {
    logger.info('⏰ Cron jobs disabled (set ENABLE_CRON=true to enable)');
    reportScheduler('not_configured', 'Scheduled jobs are disabled.');
    return;
  }

  logger.info('⏰ Starting cron jobs...');

  // Payment reconciliation - Every 5 minutes
  const paymentTask = cron.schedule('*/5 * * * *', trackRun(async () => {
    logger.info('⏰ Running payment reconciliation job');
    try {
      await reconcilePayments();
      reportJob('payment reconciliation', false);
    } catch (error) {
      reportJob('payment reconciliation', true);
      logger.error('❌ Payment reconciliation job failed:', error);
    }
  }));
  
  // 🔒 Database lock cleanup - Every 10 minutes (when Redis is down)
  const lockCleanupTask = cron.schedule('*/10 * * * *', trackRun(async () => {
    logger.debug('⏰ Running database lock cleanup job');
    try {
      const { redisClient } = await import('../config/redis.js');
      const result = await redisClient.cleanupExpiredLocks();
      reportJob('lock cleanup', false);
      if (result.deleted > 0) {
        logger.info('🔒 Cleaned up expired database locks', result);
      }
    } catch (error) {
      reportJob('lock cleanup', true);
      logger.error('❌ Database lock cleanup job failed:', error);
    }
  }));

  tasks = [paymentTask, lockCleanupTask];
  reportScheduler('healthy', 'The local scheduler registered its jobs.');
  logger.info('✅ Cron jobs started successfully');
};

// Graceful shutdown
export const stopCronJobs = async () => {
  for (const task of tasks) task.destroy();
  await Promise.allSettled(running);
  tasks = [];
  jobFailures.clear();
  reportScheduler('not_configured', 'The local scheduler has stopped.');
};
