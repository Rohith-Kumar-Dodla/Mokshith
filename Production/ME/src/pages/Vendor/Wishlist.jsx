import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronRight, FiHeart } from 'react-icons/fi';
import ProductCard from '../../components/vendor/ProductCard';
import useVendorWishlist from '../../components/vendor/useVendorWishlist';
import { StorefrontError, StorefrontNotice, StorefrontSkeleton, useStorefrontActions } from '../../components/vendor/StorefrontFeedback';
import productService from '../../services/productService';
import { mapBackendProduct } from '../../utils/productMapper';
import { unwrapApiData } from '../../utils/apiResponse';

const PAGE_SIZE = 12;

export default function Wishlist() {
  const { loading, error, wishlistItems, loadWishlist, removeFromWishlist, actionLoading } = useVendorWishlist();
  const actions = useStorefrontActions();
  const [requestedPage, setPage] = useState(1);
  const [resolved, setResolved] = useState(null);
  const [revision, setRevision] = useState(0);
  const [removeError, setRemoveError] = useState('');
  const pages = Math.max(1, Math.ceil((wishlistItems?.length || 0) / PAGE_SIZE));
  const page = Math.min(requestedPage, pages);
  const visible = useMemo(() => (wishlistItems || []).slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [wishlistItems, page]);
  const visibleKey = visible.map(({ productId }) => productId).join('|');
  const entries = resolved?.key === visibleKey ? resolved.entries : null;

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

  return <div className="vc-flow vc-flow-tight">
    <nav className="vc-breadcrumb" aria-label="Breadcrumb"><Link to="/vendor/dashboard">Home</Link><FiChevronRight /><span aria-current="page">Saved products</span></nav>
    <header className="vc-section-head vc-heading"><div><h1>Saved products</h1>
      <p>{wishlistItems?.length > 0 ? wishlistItems.length + ' saved for your next order' : 'Keep your regular purchases in one place.'}</p></div>
      {wishlistItems?.length > 0 && <Link className="vc-outline" to="/vendor/products">Continue shopping</Link>}</header>
    {error && <StorefrontError message={error} retry={loadWishlist} />}
    {removeError && <StorefrontError message={removeError} />}
    {loading || (visible.length > 0 && !entries) ? <StorefrontSkeleton label="Loading saved products" />
      : entries?.length > 0 && visible.length > 0 ? <div className="vc-product-grid">{entries.map(({ id, product, failed }) => product ? <ProductCard
        key={id} product={product} saved busy={actions.busy} onAddToCart={actions.purchase} onAddToWishlist={actions.toggleSaved} />
        : <div className="vc-panel vc-status" key={id}>
          <h2>{failed ? 'Could not load this product' : 'Product unavailable'}</h2>
          {failed && <button type="button" className="vc-outline" onClick={() => { setResolved(null); setRevision(value => value + 1); }}>Try again</button>}
          <button type="button" className="vc-link" disabled={actionLoading} onClick={() => removeUnavailable(id)}>Remove saved item</button>
        </div>)}</div>
      : !error && <div className="vc-panel vc-status"><FiHeart size={32} aria-hidden="true" /><h2>Your wishlist is empty</h2>
        <p>Use the heart on a product to keep it here for later.</p><Link className="vc-button" to="/vendor/products">Browse Products</Link></div>}
    {pages > 1 && <nav className="vc-pagination" aria-label="Saved product pages">
      <button className="vc-outline" type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page} of {pages}</span>
      <button className="vc-outline" type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
    </nav>}
    <StorefrontNotice notice={actions.notice} />
  </div>;
}
