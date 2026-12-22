import { useRef, useState } from 'react';
import NotificationEntry from '../../components/admin/NotificationEntry';
import PageHeader from '../../components/admin/PageHeader';
import Card from '../../components/admin/Card';
import { ListState, Paginator } from '../../components/superadmin/OperationsView';
import useNotifications from '../../hooks/useNotifications';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import '../../layouts/superAdmin.css';

const categories = ['ORDER', 'SUPPLIER', 'LOGISTICS', 'INVENTORY', 'PAYMENT', 'CATALOG', 'SYSTEM', 'USER'];

export default function Notifications() {
  const [read, setRead] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const inbox = useNotifications({ page, limit: 10, read: read === '' ? undefined : read === 'read', category: category || undefined });
  async function apply(operation) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setFailure('');
    try { await operation(); }
    catch (error) { setFailure(getUserFacingErrorMessage(error, 'Unable to update notifications.')); }
    finally { inFlight.current = false; setBusy(false); }
  }

  return <div className="space-y-4">
    <PageHeader title="Notifications" subtitle={inbox.unreadCount + ' unread notifications'} actions={
      <button type="button" className="sa-action" disabled={busy || !inbox.unreadCount} onClick={() => apply(inbox.markAllAsRead)}>Mark all as read</button>
    } />
    <Card className="space-y-4 p-4">
      <div className="sa-ops-toolbar">
        <label>Read state<select value={read} onChange={(event) => { setRead(event.target.value); setPage(1); }}>
          <option value="">All notifications</option><option value="unread">Unread</option><option value="read">Read</option>
        </select></label>
        <label>Category<select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}>
          <option value="">All categories</option>{categories.map((key) => <option key={key} value={key}>{key.toLowerCase()}</option>)}
        </select></label>
      </div>
      {failure && <p className="sa-error" role="alert">{failure}</p>}
      {inbox.loading || inbox.error || !inbox.notifications.length ? <ListState resource={{ ...inbox, refresh: inbox.refreshNotifications }}
        empty="No matching notifications." /> : <ul className="dd-notice-list">
        {inbox.notifications.map((item) => <NotificationEntry key={item.id} item={item} busy={busy}
          onRead={() => apply(() => inbox.markAsRead(item.id))} />)}
      </ul>}
      <Paginator page={page} pages={inbox.pagination?.pages} total={inbox.pagination?.total} loading={inbox.loading} onPage={setPage} />
    </Card>
  </div>;
}
