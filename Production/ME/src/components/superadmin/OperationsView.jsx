import { useCallback, useEffect, useState } from 'react';
import { FiRefreshCw } from 'react-icons/fi';
import DataTable from './DataTable';
import StatusBadge from './StatusBadge';
import { readable } from './ManagementView';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const indiaTime = { dateStyle: 'medium', timeZone: 'Asia/Kolkata' };
export const inr = (value) => value == null || !Number.isFinite(Number(value)) ? 'Unavailable' : currency.format(value);
export const dateLabel = (value) => value && !Number.isNaN(Date.parse(value)) ? new Date(value).toLocaleDateString('en-IN', indiaTime) : '—';
export const idOf = (value) => value?._id || value?.id || value;
export const reference = (number, id) => number && number !== id ? number : id ? `…${String(id).slice(-8)}` : '—';

export function useOperationsResource(load, fallback, enabled = true) {
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!enabled) return;
    let current = true;
    const controller = new AbortController();
    Promise.resolve().then(() => load(controller.signal)).then(
      (data) => { if (current) setResult({ load, revision, data }); },
      (error) => { if (current) setResult({ load, revision, error: getUserFacingErrorMessage(error, fallback) }); },
    );
    return () => { current = false; controller.abort(); };
  }, [load, fallback, enabled, revision]);
  const settled = result?.load === load && result?.revision === revision;
  return {
    data: enabled && settled ? result.data : null,
    error: enabled && settled ? result.error : '',
    loading: enabled && !settled,
    refresh,
  };
}

export function OperationsHeading({ title, description, refresh, loading, actions }) {
  return <header className="sa-page-heading"><div><h1>{title}</h1><p>{description}</p></div>
    <div className="dd-heading-actions">{actions}
      <button type="button" className="sa-action" disabled={loading} onClick={refresh}><FiRefreshCw aria-hidden="true" /> Refresh</button>
    </div>
  </header>;
}

export function Summary({ items, label }) {
  return <section className="sa-metrics sa-ops-metrics" aria-label={label}>
    {items.map(([name, value, description, action]) => <div className="sa-metric" key={name}>
      <h2>{action ? <button className="text-left text-blue-800 hover:underline" type="button" onClick={action}>{name}</button> : name}</h2>
      <strong>{value ?? 'Unavailable'}</strong>{description && <p>{description}</p>}
    </div>)}
  </section>;
}

export function Paginator({ page, pages, loading, onPage }) {
  if ((pages || 1) <= 1 && page === 1) return null;
  return <nav className="sa-pagination" aria-label="Page navigation">
    <button type="button" className="sa-action" disabled={page === 1 || loading} onClick={() => onPage(page - 1)}>Previous</button>
    <span>Page {page}{pages ? ` of ${pages}` : ''}</span>
    <button type="button" className="sa-action" disabled={loading || page >= pages || !pages} onClick={() => onPage(page + 1)}>Next</button>
  </nav>;
}

export function ListState({ resource, empty }) {
  if (resource.loading) return <p role="status" className="sa-table-state">Loading records…</p>;
  if (resource.error) return <div role="alert" className="sa-error flex flex-wrap items-center justify-between gap-2">
    <span>{resource.error}</span><button type="button" className="sa-action" onClick={resource.refresh}>Retry</button>
  </div>;
  return <p className="sa-table-state">{empty}</p>;
}

export function OperationsTable({ rows, columns, label, resource, toolbar, pagination, empty }) {
  return <section className="sa-panel" aria-label={label}>
    {toolbar}
    {rows?.length ? <DataTable data={rows} columns={columns} variant="management" label={label} />
      : <ListState resource={resource} empty={empty} />}
    {pagination}
  </section>;
}

export function OpsStatus({ value, label }) {
  return <StatusBadge status={(label || readable(value)).toLowerCase()} />;
}

export function FilterSelect({ label, value, onChange, options, all = 'All statuses' }) {
  return <label>{label}<select value={value} onChange={(event) => onChange(event.target.value)}>
    <option value="">{all}</option>
    {options.map((option) => {
      const [key, text] = Array.isArray(option) ? option : [option, readable(option)];
      return <option key={key} value={key}>{text}</option>;
    })}
  </select></label>;
}
