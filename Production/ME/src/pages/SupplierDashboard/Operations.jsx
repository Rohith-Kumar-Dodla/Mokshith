import { useCallback, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Modal from '../../components/superadmin/Modal';
import { readable, RecordDetails } from '../../components/superadmin/ManagementView';
import { dateLabel, inr, ListState, OperationsHeading, OpsStatus, Paginator, reference, Summary, useOperationsResource } from '../../components/superadmin/OperationsView';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import superAdminService from '../../services/superAdminService';
import supplierAllocationService from '../../services/supplierAllocationService';
import supplierOrderService from '../../services/supplierOrderService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import RequestCommunication, { customerOrderReference } from './RequestCommunication';
import { ReceiptForm } from '../SuperAdmin/SupplierAllocationDetails';
import '../SuperAdmin/supplierAllocation.css';

const titles = {
  requests: ['Procurement Requests', 'Review supplier requests and record confirmed supplier responses.'],
  receiving: ['Warehouse Receiving', 'Record verified quantities against individual request lines.'],
  payments: ['Supplier Payments', 'Review procurement commitments and the value of verified receipts.'],
};
const statuses = ['PENDING', 'ASSIGNED', 'SENT', 'ACKNOWLEDGED', 'CONFIRMED', 'PROCESSING', 'READY', 'COLLECTED', 'RECEIVED_AT_WAREHOUSE', 'CANCELLED', 'REJECTED'];
const stages = [['pending', 'Pending confirmation'], ['accepted', 'Accepted / in progress'], ['exceptions', 'Rejected or cancelled']];
const transitions = {
  PENDING: [['ASSIGNED', 'Assign request'], ['CANCELLED', 'Cancel request']],
  ASSIGNED: [['SENT', 'Record manual dispatch'], ['REJECTED', 'Record rejection'], ['CANCELLED', 'Cancel request']],
  SENT: [['ACKNOWLEDGED', 'Record acknowledgement'], ['REJECTED', 'Record rejection'], ['CANCELLED', 'Cancel request']],
  ACKNOWLEDGED: [['CONFIRMED', 'Record supplier confirmation'], ['REJECTED', 'Record rejection'], ['CANCELLED', 'Cancel request']],
  CONFIRMED: [['PROCESSING', 'Record preparation'], ['REJECTED', 'Record rejection'], ['CANCELLED', 'Cancel request']],
  PROCESSING: [['READY', 'Mark ready for collection'], ['REJECTED', 'Record rejection'], ['CANCELLED', 'Cancel request']],
  READY: [['COLLECTED', 'Mark collected'], ['CANCELLED', 'Cancel request']],
};
const asData = (response) => response?.data ?? response;
const got = (item, row) => row.status === 'RECEIVED_AT_WAREHOUSE' ? item.quantity : item.receivedQuantity || 0;
const progress = (row) => row.status === 'RECEIVED_AT_WAREHOUSE' ? 'Fully received'
  : row.items?.some((item) => got(item, row) > 0) ? 'Partially received' : 'No receipt recorded';
const orderRef = (row) => reference(row.order?.orderNumber, row.order?._id || row.customerOrderId);
const root = '/supplier-dashboard';
const requestCanBeSent = (status) => ['PENDING', 'ASSIGNED', 'SENT', 'ACKNOWLEDGED'].includes(status);
const settlementLabel = (row) => row.payment
  ? (row.payment.status === 'PENDING_EXTERNAL' ? 'Pending external settlement' : readable(row.payment.status))
  : row.payable?.eligible ? 'Awaiting payment' : 'Receiving in progress';

function responseLabel(row) {
  if (row.status === 'REJECTED') return 'Rejected';
  if (['CONFIRMED', 'PROCESSING', 'READY', 'COLLECTED', 'RECEIVED_AT_WAREHOUSE'].includes(row.status)) return 'Accepted';
  if (row.status === 'ACKNOWLEDGED') return 'Acknowledged';
  return 'Awaiting response';
}

function SupplierOperationCard({ row, payments, receiving, onDetails, onSend }) {
  const order = customerOrderReference(row);
  const displayedItems = payments ? row.items?.filter((item) => row.payable?.items?.some((line) => String(line.itemId) === item._id)) : row.items;
  return <article className="op-panel overflow-hidden">
    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 p-4 sm:p-5">
      <div className="min-w-0">
        <p className="text-sm text-slate-600">{row.supplier?.supplierName || 'Supplier unavailable'}</p>
        <h3 className="mt-1 break-words text-lg font-semibold text-slate-900">Procurement Request #{row.supplierOrderNumber}</h3>
        <p className="mt-1 break-words text-sm text-slate-600">Customer order {order || 'unavailable'}</p>
      </div>
      {payments ? <OpsStatus label={settlementLabel(row)} /> : <OpsStatus value={row.status} />}
    </div>
    <div className="p-4 sm:p-5">
      <dl className="mb-4 grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-4">
        <div><dt className="text-slate-500">Created</dt><dd className="font-medium">{dateLabel(row.createdAt)}</dd></div>
        <div><dt className="text-slate-500">Receiving</dt><dd className="font-medium">{progress(row)}</dd></div>
        {!payments && <div><dt className="text-slate-500">Supplier response</dt><dd className="font-medium">{responseLabel(row)}</dd></div>}
        {!payments && <div><dt className="text-slate-500">WhatsApp</dt><dd className="font-medium">
          {row.whatsappStatus === 'WHATSAPP_OPENED' ? 'Draft link opened'
            : row.whatsappStatus === 'MESSAGE_GENERATED' ? 'Draft prepared' : 'No draft recorded'}
        </dd></div>}
        {row.warehouseDestination && <div className="sm:col-span-2"><dt className="text-slate-500">Warehouse</dt><dd className="font-medium">{row.warehouseDestination}</dd></div>}
      </dl>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full min-w-56 text-left text-sm" aria-label={`Allocated products for ${row.supplierOrderNumber}`}>
          <thead className="bg-slate-50 text-slate-700"><tr>
            <th scope="col" className="px-3 py-2">Product</th>
            <th scope="col" className="px-3 py-2 text-right">{payments ? 'Verified quantity' : 'Requested quantity'}</th>
            {receiving && <th scope="col" className="px-3 py-2 text-right">Accepted</th>}
            {!receiving && <th scope="col" className="px-3 py-2 text-right">{payments ? 'Agreed unit price' : 'Estimated amount'}</th>}
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {displayedItems?.map((item) => <tr key={item._id}>
              <th scope="row" className="px-3 py-2 font-medium">{item.productNameSnapshot}</th>
              <td className="px-3 py-2 text-right">{payments ? row.payable.items.find((line) => String(line.itemId) === item._id).acceptedQuantity : item.quantity} {item.unitSnapshot || 'units'}</td>
              {receiving && <td className="px-3 py-2 text-right">{got(item, row)}</td>}
              {!receiving && <td className="px-3 py-2 text-right">{inr(payments ? item.unitSupplierPrice : item.subtotal)}</td>}
            </tr>)}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <p className="text-sm">{displayedItems?.length || 0} product lines · {payments ? 'Verified value' : 'Estimated total'} <strong>{inr(payments ? row.payable?.amountMinor / 100 : row.amount)}</strong></p>
        <div className="ml-auto flex flex-wrap gap-2">
          <button type="button" className="sa-action" onClick={onDetails}>{receiving && row.status === 'COLLECTED' ? 'Verify receipt' : 'View details'}<span className="sr-only"> for {row.supplierOrderNumber}</span></button>
          {!payments && !receiving && requestCanBeSent(row.status) && <button type="button" className="sa-button" onClick={onSend}>Send Order Request<span className="sr-only"> {row.supplierOrderNumber}</span></button>}
        </div>
      </div>
    </div>
  </article>;
}

export default function SupplierOperations({ mode, supplierId, onChange }) {
  const [params, setParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState('');
  const [status, setStatus] = useState(params.get('stage') || params.get('status') || '');
  const [receiving, setReceiving] = useState(params.get('receiving') || 'awaiting');
  const [supplier, setSupplier] = useState(params.get('supplier') || '');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [decision, setDecision] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const [whatsapp, setWhatsapp] = useState('');
  const [communication, setCommunication] = useState(null);
  const writing = useRef(false);
  const search = useDebouncedValue(searchInput, 280);
  const id = selected || params.get('requestId');
  const filteredSupplier = supplierId || supplier;
  const supplierOverview = mode === 'requests' && !filteredSupplier;
  const load = useCallback(async () => asData(await superAdminService.getTransactions({
    type: 'supplier', scope: date ? undefined : 'all', startDate: date || undefined, endDate: date || undefined,
    page, limit: 10, supplier: filteredSupplier || undefined, requestSearch: search || undefined,
    status: statuses.includes(status) ? status : undefined, requestStage: stages.some(([id]) => id === status) ? status : undefined,
    receiving: mode === 'receiving' && receiving ? receiving : undefined, includeSupplierReceiving: true,
    groupSuppliers: supplierOverview || undefined, verifiedOnly: mode === 'payments' || undefined,
  })), [date, page, filteredSupplier, search, status, receiving, mode, supplierOverview]);
  const loadDetail = useCallback(async () => {
    const result = asData(await superAdminService.getTransactions({ type: 'supplier', scope: 'all', supplier: supplierId, requestId: id, limit: 1 }));
    return result?.transactions?.[0] || null;
  }, [id, supplierId]);
  const loadSuppliers = useCallback(async () => asData(await superAdminService.getSuppliers({ limit: 100 })), []);
  const catalog = useOperationsResource(loadSuppliers, 'Unable to load suppliers.', !supplierId);
  const resource = useOperationsResource(load, 'Unable to load supplier requests.');
  const detail = useOperationsResource(loadDetail, 'Unable to open this supplier request.', Boolean(id));
  const row = detail.data;
  const stats = resource.data?.summary;
  const [title, description] = titles[mode];
  const rows = resource.data?.transactions;
  const clearEditor = () => {
    setDecision(null);
    setReceipt(null);
    setPaymentMethod('');
    setReason('');
    setWhatsapp('');
    setFeedback(null);
  };

  function close() {
    if (busy) return;
    clearEditor();
    setSelected(null);
    if (params.has('requestId')) {
      const next = new URLSearchParams(params);
      next.delete('requestId');
      setParams(next, { replace: true });
    }
  }

  async function submit(event) {
    event.preventDefault();
    const [action] = decision;
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      if (action === 'payment') await supplierOrderService.initiatePayment(id, paymentMethod);
      else await supplierOrderService.transition(id, action, reason);
      setDecision(null);
      setFeedback({ text: action === 'payment' ? 'Payment initiation recorded. External settlement is pending.' : 'Supplier request updated.' });
      detail.refresh();
      resource.refresh();
      onChange?.();
    } catch (error) { setFeedback({ error: true, text: getUserFacingErrorMessage(error, 'Unable to update the request.') }); }
    finally { setBusy(false); writing.current = false; }
  }

  async function prepareMessage() {
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      const result = await supplierAllocationService.sendWhatsApp(id, { draftOnly: true });
      const url = new URL(result.whatsappUrl);
      if (url.protocol !== 'https:' || url.hostname !== 'wa.me') throw new Error('Invalid WhatsApp destination.');
      setWhatsapp(url.href);
      detail.refresh();
      resource.refresh();
    } catch (error) { setFeedback({ error: true, text: getUserFacingErrorMessage(error, 'Unable to prepare the WhatsApp message.') }); }
    finally { setBusy(false); writing.current = false; }
  }

  async function saveReceipt(write, message) {
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      await write();
      setReceipt(null);
      setFeedback({ text: message });
      detail.refresh();
      resource.refresh();
      onChange?.();
    } catch (error) { setFeedback({ error: true, text: getUserFacingErrorMessage(error, 'Unable to record verification.') }); }
    finally { setBusy(false); writing.current = false; }
  }
  const statusCount = (types) => stats?.statuses && types.reduce((sum, value) => sum + (stats.statuses[value] || 0), 0);

  const toolbar = <div className="sa-ops-toolbar">
    <label className="sa-query">Search requests<input value={searchInput} maxLength={120} placeholder="Request reference or product"
      onChange={(event) => { setSearchInput(event.target.value); setPage(1); }} /></label>
    {!supplierId && <label>Supplier<select value={supplier} onChange={(event) => { setSupplier(event.target.value); setPage(1); }}>
      <option value="">All suppliers</option>{catalog.data?.suppliers?.map((entry) => <option value={entry._id} key={entry._id}>{entry.supplierName}</option>)}
    </select></label>}
    {mode === 'receiving' ? <label>Receiving<select value={receiving} onChange={(event) => { setReceiving(event.target.value); setPage(1); }}>
      <option value="awaiting">Awaiting receipt</option><option value="partial">Partially received</option><option value="complete">Fully received</option>
    </select></label> : <label>Request status<select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
      <option value="">All statuses</option>{stages.map(([id, label]) => <option value={id} key={id}>{label}</option>)}
      {statuses.map((value) => <option value={value} key={value}>{readable(value)}</option>)}
    </select></label>}
    {mode === 'payments' && <><label>Request date (IST)<input type="date" value={date} onChange={(event) => { setDate(event.target.value); setPage(1); }} /></label>
      {date && <button className="sa-action" type="button" onClick={() => { setDate(''); setPage(1); }}>Clear date</button>}</>}
  </div>;
  const pagination = <Paginator page={page} pages={resource.data?.pagination?.pages} total={resource.data?.pagination?.total} loading={resource.loading} onPage={setPage} />;
  const empty = 'No supplier requests match these filters.';
  const openDetails = (entry) => { clearEditor(); setSelected(entry._id); };

  return <div className="sa-page">
    {supplierId ? <h2 className="text-lg font-semibold">{title}</h2> : <OperationsHeading title={title} description={description} refresh={resource.refresh} loading={resource.loading} />}
    {mode === 'payments' ? <Summary label="Supplier financial figures" items={[
      ['Batches with verified receipts', stats?.totalTransactions], ['Verified receipt value', inr(stats?.verifiedReceiptValue)],
      ['Pending external settlement', inr(stats?.initiatedAmount)], ['Recorded paid', inr(stats?.paidAmount)],
    ]} /> : !supplierOverview && <Summary label="Request counts" items={[
      ['Matching requests', stats?.totalTransactions], ['Pending confirmation', statusCount(['PENDING', 'ASSIGNED', 'SENT', 'ACKNOWLEDGED'])],
      ['Accepted / in progress', statusCount(['CONFIRMED', 'PROCESSING', 'READY', 'COLLECTED'])], ['Partially received', stats?.partial],
      ['Fully received', statusCount(['RECEIVED_AT_WAREHOUSE'])], ['Rejected or cancelled', statusCount(['REJECTED', 'CANCELLED'])],
    ]} />}
    {mode === 'payments' && <p id="supplier-settlement-dependency" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
      Bank transfer initiation records the payable amount and a reference. Funds move through the external settlement workflow.
    </p>}
    <section className="space-y-4" aria-label={title}>
      <div className="sa-panel">{toolbar}</div>
      {supplierOverview && resource.data?.supplierGroups?.length > 0 && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {resource.data.supplierGroups.map((group) => <article key={group._id} className="sa-panel p-4">
          <h2 className="font-semibold">{group.name}</h2>
          <RecordDetails fields={[[ 'Total requests', group.total], ['Pending', group.pending], ['Accepted', group.accepted], ['Completed', group.completed]]} />
          <button type="button" className="sa-action mt-3" onClick={() => { setSupplier(group._id); setPage(1); }}>View requests<span className="sr-only"> for {group.name}</span></button>
        </article>)}
      </div>}
      {rows?.length ? rows.map((entry) => <SupplierOperationCard key={entry._id} row={entry} payments={mode === 'payments'} receiving={mode === 'receiving'}
        onDetails={() => openDetails(entry)} onSend={() => setCommunication(entry)} />)
        : !resource.data?.supplierGroups?.length && <ListState resource={resource} empty={empty} />}
      {pagination}
    </section>
    {communication && <RequestCommunication request={communication} onClose={() => setCommunication(null)} onChange={resource.refresh} />}
    <Modal variant="management" size="xl" title={row?.supplierOrderNumber || 'Supplier request'} isOpen={Boolean(id)} onClose={close}>
      {feedback && <p role={feedback.error ? 'alert' : 'status'} className={feedback.error ? 'sa-error' : 'sa-success'}>{feedback.text}</p>}
      {!row ? <ListState resource={detail} empty="Supplier request unavailable." /> : <div className="sa-form">
        <RecordDetails fields={[
          ['Supplier', row.supplier?.supplierName], ['Company', row.supplier?.companyName], ['Customer order', orderRef(row)], ['Request status', row.status === 'SENT' && row.whatsappStatus !== 'NONE' ? 'Pending confirmation' : readable(row.status)],
          ['Warehouse destination recorded on request', row.warehouseDestination], ['Requested', dateLabel(row.createdAt)], ['Communication', readable(row.whatsappStatus)],
          ['Procurement value', inr(row.amount)], ['Verified receipt value', inr(row.verifiedReceiptValue)], ['Rejection or cancellation reason', row.rejectionReason],
        ]} />
        <div className="flex flex-wrap gap-3">
          {row.order?._id && <><Link className="sa-link" to={`/super-admin/orders?orderId=${row.order._id}`}>Open customer order</Link>
            <Link className="sa-link" to={`/super-admin/supplier-allocation?orderId=${row.order._id}`}>Open supplier allocation</Link></>}
          {mode === 'requests' && row.status === 'COLLECTED' && <Link className="sa-link" to={`${root}/receiving?requestId=${id}`}>Open warehouse receiving</Link>}
        </div>
        <ul className="divide-y divide-slate-200">
          {row.items?.filter((item) => mode !== 'payments' || row.payable?.items?.some((line) => String(line.itemId) === item._id)).map((item) => {
            if (mode === 'payments') {
              const line = row.payable.items.find((entry) => String(entry.itemId) === item._id);
              return <li className="py-3 text-sm" key={item._id}><strong>{item.productNameSnapshot}</strong>
                <p>{line.acceptedQuantity} verified · {inr(line.unitPrice)} per unit · {inr(line.amountMinor / 100)}</p></li>;
            }
            const accepted = got(item, row);
            const discrepancies = (row.receiptHistory || []).flatMap((entry) => entry.items || []).filter((line) => String(line.itemId) === item._id);
            const damagedOrRejected = discrepancies.reduce((sum, line) => sum + (line.damaged || 0) + (line.rejected || 0), 0);
            return <li className="py-3 text-sm" key={item._id}><strong>{item.productNameSnapshot}</strong>
              <p>{item.quantity} requested · {accepted + damagedOrRejected} delivered · {accepted} accepted · {damagedOrRejected} damaged or rejected</p>
              <p>{Math.max(0, item.quantity - accepted - damagedOrRejected)} remaining delivery · {item.quantity - accepted} accepted units outstanding</p>
              <p>{inr(item.unitSupplierPrice)} per unit · {inr(item.subtotal)} requested value</p>
              {mode === 'receiving' && row.status === 'COLLECTED' && accepted < item.quantity && !receipt &&
                <button type="button" className="sa-action mt-2" onClick={() => setReceipt({ item, operationId: crypto.randomUUID() })}>Verify {item.productNameSnapshot}</button>}
            </li>;
          })}
        </ul>
        {row.statusHistory?.length > 0 && <details><summary className="cursor-pointer font-semibold">Request history</summary>
          <ul className="space-y-1 py-2 text-sm">{row.statusHistory.map((entry, index) => <li key={index}>{dateLabel(entry.at)} · {readable(entry.status)} {entry.note && `· ${entry.note}`}</li>)}</ul></details>}
        {row.receiptHistory?.length > 0 && <details><summary className="cursor-pointer font-semibold">Receipt history</summary>
          <ul className="space-y-1 py-2 text-sm">{row.receiptHistory.map((entry) => <li key={entry.operationId}>{dateLabel(entry.receivedAt)} · {entry.items?.length} lines recorded{entry.note && ` · ${entry.note}`}</li>)}</ul></details>}
        {receipt && <ReceiptForm workspace={{ orderNumber: orderRef(row) }} request={row} item={receipt.item} operationId={receipt.operationId}
          busy={busy} close={() => setReceipt(null)} act={saveReceipt} />}
        {mode === 'payments' && <section className="sa-ops-section"><h3>Settlement</h3>
          <RecordDetails fields={[
            ['Verified product amount', inr((row.payable?.amountMinor || 0) / 100)],
            ['Total payable', row.payable?.eligible || row.payment ? inr((row.payment?.amountMinor ?? row.payable.amountMinor) / 100) : 'Pending final verification'],
            ['Payment reference', row.payment?.reference], ['Payment method', row.payment && readable(row.payment.method)],
            ['Payment status', settlementLabel(row)],
            ['Initiated', row.payment && dateLabel(row.payment.initiatedAt)],
          ]} />
          {row.payable?.eligible && !row.payment && !decision && <button type="button" className="sa-button" onClick={() => setDecision(['payment', 'Initiate supplier payment'])}>Initiate payment</button>}
        </section>}
        {mode === 'requests' && !decision && <div className="flex flex-wrap gap-2">
          {(transitions[row.status] || []).map(([next, label]) => <button type="button" className="sa-action" key={next}
            onClick={() => { clearEditor(); setDecision([next, label]); }}>{label}</button>)}
          {['ASSIGNED', 'SENT', 'ACKNOWLEDGED'].includes(row.status) && <button className="sa-action" type="button" disabled={busy}
            onClick={prepareMessage}>Prepare WhatsApp draft</button>}
          {whatsapp && <a className="sa-link" href={whatsapp} target="_blank" rel="noreferrer"
            onClick={() => supplierAllocationService.markWhatsAppOpened(id).catch(() => {})}>Open draft in WhatsApp</a>}
        </div>}
        {decision && <form className="sa-form rounded-lg border p-3" onSubmit={submit}>
          <h3 className="font-semibold">{decision[1]}</h3>
          {decision[0] === 'payment' ? <label>Payment method<select required value={paymentMethod} disabled={busy} onChange={(event) => setPaymentMethod(event.target.value)}>
            <option value="">Select a method</option><option value="BANK_TRANSFER">Bank transfer · external settlement</option>
          </select></label>
            : ['REJECTED', 'CANCELLED'].includes(decision[0]) && <label>Reason<textarea required maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} /></label>}
          <div className="sa-form-footer"><button type="button" className="sa-action" disabled={busy} onClick={clearEditor}>Back</button>
            <button type="submit" className="sa-button" disabled={busy}>{busy ? 'Saving…' : 'Confirm'}</button></div>
        </form>}
      </div>}
    </Modal>
  </div>;
}
