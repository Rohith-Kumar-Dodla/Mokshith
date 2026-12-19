import { useEffect, useRef } from 'react';
import { FiChevronDown, FiRefreshCw } from 'react-icons/fi';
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
  const menu = useRef(null);
  useEffect(() => {
    const closeOutside = (event) => {
      if (menu.current?.open && !menu.current.contains(event.target)) menu.current.open = false;
    };
    const details = menu.current;
    if (!details) return;
    details.addEventListener('toggle', watchMenu);
    function watchMenu() {
      if (details.open) document.addEventListener('pointerdown', closeOutside);
      else document.removeEventListener('pointerdown', closeOutside);
    }
    return () => {
      details.removeEventListener('toggle', watchMenu);
      document.removeEventListener('pointerdown', closeOutside);
    };
  }, []);

  return <div className="sa-row-actions">
    {primary}
    {children && <details className="sa-row-menu" ref={menu} onKeyDown={(event) => {
      if (event.key !== 'Escape' || !menu.current.open) return;
      event.stopPropagation();
      menu.current.open = false;
      menu.current.querySelector('summary').focus();
    }}>
      <summary className="sa-action">More <FiChevronDown size={12} aria-hidden="true" /></summary>
      <div onClick={(event) => {
        if (event.target.closest('button,a')) {
          menu.current.querySelector('summary').focus();
          menu.current.open = false;
        }
      }}>{children}</div>
    </details>}
  </div>;
}

export function ManagementView({
  title, description, primary, search, onSearch, searchLabel, filter, onFilter,
  filterLabel = 'Status', options = statusOptions, data, columns, loading, error,
  success, onRefresh, page = 1, pages = 1, onPage, empty = 'No records found.',
}) {
  return (
    <section className="grid min-w-0 gap-3" aria-label={title}>
      <div className="sa-management-heading">
        <div><h2>{title}</h2><p>{description}</p></div>{primary}
      </div>
      {error && <p role="alert" className="sa-error">{error}</p>}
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
          <button type="button" className="sa-action" onClick={onRefresh} disabled={loading}>
            <FiRefreshCw aria-hidden="true" /> Refresh
          </button>
        </div>
        {loading ? <p role="status" className="sa-table-state">Loading records…</p> : data.length
          ? <DataTable variant="management" label={title} data={data} columns={columns} />
          : <p role="status" className="sa-table-state">{error ? 'Records are currently unavailable.' : empty}</p>}
        {pages > 1 && (
          <div className="sa-pagination">
            <button type="button" className="sa-action" disabled={loading || page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
            <span>Page {page} of {pages}</span>
            <button type="button" className="sa-action" disabled={loading || page >= pages} onClick={() => onPage(page + 1)}>Next</button>
          </div>
        )}
      </div>
    </section>
  );
}
