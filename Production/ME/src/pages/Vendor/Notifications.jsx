import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBell, FiCheck, FiRefreshCw } from 'react-icons/fi';
import useNotifications from '../../hooks/useNotifications';
import AccountSections from '../../components/vendor/AccountSections';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import { purchaseDate } from '../../utils/postPurchase';

const categories = [['', 'All categories'], ['ORDER', 'Orders and returns'], ['PAYMENT', 'Payments'], ['SUPPORT', 'Support'], ['SYSTEM', 'System'], ['ACCOUNT', 'Account'], ['CATALOG', 'Catalog']];
const vendorDestination = value => typeof value === 'string' && /^\/vendor\/(orders|returns|invoices|support|profile|settings|products|notifications|order-success)(?:[/?#]|$)/.test(value)
  && !value.includes('\\') ? value : null;

export default function Notifications() {
  const [category, setCategory] = useState('');
  const [unread, setUnread] = useState(false);
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState('');
  const [action, setAction] = useState('');
  const busy = useRef(false);
  const inbox = useNotifications({ page, limit: 15, read: unread ? 'false' : undefined, category: category || undefined });
  const pages = inbox.pagination?.pages ?? inbox.pagination?.totalPages ?? 1;

  async function mark(id) {
    if (busy.current) return;
    busy.current = true;
    setAction(id || 'all');
    setActionError('');
    try {
      if (id) await inbox.markAsRead(id);
      else await inbox.markAllAsRead();
      if (unread && page > 1 && (!id || inbox.notifications.length === 1)) setPage(1);
    } catch (failure) {
      setActionError(getUserFacingErrorMessage(failure, 'Unable to update notifications.'));
    } finally {
      busy.current = false;
      setAction('');
    }
  }

  return <div className="vc-purchase vc-post">
    <header className="vc-heading vc-post-head">
      <h1>Notifications</h1><p>Updates about your orders, support conversations, and account.</p>
      <div className="vc-post-actions"><Link className="vc-link" to="/vendor/settings?tab=notifications">Notification preferences</Link></div>
    </header>
    <AccountSections />
    <section className="vc-panel vc-post-section" aria-label="Notification inbox">
      <div className="vc-post-row">
        <div className="vc-post-actions" aria-label="Read status">
          <button type="button" className="vc-outline" aria-pressed={!unread} onClick={() => { setUnread(false); setPage(1); }}>All</button>
          <button type="button" className="vc-outline" aria-pressed={unread} onClick={() => { setUnread(true); setPage(1); }}>Unread ({inbox.unreadCount})</button>
          <select className="vc-input" aria-label="Notification category" value={category} onChange={event => { setCategory(event.target.value); setPage(1); }}>
            {categories.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </div>
        <div className="vc-post-actions">
          <button type="button" className="vc-link" disabled={!inbox.unreadCount || Boolean(action)} onClick={() => mark()}><FiCheck aria-hidden="true" /> Mark all as read</button>
          <button type="button" className="vc-icon" disabled={inbox.loading} onClick={inbox.refreshNotifications} aria-label="Refresh notifications"><FiRefreshCw /></button>
        </div>
      </div>
      {(inbox.error || actionError) && <p className="vc-cart-alert" role="alert">{inbox.error || actionError}</p>}
      {inbox.loading && !inbox.notifications.length ? <p role="status">Loading notifications…</p>
        : inbox.notifications.length > 0 ? <ul className="vc-account-inbox" aria-busy={inbox.loading}>
          {inbox.notifications.map(item => {
            const destination = vendorDestination(item.actionUrl);
            return <li key={item.id} data-unread={!item.read}>
              <div className="vc-post-row"><h2>{item.title}</h2>{!item.read && <span className="vc-purchase-tag">Unread</span>}</div>
              <p>{item.message}</p>
              <div className="vc-post-row">
                {item.createdAt && <time dateTime={item.createdAt}>{purchaseDate(item.createdAt)}</time>}
                <div className="vc-post-actions">
                  {destination && <Link className="vc-link" to={destination} aria-label={'Open ' + item.title}>Open update</Link>}
                  {!item.read && <button type="button" className="vc-outline" aria-label={'Mark ' + item.title + ' as read'}
                    disabled={Boolean(action)} onClick={() => mark(item.id)}>Mark as read</button>}
                </div>
              </div>
            </li>;
          })}
        </ul> : !inbox.error && <div className="vc-status"><FiBell size={24} aria-hidden="true" /><p>{unread ? 'No unread notifications match this filter.' : 'No notifications to show.'}</p></div>}
      {pages > 1 && <nav className="vc-post-row" aria-label="Notification pages">
        <button type="button" className="vc-outline" disabled={page <= 1 || inbox.loading} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page} of {pages}</span>
        <button type="button" className="vc-outline" disabled={page >= pages || inbox.loading} onClick={() => setPage(page + 1)}>Next</button>
      </nav>}
    </section>
  </div>;
}
