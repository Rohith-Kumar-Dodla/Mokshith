import { Link } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import useVendorCart from '../../hooks/useVendorCart';
import { CartLines, CartState, CartTotals, cartItemIssue } from '../../components/vendor/CartReview';

export default function Cart() {
  const cart = useVendorCart();
  const blocked = cart.cartItems.some(cartItemIssue) || cart.actionLoading || cart.loading;
  return <div className="vc-purchase">
    <header className="vc-heading vc-purchase-heading">
      <Link to="/vendor/products" className="vc-link"><FiArrowLeft aria-hidden="true" /> Continue shopping</Link>
      <h1>Shopping Cart</h1>
      {!cart.loading && !cart.error && <p>{cart.itemCount} {cart.itemCount === 1 ? 'product' : 'products'} in your cart</p>}
    </header>
    {cart.cartItems.length ? <div className="vc-purchase-layout">
      <section aria-labelledby="cart-items-heading"><h2 id="cart-items-heading" className="sr-only">Cart items</h2><CartLines cart={cart} /></section>
      <aside className="vc-panel vc-purchase-summary" aria-labelledby="cart-summary-heading">
        <h2 id="cart-summary-heading">Order summary</h2>
        <CartTotals cart={cart} />
        {blocked ? <p role="status">{cart.actionLoading || cart.loading ? 'Updating your cart…' : 'Update the unavailable quantities before checking out.'}</p>
          : <Link className="vc-button" to="/vendor/checkout">Proceed to Checkout <FiArrowRight aria-hidden="true" /></Link>}
        <p>Pricing and stock are checked when you place the order.</p>
      </aside>
    </div> : <CartState cart={cart} />}
  </div>;
}
