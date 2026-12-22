import { useCallback, useEffect, useRef, useState } from 'react';
import superAdminService from '../../services/superAdminService';

const services = [
  ['api', 'Backend API'], ['database', 'MongoDB'], ['redis', 'Redis'], ['queues', 'Background queues'],
  ['jobs', 'Scheduled jobs'], ['memory', 'Node.js memory'], ['systemMemory', 'Host memory'], ['disk', 'Local storage'],
  ['s3', 'S3 storage'], ['cloudinary', 'Cloudinary storage'], ['security', 'Security auditing'],
];

const labels = {
  healthy: ['Healthy', 'good'], degraded: ['Degraded', 'warning'], unavailable: ['Unavailable', 'bad'],
  not_configured: ['Not configured', ''], unknown: ['Unknown', ''], checking: ['Checking', ''],
};
const time = (value) => value && !Number.isNaN(Date.parse(value))
  ? new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'medium' }) + ' IST'
  : 'Unavailable';
const pct = (value) => Number.isFinite(value) ? value.toFixed(1) + '%' : 'Unavailable';
const mib = (value) => Number.isFinite(value) ? (value / 1048576).toFixed(1) + ' MiB' : 'Unavailable';

function uptime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return 'Monitoring unavailable';
  const minutes = Math.floor(seconds / 60);
  if (minutes === 0) return 'Under one minute';
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor(minutes % 1440 / 60);
  return [days && days + 'd', hours && hours + 'h', minutes % 60 + 'm'].filter(Boolean).join(' ');
}

function HealthBadge({ status }) {
  const [label, tone] = labels[status] || labels.unknown;
  return <span className="sa-health-badge" data-tone={tone}>{label}</span>;
}

export default function Platform() {
  const request = useRef(null);
  const [attempt, setAttempt] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setAttempt(new Date().toISOString());
    try {
      const data = await superAdminService.getHealth({ signal: controller.signal });
      if (!data || !Object.hasOwn(labels, data.status) || !data.checks) throw new Error('Invalid monitoring response.');
      if (!controller.signal.aborted) {
        setSnapshot(data);
        setFailed(false);
      }
    } catch {
      if (!controller.signal.aborted) setFailed(true);
    } finally {
      if (request.current === controller) {
        request.current = null;
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void refresh();
    const checkVisible = () => { if (!document.hidden) void refresh(); };
    const timer = window.setInterval(checkVisible, 60_000);
    document.addEventListener('visibilitychange', checkVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', checkVisible);
      request.current?.abort();
      request.current = null;
    };
  }, [refresh]);

  const reading = snapshot?.checks.memory;
  const memory = reading?.metrics;
  const items = [
    ['Heap used', mib(memory?.heapUsedBytes)], ['Heap allocated', mib(memory?.heapAllocatedBytes)], ['V8 heap limit', mib(memory?.heapLimitBytes)],
    ['Heap used / allocated', pct(memory?.heapAllocatedPercent)], ['Heap used / V8 limit', pct(memory?.heapLimitPercent)],
    ['Process RSS', mib(memory?.rssBytes)], ['RSS / memory capacity', pct(memory?.rssCapacityPercent)],
    ['External memory', mib(memory?.externalBytes)], ['Array buffers', mib(memory?.arrayBuffersBytes)],
    ['Host memory used', pct(memory?.systemUsedPercent)], ['Host total memory', mib(memory?.systemTotalBytes)],
    ['Host free memory', mib(memory?.systemFreeBytes)], ['Process memory available', mib(memory?.processAvailableBytes)],
    ...(memory?.containerLimitBytes ? [['Container memory limit', mib(memory.containerLimitBytes)]] : []),
  ];
  return <div className="sa-page">
    <header className="sa-page-heading">
      <div><h1>Platform Monitoring</h1><p>Check availability and technical service health.</p></div>
    </header>
    {failed && <p className="sa-error" role="alert">Monitoring data is currently unavailable.{snapshot && ' Showing the last successful check.'}
      <button className="ml-2 underline" type="button" disabled={loading} onClick={refresh}>Try again</button></p>}
    <section className="sa-panel sa-panel-pad" aria-labelledby="health-title" aria-busy={loading}>
      <div className="sa-section-heading"><h2 id="health-title">System status</h2><div className="flex flex-wrap gap-2">
        <HealthBadge status={loading ? 'checking' : snapshot?.status} />
        {failed && snapshot && <span className="sa-health-badge" data-tone="warning">Stale</span>}
      </div></div>
      <dl className="sa-counts sa-counts-two">
        <div><dt>Last successful check</dt><dd>{time(snapshot?.timestamp)}</dd></div>
        <div><dt>Last attempted check</dt><dd>{time(attempt)}</dd></div>
        <div><dt>Server uptime</dt><dd>{uptime(snapshot?.uptime)}</dd></div>
        <div><dt>Environment</dt><dd>{snapshot?.environment || 'Unavailable'}</dd></div>
        <div><dt>Version</dt><dd>{snapshot?.version || 'Unavailable'}</dd></div>
        <div><dt>Monitoring response time</dt><dd>{Number.isFinite(snapshot?.responseTimeMs) ? snapshot.responseTimeMs + ' ms' : 'Unavailable'}</dd></div>
      </dl>
    </section>
    <section className="sa-panel sa-panel-pad" aria-labelledby="service-title">
      <div className="sa-section-heading"><h2 id="service-title">Service health</h2></div>
      <dl className="sa-attention">
        {services.map(([key, name]) => {
          const check = snapshot?.checks[key];
          return <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 py-3 text-sm last:border-b-0" key={key}>
            <dt className="font-medium">{name}</dt>
            <dd className="min-w-0 max-w-full flex-1 text-right">
              <div className="flex flex-wrap items-center justify-end gap-2">
                {Number.isFinite(check?.latencyMs) && <span className="sa-timestamp">{check.latencyMs} ms</span>}
                <HealthBadge status={check?.status || (loading ? 'checking' : 'unknown')} />
              </div>
              {check?.message && <p className="mt-1 break-words text-slate-600">{check.message}</p>}
            </dd>
          </div>;
        })}
      </dl>
    </section>
    {memory && <section className="sa-panel sa-panel-pad" aria-labelledby="memory-title">
      <div className="sa-section-heading"><h2 id="memory-title">Memory measurements</h2></div>
      <p className="text-sm text-slate-600">{reading.sampledAt ? 'Sampled ' + time(reading.sampledAt) : 'Current process reading. Scheduled trend pending.'}</p>
      <dl className="sa-counts sa-counts-two">{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      {reading.trend && <p className="mt-3 text-sm text-slate-600">
        Over {Math.round(reading.trend.windowMs / 60000)} minutes, RSS changed by {mib(reading.trend.rssChangeBytes)} and heap used changed by {mib(reading.trend.heapChangeBytes)}.
        {' '}{reading.trend.rssRising && 'RSS rose across most samples. '}{reading.trend.heapRising && 'Heap use rose across most samples.'}
      </p>}
    </section>}
  </div>;
}
