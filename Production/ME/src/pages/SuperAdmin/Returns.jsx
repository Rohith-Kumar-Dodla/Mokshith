import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import Modal from '../../components/superadmin/Modal';
import { RecordDetails, readable } from '../../components/superadmin/ManagementView';
import { dateLabel, FilterSelect, idOf, inr, ListState, OperationsHeading, OperationsTable, OpsStatus, Paginator, reference, Summary, useOperationsResource } from '../../components/superadmin/OperationsView';
import returns from '../../services/returnService';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const statuses = [
  'REQUESTED', 'APPROVED', 'REJECTED', 'PICKUP_ASSIGNED', 'PICKED_UP', 'RECEIVED', 'INSPECTING', 'RESOLUTION_PENDING',
  'REFUND_PENDING', 'REFUNDED', 'REPLACEMENT_PENDING', 'REPLACEMENT_CREATED', 'REPLACEMENT_SHIPPED', 'REPLACEMENT_DELIVERED', 'CANCELLED', 'FAILED',
];
const statusName = (status) => status === 'REQUESTED' ? 'Awaiting review' : readable(status);
const actions = {
  approve: 'Approve return', reject: 'Reject return', receive: 'Record receipt',
  inspect: 'Record inspection', refund: 'Request refund', refreshRefund: 'Check refund status', replacement: 'Create replacement',
};
const returnRef = (row) => reference(row.returnNumber, row._id);
const orderRef = (row) => reference(row.orderId?.orderNumber, idOf(row.orderId));
const countStatuses = [['', 'Total Requests'], ['REQUESTED', 'Awaiting Review'], ['APPROVED', 'Approved'], ['REJECTED', 'Rejected']];

async function loadCounts() {
  const results = await Promise.allSettled(countStatuses.map(([status]) => returns.list({ status: status || 'all', limit: 1 })));
  return results.map((result, index) => [countStatuses[index][1], result.status === 'fulfilled' ? result.value.pagination?.total : null]);
}

function Evidence({ request, attachment, close }) {
  const load = useCallback(() => returns.getEvidence(request._id, attachment._id), [request._id, attachment._id]);
  const resource = useOperationsResource(load, 'This evidence could not be opened.');
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!resource.data) return;
    const source = URL.createObjectURL(resource.data);
    setUrl(source);
    return () => URL.revokeObjectURL(source);
  }, [resource.data]);
  return <Modal variant="management" isOpen title="Return evidence" size="lg" onClose={close}>
    {url ? <img className="mx-auto max-h-[65dvh] max-w-full object-contain" src={url} alt={attachment.name || 'Customer return evidence'} />
      : <ListState resource={resource} empty="Evidence unavailable." />}
  </Modal>;
}

export default function Returns() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const [status, setStatus] = useState(() => statuses.includes(params.get('status')) ? params.get('status') : 'REQUESTED');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [selection, setSelection] = useState(null);
  const [evidence, setEvidence] = useState(null);
  const [action, setAction] = useState('');
  const [note, setNote] = useState('');
  const [items, setItems] = useState({});
  const [resolution, setResolution] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const inFlight = useRef(false);
  const search = useDebouncedValue(searchText, 250);
  const selected = selection === null ? id : selection;
  const load = useCallback(() => returns.list({ search, status: status || 'all', page, limit: 10 }), [search, status, page]);
  const loadDetail = useCallback(() => returns.get(selected), [selected]);
  const list = useOperationsResource(load, 'Unable to load returns.');
  const counts = useOperationsResource(loadCounts, 'Unable to load return counts.');
  const detail = useOperationsResource(loadDetail, 'Unable to load this return.', Boolean(selected));
  const request = detail.data;

  function refresh() { list.refresh(); counts.refresh(); detail.refresh(); }
  function showAction(next) {
    setAction(next);
    setError('');
    setNote('');
    setResolution(request.requestedResolution);
    setItems(Object.fromEntries(request.items.map((item) => [item._id, {
      quantity: next === 'receive' ? '' : '0', condition: '',
    }])));
  }

  async function submit(event) {
    event.preventDefault();
    if (inFlight.current) return;
    const reason = note.trim();
    if (action === 'reject' && reason.length < 3) { setError('Enter a customer-facing rejection reason.'); return; }
    if (action === 'receive' && !Object.values(items).some((item) => Number(item.quantity) > 0)) {
      setError('Enter at least one received quantity.');
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      if (action === 'reject') await returns.reject(selected, reason);
      else if (action === 'receive') await returns.receive(selected, {
        note: reason, items: request.items.map((item) => ({ itemId: item._id, receivedQuantity: Number(items[item._id].quantity) })),
      });
      else if (action === 'inspect') await returns.inspect(selected, {
        note: reason, resolution, items: request.items.map((item) => ({
          itemId: item._id, acceptedQuantity: Number(items[item._id].quantity),
          condition: items[item._id].condition || 'REJECTED',
        })),
      });
      else await returns[action === 'refreshRefund' ? 'refund' : action](selected);
      setSuccess(['refund', 'refreshRefund', 'replacement'].includes(action) ? 'Review the recorded status for resolution progress.' : 'Return updated.');
      setAction('');
      refresh();
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to update this return.'));
    } finally {
      setBusy(false);
      inFlight.current = false;
    }
  }

  const columns = [
    { key: 'id', label: 'Return', render: (_, row) => returnRef(row) },
    { key: 'orderId', label: 'Customer Order', render: (_, row) => orderRef(row) },
    { key: 'customerId', label: 'Vendor', render: (customer) => customer?.businessName || customer?.companyName || customer?.name || '—' },
    { key: 'items', label: 'Requested Units', render: (items) => items?.reduce((total, item) => total + item.requestedQuantity, 0) },
    { key: 'reason', label: 'Reason', render: readable }, { key: 'requestedResolution', label: 'Requested Resolution', render: readable },
    { key: 'status', label: 'Status', render: (value) => <OpsStatus value={value} label={statusName(value)} /> },
    { key: 'updatedAt', label: 'Updated', render: dateLabel },
    { key: 'actions', label: 'Actions', render: (_, row) => <button type="button" className="sa-action" onClick={() => {
      setSuccess(''); setSelection(row._id);
    }}>{row.status === 'REQUESTED' ? 'Review' : 'View details'}<span className="sr-only"> {returnRef(row)}</span></button> },
  ];
  const nextActions = {
    REQUESTED: ['approve', 'reject'], APPROVED: ['receive'], PICKUP_ASSIGNED: ['receive'], PICKED_UP: ['receive'], RECEIVED: ['inspect'],
    RESOLUTION_PENDING: [request?.finalResolution === 'REPLACEMENT' ? 'replacement' : 'refund'],
    REFUND_PENDING: request?.refundId?.razorpayRefundId ? ['refreshRefund'] : [],
    REPLACEMENT_PENDING: ['replacement'],
  };

  return <div className="sa-page">
    <OperationsHeading title="Returns" description="Review return requests and manage customer resolutions." refresh={refresh} loading={list.loading} />
    {success && <p role="status" className="sa-success">{success}</p>}
    <Summary label="Return totals" items={counts.data || countStatuses.map(([, label]) => [label])} />
    <div className="sa-ops-chips" aria-label="Return views">{countStatuses.map(([key, label]) =>
      <button type="button" className="sa-action" key={key} aria-pressed={status === key} onClick={() => { setPage(1); setStatus(key); }}>{key ? label : 'All Requests'}</button>)}</div>
    <OperationsTable label="Return requests" rows={list.data?.returns} columns={columns} resource={list} empty="No return requests match these filters."
      pagination={<Paginator page={page} pages={list.data?.pagination?.pages} total={list.data?.pagination?.total} loading={list.loading} onPage={setPage} />}
      toolbar={<div className="sa-ops-toolbar">
        <label className="sa-query">Search returns<input value={searchText} placeholder="Return or order ID" onChange={(event) => { setPage(1); setSearchText(event.target.value); }} /></label>
        <FilterSelect label="Return status" value={status} onChange={(value) => { setPage(1); setStatus(value); }} options={statuses} />
      </div>} />
    <Modal variant="management" size="xl" isOpen={Boolean(selected) && !action && !evidence}
      onClose={() => setSelection('')} title={request ? `Return ${returnRef(request)}` : 'Return details'}>
      {request ? <>
        <RecordDetails fields={[
          ['Return ID', request._id], ['Customer order ID', idOf(request.orderId)],
          ['Customer', request.customerId?.companyName || request.customerId?.name], ['Requested on', dateLabel(request.createdAt)],
          ['Status', statusName(request.status)], ['Original order status', readable(request.orderId?.status)],
          ['Delivery date', dateLabel(request.orderId?.deliveredAt || request.orderId?.statusHistory?.find((entry) => entry.status === 'DELIVERED')?.changedAt)],
          ['Payment status', readable(request.orderId?.paymentStatus)],
          ['Requested resolution', readable(request.requestedResolution)], ['Recorded resolution', request.finalResolution && readable(request.finalResolution)],
        ]} />
        <section className="sa-ops-section"><h3>Products and quantities</h3>
          {request.items.map((item) => <div key={item._id} className="py-2 border-b border-slate-200 last:border-0">
            <p className="font-semibold text-sm">{item.name}</p>
            <p className="sa-ops-muted">{item.orderedQuantity} purchased · {item.requestedQuantity} requested · {item.approvedQuantity} approved · {item.receivedQuantity} received · {item.acceptedQuantity} accepted</p>
            <p className="sa-ops-muted">Refund basis per unit {inr(item.unitRefundAmount)} · {readable(item.condition)}</p>
          </div>)}
        </section>
        <section className="sa-ops-section"><h3>Reason and evidence</h3>
          <p className="text-sm mt-2">{readable(request.reason)}{request.reasonDetails && ` · ${request.reasonDetails}`}</p>
          {request.evidence?.length ? <div className="sa-row-actions mt-3">{request.evidence.map((attachment, index) =>
            <button type="button" className="sa-action" key={attachment._id} onClick={() => setEvidence(attachment)}>View image {index + 1}</button>)}</div>
            : <p className="sa-ops-muted mt-2">No images were attached.</p>}
        </section>
        {request.history?.length > 0 && <details className="sa-ops-section"><summary>Review and resolution history</summary>
          <ul className="dd-timeline grid gap-2 text-sm">{request.history.map((entry, index) => <li key={index}>{statusName(entry.status)} · {dateLabel(entry.at)} {entry.note}</li>)}</ul>
        </details>}
        <div className="sa-form-footer dd-dialog-actions mt-4">{(nextActions[request.status] || []).map((next) =>
          <button type="button" className={next === 'reject' ? 'sa-action' : 'sa-button'} data-danger={next === 'reject'} key={next} onClick={() => showAction(next)}>{actions[next]}</button>)}</div>
      </> : <ListState resource={detail} empty="Return details unavailable." />}
    </Modal>
    {evidence && request && <Evidence request={request} attachment={evidence} close={() => setEvidence(null)} />}
    <Modal variant="management" size="lg" title={actions[action]} isOpen={Boolean(action)} onClose={() => { if (!busy) setAction(''); }}>
      {action && request && <form className="sa-form" onSubmit={submit}>
        {error && <p className="sa-error" role="alert">{error}</p>}
        <p>Confirm {actions[action].toLowerCase()} for return {returnRef(request)}.</p>
        {['receive', 'inspect'].includes(action) && request.items.map((item) => <div className="sa-form-fields" key={item._id}>
          <label>{item.name} · {action === 'receive' ? `Received (up to ${item.approvedQuantity})` : `Accepted (up to ${item.receivedQuantity})`}
            <input type="number" min="0" required max={action === 'receive' ? item.approvedQuantity : item.receivedQuantity} value={items[item._id]?.quantity}
              onChange={(event) => setItems({ ...items, [item._id]: { ...items[item._id], quantity: event.target.value } })} />
          </label>
          {action === 'inspect' && item.receivedQuantity > 0 && <label>Condition for {item.name}
            <select required value={items[item._id]?.condition} onChange={(event) => setItems({ ...items, [item._id]: { ...items[item._id], condition: event.target.value } })}>
              <option value="">Choose condition</option>{['SELLABLE', 'DAMAGED', 'DEFECTIVE', 'REJECTED'].map((value) => <option key={value} value={value}>{readable(value)}</option>)}
            </select>
          </label>}
        </div>)}
        {action === 'inspect' && <label>Resolution<select value={resolution} onChange={(event) => setResolution(event.target.value)}>
          <option value="REFUND">Refund</option><option value="REPLACEMENT">Replacement</option>
        </select></label>}
        {['reject', 'receive', 'inspect'].includes(action) && <label>{action === 'reject' ? 'Customer-facing reason' : 'Note (optional)'}
          <textarea value={note} onChange={(event) => setNote(event.target.value)} required={action === 'reject'} maxLength={1000} rows={3} />
        </label>}
        <div className="sa-form-footer"><button className="sa-action" type="button" disabled={busy} onClick={() => setAction('')}>Back</button>
          <button className="sa-button" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Confirm'}</button>
        </div>
      </form>}
    </Modal>
  </div>;
}
