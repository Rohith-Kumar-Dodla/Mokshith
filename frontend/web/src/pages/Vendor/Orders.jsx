import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiArrowRight, FiCheckCircle, FiFileText, FiPackage, FiRotateCcw, FiSearch, FiTruck, FiXCircle } from 'react-icons/fi';
import CatalogImage from '../Home/CatalogImage';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';
import usePurchaseHistory from '../../hooks/usePurchaseHistory';
import { canCheckPayment, canRequestReturn, orderMoney, purchaseDate, purchaseMethod, purchasePayment, purchaseState } from '../../utils/postPurchase';
import Invoices from './Invoices';
import Returns from './Returns';

const filters = [['all', 'All Orders', FiPackage], ['active', 'Active Orders', FiTruck], ['delivered', 'Delivered', FiCheckCircle], ['cancelled', 'Cancelled', FiXCircle], ['returns', 'Returns', FiRotateCcw], ['invoices', 'Invoices', FiFileText]];

function PurchaseCard({ order }) {
  const to = `/vendor/orders/${order.id}`;
  const tracking = ['CONFIRMED', 'PROCESSING', 'PACKED', 'READY_TO_DISPATCH', 'SHIPPED', 'ASSIGNED',
    'ACCEPTED', 'OUT_FOR_PICKUP', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'CUSTOMER_UNAVAILABLE'].includes(order.backendStatus);
  return <article className="vc-panel vc-purchase-card">
    <div className="vc-post-row"><div><p>{purchaseDate(order.createdAt)}</p><h2><Link to={to}>{order.orderNumber}</Link></h2></div>
      <span className="vc-purchase-tag">{purchaseState(order)}</span></div>
    <ul className="vc-purchase-products">{order.items.slice(0, 3).map((item, index) => <li key={item.id || index}>
      {item.image && <div className="vc-purchase-thumb"><CatalogImage src={resolveUploadUrl(item.image)} alt="" /></div>}
      <span>{item.productName}</span><small>× {item.quantity}</small>
    </li>)}</ul>
    {order.items.length > 3 && <p>+{order.items.length - 3} more products</p>}
    <p>{order.items.reduce((total, item) => total + item.quantity, 0)} units across {order.items.length} product lines</p>
    {order.estimatedDelivery && order.estimatedDelivery !== 'Processing' && <p>Expected {order.estimatedDelivery}</p>}
    <div className="vc-post-row"><p>{purchaseMethod(order.paymentMethod)} · <span className="vc-purchase-payment">{purchasePayment(order)}</span></p><strong>{orderMoney(order.amount)}</strong></div>
    <div className="vc-post-actions">
      {canCheckPayment(order) && <Link className="vc-button" to={order.paymentMethod === 'BANK_TRANSFER' ? `/vendor/orders/${order.id}/payment` : `/vendor/order-success?orderId=${order.id}`}>Check payment</Link>}
      {tracking && <Link className="vc-outline" to={`${to}#tracking`}>Track order</Link>}
      {canRequestReturn(order) && <Link className="vc-outline" to={`/vendor/returns?orderId=${order.id}`}>Request return</Link>}
      {order.raw?.invoiceNumber && <Link className="vc-outline" to={`/vendor/invoices/${order.id}`}>View invoice</Link>}
      {order.raw?.canCancel && <Link className="vc-outline" to={to} state={{ confirmCancellation: true }}>Cancel order</Link>}
      <Link className="vc-link" to={to}>Order details <FiArrowRight aria-hidden="true" /></Link>
    </div>
  </article>;
}

export default function Orders() {
  const [params, update] = useSearchParams();
  const [draft, setDraft] = useState(params.get('q') ?? '');
  const view = filters.some(([id]) => id === params.get('view')) ? params.get('view') : 'all';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const search = params.get('q') ?? '';
  const status = params.get('status') ?? '';
  const startDate = params.get('from') || '';
  const endDate = params.get('to') || '';
  useEffect(() => setDraft(search), [search]);
  const resourceView = ['returns', 'invoices'].includes(view);
  const { orders, pages, summary, loading, error, load } = usePurchaseHistory({ view: resourceView ? 'all' : view, page, search, status, startDate, endDate, customerSummary: true });

  function change(values) {
    const next = new URLSearchParams(params);
    Object.entries(values).forEach(([key, value]) => value ? next.set(key, value) : next.delete(key));
    update(next);
  }

  return <div className="vc-purchase vc-post">
    <header className="vc-heading vc-post-head"><h1>My Orders</h1><p>Track your purchases, manage orders and access your invoices.</p></header>
    <nav className="vc-order-summary" aria-label="Order status">
      {filters.map(([key, label, Icon]) => <button type="button" key={key} aria-pressed={!status && view === key} onClick={() => change({ view: key === 'all' ? null : key, page: null, status: null })}>
        <Icon aria-hidden="true" /><span>{label}</span><strong>{summary?.[key] ?? '—'}</strong>
      </button>)}
    </nav>
    {resourceView ? (view === 'invoices' ? <Invoices embedded /> : <Returns embedded />) : <>
    <div className="vc-panel vc-post-tools">
      <form className="vc-post-search" role="search" aria-label="Order history" onSubmit={event => { event.preventDefault(); change({ q: draft.trim(), page: null }); }}>
        <input className="vc-input" aria-label="Search orders" placeholder="Order reference or product" value={draft} maxLength={200} onChange={event => setDraft(event.target.value)} />
        <button className="vc-outline" type="submit"><FiSearch aria-hidden="true" /> Search</button>
      </form>
      <details className="vc-post-dates" open={startDate || endDate ? true : undefined}>
        <summary>Filter by order date</summary>
        <div className="vc-post-actions">
          <label>From <input className="vc-input" type="date" max={endDate || undefined} value={startDate} onChange={event => change({ from: event.target.value, page: null })} /></label>
          <label>To <input className="vc-input" type="date" min={startDate || undefined} value={endDate} onChange={event => change({ to: event.target.value, page: null })} /></label>
          {(startDate || endDate) && <button className="vc-link" onClick={() => change({ from: null, to: null, page: null })}>Clear dates</button>}
        </div>
      </details>
    </div>
    {error && <p role="alert" className="vc-cart-alert">{error} <button className="vc-link" onClick={() => load()}>Try again</button></p>}
    {loading ? <div className="vc-post-grid" aria-busy="true" aria-label="Loading orders"><div className="vc-skeleton" /><div className="vc-skeleton" /></div>
      : orders.length ? <div className="vc-post-grid">{orders.map(order => <PurchaseCard key={order.id} order={order} />)}</div>
      : !error && <section className="vc-panel vc-status"><FiPackage size={28} aria-hidden="true" /><h2>No matching orders</h2>
        {search || view !== 'all' || status || startDate || endDate ? <button className="vc-link" onClick={() => change({ q: null, view: null, page: null, status: null, from: null, to: null })}>Clear filters</button> : <Link className="vc-link" to="/vendor/products">Browse products</Link>}</section>}
    {pages > 1 && <nav className="vc-post-row" aria-label="Order pages"><button className="vc-outline" disabled={page <= 1} onClick={() => change({ page: page - 1 })}>Previous</button><span>Page {page} of {pages}</span><button className="vc-outline" disabled={page >= pages} onClick={() => change({ page: page + 1 })}>Next</button></nav>}
    </>}
  </div>;
}
