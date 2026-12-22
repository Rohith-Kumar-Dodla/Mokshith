import { useCallback, useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiActivity, FiAlertCircle, FiArrowRight, FiBox, FiCheckCircle, FiCreditCard, FiRotateCcw, FiShare2, FiShoppingBag, FiTruck } from 'react-icons/fi';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { dateLabel, inr, ListState, OperationsHeading, OperationsTable, OpsStatus, useOperationsResource } from '../../components/superadmin/OperationsView';
import admin from '../../services/adminService';
import settingsService from '../../services/settingsService';
import useOrderStatusSync from '../../hooks/useOrderStatusSync';
import '../../layouts/superAdmin.css';

const periods = [['today', 'Today'], ['yesterday', 'Yesterday'], ['last7', 'Last 7 days'], ['last30', 'Last 30 days'], ['month', 'This month'], ['custom', 'Custom']];
const lifecycle = [
  ['PENDING', 'Pending orders', '#b45309'], ['PENDING_PAYMENT', 'Awaiting payment', '#d97706'], ['CREATED', 'Created', '#60a5fa'],
  ['CONFIRMED', 'Confirmed', '#2563eb'], ['PROCESSING', 'Processing', '#4f46e5'], ['PACKED', 'Packed', '#7c3aed'],
  ['READY_TO_DISPATCH', 'Ready to dispatch', '#0e7490'], ['OUT_FOR_DELIVERY', 'Out for delivery', '#0891b2'],
  ['DELIVERED', 'Delivered', '#059669'], ['COMPLETED', 'Completed', '#047857'], ['CANCELLED', 'Cancelled', '#b91c1c'],
];
const paymentColors = ['#2563eb', '#4f46e5', '#047857', '#0e7490', '#7c3aed'];
const paymentName = { COD: 'COD orders', ONLINE: 'Online payment', BANK_TRANSFER: 'Bank transfer', CREDIT: 'Credit', HYBRID: 'Hybrid payment' };
const label = (key = '') => key.toLowerCase().replaceAll('_', ' ');
const sum = (record, keys) => keys.reduce((total, key) => total + (record?.[key] || 0), 0);
const dateTime = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
const shortDay = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' });
const compact = Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });
const orderLink = (filters = {}) => '/admin/orders?' + new URLSearchParams(filters);
const inventoryLink = (stock) => '/admin/inventory?stock=' + stock;
const updated = (value) => value && Number.isFinite(Date.parse(value)) ? dateTime.format(new Date(value)) : 'Unavailable';

function Card({ title, subtitle, action, children }) {
  return <section className="dd-card">
    <div className="dd-card-header"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>
    {children}
  </section>;
}

function Trend({ rows, metric, onMetric }) {
  const fill = useId().replaceAll(':', '');
  const value = metric === 'value';
  const format = value ? inr : (count) => String(count);
  const axisValue = value ? (amount) => '₹' + compact.format(amount) : (count) => compact.format(count);
  const hasOrders = rows.some((row) => row.orders > 0);
  return <Card title="Order trend" subtitle="Orders placed in the selected period" action={
    <div className="dd-segment" role="group" aria-label="Trend metric">
      <button type="button" aria-pressed={!value} onClick={() => onMetric('orders')}>Orders</button>
      <button type="button" aria-pressed={value} onClick={() => onMetric('value')}>Order value</button>
    </div>
  }>
    {hasOrders ? <>
      <div className="dd-chart" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <AreaChart data={rows} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
            <defs><linearGradient id={fill} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity={0.27} /><stop offset="100%" stopColor="#2563eb" stopOpacity={0.03} /></linearGradient></defs>
            <CartesianGrid stroke="#e2e8f0" vertical={false} strokeDasharray="4 4" />
            <XAxis dataKey="date" tickFormatter={(date) => shortDay.format(new Date(date))} axisLine={false} tickLine={false} minTickGap={15} tick={{ fontSize: 11, fill: '#475569' }} />
            <YAxis width={value ? 50 : 34} tickFormatter={axisValue} allowDecimals={value} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#475569' }} />
            <Tooltip labelFormatter={dateLabel} formatter={format} contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0' }} />
            <Area name={value ? 'Order value' : 'Orders'} type="monotone" dataKey={metric} stroke="#2563eb" strokeWidth={2.5} fill={'url(#' + fill + ')'} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <details className="dd-data-details"><summary>View data</summary><ul>{rows.map((row) => <li key={row.date}>{dateLabel(row.date)} · {format(row[metric])}</li>)}</ul></details>
    </> : <p className="dd-empty">No orders in this period.</p>}
  </Card>;
}

function CountList({ items }) {
  return <ul className="dd-dash-list">{items.map(([name, count, to, color]) => <li key={name}>
    <span>{color && <i className="dd-dot" style={{ '--slice': color }} aria-hidden="true" />}{to ? <Link to={to}>{name}</Link> : name}</span>
    <strong>{count ?? 0}</strong>
  </li>)}</ul>;
}

export default function Dashboard() {
  const [refreshSeconds, setRefreshSeconds] = useState(120);
  const [period, setPeriod] = useState('last7');
  const [range, setRange] = useState({ start: '', end: '' });
  const [applied, setApplied] = useState(null);
  const [metric, setMetric] = useState('orders');
  const enabled = period !== 'custom' || Boolean(applied);
  const load = useCallback((signal) => admin.getOperationsDashboard({ period, ...(period === 'custom' && applied) }, signal), [period, applied]);
  const resource = useOperationsResource(load, 'Unable to load the operational dashboard.', enabled);
  useOrderStatusSync(resource.refresh, (event) => enabled && Boolean(event?.orderId));

  useEffect(() => {
    let current = true;
    settingsService.getSettings().then((response) => {
      const seconds = (response?.data ?? response)?.preferences?.dashboardRefreshSeconds;
      if (current && [60, 120, 300].includes(seconds)) setRefreshSeconds(seconds);
    }).catch(() => {});
    return () => { current = false; };
  }, []);
  useEffect(() => {
    if (!enabled) return;
    const timer = setInterval(() => { if (!document.hidden) resource.refresh(); }, refreshSeconds * 1000);
    return () => clearInterval(timer);
  }, [resource.refresh, enabled, refreshSeconds]);

  const data = resource.data;
  const { inventory = {}, delivery = {}, returns = {}, payments = {}, methods = {}, statuses = {}, recent = [], changes = [] } = data || {};
  const withinPeriod = (filters) => orderLink({ startDate: data.period.start, endDate: data.period.end, ...filters });
  const procurement = '/admin/supplier-allocation';
  const deliveryOrders = (filter) => orderLink({ deliveryFilter: filter });
  const returnLink = (status) => '/admin/returns?status=' + status;
  const kpis = data ? [
    ['Total orders', data.orderCount, 'Selected period', withinPeriod(), FiShoppingBag, 'blue'],
    ['Order value', inr(data.orderValue), 'Selected period', withinPeriod(), FiCreditCard, 'indigo'],
    ['Awaiting supplier allocation', data.awaitingAllocation, 'Current procurement queue', procurement + '?outstanding=true', FiShare2, 'purple'],
    ['Awaiting delivery assignment', data.unassigned, 'Current dispatch queue', deliveryOrders('unassigned'), FiTruck, 'cyan'],
  ] : [];
  const attention = [
    ['Orders awaiting supplier allocation', data?.awaitingAllocation, procurement + '?outstanding=true', 'Review allocation', FiShare2, 'purple'],
    ['Rejected supplier requests', data?.rejectedRequests, procurement + '?requestStatus=REJECTED', 'Review requests', FiAlertCircle, 'red'],
    ['Unassigned deliveries', data?.unassigned, deliveryOrders('unassigned'), 'Review orders', FiTruck, 'cyan'],
    ['Delivery exceptions', sum(delivery, ['REJECTED', 'FAILED']), deliveryOrders('attention'), 'Review exceptions', FiAlertCircle, 'red'],
    ['Low stock', inventory.low, inventoryLink('low'), 'View inventory', FiBox, 'amber'],
    ['Out of stock', inventory.out, inventoryLink('out'), 'View inventory', FiBox, 'red'],
    ['Return requests awaiting review', returns.REQUESTED, returnLink('REQUESTED'), 'Review returns', FiRotateCcw, 'amber'],
  ].filter(([, count]) => count > 0);
  const activity = [
    ...recent.map((row) => ({ ...row, text: 'Order ' + (row.orderNumber || ''), link: orderLink({ orderId: row._id }) })),
    ...changes.map((row) => ({ ...row, text: label(row.action) })),
  ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 6);
  const orderColumns = [
    { key: 'orderNumber', label: 'Order', render: (value, row) => <Link className="dd-inline-link" to={orderLink({ orderId: row._id })}>{value || 'View order'}</Link> },
    { key: 'userId', label: 'Customer', render: (value) => value?.businessName || value?.name || 'Unavailable' },
    { key: 'status', label: 'Order status', render: (value) => <OpsStatus value={value} /> },
    { key: 'paymentStatus', label: 'Payment status', render: (value) => value ? <OpsStatus value={value} /> : 'Unavailable' },
    { key: 'totalAmount', label: 'Order value', render: inr },
    { key: 'createdAt', label: 'Placed', render: dateLabel },
  ];
  const overviewStates = new Set(['PENDING', 'PROCESSING', 'OUT_FOR_DELIVERY', 'DELIVERED']);
  const primaryStates = lifecycle.filter(([key]) => overviewStates.has(key));
  const otherStates = lifecycle.filter(([key]) => !overviewStates.has(key));

  return <div className="dd-dashboard">
    <OperationsHeading title="Home" description="Monitor orders, payments, stock and fulfillment." refresh={resource.refresh} loading={resource.loading || !enabled} />
    <form className="dd-datebar" onSubmit={(event) => { event.preventDefault(); setApplied(range); }}>
      <label>Order date range<select value={period} onChange={(event) => { setPeriod(event.target.value); setApplied(null); }}>
        {periods.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
      </select></label>
      {period === 'custom' && <>
        <label>From<input type="date" required value={range.start} onChange={(event) => setRange({ ...range, start: event.target.value })} /></label>
        <label>Through<input type="date" required min={range.start || undefined} value={range.end} onChange={(event) => setRange({ ...range, end: event.target.value })} /></label>
        <button className="sa-button" type="submit">Apply dates</button>
      </>}
      {data && <p className="dd-updated">Updated <time dateTime={data.updatedAt}>{updated(data.updatedAt)}</time> IST</p>}
    </form>
    {!data && (resource.loading ? <div className="dd-kpi-grid" role="status" aria-label="Loading dashboard">
      {[1, 2, 3, 4].map((key) => <div key={key} className="dd-skeleton" />)}
    </div> : <ListState resource={resource} empty="Choose a date range to view activity." />)}
    {data && <>
      <section aria-label="Key metrics" className="dd-kpi-grid">
        {kpis.map(([name, value, context, to, Icon, tone]) => <Link key={name} to={to} className="dd-card dd-kpi dd-tone" data-tone={tone} aria-label={name}>
          <span className="dd-tile-icon"><Icon size={18} aria-hidden="true" /></span>
          <h2>{name}</h2><strong>{value ?? 0}</strong><small>{context}</small>
        </Link>)}
      </section>
      <div className="dd-dash-columns">
        <Trend rows={data.trend || []} metric={metric} onMetric={setMetric} />
        <Card title="Operational attention" subtitle="Current queues and exceptions">
          {attention.length ? <ul className="dd-dash-list">{attention.map(([name, count, to, action, Icon, tone]) => <li key={name}>
            <span className="dd-tile-icon dd-tone" data-tone={tone}><Icon size={14} aria-hidden="true" /></span>
            <span>{name} <strong>{count}</strong></span><Link className="sa-link" to={to}>{action}</Link>
          </li>)}</ul> : <p className="dd-empty flex items-center gap-2"><FiCheckCircle aria-hidden="true" /> No exceptions need attention.</p>}
        </Card>
      </div>
      <div className="dd-dash-mix">
        <Card title="Order lifecycle" subtitle="Status of orders placed in the selected period">
          <div className="dd-progress" aria-hidden="true">{lifecycle.filter(([key]) => statuses[key] > 0).map(([key, , color]) =>
            <span key={key} style={{ width: statuses[key] / data.orderCount * 100 + '%', '--slice': color }} />)}</div>
          <CountList items={primaryStates.map(([key, name, color]) => [name, statuses[key], withinPeriod({ status: key }), color])} />
          <details className="dd-data-details"><summary>All order statuses</summary>
            <CountList items={otherStates.map(([key, name, color]) => [name, statuses[key], withinPeriod({ status: key }), color])} />
          </details>
        </Card>
        <Card title="Payment mix" subtitle="Payment methods for orders in the selected period">
          <div className="dd-progress" aria-hidden="true">{Object.entries(methods).filter(([, count]) => count > 0).map(([key, count], index) =>
            <span key={key} style={{ width: count / data.orderCount * 100 + '%', '--slice': paymentColors[index % paymentColors.length] }} />)}</div>
          <CountList items={Object.entries(methods).map(([key, count], index) => [
            paymentName[key] || label(key), count, withinPeriod({ paymentMethod: key }), paymentColors[index % paymentColors.length],
          ])} />
          <details className="dd-data-details"><summary>Payment status</summary><CountList items={[
            ['Online paid', data.onlinePaid],
            ['Pending payments', payments.PENDING, withinPeriod({ paymentStatus: 'PENDING' })],
            ['Failed payments', payments.FAILED, withinPeriod({ paymentStatus: 'FAILED' })],
          ]} /></details>
        </Card>
      </div>
      <Card title="Recent orders" subtitle="Open an order for customer and payment details." action={<Link className="dd-inline-link flex items-center gap-1" to={withinPeriod()}>View orders <FiArrowRight aria-hidden="true" /></Link>}>
        <OperationsTable label="Recent orders table" rows={recent.slice(0, 6)} columns={orderColumns} resource={resource} empty="No recent orders." />
      </Card>
      <div className="dd-dash-mix">
        <Card title="Inventory snapshot" action={<Link className="dd-inline-link" to="/admin/inventory">View inventory</Link>}>
          <CountList items={[
            ['Products with checkout stock', inventory.available, '/admin/inventory', '#059669'],
            ['Low stock', inventory.low, inventoryLink('low'), '#b45309'],
            ['Out of stock', inventory.out, inventoryLink('out'), '#b91c1c'],
            ['Without eligible suppliers', inventory.noSupplier, inventoryLink('no-supplier'), '#7c3aed'],
            ['Published products', inventory.published, '/admin/products'],
            ['Active catalogue products', inventory.active, '/admin/products'],
            ['Awaiting customer pricing', inventory.awaitingPrice, '/admin/products?status=unpriced'],
          ]} />
        </Card>
        <Card title="Recent activity">
          {activity.length ? <ul className="dd-dash-list">{activity.map((row) => <li key={row._id}>
            <span className="dd-tile-icon"><FiActivity size={14} aria-hidden="true" /></span>
            {row.link ? <Link to={row.link}>{row.text}</Link> : <span className="capitalize">{row.text}</span>}
            <time dateTime={row.createdAt}>{updated(row.createdAt)}</time>
          </li>)}</ul> : <p className="dd-empty">No recorded activity.</p>}
        </Card>
      </div>
      <Card title="Fulfillment and returns" subtitle="Current operations">
        <CountList items={[
          ['Orders received today', data.today, orderLink({ startDate: data.period.today, endDate: data.period.today })],
          ['Active deliveries', sum(delivery, ['ASSIGNED', 'ACCEPTED', 'PICKED', 'OUT_FOR_DELIVERY']), deliveryOrders('active')],
          ['Completed deliveries', sum(delivery, ['DELIVERED', 'COMPLETED'])],
          ['Return requests received in the selected period', data.returnCount, '/admin/returns'],
          ['Refunds pending', returns.REFUND_PENDING, returnLink('REFUND_PENDING')],
          ['Completed refunds', returns.REFUNDED, returnLink('REFUNDED')],
        ]} />
      </Card>
    </>}
  </div>;
}
