import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import useVendorCart from '../../hooks/useVendorCart';
import useVendorWishlist from './useVendorWishlist';
import { clampCartQuantity, getProductId } from '../../utils/bulkAddToCartUtils';

export function useStorefrontActions() {
  const { addToCart } = useVendorCart();
  const { wishlistItems = [], addToWishlist, removeFromWishlist, actionLoading } = useVendorWishlist();
  const [notice, setNotice] = useState(null);
  const [adding, setAdding] = useState(false);
  const cartLock = useRef(false);
  const saveLock = useRef(false);
  const saved = new Set(wishlistItems.map(item => item.productId));

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 4500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function purchase(product) {
    if (cartLock.current) return;
    cartLock.current = true;
    setAdding(true);
    try {
      const id = getProductId(product);
      const result = await addToCart(id, clampCartQuantity(product, product.selectedQuantity));
      if (!result) return null;
      const confirmed = result?.items?.find(item => item.productId === id)?.quantity;
      setNotice({ text: product.name + ' added to cart' + (confirmed == null ? '' : ` · ${confirmed} in cart`), cart: true });
      return result;
    } catch (error) {
      setNotice({ text: error.message || 'Could not add this product.', error: true });
      return null;
    } finally {
      cartLock.current = false;
      setAdding(false);
    }
  }

  async function toggleSaved(product) {
    if (saveLock.current || actionLoading) return false;
    saveLock.current = true;
    const id = getProductId(product);
    const isSaved = saved.has(id);
    try {
      await (isSaved ? removeFromWishlist(id) : addToWishlist(id));
      setNotice({ text: isSaved ? 'Removed from wishlist' : product.name + ' added to wishlist' });
      return true;
    } catch (error) {
      setNotice({ text: error.message || 'Could not update saved products.', error: true });
      return false;
    } finally {
      saveLock.current = false;
    }
  }

  return { notice, busy: adding || actionLoading, saved, purchase, toggleSaved };
}

export function StorefrontNotice({ notice }) {
  return notice && <div className="vc-toast" role={notice.error ? 'alert' : 'status'}>
    <p>{notice.text}</p>{notice.cart && <Link className="vc-link" to="/vendor/cart">View Cart</Link>}
  </div>;
}

export function StorefrontSkeleton({ label, count = 4, categories = false }) {
  return <div className={categories ? 'vc-category-grid' : 'vc-product-grid'} role="status" aria-label={label} aria-busy="true">
    {Array.from({ length: count }, (_, index) => <div className="vc-skeleton" key={index} aria-hidden="true" />)}
  </div>;
}

export function StorefrontError({ title, message, retry }) {
  return <div className="vc-panel vc-status" role="alert">{title && <h2>{title}</h2>}{message && <p>{message}</p>}
    {retry && <button type="button" className="vc-outline" onClick={retry}>Try again</button>}
  </div>;
}
