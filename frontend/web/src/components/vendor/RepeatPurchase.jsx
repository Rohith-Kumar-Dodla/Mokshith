import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import CommerceDialog from './CommerceDialog';
import useVendorCart from '../../hooks/useVendorCart';
import productService from '../../services/productService';
import { unwrapApiData } from '../../utils/apiResponse';
import { mapBackendProduct } from '../../utils/productMapper';
import { getCartAddErrorMessage, getDefaultCartQuantity, getLinePricingPreview, isProductSelectable } from '../../utils/bulkAddToCartUtils';
import { orderMoney } from '../../utils/postPurchase';

export default function RepeatPurchase({ order, onClose }) {
  const cart = useVendorCart();
  const [lines, setLines] = useState(null);
  const [results, setResults] = useState(null);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  useEffect(() => {
    let current = true;
    const grouped = new Map();
    for (const item of order.items) {
      const previous = item.productId && grouped.get(item.productId);
      if (previous) previous.quantity += item.quantity;
      else grouped.set(item.productId || item.id, { ...item, name: item.productName });
    }
    Promise.all([...grouped.values()].map(async item => {
      if (!item.productId) return { ...item, issue: 'Product unavailable' };
      try {
        const product = mapBackendProduct(unwrapApiData(await productService.getProductById(item.productId)));
        if (!isProductSelectable(product)) return { ...item, issue: 'Product unavailable' };
        const minimum = getDefaultCartQuantity(product);
        if (item.quantity < minimum) return { ...item, issue: 'Current minimum is ' + minimum };
        if (Number.isFinite(Number(product.stock)) && Number(product.stock) < item.quantity) {
          return { ...item, issue: 'Insufficient stock for the original quantity' };
        }
        return { ...item, product, name: product.name };
      } catch {
        return { ...item, issue: 'Current availability could not be checked' };
      }
    })).then(preview => { if (current) setLines(preview); });
    return () => { current = false; };
  }, [order.items]);

  const preview = lines?.map(line => {
    if (line.issue) return line;
    const inCart = cart.cartItems?.find(item => String(item.productId) === String(line.productId))?.quantity ?? 0;
    const totalQuantity = line.quantity + inCart;
    if (Number.isFinite(Number(line.product.stock)) && totalQuantity > Number(line.product.stock)) {
      return { ...line, issue: 'Insufficient stock after counting items in your cart' };
    }
    return { ...line, price: getLinePricingPreview(line.product, totalQuantity).unitPrice };
  });
  const available = preview?.filter(line => !line.issue) ?? [];

  async function addAvailable() {
    if (submitting.current || results) return;
    submitting.current = true;
    setBusy(true);
    const outcomes = {};
    try {
      for (const line of available) {
        try {
          const result = await cart.addToCart(line.productId, line.quantity);
          if (!result) throw new Error('Cart is busy. Review the cart before trying again.');
          outcomes[line.productId] = 'Added to cart';
        } catch (error) {
          outcomes[line.productId] = getCartAddErrorMessage(error);
        }
      }
      setResults(outcomes);
    } finally {
      setBusy(false);
      submitting.current = false;
    }
  }

  return <CommerceDialog title="Buy again" onClose={event => {
    if (submitting.current) event?.preventDefault();
    else onClose();
  }}>
    <p>Review current prices and availability for your original quantities.</p>
    {preview ? <ul className="vc-post-lines" aria-live="polite">{preview.map(line => <li key={line.productId || line.id}>
      <div><strong>{line.name}</strong><p>Quantity {line.quantity}</p></div>
      <span>{results?.[line.productId] || line.issue || orderMoney(line.price) + ' each (estimate)'}</span>
    </li>)}</ul> : <p role="status">Checking products…</p>}
    <div className="vc-post-actions" aria-live="polite">
      {results ? <Link className="vc-button" to="/vendor/cart" onClick={onClose}>View cart</Link> :
        <button type="button" className="vc-button" disabled={!available.length || busy || cart.actionLoading} onClick={addAvailable}>{busy ? 'Adding items…' : 'Add available items'}</button>}
    </div>
  </CommerceDialog>;
}
