import os from 'node:os';
import v8 from 'node:v8';
import process from 'node:process';

const percent = (part, whole) => whole > 0 ? Number((part * 100 / whole).toFixed(2)) : null;

export function readMemory({
  usage = process.memoryUsage(), heapLimit = v8.getHeapStatistics().heap_size_limit,
  total = os.totalmem(), free = os.freemem(), constraint = process.constrainedMemory?.(),
  available = process.availableMemory?.(),
} = {}) {
  const constrained = Number.isFinite(constraint) && constraint > 0 && constraint < total;
  const capacity = constrained ? constraint : total;
  return {
    heapUsedBytes: usage.heapUsed, heapAllocatedBytes: usage.heapTotal, heapLimitBytes: heapLimit,
    rssBytes: usage.rss, externalBytes: usage.external, arrayBuffersBytes: usage.arrayBuffers,
    systemTotalBytes: total, systemFreeBytes: free,
    containerLimitBytes: constrained ? constraint : null,
    processAvailableBytes: Number.isFinite(available) ? available : null,
    heapAllocatedPercent: percent(usage.heapUsed, usage.heapTotal),
    heapLimitPercent: percent(usage.heapUsed, heapLimit),
    systemUsedPercent: percent(total - free, total),
    rssCapacityPercent: percent(usage.rss, capacity),
  };
}

export function createMemoryMonitor(read = readMemory, now = Date.now) {
  const history = [];
  let consecutive = 0;
  let hostConsecutive = 0;
  let last;
  return {
    sample() {
      const metrics = read();
      const at = now();
      history.push({ at, heapUsedBytes: metrics.heapUsedBytes, rssBytes: metrics.rssBytes });
      if (history.length > 12) history.shift();
      const reasons = [
        metrics.heapLimitPercent >= 85 && 'V8 heap is nearing its limit',
        metrics.rssCapacityPercent >= 75 && 'Process RSS is high relative to available capacity',
        metrics.containerLimitBytes && metrics.processAvailableBytes != null
          && metrics.processAvailableBytes < metrics.containerLimitBytes * 0.1 && 'Container memory headroom is low',
      ].filter(Boolean);
      consecutive = reasons.length ? consecutive + 1 : 0;
      const hostPressure = metrics.systemUsedPercent >= 92;
      hostConsecutive = hostPressure ? hostConsecutive + 1 : 0;
      const system = {
        status: metrics.systemUsedPercent == null ? 'unknown' : hostConsecutive >= 3 ? 'degraded' : 'healthy',
        message: hostConsecutive >= 3 ? 'Host memory headroom has been low across three samples.'
          : hostPressure ? 'Host memory pressure is under observation.'
            : 'Host memory usage is measured using the operating system estimate.',
      };
      const oldest = history[0];
      const spanMs = at - oldest.at;
      const rssChangeBytes = metrics.rssBytes - oldest.rssBytes;
      const heapChangeBytes = metrics.heapUsedBytes - oldest.heapUsedBytes;
      const intervals = history.length - 1;
      const rising = (key, change) => change >= 16 * 1048576 && intervals >= 5
        && history.slice(1).filter((sample, index) => sample[key] > history[index][key]).length >= Math.ceil(intervals * 0.75);
      last = {
        status: consecutive >= 3 ? 'degraded' : 'healthy',
        message: consecutive >= 3 ? reasons.join('. ') : reasons.length ? 'Transient pressure under observation.' : 'No sustained pressure detected.',
        metrics, system, consecutive, sampleCount: history.length, sampledAt: new Date(at).toISOString(),
        trend: spanMs >= 300000 ? {
          windowMs: spanMs, rssChangeBytes, heapChangeBytes,
          rssRising: rising('rssBytes', rssChangeBytes), heapRising: rising('heapUsedBytes', heapChangeBytes),
        } : null,
      };
      return last;
    },
    read() {
      return last || { status: 'unknown', message: 'Waiting for scheduled memory samples.', metrics: read(), sampleCount: 0 };
    },
  };
}

export const memoryMonitor = createMemoryMonitor();
