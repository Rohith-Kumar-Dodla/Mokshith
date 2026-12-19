import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { FiArrowLeft, FiHelpCircle, FiMapPin, FiTruck } from 'react-icons/fi';
import { useOrderDetails } from '../../hooks/useOrders';
import { useBankTransferProof } from '../../hooks/useBankTransfer';
import { canCheckPayment, canRequestReturn, orderMoney, purchaseDate, purchaseLabel, purchaseMethod, purchasePayment, purchaseState } from '../../utils/postPurchase';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';
import CatalogImage from '../Home/CatalogImage';
import invoiceService from '../../services/invoiceService';
import { unwrapApiData } from '../../utils/apiResponse';
import RepeatPurchase from '../../components/vendor/RepeatPurchase';

function Tracking({ order }) {
  const rawHistory = order.raw?.statusHistory ?? [];
  const history = rawHistory.filter(event => event.status && event.changedAt)
    .sort((first, second) => new Date(second.changedAt) - new Date(first.changedAt));
  const shipment = order.raw?.shipmentId;
  return <section className="vc-panel vc-post-section" id="tracking" aria-labelledby="track-title">
    <h2 id="track-title"><FiTruck aria-hidden="true" /> Tracking</h2>
    <p>Current status <strong className="vc-purchase-tag">{purchaseState(order)}</strong></p>
    {shipment?.trackingNumber && <p>Tracking number <strong>{shipment.trackingNumber}</strong></p>}
    {shipment?.estimatedDelivery && !['DELIVERED', 'COMPLETED', 'CANCELLED'].includes(order.backendStatus) && <p>Estimated delivery {purchaseDate(shipment.estimatedDelivery)}</p>}
    {!history.length && <p>Tracking milestones will appear as fulfilment updates are recorded.</p>}
    <ol className="vc-post-timeline">
      {history.map((event, index) => <li key={event._id || index}><strong>{purchaseLabel(event.status)}</strong><time dateTime={event.changedAt}>{purchaseDate(event.changedAt)}</time></li>)}
      {order.createdAt && <li><strong>Order placed</strong><time dateTime={order.createdAt}>{purchaseDate(order.createdAt)}</time></li>}
    </ol>
  </section>;
}

export default function OrderDetails() {
  const { id } = useParams();
  const { hash } = useLocation();
  const { order, loading, error, loadOrder } = useOrderDetails(id);
  const bank = order?.paymentMethod === 'BANK_TRANSFER';
  const { proof } = useBankTransferProof(bank ? id : null);
  const [invoice, setInvoice] = useState(null);
  const [repeat, setRepeat] = useState(false);
  const canFetchInvoice = order?.paymentStatus === 'paid' || (order?.paymentMethod === 'COD' && !['cancelled', 'returned'].includes(order.status));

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
              <small>{item.quantity} × {orderMoney(item.unitPrice)}</small>
              {item.discountAmount > 0 && <small>Savings {orderMoney(item.discountAmount)}{item.bulkDiscountAmount > 0 && ` including ${orderMoney(item.bulkDiscountAmount)} in bulk savings`}</small>}
            </span><strong>{orderMoney(item.subtotal)}</strong>
            {canRepeat && item.productId && <Link className="vc-link" to={`/vendor/products/${item.productId}`}>Shop item</Link>}
          </li>)}
        </ul></section>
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
  </div>;
}
