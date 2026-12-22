import { useCallback, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSliders } from 'react-icons/fi';
import Modal from '../../components/superadmin/Modal';
import { readable } from '../../components/superadmin/ManagementView';
import { dateLabel, FilterSelect, ListState, OperationsHeading, Paginator, reference, useOperationsResource } from '../../components/superadmin/OperationsView';
import allocation from '../../services/supplierAllocationService';
import supplierOrders from '../../services/supplierOrderService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import useOrderStatusSync from '../../hooks/useOrderStatusSync';
import CatalogImage from '../Home/CatalogImage';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';
import { AllocationDetails, Communication, ProcurementStatus, ReceiptForm, ReceivingDetails } from './SupplierAllocationDetails';
import './supplierAllocation.css';

const stages = [
  ['NOT_ALLOCATED', 'Unallocated Orders', 'unallocated', 'orange'],
  ['PARTIALLY_ALLOCATED', 'Partially Allocated Orders', 'partiallyAllocated', 'purple'],
  ['FULLY_ALLOCATED', 'Allocated Orders', 'allocated', 'green'],
];
const requestOptions = [
  ['PENDING', 'Draft'], ['ASSIGNED', 'Ready to Send'], ['SENT', 'Sent'], ['ACKNOWLEDGED', 'Acknowledged'],
  ['CONFIRMED', 'Supplier Accepted'], ['PROCESSING', 'Processing'], ['READY', 'Ready to Dispatch'],
  ['COLLECTED', 'Dispatched'], ['RECEIVED_AT_WAREHOUSE', 'Fulfilled'], ['REJECTED', 'Supplier Rejected'], ['CANCELLED', 'Cancelled'],
  ['DELIVERY_FAILED', 'Delivery Failed'], ['PARTIALLY_FULFILLED', 'Partially Fulfilled'],
];
const receivingOptions = [['AWAITING_PRODUCTS', 'Awaiting Products'], ['PARTIALLY_RECEIVED', 'Partially Received'], ['FULLY_RECEIVED', 'Fully Received']];
const filterFields = [
  ['orderReference', 'Order ID'], ['vendor', 'Vendor name'], ['product', 'Product name'], ['category', 'Product category'],
  ['allocationStage', 'Allocation status', stages], ['supplier', 'Supplier name'],
  ['responseStatus', 'Supplier response', [['AWAITING', 'Awaiting Response'], ['ACCEPTED', 'Accepted'], ['REJECTED', 'Rejected']]],
  ['requestStatus', 'Procurement request status', requestOptions],
  ['dispatchStatus', 'Supplier delivery status', [['AWAITING_DISPATCH', 'Awaiting Dispatch'], ['DISPATCHED', 'Dispatched']]],
  ['receivingStatus', 'Warehouse receiving status', receivingOptions],
  ['startDate', 'Order date from', 'date'], ['endDate', 'Order date to', 'date'],
  ['requestStartDate', 'Request date from', 'date'], ['requestEndDate', 'Request date to', 'date'],
  ['outstanding', 'Outstanding quantities', 'checkbox'], ['rejected', 'Rejected requests', 'checkbox'],
  ['partialReceiving', 'Partial receiving', 'checkbox'],
];

function Filters({ filters, onApply, onClose }) {
  const [draft, setDraft] = useState(filters);
  const [error, setError] = useState('');
  const change = (key, value) => setDraft((current) => ({ ...current, [key]: value }));
  return <Modal variant="management" title="Filter orders" isOpen onClose={onClose}>
    <form className="sa-form dd-proc-form" onSubmit={(event) => {
      event.preventDefault();
      if ((draft.startDate && draft.endDate && draft.startDate > draft.endDate)
        || (draft.requestStartDate && draft.requestEndDate && draft.requestStartDate > draft.requestEndDate)) {
        setError('The start date must be on or before the end date.');
        return;
      }
      onApply(draft);
    }}>
      <div className="dd-proc-fields">{filterFields.map(([key, label, type]) => Array.isArray(type)
        ? <FilterSelect key={key} label={label} value={draft[key] || ''} options={type} all="Any" onChange={(value) => change(key, value)} />
        : type === 'checkbox'
          ? <label className="dd-proc-check" key={key}><input type="checkbox" checked={Boolean(draft[key])} onChange={(event) => change(key, event.target.checked)} /> {label}</label>
          : <label key={key}>{label}<input maxLength={100} type={type || 'text'} value={draft[key] || ''} onChange={(event) => change(key, event.target.value)} /></label>
      )}</div>
      {error && <p className="sa-error" role="alert">{error}</p>}
      <div className="sa-form-footer"><button type="button" className="sa-action" onClick={() => onApply({})}>Clear all</button>
        <button type="submit" className="sa-button">Apply filters</button></div>
    </form>
  </Modal>;
}

function OrderCard({ order, receiving, selected, onSelect, children }) {
  const stage = stages.find(([key]) => key === order.stage);
  const { totalReceived, totalRequired } = order.receiving;
  return <article className="dd-proc-order">
    <div className="dd-proc-order-head">
      <div><p className="dd-proc-secondary">{dateLabel(order.createdAt)}</p><h2>Order {reference(order.orderNumber, order.orderId)}</h2>
        <p>{order.companyName || order.customer}</p></div>
      {receiving ? <ProcurementStatus value={order.receivingState} label={receivingOptions.find(([key]) => key === order.receivingState)?.[1]} />
        : <ProcurementStatus value={order.stage} label={stage?.[1].replace(/ Orders$/, '')} />}
    </div>
    {receiving ? <>
      <dl className="dd-proc-facts">
        {[['Products', order.productCount], ['Suppliers', order.supplierCount], ['Allocated', order.allocatedQuantity], ['Dispatched', order.dispatchedQuantity],
          ['Accepted', totalReceived], ['Outstanding', order.outstandingQuantity]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      {order.receiving.fullyReceived && <p className="sa-success">Procurement Received Successfully</p>}
      <progress value={totalReceived} max={totalRequired || 1} aria-label={`Warehouse receiving progress for ${order.orderNumber}`} />
    </> : <>
      <dl className="dd-proc-facts">
        {[['Product lines', order.productCount], ['Required quantity', totalRequired], ['Fully allocated', order.allocatedProducts],
          ['Pending allocation', order.pendingProducts]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <div className="dd-proc-badges" aria-label="Procurement request status">{order.requestStates?.length
        ? order.requestStates.map((status) => <ProcurementStatus key={status} value={status} />)
        : <ProcurementStatus value="PENDING" />}</div>
    </>}
    <button type="button" className="sa-action" aria-expanded={selected} onClick={onSelect}>
      {selected ? 'Collapse order' : receiving ? 'View supplier deliveries' : 'Manage Procurement'}<span className="sr-only"> for {order.orderNumber}</span>
    </button>
    {selected && <div className="dd-proc-expanded">{children}</div>}
  </article>;
}

export default function Allocation({ allocationOnly = false }) {
  const [params, setParams] = useSearchParams();
  const orderId = params.get('orderId') || '';
  const productId = params.get('productId') || '';
  const receiving = params.get('tab') === 'receiving';
  const [filters, setFilters] = useState(() => ({
    allocationStage: stages.some(([key]) => key === params.get('status')) ? params.get('status') : '',
    requestStatus: params.get('requestStatus') || '', outstanding: params.get('outstanding') === 'true',
  }));
  const [searchInput, setSearchInput] = useState('');
  const [drawer, setDrawer] = useState(false);
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const [feedback, setFeedback] = useState({});
  const [busy, setBusy] = useState(false);
  const [drafts, setDrafts] = useState({});
  const inFlight = useRef(false);
  const search = useDebouncedValue(searchInput, 250);
  const view = receiving ? 'receiving' : 'allocation';
  const fetchQueue = useCallback((signal) => allocation.listQueue({ ...filters, outstanding: filters.outstanding || undefined,
    rejected: filters.rejected || undefined, partialReceiving: filters.partialReceiving || undefined, search, view, page, limit: 10 }, signal), [filters, search, view, page]);
  const fetchOrder = useCallback((signal) => allocation.getForOrder(orderId, signal), [orderId]);
  const queue = useOperationsResource(fetchQueue, 'Unable to load procurement orders.');
  const details = useOperationsResource(fetchOrder, 'Unable to load procurement details.', Boolean(orderId));
  const refresh = () => { queue.refresh(); if (orderId) details.refresh(); };
  useOrderStatusSync(refresh);

  function updateLocation(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key === 'orderId' || key === 'tab') next.delete('productId');
    setParams(next);
    if (key === 'orderId') setDrafts({});
    setFeedback({});
    setDialog(null);
  }

  function openProduct(order, product) {
    const next = new URLSearchParams(params);
    next.set('orderId', order);
    next.set('productId', product);
    if (order !== orderId) setDrafts({});
    setFeedback({});
    setParams(next);
  }

  function applyFilters(next) {
    setFilters(next);
    setPage(1);
    setDrawer(false);
  }

  async function act(operation, message, nextDialog) {
    if (inFlight.current) return false;
    inFlight.current = true;
    setBusy(true);
    setFeedback({});
    try {
      const result = await operation();
      setFeedback({ message });
      setDialog(nextDialog ? nextDialog(result) : null);
      refresh();
      return true;
    } catch (failure) {
      setFeedback({ error: getUserFacingErrorMessage(failure, 'Unable to update procurement.') });
      return false;
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  function openDialog(next) {
    setFeedback({});
    setDialog(next);
  }

  const openCommunication = (channel) => act(async () => {
    await allocation.createRequests(orderId);
    return allocation.getForOrder(orderId);
  }, 'Supplier requests are ready for review.', (workspace) => ({ kind: 'send', channel, workspace }));

  const workspace = details.data;
  const detailsContent = workspace ? receiving
    ? <ReceivingDetails workspace={workspace} staffCanReceive openDialog={openDialog}
      orderPath={`${allocationOnly ? '/admin' : '/super-admin'}/orders?orderId=${orderId}`} />
    : <AllocationDetails workspace={workspace} productId={!allocationOnly ? productId : ''} onSelectProduct={(id) => openProduct(orderId, id)}
      drafts={drafts} setDrafts={setDrafts} busy={busy} act={act} openDialog={openDialog} openCommunication={openCommunication}
      onReceiving={() => updateLocation('tab', 'receiving')} /> : <ListState resource={details} empty="Procurement details are unavailable." />;
  const orders = queue.data?.orders || [];
  const productView = !receiving && !allocationOnly;
  const activeFilters = filterFields.filter(([key]) => filters[key]);
  const title = dialog?.kind === 'receipt' ? 'Record warehouse receipt' : dialog?.kind === 'edit' ? 'Change allocation quantity'
    : dialog?.kind === 'send' ? `Send via ${dialog.channel === 'EMAIL' ? 'Email' : 'WhatsApp'}` : readable(dialog?.status || '');
  return <div className="sa-page dd-proc">
    <OperationsHeading title="Supplier Allocation" description="Allocate customer orders and verify supplier deliveries at the warehouse." />
    <nav className="dd-proc-tabs" aria-label="Procurement views">
      <button type="button" aria-pressed={!receiving} onClick={() => { setPage(1); updateLocation('tab', ''); }}>Supplier Allocation</button>
      <button type="button" aria-pressed={receiving} onClick={() => { setPage(1); updateLocation('tab', 'receiving'); }}>Supplier Deliveries &amp; Receiving</button>
    </nav>
    {!receiving && <section className="dd-proc-stages" aria-label="Supplier allocation totals">{stages.map(([key, label, count, tone]) =>
      <button key={key} type="button" data-tone={tone} aria-pressed={filters.allocationStage === key}
        onClick={() => applyFilters({ ...filters, allocationStage: filters.allocationStage === key ? '' : key })}>
        <span>{label}</span><strong>{queue.data?.summary?.[count] ?? '—'}</strong>
      </button>)}</section>}
    <section className="dd-proc-queue" aria-label={receiving ? 'Supplier deliveries' : 'Orders for allocation'}>
      <div className="dd-proc-toolbar">
        <label><span className="sr-only">Search orders</span><input type="search" placeholder="Search by order, vendor or product"
          value={searchInput} onChange={(event) => { setPage(1); setSearchInput(event.target.value); }} /></label>
        <button type="button" className="sa-action" onClick={() => setDrawer(true)}><FiSliders aria-hidden="true" /> Filters {activeFilters.length > 0 && `(${activeFilters.length})`}</button>
      </div>
      {!!activeFilters.length && <div className="dd-proc-badges" aria-label="Active filters">
        {activeFilters.map(([key, label, type]) => <button type="button" className="dd-proc-chip" key={key}
          aria-label={`Remove ${label} filter`} onClick={() => applyFilters({ ...filters, [key]: '' })}>
          {label}{type !== 'checkbox' && ` · ${Array.isArray(type) ? type.find(([value]) => value === filters[key])?.[1] : filters[key]}`} ×</button>)}
      </div>}
      {!dialog && feedback.message && <p className="sa-success" role="status">{feedback.message}</p>}
      {!dialog && feedback.error && <p className="sa-error" role="alert">{feedback.error}</p>}
      {orderId && (productView || !orders.some((order) => order.orderId === orderId)) && <section className="dd-proc-order">
        <div className="dd-proc-order-head"><h2>{workspace ? `Order ${reference(workspace.orderNumber, orderId)}` : 'Selected order'}</h2>
          <button type="button" className="sa-action" onClick={() => updateLocation('orderId', '')}>{productView ? 'Close allocation details' : 'Collapse order'}</button></div>
        <div className="dd-proc-expanded">{detailsContent}</div>
      </section>}
      {productView && orders.length > 0 ? <div className="dd-proc-cards">{orders.flatMap((order) => (order.productCards || []).map((item) =>
        <button type="button" className="dd-proc-order dd-proc-card" key={order.orderId + item.productId}
          aria-pressed={order.orderId === orderId && productId === item.productId} onClick={() => openProduct(order.orderId, item.productId)}>
          {item.image && <CatalogImage src={resolveUploadUrl(item.image)} alt="" />}
          <span><strong>{item.name}</strong>{item.category && <small>{item.category}</small>}<small>{order.orderNumber}</small>
            <small>{item.quantity} {item.unit || 'units'} required · {item.supplierCount} available suppliers</small>
            <ProcurementStatus value={!item.remaining ? 'FULLY_ALLOCATED' : item.remaining === item.quantity ? 'NOT_ALLOCATED' : 'PARTIALLY_ALLOCATED'} />
          </span>
        </button>))}</div> : orders.length ? <div className="dd-proc-list">{orders.map((order) =>
        <OrderCard key={order.orderId} order={order} receiving={receiving} selected={order.orderId === orderId}
          onSelect={() => updateLocation('orderId', order.orderId === orderId ? '' : order.orderId)}>{order.orderId === orderId && detailsContent}</OrderCard>
      )}</div> : queue.loading ? <div className="dd-proc-list" role="status"><span className="sr-only">Loading procurement orders…</span>
        {[0, 1, 2].map((key) => <div className="dd-proc-skeleton" key={key} aria-hidden="true" />)}</div>
        : <ListState resource={queue} empty="No orders match the current filters." />}
      <Paginator page={page} pages={queue.data?.pages} total={queue.data?.total} loading={queue.loading} onPage={setPage} />
    </section>
    {drawer && <Filters filters={filters} onApply={applyFilters} onClose={() => setDrawer(false)} />}
    {dialog && <Modal variant="management" size={dialog.kind === 'send' ? 'xl' : undefined} isOpen title={title}
      onClose={() => { if (!busy) openDialog(null); }}>
      {dialog.kind === 'send' ? <Communication channel={dialog.channel} workspace={dialog.workspace} onChange={refresh} />
        : dialog.kind === 'receipt' ? <ReceiptForm {...dialog} busy={busy} error={feedback.error} close={() => openDialog(null)} act={act} />
          : <form className="sa-form" onSubmit={(event) => {
            event.preventDefault();
            const value = new FormData(event.currentTarget);
            if (dialog.kind === 'edit') {
              act(() => allocation.change(dialog.row._id, { quantity: Number(value.get('quantity')),
                expectedQuantity: dialog.row.quantity, operationId: dialog.operationId }), 'Allocation updated.');
            } else {
              act(() => supplierOrders.transition(dialog.request._id, dialog.status, value.get('note')), 'Supplier request updated.');
            }
          }}>
            {feedback.error && <p className="sa-error" role="alert">{feedback.error}</p>}
            {dialog.kind === 'edit' ? <><p>{dialog.item.productName} · {dialog.row.supplierId?.supplierName}</p>
              <label>New quantity<input name="quantity" type="number" required min="0" max={dialog.item.remainingQuantity + dialog.row.quantity} defaultValue={dialog.row.quantity} /></label>
              <p className="dd-proc-secondary">Enter zero to remove this allocation.</p></>
              : <><p>{dialog.request.supplierOrderNumber} · {dialog.request.supplierId?.supplierName}</p>
                <label>Note<textarea name="note" maxLength={500} /></label></>}
            <div className="sa-form-footer"><button type="button" className="sa-action" disabled={busy} onClick={() => openDialog(null)}>Back</button>
              <button type="submit" className="sa-button" disabled={busy}>{busy ? 'Saving…' : 'Confirm'}</button></div>
          </form>}
    </Modal>}
  </div>;
}
