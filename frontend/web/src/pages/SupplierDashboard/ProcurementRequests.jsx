import { useCallback, useState } from 'react';
import { dateLabel, inr, ListState, OperationsHeading, OpsStatus, Paginator, useOperationsResource } from '../../components/superadmin/OperationsView';
import Modal from '../../components/superadmin/Modal';
import supplierOrders from '../../services/supplierOrderService';
import useOrderStatusSync from '../../hooks/useOrderStatusSync';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import { readable } from '../../components/superadmin/ManagementView';

export default function ProcurementRequests() {
  const [page, setPage] = useState(1);
  const [decision, setDecision] = useState(null);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const load = useCallback((signal) => supplierOrders.listMine({ page, limit: 10 }, signal), [page]);
  const resource = useOperationsResource(load, 'Unable to load your procurement requests.');
  useOrderStatusSync(resource.refresh);
  async function respond(event) {
    event.preventDefault();
    if (busy) return;
    const reason = new FormData(event.currentTarget).get('reason');
    setBusy(true);
    setError('');
    try {
      await supplierOrders.transition(decision.request._id, decision.accept ? 'CONFIRMED' : 'REJECTED', reason?.trim());
      setNotice(decision.accept ? 'Procurement request accepted.' : 'Procurement request rejected.');
      setDecision(null);
      resource.refresh();
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to save your response.'));
    } finally {
      setBusy(false);
    }
  }
  return <div className="sa-page">
    <OperationsHeading title="Procurement Requests" description="Review your allocated items and respond to DailyDropp." />
    {notice && <p className="sa-success" role="status">{notice}</p>}
    {resource.data?.requests?.length ? <div className="grid gap-4 lg:grid-cols-2">
      {resource.data.requests.map((request) => <article className="sa-panel p-4" key={request._id}>
        <header className="flex flex-wrap justify-between gap-2"><h2 className="font-semibold">{request.supplierOrderNumber}</h2><OpsStatus value={request.status} /></header>
        <p className="mt-2 text-sm text-slate-600">{dateLabel(request.createdAt)}{request.warehouseDestination && ' · ' + request.warehouseDestination}</p>
        <ul className="my-3 divide-y">{request.items.map((item) => <li key={item._id} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
          <strong>{item.productNameSnapshot}</strong><span>{item.quantity} {item.unitSnapshot || 'units'} · {inr(item.subtotal)} estimated</span>
        </li>)}</ul>
        <p className="mb-3 text-sm">{request.items.length} product lines · <strong>{inr(request.items.reduce((total, item) => total + item.subtotal, 0))}</strong></p>
        <button type="button" className="sa-action mb-3" onClick={() => setSelected(request)}>View request details</button>
        {['SENT', 'ACKNOWLEDGED'].includes(request.status) && <div className="flex flex-wrap gap-2">
          <button type="button" className="sa-button" onClick={() => { setError(''); setDecision({ request, accept: true }); }}>Accept Request</button>
          <button type="button" className="sa-action" onClick={() => { setError(''); setDecision({ request, accept: false }); }}>Reject Request</button>
        </div>}
      </article>)}
    </div> : <ListState resource={resource} empty="No procurement requests yet." />}
    <Paginator page={page} pages={resource.data?.pages} total={resource.data?.total} loading={resource.loading} onPage={setPage} />
    {selected && <Modal variant="management" isOpen title={selected.supplierOrderNumber} onClose={() => setSelected(null)}>
      <OpsStatus value={selected.status} />
      {selected.warehouseDestination && <p className="my-2">{selected.warehouseDestination}</p>}
      <ul className="divide-y">{selected.items.map((item) => <li className="py-2" key={item._id}><strong>{item.productNameSnapshot}</strong>
        <p>{item.quantity} requested · {item.receivedQuantity || 0} accepted · {inr(item.unitSupplierPrice)} per unit</p>
      </li>)}</ul>
      {!!selected.statusHistory?.length && <section className="mt-3"><h3>Request history</h3>
        <ul>{selected.statusHistory.map((entry, index) => <li key={index}>{dateLabel(entry.at)} · {readable(entry.status)}</li>)}</ul>
      </section>}
      {selected.rejectionReason && <p className="mt-3">{selected.rejectionReason}</p>}
    </Modal>}
    {decision && <Modal variant="management" isOpen title={decision.accept ? 'Accept procurement request' : 'Reject procurement request'} onClose={() => !busy && setDecision(null)}>
      <form className="sa-form" onSubmit={respond}>
        <p>{decision.request.supplierOrderNumber}</p>
        {!decision.accept && <label>Reason<textarea required name="reason" maxLength={500} disabled={busy} /></label>}
        {error && <p className="sa-error" role="alert">{error}</p>}
        <div className="sa-form-footer"><button className="sa-action" type="button" disabled={busy} onClick={() => setDecision(null)}>Cancel</button>
          <button type="submit" className="sa-button" disabled={busy}>{busy ? 'Saving…' : decision.accept ? 'Confirm Acceptance' : 'Confirm Rejection'}</button>
        </div>
      </form>
    </Modal>}
  </div>;
}
