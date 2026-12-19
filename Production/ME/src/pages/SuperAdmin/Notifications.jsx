import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiBell, FiCheck, FiCreditCard, FiPackage, FiRefreshCw, FiTruck, FiUsers } from 'react-icons/fi';
import { FilterSelect, ListState, Paginator, dateLabel } from '../../components/superadmin/OperationsView';
import { readable } from '../../components/superadmin/ManagementView';
import useNotifications from '../../hooks/useNotifications';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const categories = ['USER', 'ACCOUNT', 'CATALOG', 'SUPPLIER', 'ORDER', 'PAYMENT', 'LOGISTICS', 'INVENTORY', 'SYSTEM'];
const categoryIcons = { USER: FiUsers, ACCOUNT: FiUsers, CATALOG: FiPackage, ORDER: FiPackage,
  SUPPLIER: FiPackage, INVENTORY: FiPackage, PAYMENT: FiCreditCard, LOGISTICS: FiTruck };
const permittedRoute = (url) => typeof url === 'string' && /^\/(super-admin|supplier-dashboard)\//.test(url)
  && !url.includes('\\') && !Array.from(url).some((character) => character.charCodeAt(0) <= 32)
  && /^\/(super-admin|supplier-dashboard)\//.test(new URL(url, window.location.origin).pathname);

export default function Notifications() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [read, setRead] = useState('');
  const [category, setCategory] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const writing = useRef(false);
  const inbox = useNotifications({ page, read: read || undefined, category: category || undefined });
  const pages = inbox.pagination?.pages;
  const groups = Map.groupBy ? Map.groupBy(inbox.notifications, (item) => dateLabel(item.createdAt))
    : inbox.notifications.reduce((days, item) => {
      const day = dateLabel(item.createdAt);
      days.set(day, [...(days.get(day) || []), item]);
      return days;
    }, new Map());

  useEffect(() => {
    if (pages != null && page > Math.max(1, pages)) setPage(Math.max(1, pages));
  }, [page, pages]);

  async function act(item, open = false) {
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    setActionError('');
    try {
      if (!item) await inbox.markAllAsRead();
      else {
        if (!item.read) await inbox.markAsRead(item.id);
        if (open && permittedRoute(item.actionUrl)) navigate(item.actionUrl);
      }
    } catch (failure) {
      setActionError(getUserFacingErrorMessage(failure, 'Unable to mark notifications as read.'));
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  return <div className="sa-page">
    <header className="sa-page-heading"><div><h1>Notifications</h1><p>Stay informed about important platform activity.</p></div>
      <div className="flex flex-wrap gap-2">
        <button className="sa-action" type="button" disabled={busy || !inbox.unreadCount} onClick={() => act()}><FiCheck aria-hidden="true" /> Mark all as read</button>
        <button className="sa-action" type="button" disabled={busy || inbox.loading} onClick={inbox.refreshNotifications}><FiRefreshCw aria-hidden="true" /> Refresh</button>
      </div>
    </header>
    {actionError && <p role="alert" className="sa-error">{actionError}</p>}
    <section className="sa-panel" aria-label="Notifications">
      <div className="sa-ops-toolbar"><label>Read status<select value={read} onChange={(event) => { setPage(1); setRead(event.target.value); }}>
        <option value="">All notifications</option><option value="false">Unread</option><option value="true">Read</option>
      </select></label>
        <FilterSelect label="Category" value={category} all="All categories" options={categories} onChange={(value) => { setPage(1); setCategory(value); }} />
        <p className="text-sm text-slate-600" aria-live="polite">{inbox.unreadCount} unread</p>
      </div>
      {inbox.loading || inbox.error || !groups.size
        ? <ListState resource={{ ...inbox, refresh: inbox.refreshNotifications }} empty="No notifications match these filters." />
        : Array.from(groups, ([day, items]) => <section className="border-t border-slate-100" key={day}>
          <h2 className="px-4 pt-4 text-xs font-semibold text-slate-600">{day}</h2>
          <ul className="divide-y divide-slate-100">
            {items.map((item) => {
              const Icon = categoryIcons[item.category] || FiBell;
              return <li key={item.id} className={'flex flex-wrap items-start gap-3 p-4 ' + (item.read ? '' : 'bg-blue-50/70')}>
              <Icon className="mt-1 shrink-0 text-blue-700" aria-hidden="true" />
              <div className="min-w-0 flex-1 break-words">
                <h3 className="text-sm font-semibold">{item.title}</h3>
                <p className="my-1 text-sm text-slate-700">{item.message}</p>
                <p className="text-xs text-slate-600">{[readable(item.category), readable(item.severity), item.read ? 'Read' : 'Unread'].join(' · ')}
                  {item.createdAt && <> · <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleTimeString('en-IN', {
                    hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata',
                  })}</time></>}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {permittedRoute(item.actionUrl) && <button type="button" className="sa-action" disabled={busy} onClick={() => act(item, true)}>
                  Open<span className="sr-only"> {item.title}</span>
                </button>}
                {!item.read && <button type="button" className="sa-action" disabled={busy} onClick={() => act(item)}>
                  Mark as read<span className="sr-only"> {item.title}</span>
                </button>}
              </div>
            </li>;
            })}
          </ul>
        </section>)}
      <Paginator page={page} pages={pages} loading={inbox.loading || busy} onPage={setPage} />
    </section>
  </div>;
}
