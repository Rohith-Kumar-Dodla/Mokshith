import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { FiAlertCircle, FiCheckCircle, FiClock } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import useVendorCart from '../../hooks/useVendorCart';
import { payExistingOrder } from '../../hooks/useCheckout';
import orderService from '../../services/orderService';
import invoiceService from '../../services/invoiceService';
import paymentService from '../../services/paymentService';
import { mapBackendOrder } from '../../utils/orderMapper';
import { getUserFacingErrorMessage, unwrapApiData } from '../../utils/apiResponse';
import { formatCartMoney } from '../../components/vendor/CartReview';
import { pendingOrderKey } from '../../utils/vendorCheckout';

export default function OrderSuccess() {
  const { user } = useAuth();
  const { state } = useLocation();
  const [params] = useSearchParams();
  const orderId = params.get('orderId');
  const { loadCart } = useVendorCart();
  const [order, setOrder] = useState(null);
  const [invoiceOrderId, setInvoiceOrderId] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const lock = useRef(false);
  const storageKey = pendingOrderKey(user);

  const refresh = useCallback(async () => {
    const current = mapBackendOrder(unwrapApiData(await orderService.getOrderById(orderId)));
    if (!current?.id) throw new Error('Order details are unavailable.');
    return current;
  }, [orderId]);

  useEffect(() => {
    let active = true;
    setOrder(null);
    setError('');
    if (!orderId) { setBusy(false); return undefined; }
    setBusy(true);
    refresh().then(current => { if (active) setOrder(current); })
      .catch(() => { if (active) setError('Unable to load this order.'); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [orderId, refresh]);

  const status = order?.paymentStatus;
  const cod = order?.paymentMethod === 'COD';
  const bank = order?.paymentMethod === 'BANK_TRANSFER';
  const closed = ['FAILED', 'CANCELLED', 'RETURNED', 'REFUNDED'].includes(order?.backendStatus) || ['failed', 'rejected', 'refunded'].includes(status);
  const paid = status === 'paid';
  const pending = order && !closed && !paid && !cod;
  const review = !closed && (order?.raw?.metadata?.inventoryNeedsReview || order?.raw?.metadata?.capturedPaymentNeedsReview);
  const onlinePending = pending && !review && !bank && order.paymentMethod !== 'CREDIT';
  const invoiceCandidate = !closed && !review && (paid || cod) ? order?.id : null;
  useEffect(() => {
    if (!review || !orderId) return;
    let active = true;
    const check = () => {
      if (!document.hidden) refresh().then(current => { if (active) setOrder(current); }).catch(() => {});
    };
    const timer = window.setInterval(check, 30_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [review, orderId, refresh]);

  useEffect(() => {
    if (!invoiceCandidate) return undefined;
    let active = true;
    invoiceService.getInvoiceByOrderId(invoiceCandidate).then(response => {
      if (active && unwrapApiData(response)?.invoiceNumber) setInvoiceOrderId(invoiceCandidate);
    }).catch(() => { /* The existing invoice job may still be running. */ });
    return () => { active = false; };
  }, [invoiceCandidate]);

  useEffect(() => {
    if ((paid || closed) && localStorage.getItem(storageKey) === orderId) {
      localStorage.removeItem(storageKey);
      if (paid) void loadCart();
    }
  }, [paid, closed, orderId, storageKey, loadCart]);

  async function checkPayment(continuePayment = false) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      if (onlinePending) await paymentService.reconcilePayment(orderId);
      let current = await refresh();
      if (continuePayment && current.paymentStatus === 'pending' && !['FAILED', 'CANCELLED'].includes(current.backendStatus)) {
        current = await payExistingOrder(orderId, current, { contactPerson: user?.name, email: user?.email, phone: user?.mobile });
      }
      setOrder(current);
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Could not confirm payment. Check the status again before paying.'));
      try { setOrder(await refresh()); } catch { /* Keep the last verified order state. */ }
    } finally { lock.current = false; setBusy(false); }
  }

  if (!order) return <div className="vc-panel vc-status vc-confirmation" role={error ? 'alert' : undefined}>
    <h1>{busy ? 'Checking order status…' : 'Order details unavailable'}</h1><p>{error || (!busy && 'Open My Orders to locate your purchase.')}</p>
    {orderId && !busy && <button className="vc-outline" onClick={() => checkPayment()}>Try again</button>}
    <Link className="vc-link" to="/vendor/orders">My orders</Link>
  </div>;

  const title = closed ? 'Order needs attention' : review ? 'Payment received · order under review' : pending ? 'Order awaiting payment' : 'Order confirmed';
  const Icon = closed ? FiAlertCircle : pending || review ? FiClock : FiCheckCircle;
  return <article className="vc-panel vc-confirmation">
    <div className="vc-confirmation-head" data-pending={Boolean(pending || review || closed)}><Icon size={32} aria-hidden="true" />
      <div><h1>{title}</h1><p>{order.orderNumber}</p></div>
    </div>
    <dl className="vc-cart-totals">
      <div><dt>Payment method</dt><dd>{cod ? 'Cash on delivery' : bank ? 'Bank transfer' : order.paymentMethod === 'CREDIT' ? 'Credit line' : 'Online payment'}</dd></div>
      <div><dt>Payment status</dt><dd>{review ? 'Payment received · fulfilment under review' : paid ? 'Paid' : cod && !closed ? 'Pending collection' : closed ? status : 'Awaiting confirmation'}</dd></div>
      {order.address && <div><dt>Delivery address</dt><dd>{order.address}</dd></div>}
      {order.raw?.estimatedDelivery && <div><dt>Estimated delivery</dt><dd>{order.estimatedDelivery}</dd></div>}
      <div className="vc-cart-payable"><dt>{cod && !paid && !closed ? 'Payable on delivery' : 'Order total'}</dt><dd>{formatCartMoney(order.amount)}</dd></div>
    </dl>
    {order.items.length > 0 && <details className="vc-checkout-review"><summary>View ordered products</summary>
      <ul>{order.items.map((item, index) => <li key={item.productId || index}><span>{item.productName} × {item.quantity}</span><strong>{formatCartMoney(item.subtotal)}</strong></li>)}</ul>
    </details>}
    {(error || (pending && !review && state?.paymentMessage)) && <p role="status" className="vc-cart-alert">{error || state.paymentMessage}</p>}
    <div className="vc-confirmation-actions">
      {onlinePending && <><button className="vc-button" type="button" disabled={busy} onClick={() => checkPayment()}>{busy ? 'Checking payment…' : 'Check payment status'}</button>
        <button className="vc-outline" type="button" disabled={busy} onClick={() => checkPayment(true)}>Complete payment</button></>}
      {bank && pending && <Link className="vc-button" to={`/vendor/orders/${order.id}/payment`}>Submit payment proof</Link>}
      <Link className="vc-outline" to={`/vendor/orders/${order.id}`}>{!review && !closed && (paid || cod) ? 'Track order' : 'View order details'}</Link>
      {invoiceCandidate && invoiceCandidate === invoiceOrderId && <Link className="vc-link" to={`/vendor/invoices/${order.id}`}>View invoice</Link>}
      {(pending || review) && <Link className="vc-link" to="/vendor/support">Payment support</Link>}
      <Link className="vc-link" to="/vendor/products">Continue shopping</Link>
    </div>
  </article>;
}
