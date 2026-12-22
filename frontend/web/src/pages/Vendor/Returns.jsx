import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import ReturnEvidenceUpload from '../Returns/ReturnEvidenceUpload';
import usePurchaseHistory from '../../hooks/usePurchaseHistory';
import returnService from '../../services/returnService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import { orderMoney, purchaseDate, purchaseLabel } from '../../utils/postPurchase';

const reasons = ['DAMAGED', 'WRONG_PRODUCT', 'MISSING_ITEMS', 'DEFECTIVE', 'EXPIRED', 'QUALITY_ISSUE', 'DIFFERENT_PRODUCT', 'OTHER'];
const statuses = ['REQUESTED', 'APPROVED', 'PICKUP_ASSIGNED', 'PICKED_UP', 'RECEIVED', 'INSPECTING', 'RESOLUTION_PENDING', 'REFUND_PENDING', 'REFUNDED', 'REPLACEMENT_PENDING', 'REPLACEMENT_CREATED', 'REPLACEMENT_SHIPPED', 'REPLACEMENT_DELIVERED', 'REJECTED', 'CANCELLED', 'FAILED'];
const statusLabel = status => ({
  REQUESTED: 'Awaiting review', RESOLUTION_PENDING: 'Resolution pending', REFUNDED: 'Refund completed',
  FAILED: 'Needs support',
})[status] ?? purchaseLabel(status);
const orderId = order => order?._id ?? order;
const supportLink = reference => `/vendor/support?reference=${encodeURIComponent(reference)}`;

function ReturnForm({ selected, select, onDone }) {
  const [page, setPage] = useState(1);
  const { orders, pages, loading, error, load } = usePurchaseHistory({ view: 'eligible', page });
  return <section className="vc-panel vc-post-section">
    <h2>Request a return</h2>
    <p>Select a paid, delivered order and choose which products to return.</p>
    <label className="vc-post-form">Order
      <select className="vc-input" aria-label="Order" value={selected} onChange={event => select(event.target.value)}>
        <option value="">{loading ? 'Loading orders…' : 'Select an order'}</option>
        {selected && !orders.some(order => order.id === selected) && <option value={selected}>Selected order</option>}
        {orders.map(order => <option key={order.id} value={order.id}>{order.orderNumber}{order.createdAt && ` · ${purchaseDate(order.createdAt)}`}</option>)}
      </select>
    </label>
    {pages > 1 && <nav className="vc-post-row" aria-label="Eligible order pages">
      <button className="vc-outline" disabled={loading || page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page} of {pages}</span>
      <button className="vc-outline" disabled={loading || page >= pages} onClick={() => setPage(page + 1)}>Next</button>
    </nav>}
    {error && <p role="alert">{error} <button className="vc-link" onClick={() => load()}>Retry orders</button></p>}
    {!loading && !error && !selected && !orders.length && <p>No eligible orders are available.</p>}
    {selected && <ReturnItems key={selected} selected={selected} onDone={onDone} />}
  </section>;
}

function ReturnItems({ selected, onDone }) {
  const [eligibility, setEligibility] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [resolution, setResolution] = useState('REFUND');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [revision, setRevision] = useState(0);
  const submission = useRef(null);
  const busy = useRef(false);
  useEffect(() => {
    let current = true;
    returnService.eligibility(selected).then(result => { if (current) setEligibility(result); }).catch(failure => {
      if (current) setLoadError(getUserFacingErrorMessage(failure, 'Return eligibility could not be checked.'));
    });
    return () => { current = false; };
  }, [selected, revision]);

  async function submit(event) {
    event.preventDefault();
    if (busy.current) return;
    const items = eligibility.items.filter(item => Number(quantities[item.orderItemId]) > 0).map(item => ({
      orderItemId: item.orderItemId, requestedQuantity: Number(quantities[item.orderItemId]),
    }));
    if (!items.length) { setError('Choose at least one product and quantity.'); return; }
    const body = { orderId: selected, reason, reasonDetails: details.trim(), requestedResolution: resolution, items };
    const fingerprint = JSON.stringify(body);
    if (submission.current?.fingerprint !== fingerprint) submission.current = { fingerprint, key: globalThis.crypto.randomUUID() };
    busy.current = true;
    setSaving(true);
    setError('');
    try {
      const result = await returnService.create({ ...body, idempotencyKey: submission.current.key });
      onDone(result._id);
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'The return request could not be submitted. Please try again.'));
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  if (loadError) return <p role="alert">{loadError} <button className="vc-link" onClick={() => { setLoadError(''); setRevision(value => value + 1); }}>Check again</button></p>;
  if (!eligibility) return <p role="status">Checking return eligibility…</p>;
  if (!eligibility.items.some(item => item.remainingQuantity > 0)) return <p>There are no remaining items available to return for {eligibility.orderNumber}.</p>;

  return <form className="vc-post-form" onSubmit={submit}>
    <strong>{eligibility.orderNumber}</strong>
    <ul className="vc-post-lines">{eligibility.items.map(item => <li key={item.orderItemId}>
      <div><strong>{item.name}</strong><p>{item.remainingQuantity} of {item.orderedQuantity} available to return</p></div>
      {item.remainingQuantity > 0 && <label>Quantity
        <input className="vc-input" type="number" aria-label={`Return quantity for ${item.name}`} min="0" max={item.remainingQuantity} step="1"
          value={quantities[item.orderItemId] ?? '0'} onChange={event => setQuantities(current => ({ ...current, [item.orderItemId]: event.target.value }))} />
      </label>}
    </li>)}</ul>
    <label>Reason <select className="vc-input" aria-label="Reason" required value={reason} onChange={event => setReason(event.target.value)}>
      <option value="">Select a reason</option>{reasons.map(value => <option value={value} key={value}>{purchaseLabel(value)}</option>)}
    </select></label>
    <label>{reason === 'OTHER' ? 'Describe the issue' : 'More details (optional)'}
      <textarea className="vc-input" rows="3" maxLength="1000" minLength={reason === 'OTHER' ? 3 : undefined} required={reason === 'OTHER'} value={details} onChange={event => setDetails(event.target.value)} />
    </label>
    <label>Preferred resolution <select className="vc-input" aria-label="Preferred resolution" value={resolution} onChange={event => setResolution(event.target.value)}>
      <option value="REFUND">Refund</option><option value="REPLACEMENT">Replacement</option>
    </select></label>
    <p>After submitting, you can attach evidence while the request awaits review.</p>
    {error && <p className="vc-cart-alert" role="alert">{error}</p>}
    <div className="vc-post-actions"><button className="vc-button" type="submit" disabled={saving}>{saving ? 'Submitting…' : 'Submit return request'}</button></div>
  </form>;
}

function ReturnDetail({ id }) {
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const latest = useRef(0);
  const load = useCallback(async () => {
    const attempt = ++latest.current;
    setLoading(true);
    setError('');
    try {
      const result = await returnService.get(id);
      if (attempt === latest.current) setRequest(result);
    } catch (failure) {
      if (attempt === latest.current) setError(getUserFacingErrorMessage(failure, 'Unable to load this return.'));
    } finally {
      if (attempt === latest.current) setLoading(false);
    }
  }, [id]);
  useEffect(() => { load(); return () => { latest.current += 1; }; }, [load]);

  async function cancel() {
    setCancelling(true);
    setError('');
    try {
      await returnService.cancel(id);
      setConfirm(false);
      await load();
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to cancel this request.'));
    } finally {
      setCancelling(false);
    }
  }

  async function download(attachment) {
    setError('');
    try {
      const blob = await returnService.getEvidence(id, attachment._id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = attachment.name || 'return-evidence';
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to download the evidence.'));
    }
  }
  if (loading && !request) return <div className="vc-skeleton" aria-busy="true" aria-label="Loading return" />;
  if (!request) return <section className="vc-panel vc-status"><p role="alert">{error}</p><button className="vc-outline" onClick={load}>Try again</button></section>;
  const refund = request.refundId;
  const replacementId = orderId(request.replacementOrderId);
  const reference = request.orderId?.orderNumber || orderId(request.orderId) || id;
  return <div className="vc-purchase-layout">
    <section className="vc-panel vc-post-section">
      <div className="vc-post-row"><h2>Return details</h2><span className="vc-purchase-tag">{statusLabel(request.status)}</span></div>
      <Link className="vc-link" to={`/vendor/orders/${orderId(request.orderId)}`}>{reference}</Link>
      <p>{purchaseDate(request.createdAt)} · {purchaseLabel(request.reason)}</p>
      {request.reasonDetails && <p>{request.reasonDetails}</p>}
      <p>Requested resolution <strong>{purchaseLabel(request.requestedResolution)}</strong></p>
      {request.finalResolution && <p>Approved resolution <strong>{purchaseLabel(request.finalResolution)}</strong></p>}
      <ul className="vc-post-lines">{request.items.map(item => <li key={item._id}>
        <div><strong>{item.name}</strong><p>Requested {item.requestedQuantity}{request.inspectedAt ? ` · Accepted ${item.acceptedQuantity ?? 0}` : ''}</p></div>
      </li>)}</ul>
      <ReturnEvidenceUpload request={request} onUpdate={(_, evidence) => setRequest(current => ({ ...current, evidence }))} />
      {!!request.evidence?.length && <ul>{request.evidence.map(attachment => <li key={attachment._id}><button className="vc-link" onClick={() => download(attachment)}>Download {attachment.name}</button></li>)}</ul>}
      {error && <p role="alert" className="vc-cart-alert">{error}</p>}
      <div className="vc-post-actions">
        {request.status === 'REQUESTED' && (confirm ? <>
          <button className="vc-outline" disabled={cancelling} onClick={cancel}>{cancelling ? 'Cancelling…' : 'Confirm cancellation'}</button>
          <button className="vc-link" disabled={cancelling} onClick={() => setConfirm(false)}>Keep request</button>
        </> : <button className="vc-outline" onClick={() => setConfirm(true)}>Cancel return request</button>)}
        <Link className="vc-link" to={supportLink(reference)}>Get help</Link>
      </div>
    </section>
    <div className="vc-post-stack">
      {(refund || replacementId) && <section className="vc-panel vc-post-section"><h2>Resolution</h2>
        {refund?.amount != null && <p>{orderMoney(refund.amount)} · {purchaseLabel(refund.status)}</p>}
        {refund?.status === 'MANUAL_REFUND_REQUIRED' && <p>Support will arrange the refund.</p>}
        {refund?.razorpayRefundId && <p>Refund reference <strong>{refund.razorpayRefundId}</strong></p>}
        {replacementId && <Link className="vc-link" to={`/vendor/orders/${replacementId}`}>Track replacement {request.replacementOrderId?.orderNumber}</Link>}
      </section>}
      {request.pickupLogisticsId?.status && <section className="vc-panel vc-post-section"><h2>Return pickup</h2>
        <p className="vc-purchase-payment">{purchaseLabel(request.pickupLogisticsId.status)}</p>
        {request.pickupLogisticsId.trackingNumber && <p>Tracking number <strong>{request.pickupLogisticsId.trackingNumber}</strong></p>}
      </section>}
      <section className="vc-panel vc-post-section"><h2>Return progress</h2>
        <ol className="vc-post-timeline">{[...(request.history ?? [])].reverse().map((event, index) => <li key={event._id || index}>
          <strong>{statusLabel(event.status)}</strong><time dateTime={event.at}>{purchaseDate(event.at)}</time>
          {event.status === 'REJECTED' && event.note && <p>{event.note}</p>}
        </li>)}</ol>
      </section>
    </div>
  </div>;
}

function ReturnHistory({ selected, select, onDone }) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState('');
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState({ loading: true });
  useEffect(() => {
    let current = true;
    returnService.list({ page, limit: 12, status: status || undefined, search: search || undefined }).then(value => { if (current) setResult(value); }).catch(failure => {
      if (current) setResult({ error: getUserFacingErrorMessage(failure, 'Unable to load return history.') });
    });
    return () => { current = false; };
  }, [page, status, search, revision]);
  const changePage = next => { setResult({ loading: true }); setPage(next); };
  const returnForm = <ReturnForm selected={selected} select={select} onDone={onDone} />;
  return <div className="vc-purchase-layout">
    {selected && returnForm}
    <section className="vc-panel vc-post-section">
      <h2>Return history</h2>
      <form role="search" className="vc-post-search" onSubmit={event => { event.preventDefault(); changePage(1); setSearch(draft.trim()); setRevision(value => value + 1); }}>
        <input className="vc-input" aria-label="Search returns" placeholder="Order or return reference" value={draft} maxLength={100} onChange={event => setDraft(event.target.value)} />
        <button className="vc-outline" type="submit">Search</button>
      </form>
      <select className="vc-input" aria-label="Return status" value={status} onChange={event => { changePage(1); setStatus(event.target.value); }}>
        <option value="">All statuses</option>{statuses.map(value => <option key={value} value={value}>{statusLabel(value)}</option>)}
      </select>
      {result.loading && <p role="status">Loading returns…</p>}
      {result.error && <p role="alert">{result.error} <button className="vc-link" onClick={() => setRevision(value => value + 1)}>Try again</button></p>}
      {result.returns?.length ? <ul className="vc-post-lines">{result.returns.map(request => <li key={request._id}>
        <div><strong>{request.orderId?.orderNumber || orderId(request.orderId)}</strong><p>{purchaseDate(request.createdAt)} · {purchaseLabel(request.requestedResolution)}</p></div>
        <span className="vc-purchase-tag">{statusLabel(request.status)}</span>
        <Link className="vc-link" to={`/vendor/returns/${request._id}`}>View return <FiArrowRight aria-hidden="true" /></Link>
      </li>)}</ul> : result.returns && <p>No matching returns.</p>}
      {result.pagination?.pages > 1 && <nav className="vc-post-row" aria-label="Return history pages">
        <button className="vc-outline" disabled={page <= 1} onClick={() => changePage(page - 1)}>Previous</button>
        <span>Page {page} of {result.pagination.pages}</span>
        <button className="vc-outline" disabled={page >= result.pagination.pages} onClick={() => changePage(page + 1)}>Next</button>
      </nav>}
    </section>
    {!selected && returnForm}
  </div>;
}

export default function VendorReturns({ embedded = false }) {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  return <div className="vc-purchase vc-post">
    {!embedded && <header className="vc-heading vc-post-head">
      <Link className="vc-link" to={id ? '/vendor/returns' : '/vendor/orders'}><FiArrowLeft aria-hidden="true" /> {id ? 'All returns' : 'My orders'}</Link>
      <h1>{id ? 'Return request' : 'Returns'}</h1>
      {!id && <p>Request a return and follow its progress.</p>}
    </header>}
    {id ? <ReturnDetail key={id} id={id} /> : <ReturnHistory selected={params.get('orderId') || ''} select={value => setParams(previous => {
      const next = new URLSearchParams(previous);
      if (value) next.set('orderId', value); else next.delete('orderId');
      return next;
    })} onDone={returnId => navigate(`/vendor/returns/${returnId}`)} />}
  </div>;
}
