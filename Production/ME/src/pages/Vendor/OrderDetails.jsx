import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { FiArrowLeft, FiHelpCircle, FiMapPin, FiTruck } from 'react-icons/fi';
import { useOrderDetails } from '../../hooks/useOrders';
import { useBankTransferProof } from '../../hooks/useBankTransfer';
import { canCheckPayment, canRequestReturn, orderMoney, purchaseDate, purchaseLabel, purchaseMethod, purchasePayment, purchaseState } from '../../utils/postPurchase';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';
import { displayProductSku } from '../../utils/productMapper';
import CatalogImage from '../Home/CatalogImage';
import invoiceService from '../../services/invoiceService';
import orderService from '../../services/orderService';
import { getUserFacingErrorMessage, unwrapApiData } from '../../utils/apiResponse';
import CommerceDialog from '../../components/vendor/CommerceDialog';
import RepeatPurchase from '../../components/vendor/RepeatPurchase';
import { useAuth } from '../../context/AuthContext';
import { pendingOrderKey } from '../../utils/vendorCheckout';

const trackingStages = [
  { label: 'Order processing', states: ['CONFIRMED', 'PROCESSING', 'ACCEPTED'] },
  { label: 'Packed', states: ['PACKED', 'READY_TO_DISPATCH'] },
  { label: 'Shipped', states: ['SHIPPED', 'ASSIGNED', 'OUT_FOR_PICKUP', 'PICKED_UP'] },
  { label: 'Out for delivery', states: ['OUT_FOR_DELIVERY'] },
  { label: 'Delivered', states: ['DELIVERED', 'COMPLETED'] },
];

function Tracking({ order }) {
  const rawHistory = order.raw?.statusHistory ?? [];
  const history = rawHistory.filter(event => event.status && event.changedAt)
    .sort((first, second) => new Date(second.changedAt) - new Date(first.changedAt));
  const shipment = order.raw?.shipmentId;
  const currentStage = trackingStages.findIndex(stage => stage.states.includes(order.backendStatus));
  const upcoming = currentStage >= 0 || ['CREATED', 'PENDING_PAYMENT', 'PENDING'].includes(order.backendStatus)
    ? trackingStages.slice(currentStage + 1).filter(stage => !history.some(event => stage.states.includes(event.status))) : [];
  return <section className="vc-panel vc-post-section" id="tracking" aria-labelledby="track-title">
    <h2 id="track-title"><FiTruck aria-hidden="true" /> Tracking</h2>
    <p>Current status <strong className="vc-purchase-tag">{purchaseState(order)}</strong></p>
    <p>Payment <strong>{purchasePayment(order)}</strong></p>
    {shipment?.trackingNumber && <p>Tracking number <strong>{shipment.trackingNumber}</strong></p>}
    {shipment?.estimatedDelivery && !['DELIVERED', 'COMPLETED', 'CANCELLED'].includes(order.backendStatus) && <p>Estimated delivery {purchaseDate(shipment.estimatedDelivery)}</p>}
    {!history.length && <p>Tracking milestones will appear as fulfilment updates are recorded.</p>}
    <ol className="vc-post-timeline">
      {history.map((event, index) => <li key={event._id || index} aria-current={index === 0 && event.status === order.backendStatus ? 'step' : undefined}><strong>{purchaseLabel(event.status)}</strong><time dateTime={event.changedAt}>{new Date(event.changedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</time>{event.status === 'CANCELLED' && event.note && <p>{event.note}</p>}</li>)}
      {order.createdAt && !history.some(event => event.status === 'CREATED') && <li><strong>Order placed</strong><time dateTime={order.createdAt}>{purchaseDate(order.createdAt)}</time></li>}
    </ol>
    {upcoming.length > 0 && <details><summary>Upcoming delivery stages</summary>
      <ol>{upcoming.map(stage => <li key={stage.label}>{stage.label}</li>)}</ol>
    </details>}
  </section>;
}

export default function OrderDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { hash, state } = useLocation();
  const { order, loading, error, loadOrder } = useOrderDetails(id);
  const bank = order?.paymentMethod === 'BANK_TRANSFER';
  const { proof } = useBankTransferProof(bank ? id : null);
  const [invoice, setInvoice] = useState(null);
  const [repeat, setRepeat] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(Boolean(state?.confirmCancellation));
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const canFetchInvoice = Boolean(order?.id);

  useEffect(() => {
    if (!canFetchInvoice) return undefined;
    let active = true;
    invoiceService.getInvoiceByOrderId(id).then(response => {
      if (active && unwrapApiData(response)?.invoiceNumber) setInvoice(id);
    }).catch(() => {});
    return () => { active = false; };
  }, [id, canFetchInvoice]);
  useEffect(() => {
    if (order?.id === id && hash === '#tracking') document.getElementById('tracking')?.scrollIntoView();
  }, [hash, id, order?.id]);

  if (loading) return <div className="vc-skeleton" aria-busy="true" aria-label="Loading order" />;
  if (!order || order.id !== id) return <section className="vc-panel vc-status"><h1>Order details unavailable</h1><p role="alert">{error}</p><button className="vc-outline" onClick={() => loadOrder()}>Try again</button><Link className="vc-link" to="/vendor/orders">Back to orders</Link></section>;

  const raw = order.raw ?? {};
  const review = raw.metadata?.inventoryNeedsReview || raw.metadata?.capturedPaymentNeedsReview;
  const canRepeat = order.items.length > 0 && !raw.metadata?.replacement && !['CREATED', 'PENDING_PAYMENT'].includes(order.backendStatus);
  return <div className="vc-purchase vc-post">
    <header className="vc-heading vc-post-head"><Link className="vc-link" to="/vendor/orders"><FiArrowLeft aria-hidden="true" /> My orders</Link>
      <div className="vc-post-row"><h1>Order {order.orderNumber}</h1><span className="vc-purchase-tag">{purchaseState(order)}</span></div>
      {order.createdAt && <p>Placed {purchaseDate(order.createdAt)}</p>}
      <div className="vc-post-actions">
        {canCheckPayment(order) && <Link className="vc-button" to={bank ? `/vendor/orders/${id}/payment` : `/vendor/order-success?orderId=${id}`}>{bank ? 'Bank transfer' : 'Check payment'}</Link>}
        {canRequestReturn(order) && <Link className="vc-outline" to={`/vendor/returns?orderId=${id}`}>Request return</Link>}
        {canRepeat && <button className="vc-outline" onClick={() => setRepeat(true)}>Buy again</button>}
        {raw.canCancel && <button className="vc-outline" onClick={() => { setCancelError(''); setCancelOpen(true); }}>Cancel order</button>}
      </div>
    </header>
    {review && <p className="vc-panel vc-post-section" role="status">We received your payment. Your order needs an inventory review before fulfilment.</p>}
    {raw.replacementForOrderId && <p className="vc-panel vc-post-section">Replacement order <Link className="vc-link" to={`/vendor/orders/${raw.replacementForOrderId}`}>View original purchase</Link></p>}
    <div className="vc-purchase-layout">
      <div className="vc-post-stack">
        <Tracking order={order} />
        <section className="vc-panel vc-post-section"><h2>Purchased products</h2><ul className="vc-purchase-products">
          {order.items.map((item, index) => <li key={item.id || index}>
            {item.image && <div className="vc-purchase-thumb"><CatalogImage src={resolveUploadUrl(item.image)} alt="" /></div>}
            <span>{item.productName}
              {(item.packSize || item.unit) && <small>{[item.packSize, item.unit].filter(Boolean).join(' · ')}</small>}
              {displayProductSku(item.sku) && <small>SKU {displayProductSku(item.sku)}</small>}
              <small>{item.quantity} × {orderMoney(item.unitPrice)}</small>
              {item.discountAmount > 0 && <small>Savings {orderMoney(item.discountAmount)}{item.bulkDiscountAmount > 0 && ` including ${orderMoney(item.bulkDiscountAmount)} in bulk savings`}</small>}
            </span><strong>{orderMoney(item.subtotal)}</strong>
            {canRepeat && item.productId && <Link className="vc-link" to={`/vendor/products/${item.productId}`}>Shop item</Link>}
          </li>)}
        </ul></section>
        {Boolean(raw.returns?.length || raw.refunds?.length) && <section className="vc-panel vc-post-section"><h2>Returns and refunds</h2>
          {raw.returns?.map(item => <div className="vc-post-row" key={item._id}><Link className="vc-link" to={`/vendor/returns/${item._id}`}>{purchaseLabel(item.reason)}</Link><span>{purchaseLabel(item.status)}</span></div>)}
          {raw.refunds?.map(item => <div className="vc-post-row" key={item._id}><span>Refund {orderMoney(item.amount)}</span><span>{item.status === 'SUCCESS' ? 'Processed' : purchaseLabel(item.status)}</span></div>)}
        </section>}
      </div>
      <div className="vc-post-stack">
        <section className="vc-panel vc-post-section"><h2>Payment summary</h2><dl className="vc-cart-totals">
          <div><dt>Method</dt><dd>{purchaseMethod(order.paymentMethod)}</dd></div>
          <div><dt>Payment status</dt><dd className="vc-purchase-payment">{purchasePayment(order)}</dd></div>
          {proof && <div><dt>Transfer proof</dt><dd>{purchaseLabel(proof.rawStatus)}</dd></div>}
          {raw.subtotal != null && <div><dt>Product subtotal after discounts</dt><dd>{orderMoney(raw.subtotal)}</dd></div>}
          {raw.discountAmount > 0 && <div><dt>Savings included</dt><dd>{orderMoney(raw.discountAmount)}</dd></div>}
          {raw.taxAmount != null && <div><dt>GST</dt><dd>{orderMoney(raw.taxAmount)}</dd></div>}
          {raw.deliveryCharge != null && <div><dt>Delivery</dt><dd>{orderMoney(raw.deliveryCharge)}</dd></div>}
          <div className="vc-cart-payable"><dt>Order total</dt><dd>{orderMoney(order.amount)}</dd></div>
        </dl>{invoice === id && <Link className="vc-link" to={`/vendor/invoices/${id}`}>View and download invoice</Link>}</section>
        <section className="vc-panel vc-post-section"><h2><FiMapPin aria-hidden="true" /> Delivery</h2>
          <p>{order.shippingAddress && order.address ? order.address : 'Delivery details are unavailable.'}</p>
          {order.shippingAddress?.phone && <p>Recipient contact {order.shippingAddress.phone}</p>}
          {order.deliveryPartner && <p>{order.deliveryPartner}</p>}
          {order.deliveryPartnerPhone && <a className="vc-link" href={`tel:${order.deliveryPartnerPhone}`}>Call delivery partner</a>}
        </section>
        <Link className="vc-outline" to={`/vendor/support?reference=${encodeURIComponent(order.orderNumber)}`}><FiHelpCircle aria-hidden="true" /> Get help with this order</Link>
      </div>
    </div>
    {repeat && <RepeatPurchase order={order} onClose={() => setRepeat(false)} />}
    {cancelOpen && order.raw?.canCancel && <CommerceDialog title="Cancel order" onClose={() => { if (!cancelling) setCancelOpen(false); }}>
      <p>Cancel order {order.orderNumber} and release the reserved stock?</p>
      {cancelError && <p role="alert">{cancelError}</p>}
      <div className="vc-post-actions"><button className="vc-outline" disabled={cancelling} onClick={() => setCancelOpen(false)}>Keep order</button>
        <button className="vc-button" disabled={cancelling} onClick={async () => {
          setCancelling(true);
          try {
            await orderService.cancelOrder(id);
            const key = pendingOrderKey(user);
            if (localStorage.getItem(key) === id) localStorage.removeItem(key);
            setCancelOpen(false);
            await loadOrder();
          }
          catch (failure) { setCancelError(getUserFacingErrorMessage(failure, 'Unable to cancel this order.')); }
          finally { setCancelling(false); }
        }}>Confirm cancellation</button></div>
    </CommerceDialog>}
  </div>;
}
