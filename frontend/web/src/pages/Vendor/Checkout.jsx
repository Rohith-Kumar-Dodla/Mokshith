import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiCreditCard, FiMapPin, FiShield, FiTruck } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useMaintenanceMode } from '../../context/MaintenanceContext';
import { CartLines, CartState, CartTotals, cartItemIssue, formatCartMoney } from '../../components/vendor/CartReview';
import useVendorCart from '../../hooks/useVendorCart';
import useCheckout from '../../hooks/useCheckout';
import useCredit from '../../hooks/useCredit';
import { vendorProfileToCheckoutForm } from '../../utils/vendorAddress';
import { cartOrderKey, pendingOrderKey } from '../../utils/vendorCheckout';

export default function Checkout() {
  const { user } = useAuth();
  const { publicConfig } = useMaintenanceMode();
  const cart = useVendorCart();
  const { credit } = useCredit({ autoLoad: publicConfig?.creditSystem === true });
  const [selected, setSelected] = useState('');
  const [addressId, setAddressId] = useState('');
  const [message, setMessage] = useState('');
  const [checking, setChecking] = useState(false);
  const lock = useRef(false);
  const storageKey = pendingOrderKey(user);
  const pending = localStorage.getItem(storageKey);
  const { placeOrder, submitting, error, setError } = useCheckout({
    onSuccess: cart.loadCart,
    rememberOrder: id => id ? localStorage.setItem(storageKey, id) : localStorage.removeItem(storageKey),
  });
  const registered = vendorProfileToCheckoutForm(user || {});
  const saved = (user?.addresses || []).filter(item => item._id && item.addressLine);
  const selectedAddress = saved.find(item => String(item._id) === addressId);
  const address = selectedAddress ? { ...registered, contactPerson: selectedAddress.name, phone: selectedAddress.phone,
    deliveryAddress: selectedAddress.addressLine, city: selectedAddress.city, state: selectedAddress.state, pincode: selectedAddress.pincode } : registered;
  const validAddress = address.deliveryAddress.trim().length >= 5 && address.city.trim().length >= 2 && address.state.trim().length >= 2
    && /^\d{6}$/.test(address.pincode) && /^(?:\+?91[ -]?)?\d{10}$/.test(address.phone.replace(/\s/g, ''));
  const codOff = publicConfig?.enableCOD === false || publicConfig?.featureFlags?.cod === false;
  const onlineOff = !/^rzp_(test|live)_/.test(import.meta.env.VITE_RAZORPAY_KEY_ID || '');
  const methods = [
    { id: 'razorpay', label: 'Online payment', icon: FiCreditCard, disabled: onlineOff, description: onlineOff ? 'Online payment is unavailable.' : 'Pay through Razorpay using an enabled payment method.' },
    { id: 'cod', label: 'Cash on delivery', icon: FiTruck, disabled: codOff, description: codOff ? 'Cash on delivery is currently unavailable.' : `${formatCartMoney(cart.grandTotal)} payable on delivery.` },
  ];
  if (publicConfig?.creditSystem === true && credit?.status !== 'BLOCKED' && credit?.availableCredit > 0) {
    if (credit.availableCredit >= cart.grandTotal) methods.push({ id: 'credit', label: 'Credit line', icon: FiCreditCard, description: `${formatCartMoney(credit.availableCredit)} available.` });
    else if (!onlineOff) methods.push({ id: 'hybrid', label: 'Credit and online payment', icon: FiCreditCard, description: `${formatCartMoney(credit.availableCredit)} credit, then pay ${formatCartMoney(cart.grandTotal - credit.availableCredit)} online.` });
  }
  if (publicConfig?.featureFlags?.bankTransfer === true) methods.push({ id: 'bank_transfer', label: 'Bank transfer', icon: FiCreditCard, description: 'Submit proof of transfer after placing your order.' });

  async function submit(event) {
    event.preventDefault();
    if (lock.current || pending || cart.actionLoading || !validAddress || !methods.some(method => method.id === selected && !method.disabled)) return;
    lock.current = true;
    setChecking(true);
    setError(null);
    setMessage('');
    try {
      const originalKey = await cartOrderKey(cart);
      const updated = await cart.loadCart();
      if (!updated?.items?.length || updated.items.some(cartItemIssue)) {
        setMessage('Some items could not be validated. Review your cart and try again.');
        return;
      }
      const amount = updated.pricing?.grandTotal ?? cart.grandTotal;
      const key = await cartOrderKey({ cart: updated, cartItems: updated.items, grandTotal: amount });
      if (key !== originalKey) {
        setMessage('Your cart changed. Review the updated summary before confirming again.');
        return;
      }
      await placeOrder({ formData: { ...address, addressId: selectedAddress?._id, useRegisteredAddress: true }, paymentMethodId: selected, orderTotal: amount, idempotencyKey: key });
    } catch (failure) {
      if (failure.code === 'CHECKOUT_TOTAL_CHANGED') await cart.loadCart();
      setMessage(failure.message || 'Unable to complete your order.');
    } finally { setChecking(false); lock.current = false; }
  }

  const busy = checking || submitting;
  const showPending = pending && !busy;
  const action = selected === 'razorpay' ? `Pay ${formatCartMoney(cart.grandTotal)}`
    : selected === 'hybrid' ? `Pay ${formatCartMoney(cart.grandTotal - (credit?.availableCredit || 0))} online` : 'Place order';
  return <div className="vc-purchase">
    <header className="vc-heading vc-purchase-heading"><Link to="/vendor/cart" className="vc-link"><FiArrowLeft aria-hidden="true" /> Back to cart</Link>
      <h1>Order Checkout</h1><p>Review delivery and payment before confirming your order.</p>
      <ol className="vc-checkout-progress" aria-label="Checkout progress"><li>Cart</li><li aria-current="step">Delivery &amp; payment</li><li>Confirmation</li></ol>
    </header>
    {showPending && <div className="vc-panel vc-status"><h2>An order is awaiting payment</h2><p>Check its status or complete payment before placing another order.</p><Link className="vc-button" to={`/vendor/order-success?orderId=${encodeURIComponent(pending)}`}>Open pending order</Link></div>}
    {!showPending && (cart.cartItems.length === 0 ? <CartState cart={cart} /> : <form onSubmit={submit} className="vc-purchase-layout">
      <div className="vc-checkout-main">
        <section className="vc-panel vc-checkout-block" aria-labelledby="checkout-address"><h2 id="checkout-address"><FiMapPin aria-hidden="true" /> Delivery address</h2>
          {!!saved.length && <label>Saved delivery address <select className="vc-input" disabled={busy} value={addressId} onChange={event => setAddressId(event.target.value)}>
            <option value="">Registered business address</option>{saved.map(item => <option key={item._id} value={item._id}>{item.name} · {item.addressLine}, {item.city}</option>)}
          </select></label>}
          <div className="vc-checkout-address"><strong>{selectedAddress?.name || address.businessName || address.contactPerson || 'Registered business address'}</strong>
            {address.deliveryAddress && <p>{[address.deliveryAddress, address.city, address.state, address.pincode].filter(Boolean).join(', ')}</p>}
            {address.phone && <p>{address.phone}</p>}
          </div>
          {!validAddress && <p className="vc-cart-alert">Choose a valid delivery address with a PIN code and contact number to continue.</p>}
          <Link className="vc-link" to="/vendor/settings">Manage business address</Link>
        </section>
        <section className="vc-panel vc-checkout-block" aria-labelledby="checkout-products"><h2 id="checkout-products">Ordered products</h2>
          <CartLines cart={{ ...cart, actionLoading: busy || cart.actionLoading }} />
        </section>
        <fieldset className="vc-panel vc-checkout-block"><legend className="sr-only">Payment method</legend><h2><FiShield aria-hidden="true" /> Payment method</h2>
          {methods.map(method => <label key={method.id} className="vc-payment-choice">
            <input type="radio" name="payment" value={method.id} checked={selected === method.id} disabled={method.disabled || busy}
              onChange={() => { setSelected(method.id); setMessage(''); setError(null); }} />
            <method.icon aria-hidden="true" /><span><strong>{method.label}</strong><small>{method.description}</small></span>
          </label>)}
        </fieldset>
      </div>
      <aside className="vc-panel vc-purchase-summary" aria-labelledby="checkout-summary"><h2 id="checkout-summary">Order summary</h2>
        <details className="vc-checkout-review"><summary>{cart.itemCount} {cart.itemCount === 1 ? 'product' : 'products'} · Review items</summary>
          <ul>{cart.cartItems.map(item => <li key={item.id}><span>{item.productName} × {item.quantity}</span><strong>{formatCartMoney(item.subtotal)}</strong></li>)}</ul>
        </details>
        <CartTotals cart={cart} checkout />
        {(message || error) && <p className="vc-cart-alert" role="alert">{message || error}</p>}
        {cart.cartItems.some(cartItemIssue) && <Link className="vc-link" to="/vendor/cart">Resolve unavailable items in your cart</Link>}
        <button className="vc-button" type="submit" disabled={busy || cart.loading || cart.actionLoading || !validAddress || !methods.some(method => method.id === selected && !method.disabled) || cart.cartItems.some(cartItemIssue)}>{busy ? (submitting ? 'Processing your order…' : 'Checking your cart…') : action}</button>
      </aside>
    </form>)}
  </div>;
}
