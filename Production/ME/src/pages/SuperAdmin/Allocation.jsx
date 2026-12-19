import { useCallback, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Modal from '../../components/superadmin/Modal';
import { RecordDetails, readable } from '../../components/superadmin/ManagementView';
import { dateLabel, FilterSelect, idOf, inr, ListState, OperationsHeading, OpsStatus, Paginator, reference, Summary, useOperationsResource } from '../../components/superadmin/OperationsView';
import allocation from '../../services/supplierAllocationService';
import supplierOrders from '../../services/supplierOrderService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import useDebouncedValue from '../../hooks/useDebouncedValue';

const allocationStates = ['NOT_ALLOCATED', 'PARTIALLY_ALLOCATED', 'FULLY_ALLOCATED', 'REQUESTS_SENT', 'AWAITING_DELIVERY'];
const views = [['active', 'Active Orders'], ['received', 'Fully Received'], ['all', 'All Orders']];
const lifecycle = { SENT: 'ACKNOWLEDGED', ACKNOWLEDGED: 'CONFIRMED', CONFIRMED: 'PROCESSING', PROCESSING: 'READY', READY: 'COLLECTED' };
const lifecycleLabels = { ACKNOWLEDGED: 'Record acknowledgement', CONFIRMED: 'Confirm request', PROCESSING: 'Mark processing', READY: 'Mark ready', COLLECTED: 'Mark collected' };
const descriptions = { pendingAllocation: 'Pending Allocation', awaitingProducts: 'Awaiting Products', partiallyReceived: 'Partially Received', fullyReceived: 'Fully Received' };
const blank = { search: '', status: '', requestStatus: '', outstanding: '', startDate: '', endDate: '' };
const receiptCount = (item, request) => request.status === 'RECEIVED_AT_WAREHOUSE' ? item.quantity : (item.receivedQuantity || 0);

function Progress({ receiving, label }) {
  if (!receiving?.totalRequired) return <p className="sa-ops-muted">Receiving progress unavailable</p>;
  return <div className="grid gap-1">
    <progress max={receiving.totalRequired} value={receiving.totalReceived} aria-label={label} />
    <p className="sa-ops-muted">{receiving.totalReceived} of {receiving.totalRequired} units received</p>
  </div>;
}

export default function Allocation({ allocationOnly = false }) {
  const [params, setParams] = useSearchParams();
  const orderId = params.get('orderId') || '';
  const [view, setView] = useState(params.has('requestStatus') ? 'all' : 'active');
  const [filters, setFilters] = useState(() => ({ ...blank, status: params.get('status') || '', requestStatus: params.get('requestStatus') || '', outstanding: params.get('outstanding') || '' }));
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState(null);
  const [counts, setCounts] = useState({});
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const inFlight = useRef(false);
  const search = useDebouncedValue(filters.search, 250);
  const loadQueue = useCallback(() => allocation.listQueue({ ...filters, search, view, page, limit: 12 }),
    [filters.status, filters.requestStatus, filters.outstanding, filters.startDate, filters.endDate, search, view, page]);
  const loadOrder = useCallback(() => allocation.getForOrder(orderId), [orderId]);
  const queue = useOperationsResource(loadQueue, 'Unable to load allocation orders.');
  const details = useOperationsResource(loadOrder, 'Unable to load this allocation.', Boolean(orderId));
  const workspace = details.data;

  function updateFilter(key, value) {
    setPage(1);
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function selectOrder(id) {
    const next = new URLSearchParams(params);
    if (id) next.set('orderId', id);
    else next.delete('orderId');
    setParams(next);
    setDraft(null);
    setMessage('');
    setError('');
  }

  async function act(operation, success) {
    if (inFlight.current) return;
    inFlight.current = true;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const result = await operation();
      setMessage(typeof success === 'function' ? success(result) : success);
      setDraft(null);
      details.refresh();
      queue.refresh();
    } catch (err) {
      setError(getUserFacingErrorMessage(err, 'Unable to update the supplier request.'));
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  function open(kind, values = {}) {
    setCounts({});
    setNote('');
    setError('');
    setDraft({ kind, operationId: crypto.randomUUID(), ...values });
  }

  const pendingAllocations = workspace?.items.flatMap((item) => item.allocations
    .filter((row) => !row.supplierRequestId).map((row) => ({ ...row, productName: item.productName }))) || [];

  function submit(event) {
    event.preventDefault();
    const { kind, item, supplier, request, operationId } = draft;
    if (kind === 'allocate') {
      const quantity = Number(counts.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > item.remainingQuantity) {
        setError('Enter a whole quantity within the outstanding quantity.');
        return;
      }
      return act(() => allocation.allocate({
        customerOrderId: orderId, productId: item.productId, supplierId: idOf(supplier.supplierId),
        supplierProductId: idOf(supplier.mappingId), quantity, idempotencyKey: operationId,
      }), 'Allocation saved.');
    }
    if (kind === 'create') return act(() => allocation.createRequests(orderId), 'Supplier requests are ready to send.');
    if (kind === 'status') return act(() => supplierOrders.transition(request._id, draft.status, note.trim()), 'Supplier request updated.');
    if (kind === 'send') {
      const preview = window.open('about:blank', '_blank');
      if (preview) preview.opener = null;
      return act(async () => {
        try {
          const result = await allocation.sendWhatsApp(request._id);
          if (preview && result.whatsappUrl && new URL(result.whatsappUrl).origin === 'https://wa.me') {
            preview.location.assign(result.whatsappUrl);
            await allocation.markWhatsAppOpened(request._id);
            return 'WhatsApp opened. Supplier acknowledgement is still pending.';
          }
          preview?.close();
          return 'Request prepared. Allow pop-ups to open the WhatsApp message.';
        } catch (err) {
          preview?.close();
          throw err;
        }
      }, (result) => result);
    }
    const items = request.items.flatMap((line) => {
      const quantity = Number(counts[line._id] || 0);
      return quantity ? [{ itemId: line._id, quantity }] : [];
    });
    if (!items.length) { setError('Enter at least one positive quantity.'); return; }
    return act(() => allocation.receive(request._id, { operationId, items }), (result) =>
      result.status === 'RECEIVED_AT_WAREHOUSE' ? 'Receipt recorded. This supplier request is fully received.' : 'Partial receipt recorded.');
  }

  const titles = { allocate: 'Allocate product', create: 'Create supplier requests', send: 'Send supplier request', receive: 'Record warehouse receipt', status: readable(draft?.status) };
  const requestLines = draft?.kind === 'create' ? pendingAllocations : draft?.request?.items;
  return <div className="sa-page">
    <OperationsHeading title="Supplier Allocation" description="Allocate products, send supplier requests and track warehouse receiving."
      refresh={() => { queue.refresh(); details.refresh(); }} loading={orderId ? details.loading : queue.loading} />
    {message && <p role="status" className="sa-success">{message}</p>}
    {!draft && error && <p role="alert" className="sa-error">{error}</p>}
    <Summary label="Supplier allocation totals" items={Object.entries(descriptions).map(([key, label]) => [label, queue.data?.summary?.[key]])} />
    <section className="sa-panel">
      <div className="sa-panel-pad sa-ops-chips" aria-label="Allocation views">{views.map(([key, label]) =>
        <button type="button" className="sa-action" key={key} aria-pressed={view === key} onClick={() => { setPage(1); setView(key); }}>{label}</button>)}</div>
      <div className="sa-ops-toolbar">
        <label className="sa-query">Search orders<input value={filters.search} placeholder="Order reference or customer" onChange={(event) => updateFilter('search', event.target.value)} /></label>
        <FilterSelect label="Allocation status" value={filters.status} onChange={(value) => updateFilter('status', value)} options={allocationStates} />
        <label className="flex items-center gap-2"><input type="checkbox" className="!w-auto !min-h-0"
          checked={filters.outstanding === 'true'} onChange={(event) => updateFilter('outstanding', event.target.checked ? 'true' : '')} /> Outstanding allocation</label>
        <FilterSelect label="Supplier response" options={['CONFIRMED', 'REJECTED', 'RECEIVED_AT_WAREHOUSE']} value={filters.requestStatus}
          onChange={(value) => { if (value) setView('all'); updateFilter('requestStatus', value); }} />
        {['startDate', 'endDate'].map((key) => <label key={key}>{key === 'startDate' ? 'From' : 'To'}
          <input type="date" value={filters[key]} onChange={(event) => updateFilter(key, event.target.value)} /></label>)}
        {Object.values(filters).some(Boolean) && <button type="button" className="sa-action" onClick={() => { setPage(1); setFilters(blank); }}>Clear filters</button>}
      </div>
      {queue.data?.orders?.length ? <div className="sa-ops-cards sa-panel-pad">{queue.data.orders.map((order) =>
        <article className="sa-panel sa-ops-card dd-allocation-card" key={order.orderId}>
          <div><p>{dateLabel(order.createdAt)}</p><h2>Order {reference(order.orderNumber, order.orderId)}</h2><p>{order.companyName || order.customer} · {order.productCount} product lines</p></div>
          <div><OpsStatus label={descriptions[order.bucket]} value={order.status} /></div>
          <Progress receiving={order.receiving} label={`Warehouse progress for ${order.orderNumber}`} />
          <button type="button" className="sa-action justify-self-start" onClick={() => selectOrder(order.orderId)}>
            {order.closed || order.receiving?.fullyReceived ? 'View details' : 'Manage allocation'}<span className="sr-only"> for {order.orderNumber}</span>
          </button>
        </article>)}</div> : <ListState resource={queue} empty="No orders match this allocation view." />}
      <Paginator page={page} pages={queue.data?.pages} loading={queue.loading} onPage={setPage} />
    </section>
    <Modal variant="management" size="xl" title={workspace ? `Allocation · ${reference(workspace.orderNumber, orderId)}` : 'Order allocation'}
      isOpen={Boolean(orderId) && !draft} onClose={() => selectOrder('')}>
      {workspace ? <>
        <RecordDetails fields={[
          ['Order ID', orderId], ['Customer', workspace.customer?.companyName || workspace.customer?.name],
          ['Order date', dateLabel(workspace.createdAt)], ['Procurement status', readable(workspace.status)],
          ['Customer area', [workspace.area?.city, workspace.area?.pincode].filter(Boolean).join(' ')],
        ]} />
        <Progress receiving={workspace.receiving} label="Order warehouse progress" />
        <div className="mt-4">{workspace.items.map((item) => <details className="sa-ops-section" key={item.productId}>
          <summary>{item.productName} · {item.allocatedQuantity} of {item.orderedQuantity} allocated</summary>
          <RecordDetails fields={[
            ['Product reference', item.sku || item.productId], ['Ordered', `${item.orderedQuantity} ${item.unit || 'units'}`],
            ['Received', workspace.receiving?.lines?.find((line) => line.productId === item.productId)?.received],
            ['Still to allocate', item.remainingQuantity],
          ]} />
          {item.allocations.map((row) => <p key={row._id} className="sa-ops-muted py-1">
            {row.supplierId?.supplierName || 'Supplier'} · {row.quantity} units at {inr(row.unitSupplierPriceSnapshot)} per unit
          </p>)}
          {!workspace.closed && item.remainingQuantity > 0 && (item.suppliers.length ? <div className="mt-3 grid gap-2">
            {item.suppliers.map((supplier) => <div className="flex flex-wrap items-center justify-between gap-2" key={supplier.mappingId}>
              <div><p className="text-sm font-semibold">{supplier.supplierName}</p><p className="sa-ops-muted">{supplier.companyName} · {inr(supplier.currentSupplierPrice)} per unit
                {supplier.quotedQuantity != null && ' · Quoted quantity ' + supplier.quotedQuantity}
                {supplier.minimumOrderQuantity != null && ' · Supplier minimum ' + supplier.minimumOrderQuantity}</p></div>
              <button className="sa-action" type="button" disabled={Number(supplier.minimumOrderQuantity || 1) > item.remainingQuantity}
                onClick={() => open('allocate', { item, supplier })}>Select supplier</button>
            </div>)}</div> : <p className="sa-ops-muted">No active supplier options are available.</p>)}
        </details>)}</div>
        <div className="sa-section-heading mt-5"><h2>Supplier requests</h2>
          {!workspace.closed && pendingAllocations.length > 0 && <button className="sa-button" type="button" onClick={() => open('create')}>Create supplier requests</button>}
        </div>
        {!workspace.requests.length && <p className="sa-ops-muted mt-2">No supplier requests yet.</p>}
        {workspace.requests.map((request) => <details className="sa-ops-section" key={request._id}>
          <summary>{request.supplierOrderNumber} · {request.supplierId?.supplierName || 'Supplier'} · {readable(request.status)}</summary>
          <ul className="grid gap-2 text-sm">{request.items.map((line) => <li key={line._id}>
            {line.productNameSnapshot} · {receiptCount(line, request)} of {line.quantity} received · {inr(line.unitSupplierPrice)} per unit
          </li>)}</ul>
          {request.receivedAtWarehouseAt && <p className="sa-ops-muted mt-2">Completed receipt {dateLabel(request.receivedAtWarehouseAt)}</p>}
          {!allocationOnly && !workspace.closed && <div className="sa-row-actions mt-3">
            {['ASSIGNED', 'SENT'].includes(request.status) && <button type="button" className="sa-button" onClick={() => open('send', { request })}>Send supplier request</button>}
            {lifecycle[request.status] && <button type="button" className="sa-action" onClick={() => open('status', { request, status: lifecycle[request.status] })}>{lifecycleLabels[lifecycle[request.status]]}</button>}
            {request.status === 'COLLECTED' && <button type="button" className="sa-button" onClick={() => open('receive', { request })}>Record receipt</button>}
            {['PENDING', 'ASSIGNED', 'SENT', 'ACKNOWLEDGED', 'CONFIRMED', 'PROCESSING', 'READY'].includes(request.status)
              && <button type="button" className="sa-action" onClick={() => open('status', { request, status: 'CANCELLED' })}>Cancel request</button>}
          </div>}
        </details>)}
      </> : <ListState resource={details} empty="Allocation details unavailable." />}
    </Modal>
    <Modal variant="management" title={titles[draft?.kind]} isOpen={Boolean(draft)} onClose={() => { if (!saving) setDraft(null); }}>
      {draft && <form className="sa-form" onSubmit={submit}>
        {error && <p className="sa-error" role="alert">{error}</p>}
        <p>Order {reference(workspace?.orderNumber, orderId)}{draft.request && ` · ${draft.request.supplierOrderNumber}`}</p>
        {draft.kind === 'allocate' && <>
          <RecordDetails fields={[
            ['Product', draft.item.productName], ['Supplier', draft.supplier.supplierName], ['Unit price', inr(draft.supplier.currentSupplierPrice)],
            ['Procurement amount', counts.quantity ? inr(counts.quantity * draft.supplier.currentSupplierPrice) : '—'],
          ]} />
          <label>Quantity<input required type="number" min="1" max={draft.item.remainingQuantity} value={counts.quantity || ''} onChange={(event) => setCounts({ quantity: event.target.value })} /></label>
        </>}
        {['create', 'send'].includes(draft.kind) && <ul className="grid gap-2 text-sm">{requestLines?.map((line) => <li key={line._id}>
          {line.productNameSnapshot || line.productName} · {line.quantity} units × {inr(line.unitSupplierPrice ?? line.unitSupplierPriceSnapshot)} = {inr(line.subtotal ?? line.quantity * line.unitSupplierPriceSnapshot)}
          {line.supplierId?.supplierName && ` · ${line.supplierId.supplierName}`}
        </li>)}</ul>}
        {draft.kind === 'send' && <p>{draft.request.supplierId?.supplierName} · Total {inr(draft.request.totalSupplierCost)}. Opens the prepared message in WhatsApp.</p>}
        {draft.kind === 'receive' && draft.request.items.map((line) => {
          const received = receiptCount(line, draft.request);
          const outstanding = line.quantity - received;
          return <label key={line._id}>{line.productNameSnapshot} · {line.quantity} requested, {received} received, {outstanding} outstanding
            <input type="number" min="0" max={outstanding} disabled={!outstanding} value={counts[line._id] || ''} onChange={(event) => setCounts({ ...counts, [line._id]: event.target.value })} />
          </label>;
        })}
        {draft.kind === 'status' && <label>Note (optional)<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>}
        <div className="sa-form-footer"><button className="sa-action" type="button" disabled={saving} onClick={() => setDraft(null)}>Back</button>
          <button className="sa-button" type="submit" disabled={saving}>{saving ? 'Saving…' : titles[draft.kind]}</button></div>
      </form>}
    </Modal>
  </div>;
}
