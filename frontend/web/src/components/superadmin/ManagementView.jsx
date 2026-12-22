import { useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FiChevronDown } from 'react-icons/fi';
import DataTable from './DataTable';
import SearchBar from './SearchBar';
import StatusBadge from './StatusBadge';

export const statusOptions = ['ACTIVE', 'INACTIVE', 'PENDING', 'SUSPENDED'];
export const readable = (value) => String(value || 'Unknown').replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

export function formatDate(value) {
  if (!value || Number.isNaN(Date.parse(value))) return '—';
  return new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function Contact({ email, phone }) {
  return <span className="sa-contact"><span>{email || '—'}</span>{phone && phone !== '—' && <small>{phone}</small>}</span>;
}

export const contactColumn = {
  key: 'contact', label: 'Contact', render: (_, row) => <Contact email={row.email} phone={row.phone || row.mobile} />,
};
export const statusColumn = {
  key: 'status', label: 'Account Status', render: (status) => <StatusBadge status={String(status || 'unknown').toLowerCase().replaceAll('_', ' ')} />,
};

export function RecordDetails({ fields }) {
  return <dl className="sa-record-details">{fields.map(([name, value]) => (
    <div key={name}><dt>{name}</dt><dd>{value ?? '—'}</dd></div>
  ))}</dl>;
}

export function RowActions({ primary, children }) {
  const id = useId();
  const anchor = useRef(null);
  const panel = useRef(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(null);
  useLayoutEffect(() => {
    if (!open) return;
    function place() {
      const button = anchor.current.getBoundingClientRect();
      const width = Math.min(232, window.innerWidth - 16);
      const below = window.innerHeight - button.bottom - 12;
      const above = button.top - 12;
      const flip = below < panel.current.scrollHeight && above > below;
      setPosition({
        width, left: Math.max(8, Math.min(button.right - width, window.innerWidth - width - 8)),
        maxHeight: Math.max(32, flip ? above : below),
        ...(flip ? { bottom: window.innerHeight - button.top + 4 } : { top: button.bottom + 4 }),
      });
    }
    function outside(event) {
      if (!anchor.current.contains(event.target) && !panel.current.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      setOpen(false);
      anchor.current.focus();
    }
    place();
    panel.current.querySelector('button:not(:disabled),a[href]')?.focus({ preventScroll: true });
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape, true);
    };
  }, [open]);

  return <div className="sa-row-actions">
    {primary}
    {children && <button type="button" className="sa-action" ref={anchor} aria-expanded={open}
      aria-controls={open ? id : undefined} onClick={() => setOpen(value => !value)}>
      More <FiChevronDown size={12} aria-hidden="true" />
    </button>}
    {open && createPortal(<div id={id} ref={panel} className="sa-row-menu-popover" style={position || { top: 0, left: 0 }} onClick={event => {
      if (!event.target.closest('button,a')) return;
      anchor.current.focus({ preventScroll: true });
      setOpen(false);
    }}>{children}</div>, document.body)}
  </div>;
}

export function ManagementView({
  title, description, primary, search, onSearch, searchLabel, filter, onFilter,
  filterLabel = 'Status', options = statusOptions, data, columns, loading, error,
  success, onRefresh, page = 1, pages = 1, total, onPage, empty = 'No records found.',
}) {
  return (
    <section className="grid min-w-0 gap-3" aria-label={title}>
      <div className="sa-management-heading">
        <div><h2>{title}</h2><p>{description}</p></div>{primary}
      </div>
      {error && <p role="alert" className="sa-error">{error} {onRefresh && <button type="button" className="underline" onClick={onRefresh}>Try again</button>}</p>}
      {success && <p role="status" className="sa-success">{success}</p>}
      <div className="sa-panel" aria-busy={loading}>
        <div className="sa-toolbar">
          <div className="sa-search">
            <SearchBar placeholder={searchLabel} value={search} onSearch={onSearch} />
            {search && <button type="button" className="sa-action" onClick={() => onSearch('')}>Clear</button>}
          </div>
          <select aria-label={filterLabel} value={filter} onChange={(event) => onFilter(event.target.value)}>
            <option value="all">All {filterLabel.toLowerCase() === 'role' ? 'roles' : 'statuses'}</option>
            {options.map((option) => <option key={option} value={option}>{readable(option)}</option>)}
          </select>
        </div>
        {loading ? <p role="status" className="sa-table-state">Loading records…</p> : data.length
          ? <DataTable variant="management" label={title} data={data} columns={columns} />
          : <p role="status" className="sa-table-state">{error ? 'Records are currently unavailable.' : empty}</p>}
        {onPage && (
          <div className="sa-pagination">
            <button type="button" className="sa-action" disabled={loading || page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
            <span>Page {page} of {pages}</span>
            {Number.isFinite(total) && <span>{total} records</span>}
            <button type="button" className="sa-action" disabled={loading || page >= pages} onClick={() => onPage(page + 1)}>Next</button>
          </div>
        )}
      </div>
    </section>
  );
}
