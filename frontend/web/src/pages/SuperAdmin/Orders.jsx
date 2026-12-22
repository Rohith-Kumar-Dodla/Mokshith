import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiCheckCircle, FiClock, FiFilter, FiShoppingBag, FiTruck } from 'react-icons/fi';
import Modal from '../../components/superadmin/Modal';
import PaymentProofDownload from '../../components/common/PaymentProofDownload';
import { RecordDetails, readable } from '../../components/superadmin/ManagementView';
import { dateLabel, FilterSelect, idOf, inr, ListState, OperationsHeading, OperationsTable, OpsStatus, Paginator, reference, useOperationsResource } from '../../components/superadmin/OperationsView';
import orderService from '../../services/orderService';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import useOrderStatusSync from '../../hooks/useOrderStatusSync';
import { extractAdminOrdersResponse, mapAdminOrderView } from '../../utils/orderMapper';

import { resolveUploadUrl } from '../../utils/bankTransferUtils';
import './orders.css';

const groups = [
  ['total', 'Total Orders', FiShoppingBag], ['pending', 'Pending Orders', FiClock],
  ['delivery', 'In Delivery', FiTruck], ['completed', 'Completed Orders', FiCheckCircle],
];
const orderStatuses = ['CREATED', 'PENDING', 'PENDING_PAYMENT', 'CONFIRMED', 'PROCESSING', 'PACKED', 'READY_TO_DISPATCH', 'SHIPPED', 'ASSIGNED', 'ACCEPTED', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'COMPLETED', 'CANCELLED', 'FAILED', 'DELIVERY_FAILED', 'RETURNED', 'REFUNDED'];
const deliveryStages = ['UNASSIGNED', 'AWAITING_PROCUREMENT', 'READY_FOR_DELIVERY', 'ASSIGNED', 'ACCEPTED', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED'];
const closed = ['COMPLETED', 'DELIVERED', 'CANCELLED', 'FAILED', 'REJECTED', 'REFUNDED', 'RETURNED'];
const labels = {
  status: 'Order status', deliveryStatus: 'Delivery status', paymentMethod: 'Payment method', paymentStatus: 'Payment status',
  procurementStatus: 'Procurement status', partner: 'Delivery partner', vendor: 'Vendor',
  startDate: 'From date', endDate: 'To date', minAmount: 'Minimum amount', maxAmount: 'Maximum amount',
  allocation: 'Allocation', deliveryFilter: 'Delivery queue', sort: 'Sort',
};
const filtersFrom = (params) => Object.fromEntries(Object.keys(labels).map((key) => [key, params.get(key) || '']));
const orderRef = (row) => reference(row.raw.orderNumber, row.raw._id || row.id);
const business = (row) => row.raw.userId?.businessName || row.raw.userId?.companyName || row.vendor;
const methodLabel = (value) => ['RAZORPAY', 'ONLINE', 'UPI', 'CARD'].includes(value) ? 'Online' : value === 'COD' ? 'COD' : readable(value);
const completeLines = (lines, type) => lines?.filter((line) => line[type] >= line.required).length ?? 0;

function FilterForm({ initial, onApply, onClear, onClose }) {
  const [draft, setDraft] = useState(initial);
  const set = (key, value) => setDraft({ ...draft, [key]: value });
  const select = (key, options) => <FilterSelect label={labels[key]} options={options} value={draft[key] || ''} all="Any" onChange={(value) => set(key, value)} />;
  const input = (key, type) => <label key={key}>{labels[key]}<input value={draft[key] || ''} type={type} maxLength={120}
    min={type === 'number' ? 0 : undefined} step={type === 'number' ? '0.01' : undefined} onChange={(event) => set(key, event.target.value)} /></label>;
  return <form className="sa-form" onSubmit={(event) => { event.preventDefault(); onApply(draft); }}>
    <div className="grid gap-4 sm:grid-cols-2">
      {select('status', orderStatuses)}{select('deliveryStatus', deliveryStages)}
      {select('paymentMethod', [['COD', 'COD'], ['ONLINE', 'Online'], ['BANK_TRANSFER', 'Bank transfer'], ['CREDIT', 'Credit'], ['HYBRID', 'Hybrid']])}
      {select('paymentStatus', ['PENDING', 'PAID', 'FAILED', 'REJECTED', 'REFUNDED'])}
      {select('procurementStatus', ['UNASSIGNED', 'PARTIALLY_ALLOCATED', 'FULLY_ALLOCATED', 'PARTIALLY_RECEIVED', 'RECEIVED'])}
      {input('partner', 'text')}{input('vendor', 'text')}
    </div>
    <fieldset className="grid gap-3 sm:grid-cols-2"><legend>Order date range</legend>{input('startDate', 'date')}{input('endDate', 'date')}</fieldset>
    <fieldset className="grid gap-3 sm:grid-cols-2"><legend>Order amount range (INR)</legend>{input('minAmount', 'number')}{input('maxAmount', 'number')}</fieldset>
    <div className="sa-form-footer">
      <button type="button" className="sa-action" onClick={onClear}>Clear All</button>
      <button type="button" className="sa-action" onClick={onClose}>Cancel</button>
      <button type="submit" className="sa-button">Apply Filters</button>
    </div>
  </form>;
}

function OrderDetails({ order, id, workspace }) {
  const raw = order.raw;
  const progress = raw.receiving;
  const lines = progress?.lines || [];
  const address = raw.shippingAddress || raw.address || {};
  const partner = raw.deliveryPartner;
  const payment = raw.paymentDetails;
  const complete = progress?.fullyReceived;
  const pending = progress?.managed && !complete;
  const allowed = progress?.eligible && !closed.includes(raw.status)
    && ['PENDING', 'REJECTED', 'ASSIGNED'].includes(raw.logisticsStatus || 'PENDING');
  const [documentError, setDocumentError] = useState('');
  const deliveryHistory = raw.deliveryHistory || [];
  const selectedPath = `?orderId=${encodeURIComponent(id)}`;
  async function invoice() {
    setDocumentError('');
    try {
      const response = await orderService.downloadInvoice(id);
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${orderRef(order)}.pdf`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setDocumentError('Invoice is currently unavailable for this order.');
    }
  }
  const lineName = (line) => raw.items?.find((item) => String(idOf(item.productId)) === line.productId)?.name || 'Product';
  return <div className="space-y-4">

    <section className="sa-ops-section"><h3>Vendor Details</h3>
      <RecordDetails fields={[
        ['Business', business(order)], ['Contact person', raw.userId?.name], ['Registered phone', raw.userId?.mobile || raw.userId?.phone],
        ['Email', raw.userId?.email], ['Delivery address', address.addressLine || order.address],
        ['City', address.city], ['State', address.state], ['Postal code', address.pincode],
      ]} />
    </section>
    <section className="sa-ops-section"><h3>Order Details</h3>
      <RecordDetails fields={[[ 'Order ID', orderRef(order)], ['Order date', dateLabel(raw.createdAt)], ['Order status', readable(raw.status)]]} />
      <ul className="dd-order-lines">{(raw.items || []).map((item, index) => {
        const image = item.productId?.imageUrl || item.productId?.image;
        const price = item.finalPrice ?? item.price;
        return <li key={item._id || index}>
          {image && <img src={resolveUploadUrl(image)} alt="" loading="lazy" />}
          <div><strong>{item.name || item.productId?.name}</strong><small>{item.productId?.categoryId?.name}</small>
            <p>{item.quantity} {item.unit || 'units'} × {inr(price)}</p></div>
          <strong>{inr(item.totalAmount ?? (price == null ? null : Number(price) * item.quantity))}</strong>
        </li>;
      })}</ul>
      <RecordDetails fields={[
        ['Subtotal', inr(raw.subtotal)], ['Discounts', inr(raw.discountAmount)], ['GST', inr(raw.taxAmount)],
        ...(raw.deliveryCharge != null ? [['Delivery charges', inr(raw.deliveryCharge)]] : []), ['Final order amount', inr(raw.totalAmount)],
      ]} />
    </section>
    <section className="sa-ops-section"><h3>Payment Details</h3>
      <RecordDetails fields={[
        ['Payment method', methodLabel(raw.paymentMethod)], ['Payment status', readable(raw.paymentStatus)], ['Order amount', inr(raw.totalAmount)],
        ['Amount paid', inr(payment?.amountPaid)], [raw.paymentMethod === 'COD' ? 'COD to collect' : 'Amount pending', inr(payment?.amountPending)],
        ['Transaction reference', payment?.reference], ['Payment date', payment?.paidAt && dateLabel(payment.paidAt)],
      ]} />
      <div className="sa-row-actions mt-3"><button type="button" className="sa-action" onClick={invoice}>Download invoice</button>
        {raw.paymentMethod === 'BANK_TRANSFER' && <PaymentProofDownload orderId={id} className="sa-action" />}
        {workspace === '/super-admin' && raw.cashCollectionProof && <PaymentProofDownload orderId={id} cod className="sa-action" />}
      </div>
      {documentError && <p role="alert" className="sa-error">{documentError}</p>}
    </section>
    <section className="sa-ops-section"><h3>Supplier Procurement</h3>
      {complete && <p className="sa-success">Procurement Received Successfully</p>}
      <RecordDetails fields={[
        ['Product lines', lines.length], ['Allocated lines', `${completeLines(lines, 'allocated')}/${lines.length}`],
        ['Warehouse received lines', `${completeLines(lines, 'received')}/${lines.length}`],
        ['Completion', progress?.totalRequired ? `${Math.floor(progress.totalReceived / progress.totalRequired * 100)}%` : 'Unavailable'],
      ]} />
      <ul className="space-y-2 text-sm">{lines.map((line) => <li key={line.productId}><strong>{lineName(line)}</strong>
        <p>{line.required} ordered · {line.allocated ?? 0} allocated · {line.required - (line.allocated ?? 0)} to allocate · {line.received} verified received</p>
      </li>)}</ul>
      {progress?.requests?.length > 0 && <ul className="mt-3 space-y-1 text-sm">{progress.requests.map((request) => <li key={request._id}>
        {request.supplierId?.supplierName || 'Supplier'} · {request.supplierOrderNumber} · {readable(request.status)}
      </li>)}</ul>}
      <Link className="sa-button mt-3" to={workspace + '/supplier-allocation' + selectedPath
        + (progress?.totalReceived > 0 || progress?.requests?.some((request) => request.status === 'COLLECTED') ? '&tab=receiving' : '')}>
        Manage Supplier Procurement
      </Link>
    </section>
    <section className="sa-ops-section"><h3>Delivery Assignment</h3>
      <RecordDetails fields={[
        ['Readiness', complete ? 'Warehouse receipt verified' : pending ? 'Awaiting warehouse receiving' : progress?.eligible ? 'Ready for delivery' : 'Assignment unavailable'],
        ['Delivery status', readable(raw.logisticsStatus || 'UNASSIGNED')], ['Delivery partner', partner?.name],
        ['Partner phone', partner?.mobile || partner?.phone], ['Partner email', partner?.email],
      ]} />
      {allowed ? <Link className="sa-button mt-3" to={workspace + '/delivery-assignment' + selectedPath + (partner ? '&tab=active' : '')}>
        {partner ? 'Manage Delivery Assignment' : 'Assign Delivery Partner'}
      </Link> : <><button type="button" className="sa-action mt-3" disabled>Assign Delivery Partner</button>
        <p className="mt-2 text-sm text-slate-600">{pending
          ? 'Delivery assignment will be available once all required products have been received and verified at the warehouse.'
          : 'The current order, payment or delivery status prevents a new assignment.'}</p></>}
    </section>
    <section className="sa-ops-section"><h3>Delivery Progress</h3>
      <RecordDetails fields={[
        ['Delivery partner', partner?.name], ['Phone', partner?.mobile || partner?.phone], ['Email', partner?.email],
        ['Current status', readable(raw.logisticsStatus || 'UNASSIGNED')],
        ['Last status update', deliveryHistory.length ? new Date(deliveryHistory.at(-1).changedAt).toLocaleString('en-IN') : '—'],
      ]} />
      {deliveryHistory.length ? <ol className="dd-timeline grid gap-2 text-sm">
        {deliveryHistory.map((entry, index) => <li key={entry._id || index}>
          <strong>{readable(entry.status)}</strong> · {new Date(entry.changedAt).toLocaleString('en-IN')}
          {entry.changedBy?.name && <p>{entry.changedBy.name}</p>}
        </li>)}
      </ol> : <p className="text-sm text-slate-600">No delivery activity recorded yet.</p>}
    </section>
    {(raw.statusHistory?.length > 0 || progress?.requests?.some((request) => request.receiptHistory?.length)) &&
      <details className="sa-ops-section"><summary>Order activity</summary>
        <ul className="dd-timeline grid gap-2 text-sm">
          {raw.statusHistory?.map((entry, index) => <li key={entry._id || index}>{readable(entry.status)} · {new Date(entry.changedAt).toLocaleString('en-IN')} {entry.note}</li>)}
          {progress?.requests?.flatMap((request) => (request.receiptHistory || []).map((entry, index) => <li key={request._id + ':' + index}>
            {entry.items?.length ? 'Warehouse receipt' : 'Warehouse discrepancy'} · {request.supplierOrderNumber} · {dateLabel(entry.receivedAt)}
            {entry.note && <p>{entry.note}</p>}
          </li>))}
        </ul>
      </details>}
  </div>;
}

export default function Orders({ workspace = '/super-admin' }) {
  const [params, setParams] = useSearchParams();
  const kpi = params.get('kpi');
  const orderId = params.get('orderId') || '';
  const [filters, setFilters] = useState(() => ({ ...filtersFrom(params), ...(kpi === 'cod' && { paymentMethod: 'COD' }) }));
  const [bucket, setBucket] = useState('total');
  const [searchText, setSearchText] = useState(params.get('search') || '');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(searchText.trim(), 250);
  const completedPayment = ['completed', 'payment-completed'].includes(kpi);
  const load = useCallback(async () => {
    const response = await orderService.getAllOrders({
      operations: true, page, limit: 10, bucket, search: search || undefined, paymentCompleted: completedPayment || undefined,
      ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '')),
    });
    return { ...extractAdminOrdersResponse(response), summary: (response?.data ?? response)?.summary };
  }, [page, bucket, search, completedPayment, filters]);
  const loadDetail = useCallback(async () => {
    const response = await orderService.getOrderById(orderId);
    return mapAdminOrderView(response?.data ?? response);
  }, [orderId]);
  const list = useOperationsResource(load, 'Unable to load orders.');
  const detail = useOperationsResource(loadDetail, 'Unable to load this order.', Boolean(orderId));
  useOrderStatusSync(() => {
    list.refresh();
    if (orderId) detail.refresh();
  });
  function open(id) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (id) next.set('orderId', id);
      else next.delete('orderId');
      return next;
    });
  }
  function apply(next) { setFilters(next); setPage(1); setShowFilters(false); }
  function clear() {
    apply({});
    setSearchText('');
    setBucket('total');
    setParams(orderId ? { orderId } : {}, { replace: true });
  }
  const activeFilters = Object.entries(filters).filter(([, value]) => value);
  const columns = [
    { key: 'id', label: 'Order ID', render: (_, row) => <span className="sa-contact"><button type="button" className="sa-link" onClick={() => open(row.raw._id || row.id)}>{orderRef(row)}</button><small>{dateLabel(row.createdAt)}</small></span> },
    { key: 'vendor', label: 'Vendor Name', render: (_, row) => <span className="sa-contact"><strong>{business(row)}</strong>{business(row) !== row.vendor && <small>{row.vendor}</small>}</span> },
    { key: 'items', label: 'No. of Products', render: (_, row) => row.raw.productCount ?? new Set((row.raw.items || []).map((item) => String(idOf(item.productId) || item.name))).size },
    { key: 'amount', label: 'Amount', render: inr },
    { key: 'paymentMethod', label: 'Payment', render: (method, row) => <span className="sa-contact"><strong>{methodLabel(method)}</strong><small>{readable(row.raw.paymentStatus)}</small></span> },
    { key: 'deliveryStatus', label: 'Delivery Status', render: (_, row) => <OpsStatus value={row.raw.deliveryStage || row.raw.logisticsStatus || 'UNASSIGNED'} /> },
    { key: 'backendStatus', label: 'Order Status', render: (status) => <OpsStatus value={status} /> },
    { key: 'procurement', label: 'Procurement', render: (_, row) => {
      const count = row.raw.productCount;
      return count == null ? 'Unavailable' : <div><span>{row.raw.receivedLines}/{count} Received</span><small className="block text-slate-600">{row.raw.allocatedLines}/{count} Allocated</small></div>;
    } },
    { key: 'actions', label: 'Actions', render: (_, row) => <button type="button" className="sa-action" onClick={() => open(row.raw._id || row.id)}>
      Manage<span className="sr-only"> {orderRef(row)}</span>
    </button> },
  ];
  return <div className="sa-page dd-orders">
    <OperationsHeading title="Orders" description="Review vendor orders from checkout through delivery." />
    <section className="dd-order-totals" aria-label="Order totals">
      {groups.map(([key, title, Icon]) => <button key={key} type="button" aria-pressed={bucket === key}
        onClick={() => { if (key === 'total') clear(); else { setPage(1); setBucket(key); } }}>
        <span><Icon aria-hidden="true" />{title}</span><strong>{list.data?.summary?.[key] ?? '—'}</strong>
      </button>)}
    </section>
    <OperationsTable label="Vendor orders" columns={columns} rows={list.data?.orders} resource={list} empty="No orders match your filters."
      pagination={<Paginator page={page} pages={list.data?.pagination?.pages} total={list.data?.pagination?.total} loading={list.loading} onPage={setPage} />}
      toolbar={<>
        <div className="sa-ops-toolbar dd-order-search">
          <label className="sa-query">Search orders<input placeholder="Order reference, business or customer" value={searchText}
            onChange={(event) => { setPage(1); setSearchText(event.target.value); }} /></label>
          <button type="button" className="sa-action" onClick={() => setShowFilters(true)}><FiFilter aria-hidden="true" />
            Filters{activeFilters.length > 0 && ` (${activeFilters.length})`}
          </button>
        </div>
        {(activeFilters.length > 0 || completedPayment) && <div className="dd-order-filter-tags" aria-label="Active filters">
          {activeFilters.map(([key, value]) => <span key={key}>{labels[key]} · {['vendor', 'partner', 'startDate', 'endDate', 'minAmount', 'maxAmount'].includes(key) ? value : readable(value)}</span>)}
          {completedPayment && <span>Payment completed</span>}
        </div>}
      </>} />
    {showFilters && <Modal variant="management" isOpen size="lg" title="Filter Orders" onClose={() => setShowFilters(false)}>
      <FilterForm initial={filters} onApply={apply} onClear={clear} onClose={() => setShowFilters(false)} />
    </Modal>}
    <Modal variant="management" size="xl" isOpen={Boolean(orderId)} title={detail.data ? `Order ${orderRef(detail.data)}` : 'Order details'} onClose={() => open('')}>
      {detail.data ? <OrderDetails order={detail.data} id={orderId} workspace={workspace} />
        : <ListState resource={detail} empty="Order details unavailable." />}
    </Modal>
  </div>;
}
