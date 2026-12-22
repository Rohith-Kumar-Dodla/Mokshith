import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useOutletContext, useSearchParams } from 'react-router-dom';
import { FiGrid, FiList, FiFilter, FiChevronRight } from 'react-icons/fi';
import CommerceDialog from '../../components/vendor/CommerceDialog';
import ProductCard from '../Home/StorefrontProductCard';
import CatalogFilters from '../../components/vendor/CatalogFilters';
import { StorefrontError, StorefrontSkeleton } from '../../components/vendor/StorefrontFeedback';
import useVendorCatalog from '../../hooks/useVendorCatalog';
import useCategories from '../../hooks/useCategories';
import useVendorCart from '../../hooks/useVendorCart';
import useVendorWishlist from '../../components/vendor/useVendorWishlist';
import { getAvailableBulkTier } from '../../utils/vendorDiscovery';
import '../Home/home.css';
import './shopping.css';

const scrollPositions = new Map();

export default function Products() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const [viewMode, setViewMode] = useState(() => sessionStorage.getItem('dailydropp:catalog-view') === 'list' ? 'list' : 'grid');
  const [showFilters, setShowFilters] = useState(false);
  const queryKey = new URLSearchParams(params);
  for (const key of ['page', 'min', 'max', 'availability', 'maxMoq']) queryKey.delete(key);
  const { products = [], facets = {}, loading, error, total, hasMore, loadMore, retry } = useVendorCatalog(queryKey.toString());
  const sharedCategories = useOutletContext()?.categoryData;
  const localCategories = useCategories({ autoLoad: !sharedCategories });
  const { categories = [] } = sharedCategories || localCategories;
  const category = categories.find(item => item.id === params.get('categoryId'));
  const supplier = facets.suppliers?.find(item => item._id === params.get('supplierId'));
  const query = params.get('q') || '';
  const [searchText, setSearchText] = useState(query);
  const searchTimer = useRef(null);
  const cart = useVendorCart();
  const wishlist = useVendorWishlist();
  const activeFilters = [...params].filter(([key]) => ['categoryId', 'brand', 'bulk', 'offers', 'supplierId'].includes(key));
  const activeFilterCount = activeFilters.length;

  useEffect(() => { setSearchText(query); return () => clearTimeout(searchTimer.current); }, [query]);
  useEffect(() => {
    if (loading || !scrollPositions.has(location.key)) return;
    window.scrollTo(0, scrollPositions.get(location.key));
    scrollPositions.delete(location.key);
  }, [loading, location.key]);
  function rememberScroll() {
    if (scrollPositions.size >= 20) scrollPositions.delete(scrollPositions.keys().next().value);
    scrollPositions.set(location.key, window.scrollY);
  }
  function changeView(view) {
    setViewMode(view);
    sessionStorage.setItem('dailydropp:catalog-view', view);
  }
  function changeSearch(value) {
    setSearchText(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setParams(previous => {
        const next = new URLSearchParams(previous);
        if (value.trim()) next.set('q', value.trim()); else next.delete('q');
        next.delete('page');
        return next;
      }, { replace: true });
    }, 300);
  }
  function updateFilter(key, value) {
    const next = new URLSearchParams(queryKey);
    next.delete(key);
    if (Array.isArray(value)) value.forEach(item => next.append(key, item));
    else if (value) next.set(key, value);
    setParams(next, { replace: true });
  }
  function clearFilters() {
    const next = new URLSearchParams();
    if (query) next.set('q', query);
    if (params.get('sort')) next.set('sort', params.get('sort'));
    setParams(next, { replace: true });
  }
  const filterPanel = <CatalogFilters params={params} categories={categories} facets={facets} update={updateFilter} clear={clearFilters} />;
  const commerce = {
    savedIds: new Set((wishlist.wishlistItems || []).map(item => item.productId)),
    cartBusy: cart.actionLoading, wishlistBusy: wishlist.actionLoading,
    addToCart: cart.addToCart, addToWishlist: wishlist.addToWishlist, removeFromWishlist: wishlist.removeFromWishlist,
  };
  return <div className="dd-home vc-flow vc-flow-tight vd-shopping vd-listing-page">
    <nav aria-label="Breadcrumb" className="vc-breadcrumb"><Link to="/vendor/dashboard">Home</Link><FiChevronRight />
      {category && <><Link to="/vendor/categories">Categories</Link><FiChevronRight /></>}<span aria-current="page">{category?.name || 'All Products'}</span></nav>
    <header className="vc-section-head vc-heading"><div><h1>{category?.name || supplier?.companyName || 'Browse Products'}</h1>
      <p>{query ? 'Search results for “' + query + '”' : category?.description || 'Compare pack sizes, order minimums, and bulk prices.'}</p></div>
      <div className="vc-toolbar">
        <button className="vc-outline vc-mobile-filter" type="button" aria-expanded={showFilters} onClick={() => setShowFilters(true)}><FiFilter aria-hidden="true" />Filters{activeFilterCount > 0 && ' (' + activeFilterCount + ')'}</button>
        <div className="vc-view-toggle" role="group" aria-label="Product layout">
          <button className="vc-outline" type="button" aria-label="Grid view" aria-pressed={viewMode === 'grid'} onClick={() => changeView('grid')}><FiGrid /></button>
          <button className="vc-outline" type="button" aria-label="Quick-order list" aria-pressed={viewMode === 'list'} onClick={() => changeView('list')}><FiList /></button>
        </div>
      </div>
    </header>
    <div className="vd-catalog-tools">
      <input className="vc-input" type="search" aria-label="Search products" placeholder="Search products by name, brand or category..." value={searchText} onChange={event => changeSearch(event.target.value)} />
      <label>Sort by <select className="vc-input" value={params.get('sort') || ''} onChange={event => updateFilter('sort', event.target.value)}>
        <option value="">Recommended</option><option value="newest">Newest Arrivals</option><option value="price_low">Price: Low to High</option><option value="price_high">Price: High to Low</option>
      </select></label>
    </div>
    {!!activeFilters.length && <div className="vd-filter-chips">{activeFilters.map(([key, value], index) => <button type="button" className="vc-outline" key={key + index}
      onClick={() => updateFilter(key, key === 'brand' ? params.getAll(key).filter(item => item !== value) : '')}>
      {key === 'categoryId' ? category?.name || 'Category' : key === 'supplierId' ? supplier?.companyName || 'Supplier products' : key === 'bulk' ? 'Bulk Savings' : key === 'offers' ? 'Active offers' : value} ×
    </button>)}<button className="vc-link" onClick={clearFilters}>Clear All</button></div>}
    {showFilters && <CommerceDialog title="Filters" onClose={() => setShowFilters(false)} variant="vc-filter-dialog">{filterPanel}<button className="vc-button vc-filter-apply" type="button" onClick={() => setShowFilters(false)}>Show products</button></CommerceDialog>}
    <div className="vc-listing">
      <aside className="vc-desktop-filter vc-panel" aria-label="Catalog filters"><h2>Filters</h2>{filterPanel}</aside>
      <div className="vc-listing-body">
        <div className="vc-listing-info"><span>{loading && !products.length ? 'Loading catalogue…' : 'Showing ' + products.length + (total != null ? ' of ' + total : '') + ' products'}</span></div>
        {params.get('bulk') === '1' && <p className="vc-bulk-filter-label">Bulk Savings</p>}
        {loading && !products.length ? <StorefrontSkeleton label="Loading products" count={12} />
          : !products.length && !error ? <div className="vc-panel vc-status"><FiGrid size={32} aria-hidden="true" /><h2>No products found</h2><p>Try a different search or clear your filters.</p><Link className="vc-outline" to="/vendor/products">Reset search and filters</Link></div>
          : <div className={viewMode === 'grid' ? 'dd-product-grid vd-product-grid' : 'vd-product-list'}>
            {products.map(product => <ProductCard key={product.id} product={product} commerce={commerce} directLink vendorPricing brandName={product.brand} list={viewMode === 'list'}
              bulkTier={params.get('bulk') === '1' ? getAvailableBulkTier(product) : undefined} linkState={{ catalogFrom: location.pathname + location.search }} onOpenProduct={rememberScroll} />)}
          </div>}
        {error && <StorefrontError message={error} retry={retry} />}
        {!error && (hasMore || (loading && products.length > 0)) && <div className="vd-load-more"><button type="button" className="dd-button dd-button-primary" disabled={loading} onClick={loadMore}>{loading ? 'Loading products…' : 'Show More Products'}</button></div>}
        {!loading && !hasMore && products.length > 0 && <p className="vd-end">All matching products loaded.</p>}
      </div>
    </div>
  </div>;
}
