import { useCallback, useRef, useState } from 'react';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import { Link, useSearchParams } from 'react-router-dom';
import Modal from '../../components/superadmin/Modal';
import PaymentProofDownload from '../../components/common/PaymentProofDownload';
import { RecordDetails, readable } from '../../components/superadmin/ManagementView';
import { dateLabel, FilterSelect, idOf, inr, ListState, OperationsHeading, OperationsTable, OpsStatus, Paginator, reference, Summary, useOperationsResource } from '../../components/superadmin/OperationsView';
import orderService from '../../services/orderService';
import allocation from '../../services/supplierAllocationService';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import useOrderStatusSync from '../../hooks/useOrderStatusSync';
import { extractAdminOrdersResponse, formatPaymentMethodLabel, mapAdminOrderView } from '../../utils/orderMapper';

const methods = [['', 'All Orders'], ['COD', 'COD'], ['ONLINE', 'Online Payment'], ['BANK_TRANSFER', 'Bank Transfer']];
const orderStatuses = ['CREATED', 'PENDING', 'PENDING_PAYMENT', 'CONFIRMED', 'PROCESSING', 'PACKED', 'READY_TO_DISPATCH', 'SHIPPED', 'ASSIGNED', 'ACCEPTED', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'COMPLETED', 'CANCELLED', 'FAILED', 'RETURNED', 'REFUNDED'];
const closed = ['COMPLETED', 'DELIVERED', 'CANCELLED', 'FAILED', 'REJECTED', 'REFUNDED', 'RETURNED'];
const emptyFilters = { status: '', paymentStatus: '', deliveryStatus: '', deliveryFilter: '', allocation: '', sort: '', startDate: '', endDate: '' };
const allocationLink = (workspace, id) => `${workspace}/supplier-allocation?orderId=${encodeURIComponent(id)}`;
const assignmentLink = (workspace, id, assigned) => `${workspace}/delivery-assignment?orderId=${encodeURIComponent(id)}${assigned ? '&tab=active' : ''}`;
const vendor = (row) => row.raw.userId?.businessName || row.raw.userId?.companyName || row.vendor;
const orderRef = (row) => reference(row.raw.orderNumber, row.raw._id || row.id);

function OrderStatusForm({ id, status, transitions, onSaved }) {
  const [next, setNext] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);

  async function submit(event) {
    event.preventDefault();
    if (pending.current) return;
    if (next === 'CANCELLED' && !window.confirm('Cancel this order?')) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      await orderService.updateOrderStatus(id, { status: next, expectedStatus: status, note: note.trim() });
      onSaved();
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to change the order status.'));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return <section className="sa-ops-section"><h3>Update order status</h3>
    <form className="sa-form mt-2" onSubmit={submit}>
      <label>Next status<select required value={next} onChange={(event) => setNext(event.target.value)} disabled={busy}>
        <option value="">Choose status</option>
        {transitions.map((value) => <option key={value} value={value}>{readable(value)}</option>)}
      </select></label>
      <label>Operational note<textarea maxLength={500} required={next === 'CANCELLED'} value={note} onChange={(event) => setNote(event.target.value)} disabled={busy} /></label>
      {error && <p role="alert" className="sa-error">{error}</p>}
      <button className="sa-button" type="submit" disabled={!next || busy}>{busy ? 'Saving…' : 'Save status'}</button>
    </form>
  </section>;
}

function receivingText(progress) {
  if (!progress) return 'Unavailable';
  return progress.managed ? `${progress.totalReceived} of ${progress.totalRequired} received` : 'Legacy warehouse workflow';
}

async function loadSummary() {
  const counts = await Promise.allSettled([
    orderService.getAllOrders({ limit: 1 }), allocation.listQueue({ limit: 1 }),
    orderService.getAllOrders({ limit: 1, deliveryFilter: 'active', receiving: true }),
    orderService.getAllOrders({ limit: 1, status: 'COMPLETED' }),
    orderService.getAllOrders({ limit: 1, status: 'CANCELLED' }),
  ]);
  const total = (index) => counts[index].status === 'fulfilled' ? extractAdminOrdersResponse(counts[index].value).pagination?.total : null;
  const procurement = counts[1].status === 'fulfilled' ? counts[1].value?.summary : null;
  return [
    ['Total Orders', total(0)], ['Awaiting Products', procurement?.ordersAwaitingProducts],
    ['Ready for Delivery', procurement?.readyForDelivery, 'Warehouse received and eligible'],
    ['In Delivery', total(2)], ['Completed', total(3)], ['Cancelled', total(4)],
  ];
}

export default function Orders({ workspace = '/super-admin' }) {
  const [params, setParams] = useSearchParams();
  const kpi = params.get('kpi');
  const [method, setMethod] = useState(params.get('paymentMethod') || (kpi === 'cod' ? 'COD' : ''));
  const [filters, setFilters] = useState(() => Object.fromEntries(Object.keys(emptyFilters).map((key) => [key, params.get(key) || ''])));
  const [searchText, setSearchText] = useState(params.get('search') || '');
  const [more, setMore] = useState(() => Object.keys(emptyFilters).some((key) => key !== 'status' && params.has(key)));
  const [page, setPage] = useState(1);
  const [orderId, setOrderId] = useState(params.get('orderId') || '');
  const [documentError, setDocumentError] = useState('');
  const search = useDebouncedValue(searchText, 250);
  const completedPayment = ['completed', 'payment-completed'].includes(kpi);
  const loadOrders = useCallback(async () => extractAdminOrdersResponse(await orderService.getAllOrders({
    page, limit: 20, receiving: true, search: search || undefined, paymentMethod: method || undefined,
    paymentCompleted: completedPayment || undefined,
    ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value)),
  })), [page, search, method, filters, completedPayment]);
  const loadDetail = useCallback(async () => {
    const result = await orderService.getOrderById(orderId);
    return mapAdminOrderView(result?.data ?? result);
  }, [orderId]);
  const summary = useOperationsResource(loadSummary, 'Unable to load order totals.');
  const list = useOperationsResource(loadOrders, 'Unable to load orders.');
  const details = useOperationsResource(loadDetail, 'Unable to load this order.', Boolean(orderId));
  useOrderStatusSync(refresh, (event) => Boolean(event?.orderId));
  const order = details.data;
  const raw = order?.raw;
  const progress = raw?.receiving;
  const totals = summary.data || [['Total Orders'], ['Awaiting Products'], ['Ready for Delivery'], ['In Delivery'], ['Completed'], ['Cancelled']];
  const shortcuts = {
    'Total Orders': { status: '', deliveryFilter: '', deliveryStatus: '' },
    'In Delivery': { status: '', deliveryFilter: 'active', deliveryStatus: '' },
    Completed: { status: 'COMPLETED', deliveryFilter: '', deliveryStatus: '' },
    Cancelled: { status: 'CANCELLED', deliveryFilter: '', deliveryStatus: '' },
  };

  function selectFilter(key, value) {
    setPage(1);
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function refresh() {
    summary.refresh(); list.refresh(); details.refresh();
  }

  function chooseMethod(value) {
    setMethod(value);
    setPage(1);
    if (kpi === 'cod') {
      const next = new URLSearchParams(params);
      next.delete('kpi');
      setParams(next, { replace: true });
    }
  }

  async function downloadInvoice() {
    setDocumentError('');
    try {
      const response = await orderService.downloadInvoice(orderId);
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${orderId}.pdf`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setDocumentError('Invoice is currently unavailable for this order.');
    }
  }

  const columns = [
    { key: 'id', label: 'Order', render: (_, row) => <span className="sa-contact"><span>{orderRef(row)}</span><small>{dateLabel(row.createdAt)}</small></span> },
    { key: 'vendor', label: 'Vendor', render: (_, row) => <span className="sa-contact"><span>{vendor(row)}</span>{vendor(row) !== row.vendor && <small>{row.vendor}</small>}</span> },
    { key: 'items', label: 'Product Lines' }, { key: 'amount', label: 'Amount', render: inr },
    { key: 'paymentMethod', label: 'Payment', render: (method, row) => <span className="sa-contact"><span>{formatPaymentMethodLabel(method)}</span><small>{readable(row.raw.paymentStatus)}</small></span> },
    { key: 'procurement', label: 'Procurement', render: (_, row) => receivingText(row.raw.receiving) },
    { key: 'deliveryStatus', label: 'Delivery status', render: (_, row) => <OpsStatus value={row.raw.logisticsStatus || 'UNASSIGNED'} /> },
    { key: 'backendStatus', label: 'Order Status', render: (value) => <OpsStatus value={value} /> },
    { key: 'deliveryPartner', label: 'Delivery Partner' },
    { key: 'actions', label: 'Actions', render: (_, row) => <button type="button" className="sa-action" onClick={() => {
      setDocumentError(''); setOrderId(row.raw._id || row.id);
    }}>{closed.includes(row.backendStatus) ? 'View details' : 'Manage'}<span className="sr-only"> {orderRef(row)}</span></button> },
  ];

  return <div className="sa-page">
    <OperationsHeading title="Orders" description="Track and manage all vendor orders." refresh={refresh} loading={list.loading} />
    <Summary label="Order totals" items={totals.map(([label, value, description]) => [label, value, description,
      shortcuts[label] && (() => { setPage(1); setFilters((current) => ({ ...current, ...shortcuts[label] })); }),
    ])} />
    {workspace === '/admin' && <div className="sa-ops-chips" role="group" aria-label="Order stages">
      {['', 'PENDING', 'PROCESSING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].map((key) =>
        <button key={key} type="button" className="sa-action" aria-pressed={filters.status === key}
          onClick={() => selectFilter('status', key)}>{key ? readable(key) : 'All stages'}</button>)}
    </div>}
    <div className="sa-ops-chips" aria-label="Payment method">
      {methods.map(([key, label]) => <button key={key} type="button" className="sa-action" aria-pressed={method === key} onClick={() => chooseMethod(key)}>{label}</button>)}
    </div>
    <OperationsTable label="Vendor orders" rows={list.data?.orders} columns={columns} resource={list} empty="No orders match your filters."
      pagination={<Paginator page={page} pages={list.data?.pagination?.pages} loading={list.loading} onPage={setPage} />}
      toolbar={<>
        <div className="sa-ops-toolbar">
          <label className="sa-query">Search orders<input placeholder="Order reference, shop or customer" value={searchText} onChange={(event) => { setPage(1); setSearchText(event.target.value); }} /></label>
          <FilterSelect label="Order status" options={orderStatuses} value={filters.status} onChange={(value) => selectFilter('status', value)} />
          <button type="button" className="sa-action" aria-expanded={more} onClick={() => setMore(!more)}>More filters</button>
          {(Object.values(filters).some(Boolean) || method || searchText || kpi) && <button type="button" className="sa-action" onClick={() => {
            setPage(1); setFilters(emptyFilters); setSearchText(''); setMethod('');
            const next = new URLSearchParams(params); next.delete('kpi'); setParams(next, { replace: true });
          }}>Clear filters</button>}
        </div>
        {more && <div className="sa-ops-toolbar">
          <FilterSelect label="Payment method" options={['COD', 'ONLINE', 'BANK_TRANSFER', 'CREDIT', 'HYBRID']} all="All methods" value={method} onChange={chooseMethod} />
          <FilterSelect label="Payment status" options={['PENDING', 'PAID', 'FAILED', 'REJECTED', 'REFUNDED']} value={filters.paymentStatus} onChange={(value) => selectFilter('paymentStatus', value)} />
          <FilterSelect label="Delivery status" options={['PENDING', 'ASSIGNED', 'ACCEPTED', 'PICKED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'COMPLETED', 'REJECTED', 'FAILED']} value={filters.deliveryStatus} onChange={(value) => selectFilter('deliveryStatus', value)} />
          <FilterSelect label="Supplier allocation" all="All allocation states" options={[
            ['assigned', 'Has an active supplier allocation'], ['unallocated', 'No active supplier allocation'],
          ]} value={filters.allocation} onChange={(value) => selectFilter('allocation', value)} />
          <FilterSelect label="Sort orders" all="Newest first" options={[
            ['oldest', 'Oldest first'], ['amountHigh', 'Highest order value'], ['amountLow', 'Lowest order value'],
          ]} value={filters.sort} onChange={(value) => selectFilter('sort', value)} />
          <FilterSelect label="Delivery queue" options={['unassigned', 'active', 'attention']} value={filters.deliveryFilter} onChange={(value) => selectFilter('deliveryFilter', value)} />
          {['startDate', 'endDate'].map((key) => <label key={key}>{key === 'startDate' ? 'From' : 'To'}<input type="date" value={filters[key]} onChange={(event) => selectFilter(key, event.target.value)} /></label>)}
        </div>}
        {completedPayment && <p className="sa-table-state">Payment completed filter active.</p>}
      </>}
    />
    <Modal isOpen={Boolean(orderId)} onClose={() => setOrderId('')} title={order ? `Order ${orderRef(order)}` : 'Order details'} size="xl" variant="management">
      {order ? <>
        <RecordDetails fields={[
          ['Order ID', orderId], ['Order date', dateLabel(raw.createdAt)], ['Order status', readable(raw.status)],
          ['Business', vendor(order)], ['Contact', raw.userId?.name], ['Email', raw.userId?.email],
          ['Phone', raw.userId?.mobile], ['Delivery address', order.address],
        ]} />
        <section className="sa-ops-section"><h3>Products</h3>
          <ul className="grid gap-2 mt-2 text-sm">{(raw.items || []).map((item) => <li key={item._id || idOf(item.productId)} className="flex flex-wrap justify-between gap-2">
            <span>{item.name || item.productId?.name} · {item.quantity} {item.unit || 'units'} × {inr(item.finalPrice ?? item.price)}</span>
            <span>{inr(item.totalAmount ?? Number(item.finalPrice ?? item.price) * item.quantity)}</span>
          </li>)}</ul>
          <RecordDetails fields={[['Subtotal', inr(raw.subtotal)], ['Discount', inr(raw.discountAmount)], ['Tax', inr(raw.taxAmount)], ['Final order amount', inr(raw.totalAmount)]]} />
        </section>
        <section className="sa-ops-section"><h3>Payment</h3>
          <RecordDetails fields={[['Method', formatPaymentMethodLabel(raw.paymentMethod)], ['Status', readable(raw.paymentStatus)], ['Amount', inr(raw.totalAmount)]]} />
          <div className="sa-row-actions mt-3"><button className="sa-action" type="button" onClick={downloadInvoice}>Download invoice</button>
            {raw.paymentMethod === 'BANK_TRANSFER' && <PaymentProofDownload orderId={orderId} className="sa-action" />}
            {workspace === '/super-admin' && raw.cashCollectionProof && <PaymentProofDownload orderId={orderId} cod className="sa-action" />}
          </div>
          {documentError && <p role="alert" className="sa-error mt-2">{documentError}</p>}
        </section>
        <section className="sa-ops-section"><h3>Supplier procurement</h3>
          <p className="sa-ops-muted mt-2">{receivingText(progress)}</p>
          {!!progress?.lines?.length && <ul className="mt-2 grid gap-1 text-sm">{progress.lines.map((line) => <li key={line.productId}>
            {raw.items.find((item) => String(idOf(item.productId)) === line.productId)?.name || line.productId} · {line.received} of {line.required}
          </li>)}</ul>}
          <Link className="sa-link" to={allocationLink(workspace, orderId)}>Go to Supplier Allocation</Link>
        </section>
        <section className="sa-ops-section"><h3>Delivery</h3>
          <RecordDetails fields={[['Delivery status', readable(raw.logisticsStatus)], ['Partner', order.deliveryPartner]]} />
          {!closed.includes(raw.status) && (progress?.eligible && !['PICKED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'COMPLETED'].includes(raw.logisticsStatus)
            ? <Link className="sa-button mt-3" to={assignmentLink(workspace, orderId, order.deliveryPartner !== 'Not Assigned')}>{order.deliveryPartner !== 'Not Assigned' ? 'Manage delivery' : 'Assign delivery'}</Link>
            : <p className="sa-ops-muted mt-2">{!progress ? 'Assignment eligibility is unavailable.' : progress.managed && !progress.fullyReceived
              ? 'Record warehouse receipt for all required quantities before assigning delivery.'
              : 'The current order, payment or delivery status prevents a new assignment.'}</p>)}
        </section>
        {!!raw.operationalTransitions?.length && <OrderStatusForm key={orderId} id={orderId} status={raw.status}
          transitions={raw.operationalTransitions} onSaved={refresh} />}
        {raw.statusHistory?.length > 0 && <details className="sa-ops-section"><summary>Order activity</summary>
          <ul className="dd-timeline grid gap-2 text-sm">{raw.statusHistory.map((entry, index) => <li key={entry._id || index}>{readable(entry.status)} · {dateLabel(entry.changedAt)} {entry.note}</li>)}</ul>
        </details>}
      </> : <ListState resource={details} empty="Order details unavailable." />}
    </Modal>
  </div>;
}
