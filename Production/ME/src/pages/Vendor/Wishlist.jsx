import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronRight, FiHeart } from 'react-icons/fi';
import ProductCard from '../Home/StorefrontProductCard';
import useVendorWishlist from '../../components/vendor/useVendorWishlist';
import { StorefrontError, StorefrontSkeleton } from '../../components/vendor/StorefrontFeedback';
import useVendorCart from '../../hooks/useVendorCart';
import productService from '../../services/productService';
import wishlistService from '../../services/wishlistService';
import { mapBackendProduct } from '../../utils/productMapper';
import { unwrapApiData } from '../../utils/apiResponse';
import '../Home/home.css';
import './shopping.css';

export default function Wishlist() {
  const { loading, error, wishlistItems, loadWishlist, removeFromWishlist, addToWishlist, actionLoading } = useVendorWishlist();
  const cart = useVendorCart();
  const commerce = { savedIds: new Set(wishlistItems.map(item => item.productId)), cartBusy: cart.actionLoading, wishlistBusy: actionLoading,
    addToCart: cart.addToCart, addToWishlist, removeFromWishlist };
  const [page, setPage] = useState(1);
  const [listing, setListing] = useState(null);
  const [resolved, setResolved] = useState(null);
  const [revision, setRevision] = useState(0);
  const [listRevision, setListRevision] = useState(0);
  const [removeError, setRemoveError] = useState('');
  const membership = wishlistItems.map(item => item.productId).join('|');
  const pageKey = JSON.stringify([page, membership]);
  const currentList = listing?.key === pageKey ? listing : null;
  const pages = Math.max(1, currentList?.pagination?.totalPages || 1);
  const visible = currentList?.items || [];
  const visibleKey = visible.map(({ productId }) => productId).join('|');
  const entries = resolved?.key === visibleKey ? resolved.entries : null;

  useEffect(() => {
    if (loading) return;
    let active = true;
    wishlistService.getWishlist({ page, limit: 10 }).then(response => {
      if (!active) return;
      const { items = [], pagination } = unwrapApiData(response) || {};
      const last = Math.max(1, pagination?.totalPages || 1);
      if (page > last) return setPage(last);
      const rows = items.map(item => ({ productId: typeof item.productId === 'string' ? item.productId : item.productId?._id })).filter(item => item.productId);
      setListing({ key: pageKey, items: rows, pagination });
    }).catch(() => { if (active) setListing({ key: pageKey, error: 'Could not load saved products.' }); });
    return () => { active = false; };
  }, [page, pageKey, listRevision, loading]);

  useEffect(() => {
    if (!visibleKey) return undefined;
    let current = true;
    const ids = visibleKey.split('|');
    Promise.all(ids.map(async (id) => {
      try {
        const product = mapBackendProduct(unwrapApiData(await productService.getProductById(id)));
        return { id, product };
      } catch (loadError) {
        return { id, failed: ![403, 404].includes(loadError.response?.status) };
      }
    })).then(items => { if (current) setResolved({ key: visibleKey, entries: items }); });
    return () => { current = false; };
  }, [visibleKey, revision]);

  async function removeUnavailable(id) {
    setRemoveError('');
    try { await removeFromWishlist(id); }
    catch (removeFailure) { setRemoveError(removeFailure.message || 'Could not remove this item.'); }
  }

  return <div className="dd-home vc-flow vc-flow-tight vd-shopping">
    <nav className="vc-breadcrumb" aria-label="Breadcrumb"><Link to="/vendor/dashboard">Home</Link><FiChevronRight /><span aria-current="page">My Wishlist</span></nav>
    <header className="vc-section-head vc-heading"><div><h1>My Wishlist</h1>
      <p>Your saved products, ready whenever you are.</p></div>
      {wishlistItems?.length > 0 && <Link className="vc-outline" to="/vendor/products">Continue shopping</Link>}</header>
    {error && <StorefrontError message={error} retry={loadWishlist} />}
    {currentList?.error && <StorefrontError message={currentList.error} retry={() => setListRevision(value => value + 1)} />}
    {removeError && <StorefrontError message={removeError} />}
    {loading || !currentList || (visible.length > 0 && !entries) ? <StorefrontSkeleton label="Loading saved products" />
      : entries?.length > 0 && visible.length > 0 ? <div className="dd-product-grid vd-product-grid">{entries.map(({ id, product, failed }) => product ? <ProductCard
        key={id} product={product} commerce={commerce} directLink vendorPricing brandName={product.brand} />
        : <div className="vc-panel vc-status" key={id}>
          <h2>{failed ? 'Could not load this product' : 'Product unavailable'}</h2>
          {failed && <button type="button" className="vc-outline" onClick={() => { setResolved(null); setRevision(value => value + 1); }}>Try again</button>}
          <button type="button" className="vc-link" disabled={actionLoading} onClick={() => removeUnavailable(id)}>Remove saved item</button>
        </div>)}</div>
      : !error && !currentList?.error && <div className="vc-panel vc-status"><FiHeart size={32} aria-hidden="true" /><h2>Your wishlist is waiting.</h2>
        <p>Save products you like and find them here whenever you're ready.</p><Link className="vc-button" to="/vendor/products">Explore Products</Link></div>}
    {pages > 1 && <nav className="vc-pagination" aria-label="Saved product pages">
      <button className="vc-outline" type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page} of {pages}</span>
      <button className="vc-outline" type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
    </nav>}
  </div>;
}
