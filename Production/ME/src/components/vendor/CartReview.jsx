import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiMinus, FiPlus, FiShoppingBag, FiX } from 'react-icons/fi';
import CatalogImage from '../../pages/Home/CatalogImage';

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
export const formatCartMoney = value => inr.format(Number(value) || 0);

export function cartItemIssue(item) {
  if (item.status === 'inactive' || item.availableStock < item.minimumOrderQuantity) return 'This item is unavailable.';
  if (item.quantity > item.availableStock) return `Only ${item.availableStock} available.`;
  if (item.quantity < item.minimumOrderQuantity) return `Minimum order quantity is ${item.minimumOrderQuantity}.`;
  return '';
}

export function CartLines({ cart }) {
  const lock = useRef(false);
  const [status, setStatus] = useState('');
  async function change(item, quantity) {
    if (lock.current) return;
    lock.current = true;
    setStatus('');
    try {
      if (quantity === 0) {
        await cart.removeFromCart(item.productId);
        setStatus(`${item.productName} removed.`);
      } else {
        const updated = await cart.updateQuantity(item.productId, quantity);
        const confirmed = updated?.items.find(line => line.productId === item.productId)?.quantity;
        if (confirmed != null) setStatus(`${item.productName} quantity updated to ${confirmed}.`);
      }
    } catch { /* The cart supplies the error message. */ }
    finally { lock.current = false; }
  }

  return <>
    {cart.error && <p className="vc-cart-alert" role="alert">{cart.error} <button type="button" className="vc-link" onClick={() => cart.loadCart()}>Try again</button></p>}
    <div className="sr-only" aria-live="polite">{status}</div>
    <ul className="vc-cart-lines" aria-label="Cart items">
      {cart.cartItems.map(item => {
        const issue = cartItemIssue(item);
        const product = item.product;
        return <li key={item.id} className="vc-panel vc-cart-line">
          <div className="vc-cart-image" aria-hidden="true"><CatalogImage src={item.productImage} alt="" /></div>
          <div className="vc-cart-description">
            <h3>{item.status === 'inactive' ? item.productName : <Link to={'/vendor/products/' + item.productId}>{item.productName}</Link>}</h3>
            {item.status !== 'inactive' && <><p>{[product?.packSize || product?.unit, `MOQ ${item.minimumOrderQuantity}`].filter(Boolean).join(' · ')}</p>
              <p>{formatCartMoney(item.bulkPrice)} per {product?.unit || 'unit'}</p></>}
            {item.bulkDiscountAmount > 0 && <span className="vc-bulk-note">Bulk savings {formatCartMoney(item.bulkDiscountAmount)}</span>}
            {item.specialDiscountAmount > 0 && <span className="vc-bulk-note">Offer savings {formatCartMoney(item.specialDiscountAmount)}</span>}
            {!issue && item.nextBulkPrice && <p>{item.nextBulkPrice.quantity}+ at {formatCartMoney(item.nextBulkPrice.unitPrice)} per {product?.unit || 'unit'}</p>}
            {issue && <p className="vc-cart-alert">{issue}</p>}
          </div>
          <strong className="vc-cart-line-total">{item.status === 'inactive' ? '—' : formatCartMoney(item.subtotal)}</strong>
          <div className="vc-cart-line-actions">
            <div className="vc-stepper" role="group" aria-label={'Quantity for ' + item.productName}>
              <button type="button" aria-label={`Decrease ${item.productName} quantity`} disabled={cart.actionLoading || item.status === 'inactive' || item.availableStock < item.minimumOrderQuantity || item.quantity <= item.minimumOrderQuantity}
                onClick={() => change(item, Math.min(item.availableStock, item.quantity - 1))}><FiMinus aria-hidden="true" /></button>
              <span>{item.quantity}</span>
              <button type="button" aria-label={`Increase ${item.productName} quantity`} disabled={cart.actionLoading || item.status === 'inactive' || item.availableStock < item.minimumOrderQuantity || item.quantity >= item.availableStock}
                onClick={() => change(item, Math.max(item.minimumOrderQuantity, item.quantity + 1))}><FiPlus aria-hidden="true" /></button>
            </div>
            <button className="vc-link" type="button" aria-label={'Remove ' + item.productName} onClick={() => change(item, 0)} disabled={cart.actionLoading}>Remove</button>
          </div>
        </li>;
      })}
    </ul>
  </>;
}

export function CartTotals({ cart, checkout = false }) {
  const showOriginal = cart.originalSubtotal > cart.subtotal;
  return <dl className="vc-cart-totals">
    {showOriginal && <div><dt>Product subtotal</dt><dd>{formatCartMoney(cart.originalSubtotal)}</dd></div>}
    {cart.specialDiscount > 0 && <div><dt>Special offer savings</dt><dd>−{formatCartMoney(cart.specialDiscount)}</dd></div>}
    {cart.bulkDiscount > 0 && <div><dt>Bulk savings</dt><dd>−{formatCartMoney(cart.bulkDiscount)}</dd></div>}
    <div><dt>{showOriginal ? 'Subtotal after discounts' : 'Subtotal'}</dt><dd>{formatCartMoney(cart.subtotal)}</dd></div>
    <div><dt>GST</dt><dd>{formatCartMoney(cart.tax)}</dd></div>
    {cart.cart?.pricing?.delivery != null && <div><dt>Delivery</dt><dd>{formatCartMoney(cart.cart.pricing.delivery)}</dd></div>}
    <div className="vc-cart-payable"><dt>{checkout ? 'Order total' : 'Estimated total'}</dt><dd>{formatCartMoney(cart.grandTotal)}</dd></div>
  </dl>;
}

export function CartState({ cart }) {
  if (cart.loading) return <div aria-label="Loading cart" aria-busy="true" className="vc-skeleton vc-cart-skeleton" />;
  if (cart.error) return <div className="vc-panel vc-status" role="alert"><p>{cart.error}</p><button className="vc-outline" onClick={() => cart.loadCart()}>Try again</button></div>;
  return <div className="vc-panel vc-status vc-cart-empty"><FiShoppingBag size={32} aria-hidden="true" />
    <h2>Your cart is empty</h2><p>Find everyday essentials for your next order.</p>
    <Link className="vc-button" to="/vendor/products">Continue shopping</Link><Link className="vc-link" to="/vendor/categories">Browse categories</Link>
  </div>;
}

export function QuickCart({ cart, onClose, added }) {
  const blocked = cart.cartItems.some(cartItemIssue) || cart.actionLoading || cart.loading;
  const closeButton = useRef(null);
  const manual = useRef(!added);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const previous = document.activeElement;
    if (manual.current) closeButton.current?.focus();
    const escape = event => { if (event.key === 'Escape') close.current(); };
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('keydown', escape);
      if (manual.current && previous?.isConnected) previous.focus();
    };
  }, []);
  return <aside role="dialog" aria-label="Shopping cart" aria-modal="false" className="vc-mini-cart">
    <header className="vc-dialog-heading"><h2>Shopping cart</h2><button type="button" ref={closeButton} className="vc-icon" aria-label="Close shopping cart" onClick={onClose}><FiX /></button></header>
    {added && <p className="vc-mini-confirm" role="status">Item added to your cart.</p>}
    <p className="vc-cart-count">{cart.itemCount} {cart.itemCount === 1 ? 'product' : 'products'}</p>
    <div className="vc-quick-cart-items">{cart.cartItems.length ? <CartLines cart={cart} /> : <CartState cart={cart} />}</div>
    {cart.cartItems.length > 0 && <div className="vc-quick-cart-footer">
      <div><span>Subtotal after discounts</span><strong>{formatCartMoney(cart.subtotal)}</strong></div>
      <Link className="vc-outline" to="/vendor/cart" onClick={onClose}>View cart</Link>
      {!blocked && <Link className="vc-button" to="/vendor/checkout" onClick={onClose}>Proceed to checkout <FiArrowRight aria-hidden="true" /></Link>}
      <button className="vc-link" type="button" onClick={onClose}>Continue Shopping</button>
    </div>}
  </aside>;
}
