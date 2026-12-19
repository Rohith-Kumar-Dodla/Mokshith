import { useCallback, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { dateLabel, ListState, OperationsHeading, Summary, useOperationsResource } from '../../components/superadmin/OperationsView';
import { useRealtimeRefresh } from '../../hooks/useOrderStatusSync';
import superAdminService from '../../services/superAdminService';
import notificationService from '../../services/notificationService';

const body = (response) => response?.data ?? response;
const relevant = /^(SUPPLIER_|ORDER_DELIVERY_ELIGIBLE$|WAREHOUSE_CHANGED$)/;
const actionPath = (url) => typeof url === 'string' && (url.startsWith('/supplier-dashboard/') || url.startsWith('/super-admin/'))
  && !url.includes(String.fromCharCode(92)) && url.trim() === url ? url : '';
const routes = {
  suppliers: '/supplier-dashboard/suppliers', categories: '/supplier-dashboard/categories',
  products: '/supplier-dashboard/products', requests: '/supplier-dashboard/requests',
  receiving: '/supplier-dashboard/receiving', payments: '/supplier-dashboard/payments',
};

export default function SupplierDashboard() {
  const navigate = useNavigate();
  const loadSettings = useCallback(async () => body(await superAdminService.getSupplierDashboardSettings()), []);
  const settings = useOperationsResource(loadSettings, 'Unable to load the refresh preference.');
  const seconds = settings.data?.refreshSeconds;
  const loadMetrics = useCallback(async () => {
    const [network, transactions] = await Promise.all([superAdminService.getSupplierNetworkDashboard(),
      superAdminService.getTransactions({ type: 'supplier', scope: 'all', limit: 1, includeSupplierReceiving: true })]);
    return { network: body(network), procurement: body(transactions)?.summary };
  }, []);
  const loadActivity = useCallback(async () => {
    const groups = await Promise.all(['SUPPLIER', 'INVENTORY', 'LOGISTICS', 'USER'].map((category) => notificationService.getNotifications({ category, limit: 10 })));
    const notifications = new Map(groups.flatMap((group) => body(group)?.notifications || []).filter((entry) => entry._id && relevant.test(entry.eventType || ''))
      .map((entry) => [entry._id, entry]));
    return [...notifications.values()]
      .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt)).slice(0, 8);
  }, []);
  const metrics = useOperationsResource(loadMetrics, 'Unable to load supplier metrics.');
  const activity = useOperationsResource(loadActivity, 'Unable to load recent activity.');
  const { refresh: reloadMetrics } = metrics;
  const { refresh: reloadActivity } = activity;
  const invalidate = useCallback(() => { reloadMetrics(); reloadActivity(); }, [reloadMetrics, reloadActivity]);
  useRealtimeRefresh(['notification'], invalidate);

  useEffect(() => {
    if (!(seconds >= 15)) return undefined;
    const timer = window.setInterval(() => { if (!document.hidden) invalidate(); }, seconds * 1000);
    return () => window.clearInterval(timer);
  }, [seconds, invalidate]);

  const network = metrics.data?.network;
  const procurement = metrics.data?.procurement;
  const count = (...states) => procurement?.statuses && states.reduce((sum, status) => sum + (procurement.statuses[status] || 0), 0);
  const open = (key, query = '') => () => navigate(routes[key] + query);
  return <div className="sa-page">
    <OperationsHeading title="Supplier Dashboard" description="Manage supplier sourcing, requests and warehouse receipts." refresh={invalidate} loading={metrics.loading} />
    {settings.error && <div className="sa-panel"><ListState resource={settings} /></div>}
    {metrics.data ? <>
      <Summary label="Supplier network overview" items={[
        ['Total Suppliers', network?.totalSuppliers, null, open('suppliers')], ['Active Suppliers', network?.activeSuppliers, null, open('suppliers', '?status=ACTIVE')],
        ['Procurement Categories', network?.uniqueProcurementCategories, null, open('categories')], ['Unique Procurement Products', network?.uniqueProcurementProducts, null, open('products')],
        ['Pending Supplier Requests', count('PENDING', 'ASSIGNED', 'SENT', 'ACKNOWLEDGED'), null, open('requests', '?stage=pending')],
        ['Awaiting Warehouse Receiving', count('COLLECTED'), null, open('receiving')],
        ['Outstanding Supplier Payments', 'Unavailable', 'Settlement ledger unavailable', open('payments')],
        ['Completed Supplier Payments', 'Unavailable', null, open('payments')],
      ]} />
      <section className="sa-panel p-4"><h2 className="font-semibold">Procurement Overview</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ['Accepted / in progress', count('CONFIRMED', 'PROCESSING', 'READY', 'COLLECTED'), open('requests', '?stage=accepted')],
            ['Partially received', procurement?.partial, open('receiving', '?receiving=partial')],
            ['Fully received', count('RECEIVED_AT_WAREHOUSE'), open('receiving', '?receiving=complete')],
            ['Rejected or cancelled', count('REJECTED', 'CANCELLED'), open('requests', '?stage=exceptions')],
          ].map(([label, value, onClick]) => <button key={label} type="button" onClick={onClick} className="sa-action justify-between"><span>{label}</span><strong>{value ?? 'Unavailable'}</strong></button>)}
        </div>
      </section>
    </> : <div className="sa-panel"><ListState resource={metrics} empty="Supplier metrics are unavailable." /></div>}
    <section className="sa-panel p-4">
      <h2 className="font-semibold">Recent Supplier Activity</h2>
      {activity.data?.length ? <ul className="divide-y">
        {activity.data.map((entry) => <li key={entry._id} className="space-y-1 py-2 text-sm">
          <h3 className="font-medium">{entry.title}</h3><p className="break-words text-slate-600">{entry.message}</p>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs text-slate-500">{dateLabel(entry.createdAt)}</p>
            {actionPath(entry.actionUrl) && <Link className="sa-link" to={actionPath(entry.actionUrl)}>View record<span className="sr-only"> for {entry.title}</span></Link>}
          </div>
        </li>)}
      </ul> : <ListState resource={activity} empty="No recent supplier activity." />}
    </section>
  </div>;
}
