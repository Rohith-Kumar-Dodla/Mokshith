import { useCallback, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import DataTable from '../../components/superadmin/DataTable';
import { readable } from '../../components/superadmin/ManagementView';
import { inr, ListState, Summary, useOperationsResource } from '../../components/superadmin/OperationsView';
import superAdminService from '../../services/superAdminService';

const presets = [[1, 'Today'], [7, 'Last 7 days'], [30, 'Last 30 days'], [90, 'Last 90 days'], [0, 'Custom range']];
const tabs = ['Overview', 'Orders', 'Financials', 'Products', 'Vendors', 'Suppliers', 'Delivery', 'Returns'];
const businessDate = (date) => date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const getPeriod = (days) => {
  const now = Date.now();
  return { startDate: businessDate(new Date(now - (days - 1) * 86400000)), endDate: businessDate(new Date(now)) };
};
const count = (rows = [], values, key = 'key') => rows.filter((row) => !values || values.includes(row[key])).reduce((sum, row) => sum + row.count, 0);
const percent = (part, whole) => whole ? `${(100 * part / whole).toFixed(1)}%` : '—';
const completedStatuses = ['DELIVERED', 'COMPLETED'];
const pendingStatuses = ['CREATED', 'PENDING_PAYMENT', 'PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED', 'READY_TO_DISPATCH'];
const transitStatuses = ['SHIPPED', 'ASSIGNED', 'ACCEPTED', 'OUT_FOR_PICKUP', 'PICKED_UP', 'OUT_FOR_DELIVERY'];
const statusColumns = [{ key: 'key', label: 'Status', render: readable }, { key: 'count', label: 'Records' }];
const productColumns = [{ key: 'name', label: 'Product' }, { key: 'unitsSold', label: 'Units ordered' },
  { key: 'orders', label: 'Orders' }, { key: 'revenue', label: 'Line value', render: inr }];
const paymentColumns = [{ key: 'method', label: 'Method', render: readable }, { key: 'count', label: 'Records' }, { key: 'amount', label: 'Collected amount', render: inr }];

function groupTrend(rows, interval, field) {
  const groups = new Map();
  for (const row of rows) {
    const week = new Date(row.date + 'T00:00:00Z');
    week.setUTCDate(week.getUTCDate() - (week.getUTCDay() + 6) % 7);
    const date = interval === 'Weekly' ? week.toISOString().slice(0, 10) : interval === 'Monthly' ? row.date.slice(0, 7) : row.date;
    groups.set(date, (groups.get(date) || 0) + row[field]);
  }
  return Array.from(groups, ([date, value]) => ({ date, [field]: value }));
}

function ReportTable({ title, rows, columns, empty = 'No records in this period.', description }) {
  return <section className="sa-panel" aria-label={title}>
    <div className="sa-section-heading p-4"><div><h2>{title}</h2>{description && <p className="text-sm text-slate-600">{description}</p>}</div></div>
    {rows?.length ? <DataTable columns={columns} data={rows} variant="management" label={title} /> : <p className="sa-table-state">{empty}</p>}
  </section>;
}

function ReportChart({ title, description, rows, value, category, columns, bar = false, monetary = false }) {
  const format = monetary ? inr : (input) => Number(input).toLocaleString('en-IN');
  const Chart = bar ? BarChart : LineChart;
  return <section className="sa-panel" aria-label={title}>
    <div className="p-4"><h2 className="font-semibold">{title}</h2><p className="text-sm text-slate-600">{description}</p></div>
    {rows?.length ? <>
      <div className="h-56 min-w-0 px-2 sm:px-4">
        <ResponsiveContainer width="100%" height="100%">
          <Chart data={rows} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey={category} tick={{ fontSize: 10 }} minTickGap={20} tickFormatter={category === 'date' ? (date) => date.slice(5) : readable} />
            <YAxis width={monetary ? 69 : 35} tick={{ fontSize: 10 }} allowDecimals={monetary} />
            <Tooltip formatter={(input) => [format(input), title]} />
            {bar ? <Bar dataKey={value} fill="#1d4ed8" radius={[4, 4, 0, 0]} />
              : <Line dataKey={value} stroke="#1d4ed8" strokeWidth={2} dot={rows.length < 15} />}
          </Chart>
        </ResponsiveContainer>
      </div>
      <details className="border-t border-slate-200"><summary className="cursor-pointer p-4 text-sm font-semibold text-blue-800">View chart data</summary>
        <DataTable columns={columns} data={rows} variant="management" label={title} />
      </details>
    </> : <p className="sa-table-state">No records in this period.</p>}
  </section>;
}

export default function Analytics() {
  const [tab, setTab] = useState('Overview');
  const [interval, setInterval] = useState('Daily');
  const [preset, setPreset] = useState(30);
  const [period, setPeriod] = useState(() => getPeriod(30));
  const [custom, setCustom] = useState(period);
  const valid = Boolean(custom.startDate && custom.endDate && custom.startDate <= custom.endDate
    && Date.parse(custom.endDate) - Date.parse(custom.startDate) <= 365 * 86400000);
  const load = useCallback(async () => {
    const response = await superAdminService.getReportAnalysis(period);
    return { data: response?.data ?? response, updatedAt: new Date() };
  }, [period]);
  const resource = useOperationsResource(load, 'Unable to load reports.');
  const { data, updatedAt } = resource.data || {};
  const { sales = {}, facts = {}, salesTrend = [], orderStatuses = [], procurement = {} } = data || {};
  const { collectionsByMethod, procurementStatuses, deliveryStatuses, returnsByStatus } = facts;
  const completed = count(orderStatuses, completedStatuses, 'status');
  const cancelled = count(orderStatuses, ['CANCELLED'], 'status');
  const orderTrend = <ReportChart title="Order volume" description="Orders created in the selected period (IST)." rows={groupTrend(salesTrend, interval, 'orders')}
    category="date" value="orders" columns={[{ key: 'date', label: 'Date (IST)' }, { key: 'orders', label: 'Orders' }]} />;

  return <div className="sa-page">
    <header className="sa-page-heading"><div><h1>Reports &amp; Analytics</h1><p>Understand your business performance and operational trends.</p></div>
      </header>
    <section className="sa-panel" aria-label="Reporting period">
      <div className="sa-ops-toolbar">
        <label>Reporting period<select value={preset} onChange={(event) => {
          const days = Number(event.target.value);
          setPreset(days);
          if (days) { const next = getPeriod(days); setPeriod(next); setCustom(next); }
        }}>{presets.map(([days, label]) => <option key={days} value={days}>{label}</option>)}</select></label>
        {preset === 0 && <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => { event.preventDefault(); if (valid) setPeriod(custom); }}>
          <label>From<input type="date" required value={custom.startDate} onChange={(event) => setCustom({ ...custom, startDate: event.target.value })} /></label>
          <label>To<input type="date" required value={custom.endDate} onChange={(event) => setCustom({ ...custom, endDate: event.target.value })} /></label>
          <button className="sa-action" disabled={!valid} type="submit">Apply range</button>
          {!valid && <p className="text-sm text-red-800">Select a valid range of up to 366 days.</p>}
        </form>}
        <div className="w-full text-xs text-slate-600">{period.startDate} to {period.endDate} (IST)
          {updatedAt && <span> · Refreshed {updatedAt.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })}</span>}</div>
      </div>
    </section>
    <nav className="sa-tabs" aria-label="Report sections">
      {tabs.map((item) => <button type="button" key={item} aria-current={item === tab ? 'page' : undefined} onClick={() => setTab(item)}>{item}</button>)}
    </nav>
    {!data ? <div className="sa-panel"><ListState resource={resource} empty="No reports available." /></div> : <>
      {tab === 'Overview' && <>
        <Summary label="Business overview" items={[
          ['Total orders', sales.orders], ['Net customer collections', inr(data.comparison?.currentNet)],
          ['Average order value', sales.orders ? inr(sales.grossRevenue / sales.orders) : '—'],
          ['Active customers', facts.activeVendors], ['Active suppliers', data.supplierCount],
          ['Published products', data.productCount], ['Pending orders', count(orderStatuses, pendingStatuses, 'status')],
          ['Successful payments', facts.successfulCount],
        ]} />
        <section className="sa-panel p-4"><label>Trend interval <select value={interval} onChange={(event) => setInterval(event.target.value)}>
          {['Daily', 'Weekly', 'Monthly'].map((value) => <option key={value}>{value}</option>)}
        </select></label></section>
        {orderTrend}
        <ReportChart title="Net collections over time" description="Customer payments and COD collected, less completed refunds."
          rows={groupTrend(data.collectionTrend || [], interval, 'net')} value="net" category="date" monetary
          columns={[{ key: 'date', label: 'Period' }, { key: 'net', label: 'Net collections', render: inr }]} />
        <Summary label="Revenue comparison" items={[
          ['Selected period', inr(data.comparison?.currentNet)], ['Previous equal-length period', inr(data.comparison?.previousNet)],
          ['Change', data.comparison ? inr(data.comparison.currentNet - data.comparison.previousNet) : '—'],
        ]} />
      </>}
      {tab === 'Orders' && <>
        <Summary label="Order metrics" items={[['Completed', completed], ['Cancelled', cancelled], ['Pending', count(orderStatuses, pendingStatuses, 'status')],
          ['Processing', count(orderStatuses, ['CONFIRMED', 'PROCESSING', 'PACKED', 'READY_TO_DISPATCH'], 'status')],
          ['Dispatched / in delivery', count(orderStatuses, transitStatuses, 'status')], ['Return requests', count(returnsByStatus)],
          ['Completion rate', percent(completed, sales.orders), 'Completed or delivered ÷ orders created'],
          ['Cancellation rate', percent(cancelled, sales.orders), 'Cancelled ÷ orders created'],
          ['Average order value', sales.orders ? inr(sales.grossRevenue / sales.orders) : '—', 'Booked order totals ÷ orders created']]} />
        {orderTrend}
        <ReportTable title="Order status distribution" rows={orderStatuses.map((item) => ({ ...item, key: item.status }))} columns={statusColumns} />
      </>}
      {tab === 'Financials' && <>
        <Summary label="Financial metrics" items={[['Customer collections', inr(facts.collections)], ['Pending payments', inr(facts.pending)],
          ['Completed refunds', inr(facts.refunded)], ['Net collections after refunds', inr(facts.netCollections)],
          ['Gross order value', inr(sales.grossRevenue)], ['Failed transactions', facts.failedCount],
          ['COD collected', inr(collectionsByMethod?.find((method) => method.method === 'COD')?.amount ?? 0)]]} />
        <ReportChart title="Collections by payment method" description="INR from successful payment records and dated COD collections in the selected period."
          rows={collectionsByMethod} value="amount" category="method" columns={paymentColumns} bar monetary />
        <p className="text-sm text-slate-600">Payment and refund periods use record creation dates. COD uses the recorded collection date.</p>
      </>}
      {tab === 'Products' && <>
        <ReportChart title="Product demand over time" description="Units ordered across the catalogue in the selected period."
          rows={groupTrend(salesTrend, interval, 'units')} value="units" category="date"
          columns={[{ key: 'date', label: 'Period' }, { key: 'units', label: 'Units ordered' }]} />
        <ReportTable title="Top products by units ordered" description="Ranked by order-line quantity across orders placed in this period."
          rows={data.topSellingProducts} columns={productColumns} />
        <ReportTable title="Top products by order-line value" rows={data.products} columns={productColumns} />
        <ReportTable title="Lowest ordered quantities" rows={data.lowSellingProducts} columns={productColumns} />
        <ReportTable title="Category sales" rows={data.categories} columns={[
          { key: 'name', label: 'Category' }, { key: 'quantity', label: 'Units ordered' }, { key: 'revenue', label: 'Order-line value', render: inr },
        ]} />
        {['low', 'out'].map((level) => <ReportTable key={level} title={level === 'low' ? 'Low stock' : 'Out of stock'} rows={data.stock?.[level]}
          columns={[{ key: 'name', label: 'Product' }, { key: 'sku', label: 'SKU' }, { key: 'available', label: 'Available to sell' }]} />)}
      </>}
      {tab === 'Vendors' && <>
        <Summary label="Vendor metrics" items={[['New vendor registrations', facts.vendorRegistrations], ['Active vendors', facts.activeVendors],
          ['Repeat purchasing vendors', facts.repeatVendors, 'Two or more delivered or completed orders placed in this period']]} />
        <ReportTable title="Top purchasing vendors" rows={facts.topVendors}
          columns={[{ key: 'name', label: 'Business' }, { key: 'orders', label: 'Completed orders' }, { key: 'amount', label: 'Order value', render: inr }]} />
      </>}
      {tab === 'Suppliers' && <>
        <Summary label="Supplier metrics" items={[['Supplier requests', count(procurementStatuses)], ['Received at warehouse', count(procurementStatuses, ['RECEIVED_AT_WAREHOUSE'])],
          ['Rejected requests', count(procurementStatuses, ['REJECTED'])], ['Outstanding requested units', facts.outstandingSupplierUnits, 'Open request quantities still to be received'],
          ['Allocation cost snapshots', inr(procurement.procurementCost), 'Sourced quantities × allocation price']]} />
        <ReportTable title="Supplier requests by current status" rows={procurementStatuses} columns={statusColumns} />
        <ReportTable title="Supplier procurement" rows={data.suppliers} columns={[
          { key: 'name', label: 'Supplier' }, { key: 'requests', label: 'Requests' }, { key: 'pending', label: 'Open' },
          { key: 'received', label: 'Accepted units' }, { key: 'completed', label: 'Completed' },
          { key: 'commitment', label: 'Procurement value', render: inr },
        ]} />
      </>}
      {tab === 'Delivery' && <>
        <Summary label="Delivery metrics" items={[['Completed shipments', count(deliveryStatuses, completedStatuses)],
          ['Pending shipments', count(deliveryStatuses, ['PENDING', 'ASSIGNED', 'ACCEPTED', 'PICKED', 'OUT_FOR_PICKUP', 'PICKED_UP', 'OUT_FOR_DELIVERY'])],
          ['Failed shipments', count(deliveryStatuses, ['FAILED', 'DELIVERY_FAILED'])],
          ['Average time from shipment creation to delivery', facts.deliveryDuration ? `${Math.round(facts.deliveryDuration.minutes)} min` : '—',
            facts.deliveryDuration ? `${facts.deliveryDuration.count} dated shipments` : 'Requires a delivery timestamp']]} />
        <ReportTable title="Delivery status distribution" rows={deliveryStatuses} columns={statusColumns} />
        <ReportTable title="Top delivery partners by completed shipments" rows={facts.partnerPerformance} columns={[
          { key: 'name', label: 'Delivery partner' }, { key: 'delivered', label: 'Delivered or completed' }, { key: 'failed', label: 'Failed' },
        ]} />
      </>}
      {tab === 'Returns' && <>
        <Summary label="Return metrics" items={[['Return requests', count(returnsByStatus)], ['Approved requests', facts.approvedReturns],
          ['Rejected requests', count(returnsByStatus, ['REJECTED'])],
          ['Return request rate', percent(facts.returnCohort?.withReturn, facts.returnCohort?.delivered),
            'Delivered orders placed in this period with at least one return request ÷ delivered orders placed in this period']]} />
        <ReportTable title="Return reasons" rows={facts.returnReasons} columns={[{ key: 'key', label: 'Reason', render: readable }, { key: 'count', label: 'Requests' }]} />
        <ReportTable title="Return resolutions and open requests" rows={returnsByStatus} columns={statusColumns} />
      </>}
    </>}
  </div>;
}
