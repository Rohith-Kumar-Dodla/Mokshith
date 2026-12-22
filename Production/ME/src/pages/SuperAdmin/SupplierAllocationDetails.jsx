import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { dateLabel, inr } from '../../components/superadmin/OperationsView';
import { readable } from '../../components/superadmin/ManagementView';
import allocation from '../../services/supplierAllocationService';
import supplierOrders from '../../services/supplierOrderService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import CatalogImage from '../Home/CatalogImage';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';


const dispatchedStates = ['COLLECTED', 'RECEIVED_AT_WAREHOUSE'];
const activeStates = ['PENDING', 'ASSIGNED', 'SENT', 'ACKNOWLEDGED', 'CONFIRMED', 'PROCESSING', 'READY'];
const lifecycle = {
  SENT: ['ACKNOWLEDGED', 'Record acknowledgement'], ACKNOWLEDGED: ['CONFIRMED', 'Confirm request'],
  CONFIRMED: ['PROCESSING', 'Mark processing'], PROCESSING: ['READY', 'Mark ready'], READY: ['COLLECTED', 'Record dispatch'],
};
const names = {
  NOT_ALLOCATED: 'Not Allocated', PARTIALLY_ALLOCATED: 'Partially Allocated', FULLY_ALLOCATED: 'Fully Allocated',
  PENDING: 'Draft', ASSIGNED: 'Ready to Send', SENT: 'Sent', CONFIRMED: 'Supplier Accepted',
  COLLECTED: 'Dispatched', RECEIVED_AT_WAREHOUSE: 'Fulfilled', REJECTED: 'Supplier Rejected',
  DELIVERY_FAILED: 'Delivery Failed', PARTIALLY_FULFILLED: 'Partially Fulfilled',
};
const tones = {
  NOT_ALLOCATED: 'orange', PARTIALLY_ALLOCATED: 'purple', FULLY_ALLOCATED: 'green',
  PENDING: 'grey', ASSIGNED: 'blue', SENT: 'purple', ACKNOWLEDGED: 'purple', CONFIRMED: 'green',
  PROCESSING: 'purple', READY: 'blue', COLLECTED: 'purple', RECEIVED_AT_WAREHOUSE: 'green',
  AWAITING_PRODUCTS: 'orange', PARTIALLY_RECEIVED: 'purple', FULLY_RECEIVED: 'green', REJECTED: 'red', CANCELLED: 'grey',
  DELIVERY_FAILED: 'red', PARTIALLY_FULFILLED: 'purple',
};
const supplierName = (supplier) => supplier?.companyName || supplier?.supplierName || 'Supplier';
const accepted = (item, request) => request.status === 'RECEIVED_AT_WAREHOUSE' ? item.quantity : item.receivedQuantity || 0;
const displayQuantity = (value, unit) => `${value} ${unit || 'units'}`;

export function ProcurementStatus({ value, label }) {
  return <span className="dd-proc-status" data-tone={tones[value] || 'grey'}>{label || names[value] || readable(value)}</span>;
}

function Facts({ items }) {
  return <dl className="dd-proc-facts">{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

function Offer({ item, offer, workspace, act, busy, quantity, setQuantity, draftTotal }) {

  const operationId = useRef(null);
  const min = Number(offer.minimumOrderQuantity || 1);
  const max = Math.min(item.remainingQuantity, offer.availableQuantity);
  const eligible = workspace.canProcure && min <= max;
  const matching = item.allocations.filter((row) => row.supplierProductId === offer.mappingId);
  const allocated = matching.reduce((sum, row) => sum + row.quantity, 0);
  const cost = matching.reduce((sum, row) => sum + row.quantity * row.unitSupplierPriceSnapshot, 0);
  return <article className="dd-proc-request">
    <div className="dd-proc-order-head"><strong>{offer.supplierName}</strong>
      <ProcurementStatus value={eligible ? 'CONFIRMED' : 'AWAITING_PRODUCTS'} label={eligible ? 'Available' : 'Unavailable for this quantity'} />
    </div>
    <Facts items={[[ 'Price per unit', inr(offer.currentSupplierPrice)], ['Available', displayQuantity(offer.availableQuantity, item.unit)],
      ['Minimum order', displayQuantity(min, item.unit)], ['Already allocated', allocated], ['Committed cost', inr(cost)],
      ['Selected estimate', quantity ? inr(Number(quantity) * offer.currentSupplierPrice) : null]].filter(([, value]) => value != null)} />
    <form className="dd-proc-quantity" onSubmit={async (event) => {
      event.preventDefault();
      operationId.current ??= crypto.randomUUID();
      if (await act(() => allocation.allocate({ customerOrderId: workspace.orderId, productId: item.productId,
        supplierId: offer.supplierId, supplierProductId: offer.mappingId, quantity: Number(quantity), idempotencyKey: operationId.current }), 'Allocation saved.')) {
        setQuantity('');
        operationId.current = null;
      }
    }}>
      <label><input type="checkbox" checked={quantity !== ''} disabled={!eligible || busy} onChange={(event) => { setQuantity(event.target.checked ? String(min) : ''); operationId.current = null; }} /> Select supplier</label>
      <input aria-label={`Quantity for ${offer.supplierName}`} type="number" required disabled={!eligible || busy}
        min={min} max={max} value={quantity} placeholder="Qty" onChange={(event) => { setQuantity(event.target.value); operationId.current = null; }} />
      <button type="submit" className="sa-action" disabled={!eligible || busy || Number(quantity) < min || Number(quantity) > max || draftTotal > item.remainingQuantity}>Allocate</button>
    </form>
  </article>;
}

export function AllocationDetails({ workspace, productId, onSelectProduct, busy, act, openDialog, openCommunication, onReceiving, drafts, setDrafts }) {
  const [sort, setSort] = useState('price');

  const { items, requests } = workspace;
  const allocations = items.flatMap((item) => item.allocations);
  const bySupplier = new Map();
  for (const item of items) for (const row of item.allocations) {
    const id = typeof row.supplierId === 'string' ? row.supplierId : row.supplierId?._id || supplierName(row.supplierId);
    if (!bySupplier.has(id)) bySupplier.set(id, { name: supplierName(row.supplierId), items: [] });
    bySupplier.get(id).items.push({ id: row._id, name: item.productName, quantity: row.quantity, unit: item.unit, price: row.unitSupplierPriceSnapshot });
  }
  const pending = items.filter((item) => item.remainingQuantity > 0);
  const full = items.length > 0 && !pending.length;
  return <div className="dd-proc-detail">
    <div className="dd-proc-order-head">
      <div><h3>Product allocations · {workspace.orderNumber}</h3><p className="dd-proc-secondary">{workspace.customer?.businessName || workspace.customer?.companyName || workspace.customer?.name} · {dateLabel(workspace.createdAt)}</p></div>
      <label className="dd-proc-sort">Sort supplier offers<select value={sort} onChange={(event) => setSort(event.target.value)}>
        <option value="price">Lowest price</option><option value="available">Most available stock</option><option value="eligibility">Eligible suppliers first</option>
      </select></label>
    </div>
    <Facts items={[[ 'Product lines', items.length], ['Required quantities', workspace.receiving.totalRequired], ['Allocation status', full ? 'Fully Allocated' : allocations.length ? 'Partially Allocated' : 'Not Allocated']]} />
    {!workspace.canProcure && <p className="dd-proc-secondary">The current order status or payment does not allow procurement changes.</p>}
    {productId && <nav className="dd-proc-actions" aria-label="Products in this order">
      {items.map((item) => <button type="button" className="sa-action" key={item.productId}
        aria-pressed={item.productId === productId} onClick={() => onSelectProduct(item.productId)}>{item.productName}</button>)}
    </nav>}
    {items.filter((item) => !productId || item.productId === productId).map((item) => {
      const eligible = (offer) => (offer.minimumOrderQuantity || 1) <= Math.min(item.remainingQuantity, offer.availableQuantity);
      const offers = [...item.suppliers].sort((a, b) => {
        if (sort === 'available') return b.availableQuantity - a.availableQuantity || a.currentSupplierPrice - b.currentSupplierPrice;
        if (sort === 'eligibility') return Number(eligible(b)) - Number(eligible(a)) || a.currentSupplierPrice - b.currentSupplierPrice;
        return a.currentSupplierPrice - b.currentSupplierPrice;
      });
      const draftTotal = offers.reduce((sum, offer) => sum + Number(drafts[offer.mappingId] || 0), 0);
      const draftCost = offers.reduce((sum, offer) => sum + Number(drafts[offer.mappingId] || 0) * offer.currentSupplierPrice, 0);
      const invalid = draftTotal > item.remainingQuantity || offers.some((offer) => drafts[offer.mappingId] &&
        (!Number.isInteger(Number(drafts[offer.mappingId])) || Number(drafts[offer.mappingId]) < (offer.minimumOrderQuantity || 1) || Number(drafts[offer.mappingId]) > offer.availableQuantity));
      return <section className="dd-proc-product" key={item.productId}>
        <div className="dd-proc-order-head"><div className="dd-proc-product-heading">
          {item.image && <CatalogImage src={resolveUploadUrl(item.image)} alt="" />}
          <div><h4>{item.productName}</h4>{item.category && <p className="dd-proc-secondary">{item.category}</p>}</div>
        </div>
          <ProcurementStatus value={invalid ? 'REJECTED' : item.remainingQuantity ? item.allocatedQuantity ? 'PARTIALLY_ALLOCATED' : 'NOT_ALLOCATED' : 'FULLY_ALLOCATED'}
            label={invalid ? 'Invalid Allocation' : undefined} /></div>
        <Facts items={[
          ['Required', displayQuantity(item.orderedQuantity, item.unit)], ['Allocated', displayQuantity(item.allocatedQuantity, item.unit)],
          ['Suppliers', new Set(item.allocations.map((row) => row.supplierId?._id || row.supplierId)).size],
          ['Estimated cost', inr(item.allocations.reduce((sum, row) => sum + row.quantity * row.unitSupplierPriceSnapshot, 0))],
        ]} />
        {!!item.allocations.length && <ul className="dd-proc-allocations">{item.allocations.map((row) => <li key={row._id}>
          <span><strong>{supplierName(row.supplierId)}</strong> · {displayQuantity(row.quantity, item.unit)} × {inr(row.unitSupplierPriceSnapshot)}</span>
          {workspace.canProcure && !row.supplierRequestId ? <button type="button" className="sa-action" disabled={busy}
            onClick={() => openDialog({ kind: 'edit', item, row, operationId: crypto.randomUUID() })}>Change quantity</button>
            : row.supplierRequestId && <span className="dd-proc-secondary">Request prepared</span>}
        </li>)}</ul>}
        <Facts items={[[ 'Proposed allocation', displayQuantity(draftTotal, item.unit)],
          ['Remaining after selection', displayQuantity(item.remainingQuantity - draftTotal, item.unit)],
          ['Proposed cost', inr(draftCost)], ['Selected suppliers', offers.filter((offer) => drafts[offer.mappingId]).length]]} />
        {invalid && <p className="dd-proc-warning" role="alert">Invalid allocation. Check available stock, minimum quantity and remaining requirement.</p>}
        {offers.length ? <div className="dd-proc-lines">
          {offers.map((offer) => <Offer key={offer.mappingId} {...{ offer, item, workspace, act, busy, draftTotal }}
            quantity={drafts[offer.mappingId] || ''} setQuantity={(value) => setDrafts((previous) => ({ ...previous, [offer.mappingId]: value }))} />)}
        </div> : workspace.canProcure && <p className="dd-proc-secondary">No active, priced supplier offers are available for this product.</p>}
      </section>;
    })}
    <section className="dd-proc-product">
      <h3>Procurement requests</h3>
      <Facts items={[
        ['Product lines', items.length], ['Fully allocated lines', items.length - pending.length], ['Suppliers selected', bySupplier.size],
        ['Total allocated', allocations.reduce((sum, row) => sum + row.quantity, 0)],
        ['Estimated cost', inr(allocations.reduce((sum, row) => sum + row.quantity * row.unitSupplierPriceSnapshot, 0))],
      ]} />
      {!!pending.length && <p className="dd-proc-warning">Still to allocate · {pending.map((item) => `${item.productName} ${displayQuantity(item.remainingQuantity, item.unit)}`).join(', ')}</p>}
      {bySupplier.size > 0 && <details open={full}><summary>Review products by supplier</summary>
        <div className="dd-proc-lines">{Array.from(bySupplier, ([id, group]) => <section className="dd-proc-request" key={id}>
          <h4>{group.name}</h4><ul>{group.items.map((line) => <li key={line.id}>{line.name} · {displayQuantity(line.quantity, line.unit)} · {inr(line.quantity * line.price)}</li>)}</ul>
          <strong>{inr(group.items.reduce((total, line) => total + line.quantity * line.price, 0))} estimated</strong>
        </section>)}</div>
      </details>}
      {!!requests.length && <ul className="dd-proc-allocations">{requests.map((request) => <li key={request._id}>
        <span>{request.supplierOrderNumber} · {supplierName(request.supplierId)}</span><ProcurementStatus value={request.deliveryFailure?.at ? 'DELIVERY_FAILED' : request.status} />
      </li>)}</ul>}
      <div className="dd-proc-actions">
        <button type="button" className="sa-button" disabled={!full || !workspace.canProcure || busy} onClick={() => openCommunication('WHATSAPP')}>Send via WhatsApp</button>
        <button type="button" className="sa-action" disabled={!full || !workspace.canProcure || busy} onClick={() => openCommunication('EMAIL')}>Send via Email</button>
        {!!requests.length && <button type="button" className="sa-action" onClick={onReceiving}>View supplier receiving</button>}
      </div>
    </section>
  </div>;
}

function Recipient({ request, channel, onChange }) {
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState(request.status);
  const [opened, setOpened] = useState(false);
  const [emailed, setEmailed] = useState(request.communicationHistory?.some((entry) => entry.channel === 'EMAIL' && entry.action === 'DISPATCHED'));
  const [deliveryFailure, setDeliveryFailure] = useState(request.deliveryFailure?.note || '');
  const [showFailure, setShowFailure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const supplier = request.supplierId;
  const whatsapp = channel === 'WHATSAPP';
  const contact = whatsapp ? supplier?.phone : supplier?.email;
  const channelLabel = whatsapp ? 'WhatsApp' : 'email';
  const open = async () => {
    setOpened(true);
    if (whatsapp) {
      try { await allocation.markWhatsAppOpened(request._id); }
      catch (failure) { setError(getUserFacingErrorMessage(failure, 'Unable to record the WhatsApp link opening.')); }
    }
  };
  async function run(action) {
    setBusy(true);
    setError('');
    try { await action(); }
    catch (failure) { setError(getUserFacingErrorMessage(failure, 'Unable to update this supplier request.')); }
    finally { setBusy(false); }
  }
  return <article className="dd-proc-product">
    <div className="dd-proc-order-head"><div><h3>{supplierName(supplier)}</h3><p>{request.supplierOrderNumber} · {contact || `No registered ${channelLabel} contact`}</p></div>
      <ProcurementStatus value={deliveryFailure ? 'DELIVERY_FAILED' : status} /></div>
    <ul>{request.items.map((item) => <li key={item._id}>{item.productNameSnapshot} · {displayQuantity(item.quantity, item.unitSnapshot)} × {inr(item.unitSupplierPrice)}</li>)}</ul>
    <p className="dd-proc-secondary">{request.warehouseDestination || 'DailyDropp Warehouse'} · {inr(request.totalSupplierCost)}</p>
    {error && <p role="alert" className="sa-error">{error}</p>}
    {['ASSIGNED', 'SENT'].includes(status) && <div className="dd-proc-actions">
      {!whatsapp ? <button type="button" className="sa-button" disabled={!contact || busy || emailed} onClick={() => run(async () => {
        await allocation.sendEmail(request._id); setEmailed(true); setStatus('SENT'); setDeliveryFailure(''); onChange();
      })}>{emailed ? 'Email dispatched' : 'Send email'}</button> : !draft ? <button type="button" className="sa-action" disabled={!contact || busy} onClick={() => run(async () => {
        const result = whatsapp ? await allocation.sendWhatsApp(request._id, { draftOnly: true }) : await allocation.composeEmail(request._id);
        const url = new URL(whatsapp ? result.whatsappUrl : result.emailUrl);
        if (whatsapp ? url.origin !== 'https://wa.me' || !/^\/\d+$/.test(url.pathname) : url.protocol !== 'mailto:') {
          throw new Error('The supplier contact is invalid.');
        }
        setDraft(url.href);
        onChange();
      })}>Prepare {channelLabel} draft</button>
        : <a className="sa-action" href={draft} target={whatsapp ? '_blank' : undefined} rel={whatsapp ? 'noreferrer' : undefined} onClick={open}>
          {whatsapp ? 'Open WhatsApp draft' : 'Compose email'}</a>}
      {opened && (status === 'ASSIGNED' || deliveryFailure) && <button type="button" className="sa-button" disabled={busy} onClick={() => run(async () => {
        await supplierOrders.transition(request._id, 'SENT', 'Staff confirmed sending the message.', channel);
        setStatus('SENT');
        setDeliveryFailure('');
        onChange();
      })}>Confirm I sent this request</button>}
      {(opened || status === 'SENT') && <button className="sa-action" type="button" disabled={busy} onClick={() => setShowFailure(!showFailure)}>Record delivery failure</button>}
    </div>}
    {showFailure && <form className="sa-form" onSubmit={(event) => {
      event.preventDefault();
      const note = String(new FormData(event.currentTarget).get('note') || '').trim();
      run(async () => {
        await allocation.recordCommunicationFailure(request._id, { channel, note });
        setDeliveryFailure(note);
        setShowFailure(false);
        onChange();
      });
    }}>
      <label>Failure details<textarea name="note" required maxLength={500} defaultValue={deliveryFailure} /></label>
      <button className="sa-action" type="submit" disabled={busy}>Save failure</button>
    </form>}
    {deliveryFailure && <p className="dd-proc-warning">{deliveryFailure}</p>}
    {opened && status === 'ASSIGNED' && <p className="dd-proc-secondary" role="status">Send the draft in your {channelLabel} app, then confirm here.</p>}
  </article>;
}

export function Communication({ workspace, channel, onChange }) {
  return <div className="dd-proc-detail">
    <p>Order {workspace.orderNumber}. Review and send each supplier’s request separately.</p>
    {workspace.requests.filter((request) => !['CANCELLED', 'REJECTED'].includes(request.status)).map((request) =>
      <Recipient key={request._id} request={request} channel={channel} onChange={onChange} />)}
  </div>;
}

function History({ request, itemId }) {
  const [error, setError] = useState('');
  const receipts = (request.receiptHistory || []).filter((receipt) => !receipt.items.length || receipt.items.some((row) => row.itemId === itemId));
  const updates = [
    ...(request.communicationHistory || []).map((row) => ({ at: row.at, description: [readable(row.channel), readable(row.action), row.note].filter(Boolean).join(' · ') })),
    ...(request.statusHistory || []).map((row) => ({ at: row.at, description: [names[row.status] || readable(row.status), row.channel && readable(row.channel), row.note].filter(Boolean).join(' · ') })),
  ].sort((a, b) => new Date(b.at) - new Date(a.at));
  if (!updates.length && !receipts.length) return null;
  return <details className="dd-proc-history"><summary>View History</summary>
    {error && <p className="sa-error" role="alert">{error}</p>}
    {!!receipts.length && <ul>{[...receipts].reverse().map((receipt) => <li key={receipt.operationId}>
      <strong>{new Date(receipt.receivedAt).toLocaleString('en-IN')} {receipt.deliveryReference && `· ${receipt.deliveryReference}`}</strong>
      {receipt.items.filter((row) => row.itemId === itemId).map((row) => <p key={row.itemId}>
        {request.items.find((item) => item._id === row.itemId)?.productNameSnapshot || 'Product'} · {row.quantity} accepted
        {!!row.damaged && ` · ${row.damaged} damaged`}{!!row.rejected && ` · ${row.rejected} rejected`}{!!row.shortage && ` · ${row.shortage} short`}
      </p>)}
      {receipt.receivedBy?.name && <p>Received by {receipt.receivedBy.name}</p>}
      {receipt.note && <p>{receipt.note}</p>}
      {receipt.evidence?.id && <button type="button" className="sa-action" onClick={async () => {
        setError('');
        try {
          const file = await allocation.getReceiptEvidence(request._id, receipt.evidence.id);
          const url = URL.createObjectURL(file);
          const link = document.createElement('a');
          link.href = url;
          link.download = receipt.evidence.name;
          link.click();
          window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (failure) {
          setError(getUserFacingErrorMessage(failure, 'Unable to download receipt evidence.'));
        }
      }}>Download {receipt.evidence.name}</button>}
    </li>)}</ul>}
    {!!updates.length && <ul>{updates.map((row, index) => <li key={`${row.at}:${index}`}>{dateLabel(row.at)} · {row.description}</li>)}</ul>}
  </details>;
}

export function ReceivingDetails({ workspace, staffCanReceive, openDialog, orderPath }) {
  const { totalRequired, totalReceived, fullyReceived, eligible } = workspace.receiving;
  const allocated = workspace.items.reduce((sum, item) => sum + item.allocatedQuantity, 0);
  const dispatched = workspace.requests.filter((request) => dispatchedStates.includes(request.status))
    .flatMap((request) => request.items).reduce((sum, item) => sum + item.quantity, 0);
  return <div className="dd-proc-detail">
    <h3>Warehouse receiving · {workspace.orderNumber}</h3>
    <Facts items={[[ 'Required', totalRequired], ['Allocated', allocated], ['Dispatched', dispatched], ['Accepted', totalReceived], ['Outstanding', totalRequired - totalReceived]]} />
    <progress value={totalReceived} max={totalRequired || 1} aria-label="Order warehouse progress" />
    {fullyReceived && <div className="sa-success"><strong>Procurement Received Successfully</strong>
      {eligible && <p><Link className="sa-link" to={orderPath}>Open order for delivery assignment</Link></p>}</div>}
    {!staffCanReceive && !fullyReceived && <p className="dd-proc-secondary">A Super Admin can record dispatch and warehouse receipts.</p>}
    {!workspace.requests.length && <p className="dd-proc-secondary">Supplier requests will appear here when prepared.</p>}
    {workspace.items.map((product) => {
      const rows = workspace.requests.flatMap((request) => request.items
        .filter((item) => String(item.productId) === String(product.productId))
        .map((item) => ({ request, item })));
      const verified = rows.filter(({ request }) => !['REJECTED', 'CANCELLED'].includes(request.status))
        .reduce((sum, { request, item }) => sum + accepted(item, request), 0);
      return <section className="dd-proc-product" key={product.productId}>
        <div className="dd-proc-order-head"><h3>{product.productName}</h3>
          <ProcurementStatus value={verified >= product.orderedQuantity ? 'FULLY_RECEIVED' : verified ? 'PARTIALLY_RECEIVED' : 'AWAITING_PRODUCTS'} />
        </div>
        <Facts items={[[ 'Required', displayQuantity(product.orderedQuantity, product.unit)],
          ['Received', displayQuantity(verified, product.unit)], ['Remaining', displayQuantity(Math.max(0, product.orderedQuantity - verified), product.unit)]]} />
        <progress value={verified} max={product.orderedQuantity || 1} aria-label={product.productName + ' receiving progress'} />
        {rows.map(({ request, item }) => {
          const next = lifecycle[request.status];
          const inactive = ['REJECTED', 'CANCELLED'].includes(request.status);
          const received = accepted(item, request);
          const outstanding = item.quantity - received;
          const status = inactive ? request.status : received >= item.quantity ? 'FULLY_RECEIVED' : received ? 'PARTIALLY_RECEIVED' : request.status;
          const discrepancies = (request.receiptHistory || []).flatMap((receipt) => receipt.items)
            .filter((row) => row.itemId === item._id);
          const statusLabel = status === 'COLLECTED' ? 'Awaiting Receipt' : ['SENT', 'ACKNOWLEDGED'].includes(status) ? 'Awaiting Supplier Confirmation'
            : ['CONFIRMED', 'PROCESSING', 'READY'].includes(status) ? 'Awaiting Dispatch' : undefined;
          return <div className="dd-proc-request" key={request._id + ':' + item._id}>
            <div className="dd-proc-order-head"><div><strong>{supplierName(request.supplierId)}</strong>
              <p className="dd-proc-secondary">{request.supplierOrderNumber} · {request.supplierId?.phone || request.supplierId?.email}</p></div>
              <ProcurementStatus value={status} label={received >= item.quantity ? received + '/' + displayQuantity(item.quantity, item.unitSnapshot) + ' Received' : statusLabel} /></div>
            <Facts items={[[ 'Allocated', displayQuantity(item.quantity, item.unitSnapshot)],
              ['Received', displayQuantity(received, item.unitSnapshot)], ['Remaining', displayQuantity(outstanding, item.unitSnapshot)]]} />
            {discrepancies.some((row) => row.damaged || row.rejected || row.shortage) && <div className="dd-proc-badges">
              {['damaged', 'rejected', 'shortage'].filter((kind) => discrepancies.some((row) => row[kind])).map((kind) =>
                <ProcurementStatus key={kind} value="REJECTED" label={readable(kind)} />)}
            </div>}
            <progress value={received} max={item.quantity} aria-label={supplierName(request.supplierId) + ' receiving progress'} />
            {request.rejectionReason && <p className="dd-proc-warning">{request.rejectionReason}</p>}
            <div className="dd-proc-actions">
              {staffCanReceive && workspace.canProcure && request.status === 'COLLECTED' && outstanding > 0 &&
                <button type="button" className="sa-button" aria-label={'Record receipt for ' + supplierName(request.supplierId)}
                  onClick={() => openDialog({ kind: 'receipt', workspace, request, item, operationId: crypto.randomUUID() })}>+ Record receipt</button>}
              {staffCanReceive && workspace.canProcure && next && <button type="button" className="sa-action"
                onClick={() => openDialog({ kind: 'status', request, status: next[0] })}>{next[1]}</button>}
              {staffCanReceive && workspace.canProcure && ['SENT', 'ACKNOWLEDGED', 'CONFIRMED', 'PROCESSING'].includes(request.status) &&
                <button type="button" className="sa-action" onClick={() => openDialog({ kind: 'status', request, status: 'REJECTED' })}>Record supplier rejection</button>}
              {staffCanReceive && workspace.canProcure && activeStates.includes(request.status) && <button type="button" className="sa-action"
                onClick={() => openDialog({ kind: 'status', request, status: 'CANCELLED' })}>Cancel request</button>}
            </div>
            <History request={request} itemId={item._id} />
          </div>;
        })}
      </section>;
    })}
    {!!workspace.items.some((item) => item.allocations.some((row) => !row.supplierRequestId)) && <section className="dd-proc-product">
      <h3>Allocations awaiting requests</h3>
      <ul>{workspace.items.flatMap((item) => item.allocations.filter((row) => !row.supplierRequestId).map((row) =>
        <li key={row._id}>{supplierName(row.supplierId)} · {item.productName} · {displayQuantity(row.quantity, item.unit)}</li>))}</ul>
    </section>}
  </div>;
}

const receiptFields = [['quantity', 'Accepted quantity'], ['damaged', 'Damaged quantity'], ['rejected', 'Rejected quantity'], ['shortage', 'Shortage quantity']];

export function ReceiptForm({ workspace, request, item, operationId, busy, error, close, act }) {
  const [invalid, setInvalid] = useState('');
  const received = accepted(item, request);
  const remaining = item.quantity - received;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  return <form className="sa-form" onSubmit={(event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const quantities = Object.fromEntries(receiptFields.map(([key]) => [key, Number(data.get(key) || 0)]));
    const total = Object.values(quantities).reduce((sum, value) => sum + value, 0);
    const delivered = Number(data.get('delivered'));
    const note = String(data.get('note') || '').trim();
    const evidence = data.get('evidence');
    if (total > remaining || (!total && !note)) {
      setInvalid(total > remaining ? 'Received, damaged, rejected and shortage quantities together cannot exceed the outstanding quantity.'
        : 'Enter a quantity or a receiving note.');
      return;
    }
    if (delivered !== total - quantities.shortage) {
      setInvalid('Delivered quantity must match the accepted, damaged and rejected quantities.');
      return;
    }
    if (evidence?.size > 1024 * 1024) {
      setInvalid('Attach one JPEG, PNG or PDF up to 1 MB.');
      return;
    }
    setInvalid('');
    act(() => allocation.receive(request._id, { operationId,
      items: [{ itemId: item._id, delivered, ...quantities }], note,
      deliveryReference: data.get('deliveryReference'), receivedAt: data.get('receivedAt') === today ? undefined : `${data.get('receivedAt')}T00:00:00+05:30`,
    }, evidence?.size ? evidence : undefined), 'Warehouse receipt recorded.');
  }}>
    <p><strong>{item.productNameSnapshot}</strong> · {supplierName(request.supplierId)}</p>
    <p className="dd-proc-secondary">{workspace.orderNumber} · {request.supplierOrderNumber}</p>
    <Facts items={[[ 'Allocated', item.quantity], ['Confirmed', item.quantity], ['Dispatched', item.quantity],
      ['Previously accepted', received], ['Remaining expected', remaining]]} />
    <p className="dd-proc-secondary">Only accepted units enter warehouse stock. Damaged, rejected and missing units remain outstanding for fulfilment.</p>
    <div className="dd-proc-fields"><label>Delivered quantity<input name="delivered" type="number" min="0" max={remaining} step="1" defaultValue="0" required /></label>
      {receiptFields.map(([key, label]) => <label key={key}>{label}<input name={key} type="number" min="0" max={remaining} step="1" /></label>)}
      <label>Delivery or invoice reference<input name="deliveryReference" maxLength={150} /></label>
      <label>Received date<input name="receivedAt" type="date" max={today} defaultValue={today} required /></label>
    </div>
    <label>Receiving notes<textarea name="note" maxLength={500} /></label>
    <label>Receipt attachment<input name="evidence" type="file" accept="image/jpeg,image/png,application/pdf" />
      <span className="dd-proc-secondary">JPEG, PNG or PDF up to 1 MB</span></label>
    {(invalid || error) && <p className="sa-error" role="alert">{invalid || error}</p>}
    <div className="sa-form-footer"><button type="button" className="sa-action" onClick={close} disabled={busy}>Back</button>
      <button type="submit" className="sa-button" disabled={busy}>{busy ? 'Saving…' : 'Record receipt'}</button></div>
  </form>;
}
