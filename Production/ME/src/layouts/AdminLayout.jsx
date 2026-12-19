import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiArrowRight, FiBox, FiFolder, FiGrid, FiLifeBuoy, FiPackage, FiRotateCcw, FiSettings, FiShare2, FiShoppingBag, FiTag, FiTruck } from 'react-icons/fi';
import NotificationEntry from '../components/admin/NotificationEntry';
import useNotifications from '../hooks/useNotifications';
import { useAuth } from '../context/AuthContext';
import OperationalLayout from './OperationalLayout';
import './admin.css';

const groups = [
  ['Overview', [['/admin/dashboard', 'Dashboard', FiGrid]]],
  ['Catalogue', [['/admin/categories', 'Categories', FiFolder], ['/admin/products', 'Products', FiBox], ['/admin/discounts', 'Discounts', FiTag], ['/admin/inventory', 'Inventory', FiPackage]]],
  ['Operations', [['/admin/orders', 'Orders', FiShoppingBag], ['/admin/supplier-allocation', 'Supplier Allocation', FiShare2], ['/admin/delivery-assignment', 'Delivery Partners', FiTruck], ['/admin/returns', 'Returns', FiRotateCcw]]],
  ['Customer Service', [['/admin/support', 'Support', FiLifeBuoy]]],
  ['Account', [['/admin/settings', 'Settings', FiSettings]]],
];

function NotificationInbox({ inbox, open, close, id }) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');

  async function mark(operation) {
    setBusy(true);
    setFailure('');
    try { await operation(); }
    catch { setFailure('Unable to update notifications. Try again.'); }
    finally { setBusy(false); }
  }

  if (!open) return null;

  return <section className="op-popover dd-inbox-popover" id={id} aria-label="Recent notifications">
    <div className="dd-inbox-heading"><div><h2>Notifications</h2><p>{inbox.unreadCount} unread</p></div>
      <button type="button" className="sa-action" disabled={busy || !inbox.unreadCount} onClick={() => mark(inbox.markAllAsRead)}>Mark all as read</button>
    </div>
    {failure && <p className="dd-inbox-message" role="alert">{failure}</p>}
    {inbox.error && <p className="dd-inbox-message" role="alert">{inbox.error} <button type="button" className="sa-link" onClick={inbox.refreshNotifications}>Retry</button></p>}
    {!inbox.notifications.length && !inbox.error && <p className="dd-inbox-message" role="status">{inbox.loading ? 'Loading notifications…' : 'No recent notifications.'}</p>}
    <ul>{inbox.notifications.map((item) => <NotificationEntry key={item.id} item={item} busy={busy}
      onOpen={close} onRead={() => mark(() => inbox.markAsRead(item.id))} />)}</ul>
    <Link className="dd-inbox-footer" to="/admin/notifications" onClick={close}>View all notifications <FiArrowRight aria-hidden="true" /></Link>
  </section>;
}

export default function AdminLayout() {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  const inbox = useNotifications({ limit: 5 });
  const route = '/admin/' + (pathname.split('/')[2] || 'dashboard');
  const page = route === '/admin/settings' && new URLSearchParams(search).get('tab') === 'profile' ? 'Profile'
    : groups.flatMap(([, items]) => items).find(([to]) => to === route)?.[1]
      || ({ '/admin/notifications': 'Notifications', '/admin/vendors': 'Vendors', '/admin/reports': 'Reports',
        '/admin/analytics': 'Analytics' })[route] || 'Dashboard';

  return <OperationalLayout className="dd-admin" workspace="Admin" accountLabel="Administrator" sidebarId="admin-sidebar"
    home="/admin/dashboard" page={page} groups={groups} user={user}
    profileTo="/admin/settings?tab=profile" settingsTo="/admin/settings" unreadCount={inbox.unreadCount}
    renderNotifications={({ open, close, id }) => <NotificationInbox inbox={inbox} open={open} close={close} id={id} />} />;
}
