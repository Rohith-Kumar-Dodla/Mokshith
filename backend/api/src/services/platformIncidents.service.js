import { logger } from '../config/logger.js';
import { publishSuperAdminEvent } from '../modules/notification/businessNotification.service.js';
import { memoryMonitor } from './memoryHealth.service.js';
import { getPlatformHealth, withinDeadline } from './platformHealth.service.js';

const targets = { database: 'MongoDB', redis: 'Redis', queues: 'Background queues', jobs: 'Background scheduler', memory: 'Node.js memory',
  systemMemory: 'Host memory', disk: 'Local storage', s3: 'S3', cloudinary: 'Cloudinary' };

export function createIncidentTracker() {
  const state = new Map();
  return (checks, now) => {
    const changes = [];
    for (const [key, label] of Object.entries(targets)) {
      const check = checks[key];
      const current = state.get(key) || { open: false, streak: 0, recovered: 0 };
      const sustainedMemory = key === 'memory' || key === 'systemMemory';
      const failed = (check?.status === 'unavailable' && (key !== 'redis' || !check.optional))
        || (sustainedMemory && check?.status === 'degraded');
      const healthy = check?.status === 'healthy';
      current.streak = failed ? current.streak + 1 : 0;
      current.recovered = healthy ? current.recovered + 1 : 0;
      if (!current.open && current.streak >= (sustainedMemory ? 1 : 2)) {
        current.open = true;
        current.businessKey = String(Math.floor(now / 300000));
        changes.push({ key, label, open: true, businessKey: current.businessKey, message: check.message });
      } else if (current.open && current.recovered >= 2) {
        current.open = false;
        changes.push({ key, label, open: false, businessKey: current.businessKey, message: label + ' verification succeeded again.' });
      }
      state.set(key, current);
    }
    return changes;
  };
}

let stopActive;
export function startPlatformMonitoring() {
  if (stopActive) return stopActive;
  const track = createIncidentTracker();
  const pending = new Map();
  let timer;
  let stopped = false;
  let lastSecurityBucket;
  async function tick() {
    try {
      memoryMonitor.sample();
      const { checks } = await getPlatformHealth({ force: true });
      if (stopped) return;
      for (const event of track(checks, Date.now())) {
        const log = event.open ? 'warn' : 'info';
        logger[log]('Platform monitoring state changed', { serviceCheck: event.key, incident: event.open, detail: event.message });
        pending.set(event.key + ':' + event.open, event);
      }
      if (checks.database.status === 'healthy') {
        const lastBlockedAt = Date.parse(checks.security.lastBlockedAt);
        const securityBucket = Math.floor(lastBlockedAt / 300000);
        if (lastBlockedAt > Date.now() - 300000 && securityBucket !== lastSecurityBucket) {
          lastSecurityBucket = securityBucket;
          pending.set('security', { key: 'security', label: 'Security policy', open: true, businessKey: String(securityBucket),
            message: 'An access attempt matched a configured block. See the authorized audit log for details.' });
        }
        for (const [id, event] of pending) {
          if (stopped) break;
          const type = event.key === 'security' ? 'PLATFORM_SECURITY_INCIDENT' : event.open ? 'PLATFORM_INCIDENT' : 'PLATFORM_RECOVERY';
          const result = await withinDeadline(() => publishSuperAdminEvent(type, {
            entityType: 'PLATFORM', entityKey: event.key, businessKey: event.businessKey,
            title: event.key === 'security' ? 'Blocked access attempt' : event.label + (event.open ? ' requires attention' : ' recovered'), message: event.message,
          }), 2500, null);
          if (result?.length) pending.delete(id);
        }
      }
    } catch {
      logger.warn('Scheduled platform verification could not complete');
    } finally {
      if (!stopped) {
        timer = setTimeout(tick, 60000);
        timer.unref();
      }
    }
  }
  stopActive = () => {
    stopped = true;
    clearTimeout(timer);
    stopActive = null;
  };
  void tick();
  return stopActive;
}
