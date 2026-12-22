import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiBriefcase, FiCreditCard, FiLayers, FiPackage, FiShoppingBag } from 'react-icons/fi';
import DataTable from '../../components/superadmin/DataTable';
import StatusBadge from '../../components/superadmin/StatusBadge';
import { formatDate, readable } from '../../components/superadmin/ManagementView';
import orderService from '../../services/orderService';
import superAdminService from '../../services/superAdminService';
import { extractAdminOrdersResponse } from '../../utils/orderMapper';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import useOrderStatusSync, { useRealtimeRefresh } from '../../hooks/useOrderStatusSync';

const admin = '/super-admin/';
const allocations = admin + 'supplier-allocation';
const users = admin + 'user-management';
const ordersPath = admin + 'orders';
const count = new Intl.NumberFormat('en-IN');
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 });
const number = (value, format = count) => value == null || !Number.isFinite(Number(value)) ? 'Unavailable' : format.format(value);
const unpack = (result) => result.status === 'fulfilled' ? (result.value?.data ?? result.value) : undefined;
const notificationEvents = ['notification'];
const metricsEvent = event => /^(USER_|ADMIN_|INTERNAL_STAFF_|DELIVERY_PARTNER_|PRODUCT_|SUPPLIER_ARCHIVED$)/.test(event?.eventType || '');

const orderColumns = [
  { key: 'orderNumber', label: 'Order' },
  { key: 'business', label: 'Business', render: (_, row) => row.raw.userId?.businessName || row.raw.userId?.name || '—' },
  { key: 'total', label: 'Amount', render: (_, row) => number(row.raw.totalAmount, inr) },
  { key: 'backendStatus', label: 'Status', render: (status) => <StatusBadge status={String(status || 'unknown').toLowerCase().replaceAll('_', ' ')} /> },
  { key: 'createdAt', label: 'Date', render: formatDate },
];

export default function Dashboard() {
  const [snapshot, setSnapshot] = useState(null);
  const current = useRef(0);
  const reloadSummary = useCallback(async () => {
    const version = ++current.current;
    const [stats, metrics] = await Promise.allSettled([superAdminService.getStats(), superAdminService.getMetrics()]);
    if (version !== current.current) return;
    setSnapshot(previous => previous && { ...previous, stats: unpack(stats) ?? previous.stats,
      metrics: unpack(metrics) ?? previous.metrics });
  }, []);

  const reloadOrders = useCallback(async () => {
    const [orders, allocation] = await Promise.allSettled([
      orderService.getAllOrders({ page: 1, limit: 5 }), superAdminService.getSupplierAllocationMetrics(),
    ]);
    setSnapshot(previous => previous && { ...previous, allocation: unpack(allocation) ?? previous.allocation,
      orders: orders.status === 'fulfilled' ? extractAdminOrdersResponse(orders.value).orders.slice(0, 5) : previous.orders });
  }, []);
  useRealtimeRefresh(notificationEvents, reloadSummary, metricsEvent);
  useOrderStatusSync(() => { reloadSummary(); reloadOrders(); });
  useEffect(() => {
    let active = true;
    Promise.allSettled([
      superAdminService.getStats(), superAdminService.getMetrics(), superAdminService.getSupplierAllocationMetrics(),
      orderService.getAllOrders({ page: 1, limit: 5 }), superAdminService.getAuditLogs({ limit: 5 }),
    ]).then(([stats, metrics, allocation, orders, audit]) => {
      if (!active) return;
      const failure = [stats, metrics, allocation].find((result) => result.status === 'rejected');
      const logs = unpack(audit);
      setSnapshot({
        stats: unpack(stats), metrics: unpack(metrics), allocation: unpack(allocation),
        orders: orders.status === 'fulfilled' ? extractAdminOrdersResponse(orders.value).orders.slice(0, 5) : null,
        activity: Array.isArray(logs) ? logs.slice(0, 5) : [],
        error: failure && getUserFacingErrorMessage(failure.reason, 'Some business data could not be loaded.'),
      });
    });
    return () => { active = false; current.current += 1; };
  }, []);

  const { stats, metrics, allocation, orders, activity, error } = snapshot || {};
  const cards = [
    ['Total Revenue', number(stats?.revenue, inr), FiCreditCard],
    ['Total Orders', number(stats?.orders), FiPackage, ordersPath],
    ['Total Vendors', number(stats?.vendors), FiShoppingBag, users + '?tab=vendors'],
    ['Total Products', number(stats?.products), FiLayers],
  ];
  const attention = [
    ['Pending user approvals', stats?.pendingApprovals ?? metrics?.pendingApprovals, users + '?tab=approvals'],
    ['Pending supplier allocation', allocation?.pendingAllocation, allocations],
    ['Partially allocated orders', allocation?.partiallyAllocated, allocations],
  ].sort((a, b) => Number(b[1] > 0) - Number(a[1] > 0));
  const allocationCounts = [
    ['Pending allocation', 'pendingAllocation'], ['Partially allocated', 'partiallyAllocated'],
    ['Fully allocated', 'fullyAllocated'], ['Requests pending', 'requestsPending'],
    ['Requests sent', 'requestsSent'], ['Awaiting warehouse', 'awaitingWarehouse'],
  ];
  const largestAllocationCount = Math.max(1, ...allocationCounts.map(([, key]) => Number(allocation?.[key]) || 0));

  return (
    <div className="sa-page">
      <div className="sa-page-heading sa-overview-heading">
        <div>
          <h1>Business Overview</h1><p>Track business performance, orders and supplier operations.</p>
        </div>
        <Link className="sa-button" to="/supplier-dashboard"><FiBriefcase aria-hidden="true" /> Open Supplier Dashboard <FiArrowRight aria-hidden="true" /></Link>
      </div>
      {error && <p role="alert" className="sa-error">{error}</p>}
      <section className="sa-metrics" aria-label="Business metrics" aria-busy={!snapshot}>
        {cards.map(([label, value, Icon, to], index) => (
          <article className="sa-metric sa-overview-metric" data-accent={['revenue', 'orders', 'vendors', 'products'][index]} key={label}>
            <Icon aria-hidden="true" />
            <h2>{to ? <Link className="hover:underline" to={to}>{label}</Link> : label}</h2>
            <strong>{snapshot ? value : 'Loading…'}</strong>
            {label === 'Total Orders' && snapshot && <p>Today {number(metrics?.ordersToday)}</p>}
            {label === 'Total Revenue' && snapshot && <p>Today {number(metrics?.revenueToday, inr)}</p>}
          </article>
        ))}
      </section>

      <div className="sa-overview-columns">
        <section className="sa-panel sa-panel-pad" aria-labelledby="attention-title">
          <div className="sa-section-heading"><h2 id="attention-title">Needs Your Attention</h2></div>
          <ul className="sa-attention">{attention.map(([label, value, to]) => (
            <li key={label}><Link to={to}><span>{label}</span><b data-pending={value > 0}>{snapshot ? number(value) : 'Loading…'}</b></Link></li>
          ))}</ul>
        </section>
        <section className="sa-panel sa-panel-pad" aria-labelledby="supplier-operations-title">
          <div className="sa-section-heading"><h2 id="supplier-operations-title">Supplier Operations</h2><Link className="sa-link" to={allocations}>View Allocations <FiArrowRight aria-hidden="true" /></Link></div>
          <dl className="sa-allocation-summary">{allocationCounts.map(([label, key]) => {
            const value = allocation?.[key];
            return <div key={key} data-stage={key}>
              <dt>{label}</dt><dd>{snapshot ? number(value) : 'Loading…'}</dd>
              {value != null && <span className="sa-allocation-bar" aria-hidden="true">
                <span style={{ width: `${Math.max(0, Number(value) || 0) / largestAllocationCount * 100}%` }} />
              </span>}
            </div>;
          })}</dl>
        </section>
      </div>

      {orders && <section className="sa-panel" aria-labelledby="recent-orders-title">
        <div className="sa-section-heading sa-panel-pad"><h2 id="recent-orders-title">Recent Orders</h2><Link className="sa-link" to={ordersPath}>View All Orders <FiArrowRight aria-hidden="true" /></Link></div>
        {orders.length ? <DataTable variant="management" label="Recent Orders" data={orders} columns={orderColumns} />
          : <p className="sa-table-state">No recent orders.</p>}
      </section>}

      <section className="sa-panel sa-panel-pad" aria-labelledby="quick-actions-title">
        <div className="sa-section-heading"><h2 id="quick-actions-title">Quick Actions</h2></div>
        <div className="sa-quick mt-2">
          <Link className="sa-action" to={users}>Manage Users</Link>
          <Link className="sa-action" to={ordersPath}>Manage Orders</Link>
          <Link className="sa-action" to={admin + 'payments'}>Manage Payments</Link>
        </div>
        {snapshot && <dl className="sa-counts sa-counts-four">
          <div><dt>Total users</dt><dd>{number(stats?.users ?? metrics?.totalUsers)}</dd></div>
          <div><dt><Link className="hover:underline" to={users + '?tab=admins'}>Admins</Link></dt><dd>{number(stats?.admins)}</dd></div>
          <div><dt><Link className="hover:underline" to={users + '?tab=delivery'}>Delivery partners</Link></dt><dd>{number(stats?.deliveryPartners)}</dd></div>
          <div><dt>Active vendors</dt><dd>{number(metrics?.activeVendors)}</dd></div>
        </dl>}
        {activity?.length > 0 && <details className="mt-4 border-t border-slate-200">
          <summary className="sa-link cursor-pointer">Recent recorded activity</summary>
          <ul className="grid gap-2 text-sm">{activity.map((item, index) => (
            <li key={item._id || item.id || index}>{readable(item.action)} · {formatDate(item.createdAt)}</li>
          ))}</ul>
        </details>}
      </section>
    </div>
  );
}
