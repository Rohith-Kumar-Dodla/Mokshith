import { createMemoryMonitor, readMemory } from '../../src/services/memoryHealth.service.js';
import { createIncidentTracker } from '../../src/services/platformIncidents.service.js';

const usage = { heapUsed: 8251, heapTotal: 10000, rss: 2250, external: 1000, arrayBuffers: 150 };

it('calculates the allocation, V8 limit, RSS and host metrics with separate denominators', () => {
  expect(readMemory({ usage, heapLimit: 100000, total: 100000, free: 12420, constraint: 20000, available: 15000 }))
    .toMatchObject({ heapAllocatedPercent: 82.51, heapLimitPercent: 8.25, rssCapacityPercent: 11.25,
      systemUsedPercent: 87.58, containerLimitBytes: 20000, processAvailableBytes: 15000,
      externalBytes: 1000, arrayBuffersBytes: 150 });
});

it('ignores allocation-only warnings and transient pressure, then detects sustained pressure and measures growth', () => {
  const normal = readMemory({ usage, heapLimit: 100000, total: 100000, free: 12420, constraint: 0 });
  let time = 0;
  let metrics = normal;
  const monitor = createMemoryMonitor(() => metrics, () => time);
  expect(monitor.read().status).toBe('unknown');
  expect(monitor.sample().status).toBe('healthy');
  metrics = { ...normal, heapLimitPercent: 85, rssBytes: 2500 };
  expect(monitor.sample().status).toBe('healthy');
  metrics = normal;
  expect(monitor.sample().consecutive).toBe(0);
  metrics = { ...normal, rssCapacityPercent: 76, rssBytes: 76000 };
  time = 180000;
  expect(monitor.sample().status).toBe('healthy');
  time += 60000;
  expect(monitor.sample().status).toBe('healthy');
  time += 60000;
  expect(monitor.sample()).toMatchObject({ status: 'degraded', trend: { windowMs: 300000, rssChangeBytes: 73750 } });
  for (let index = 0; index < 20; index++) {
    time += 60000;
    monitor.sample();
  }
  expect(monitor.read().sampleCount).toBe(12);
});

it('opens a verified outage once and publishes a paired recovery only after two good samples', () => {
  const track = createIncidentTracker();
  const failed = { database: { status: 'unavailable', message: 'Database ping failed.' }, redis: { status: 'unavailable', optional: true } };
  const healthy = { database: { status: 'healthy' } };
  expect(track(failed, 0)).toEqual([]);
  const [incident] = track(failed, 60000);
  expect(incident).toMatchObject({ key: 'database', open: true });
  expect(track(failed, 120000)).toEqual([]);
  expect(track(healthy, 180000)).toEqual([]);
  expect(track(healthy, 240000)).toEqual([expect.objectContaining({ key: 'database', open: false, businessKey: incident.businessKey })]);
  expect(track(healthy, 300000)).toEqual([]);
});
