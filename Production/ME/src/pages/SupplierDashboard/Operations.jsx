import { useCallback, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Modal from '../../components/superadmin/Modal';
import { readable, RecordDetails } from '../../components/superadmin/ManagementView';
import { dateLabel, inr, ListState, OperationsHeading, OperationsTable, OpsStatus, Paginator, reference, Summary, useOperationsResource } from '../../components/superadmin/OperationsView';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import superAdminService from '../../services/superAdminService';
import supplierAllocationService from '../../services/supplierAllocationService';
import supplierOrderService from '../../services/supplierOrderService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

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

export default function SupplierOperations({ mode, supplierId }) {
  const [params, setParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState('');
  const [status, setStatus] = useState(params.get('stage') || params.get('status') || '');
  const [receiving, setReceiving] = useState(params.get('receiving') || 'awaiting');
  const [supplier, setSupplier] = useState(params.get('supplier') || '');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [decision, setDecision] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const [whatsapp, setWhatsapp] = useState('');
  const operation = useRef(null);
  const writing = useRef(false);
  const search = useDebouncedValue(searchInput, 280);
  const id = selected || params.get('requestId');
  const filteredSupplier = supplierId || supplier;
  const load = useCallback(async () => asData(await superAdminService.getTransactions({
    type: 'supplier', scope: date ? undefined : 'all', startDate: date || undefined, endDate: date || undefined,
    page, limit: 20, supplier: filteredSupplier || undefined, requestSearch: search || undefined,
    status: statuses.includes(status) ? status : undefined, requestStage: stages.some(([id]) => id === status) ? status : undefined,
    receiving: mode === 'receiving' && receiving ? receiving : undefined, includeSupplierReceiving: true,
  })), [date, page, filteredSupplier, search, status, receiving, mode]);
  const loadDetail = useCallback(async () => {
    const result = asData(await superAdminService.getTransactions({ type: 'supplier', scope: 'all', requestId: id, limit: 1 }));
    return result?.transactions?.[0] || null;
  }, [id]);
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
    setQuantities({});
    setReason('');
    setWhatsapp('');
    operation.current = null;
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

  function startReceipt() {
    clearEditor();
    setDecision(['receipt', 'Confirm warehouse receipt']);
  }

  async function submit(event) {
    event.preventDefault();
    const [action] = decision;
    if (writing.current) return;
    const items = Object.entries(quantities).filter(([, quantity]) => Number(quantity) > 0)
      .map(([itemId, quantity]) => ({ itemId, quantity: Number(quantity) }));
    if (action === 'receipt' && !items.length) { setFeedback({ error: true, text: 'Enter at least one received quantity.' }); return; }
    writing.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      if (action === 'receipt') {
        const key = JSON.stringify(items);
        if (operation.current?.key !== key) operation.current = { key, id: crypto.randomUUID() };
        await supplierAllocationService.receive(id, { operationId: operation.current.id, items });
        operation.current = null;
        setQuantities({});
      } else {
        await supplierOrderService.transition(id, action, reason);
      }
      setDecision(null);
      setFeedback({ text: action === 'receipt' ? 'Warehouse receipt recorded.' : 'Supplier request updated.' });
      detail.refresh();
      resource.refresh();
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

  const columns = [
    { key: 'supplierOrderNumber', label: 'Request' }, { key: 'supplier', label: 'Supplier', render: (value) => value?.supplierName || 'Supplier unavailable' },
    { key: 'order', label: 'Customer order', render: (_, entry) => orderRef(entry) },
    { key: 'status', label: 'Status', render: (value, entry) => <><OpsStatus value={value} label={value === 'SENT' && entry.whatsappStatus !== 'NONE' ? 'Pending confirmation' : undefined} /><p className="mt-1 text-xs">{progress(entry)}</p></> },
    { key: mode === 'payments' ? 'verifiedReceiptValue' : 'amount', label: mode === 'payments' ? 'Verified receipt value' : 'Procurement value', render: inr },
    { key: 'createdAt', label: 'Date', render: dateLabel },
    { key: 'actions', label: 'Actions', render: (_, entry) => <button type="button" className="sa-action" onClick={() => { clearEditor(); setSelected(entry._id); }}>
      {mode === 'receiving' && entry.status === 'COLLECTED' ? 'Receive Products' : 'View details'}<span className="sr-only"> {entry.supplierOrderNumber}</span>
    </button> },
  ];
  const statusCount = (types) => stats?.statuses && types.reduce((sum, value) => sum + (stats.statuses[value] || 0), 0);

  return <div className="sa-page">
    {supplierId ? <h2 className="text-lg font-semibold">{title}</h2> : <OperationsHeading title={title} description={description} refresh={resource.refresh} loading={resource.loading} />}
    {mode === 'payments' ? <Summary label="Supplier financial figures" items={[
      ['Procurement commitments', inr(stats && stats.totalAmount - stats.rejectedAmount)], ['Verified receipt value', inr(stats?.verifiedReceiptValue), 'Recorded quantities × agreed procurement prices'],
      ['Outstanding supplier payments', 'Unavailable'], ['Completed supplier payments', 'Unavailable'],
    ]} /> : <Summary label="Request counts" items={[
      ['Matching requests', stats?.totalTransactions], ['Pending confirmation', statusCount(['PENDING', 'ASSIGNED', 'SENT', 'ACKNOWLEDGED'])],
      ['Accepted / in progress', statusCount(['CONFIRMED', 'PROCESSING', 'READY', 'COLLECTED'])], ['Partially received', stats?.partial],
      ['Fully received', statusCount(['RECEIVED_AT_WAREHOUSE'])], ['Rejected or cancelled', statusCount(['REJECTED', 'CANCELLED'])],
    ]} />}
    {mode === 'payments' && <p className="text-sm text-slate-600">Supplier settlement records are unavailable. Verified receipt values exclude tax, deductions and adjustments that have no approved record.</p>}
    <OperationsTable rows={rows} columns={columns} resource={resource} label={title} empty="No supplier requests match these filters."
      toolbar={<div className="sa-ops-toolbar">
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
      </div>} pagination={<Paginator page={page} pages={resource.data?.pagination?.pages} loading={resource.loading} onPage={setPage} />} />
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
          {row.items?.map((item) => <li className="py-3 text-sm" key={item._id}><strong>{item.productNameSnapshot}</strong>
            <p>{item.quantity} requested · {got(item, row)} received · {item.quantity - got(item, row)} outstanding{item.unitSnapshot ? ` · ${item.unitSnapshot}` : ''}</p>
            <p>{inr(item.unitSupplierPrice)} per unit · {inr(item.subtotal)} requested value</p></li>)}
        </ul>
        {row.statusHistory?.length > 0 && <details><summary className="cursor-pointer font-semibold">Request history</summary>
          <ul className="space-y-1 py-2 text-sm">{row.statusHistory.map((entry, index) => <li key={index}>{dateLabel(entry.at)} · {readable(entry.status)} {entry.note && `· ${entry.note}`}</li>)}</ul></details>}
        {row.receiptHistory?.length > 0 && <details><summary className="cursor-pointer font-semibold">Receipt history</summary>
          <ul className="space-y-1 py-2 text-sm">{row.receiptHistory.map((entry) => <li key={entry.operationId}>{dateLabel(entry.receivedAt)} · {entry.items?.length} lines recorded</li>)}</ul></details>}
        {mode === 'payments' && <p className="text-sm text-slate-600">Verified receipt value is available for review. Supplier payment history and balances are unavailable.</p>}
        {mode === 'receiving' && row.status === 'COLLECTED' && !decision && <button type="button" className="sa-button" onClick={startReceipt}>Enter received quantities</button>}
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
          {decision[0] === 'receipt' ? row.items?.filter((item) => item.quantity > got(item, row)).map((item) =>
            <label key={item._id}>{item.productNameSnapshot} received now<input type="number" min="0" max={item.quantity - got(item, row)} step="1"
              disabled={busy} value={quantities[item._id] ?? ''} onChange={(event) => setQuantities({ ...quantities, [item._id]: event.target.value })} /></label>)
            : ['REJECTED', 'CANCELLED'].includes(decision[0]) && <label>Reason<textarea required maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} /></label>}
          <div className="sa-form-footer"><button type="button" className="sa-action" disabled={busy} onClick={clearEditor}>Back</button>
            <button type="submit" className="sa-button" disabled={busy}>{busy ? 'Saving…' : 'Confirm'}</button></div>
        </form>}
      </div>}
    </Modal>
  </div>;
}
