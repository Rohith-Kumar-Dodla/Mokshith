import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useOutletContext, useSearchParams } from 'react-router-dom';
import { FiGrid, FiList, FiFilter, FiShoppingCart, FiChevronRight } from 'react-icons/fi';
import CommerceDialog from '../../components/vendor/CommerceDialog';
import ProductCard from '../../components/vendor/ProductCard';
import CatalogFilters, { readCatalogFilters } from '../../components/vendor/CatalogFilters';
import { StorefrontError, StorefrontSkeleton } from '../../components/vendor/StorefrontFeedback';
import BulkAddToCartModal from '../../components/vendor/BulkAddToCartModal';
import useProducts from '../../hooks/useProducts';
import useCategories from '../../hooks/useCategories';
import useCart from '../../hooks/useCart';
import useVendorWishlist from '../../components/vendor/useVendorWishlist';
import { applyClientProductFilters } from '../../utils/productMapper';
import { getAvailableBulkTier } from '../../utils/vendorDiscovery';
import {
  clampCartQuantity,
  getCartAddErrorMessage,
  getDefaultCartQuantity,
  getProductId,
  isProductSelectable,
} from '../../utils/bulkAddToCartUtils';

const scrollPositions = new Map();

const Products = () => {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const [viewMode, setViewMode] = useState(() => sessionStorage.getItem('dailydropp:catalog-view') === 'list' ? 'list' : 'grid');
  const [showFilters, setShowFilters] = useState(false);
  const [toast, setToast] = useState(null);
  const [selectedById, setSelectedById] = useState({});
  const [quantities, setQuantities] = useState({});
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [bulkAdding, setBulkAdding] = useState(false);
  const [progressLabel, setProgressLabel] = useState('');
  const [failedAdds, setFailedAdds] = useState([]);
  const bulkAddingRef = useRef(false);
  const addLock = useRef(false);
  const saveLock = useRef(false);
  const { addToCart, actionLoading } = useCart({ autoLoad: false });
  const { addToWishlist, removeFromWishlist, wishlistItems = [], actionLoading: wishlistLoading } = useVendorWishlist();
  const saved = new Set(wishlistItems.map(item => item.productId));
  const {

    products = [], filteredProducts: catalog = [], loading, error, brands = [], pagination, refetch, page = 1,
  } = useProducts({ vendor: true, limit: 24 });
  const sharedCategories = useOutletContext()?.categoryData;
  const localCategories = useCategories({ autoLoad: !sharedCategories });
  const { categories = [] } = sharedCategories || localCategories;
  const pages = Number(pagination?.totalPages ?? pagination?.pages ?? 1);
  const canSort = pages <= 1;
  const filters = readCatalogFilters(params, canSort);
  const filteredProducts = useMemo(() => {
    const options = readCatalogFilters(params, canSort);
    const rows = options.bulk ? catalog.filter(getAvailableBulkTier) : catalog;
    return applyClientProductFilters(rows, options);
  }, [catalog, params, canSort]);
  const category = categories.find(item => item.id === filters.categoryId);
  const query = params.get('q') || '';
  const activeFilterCount = ['categoryId', 'availability', 'min', 'max', 'brand', 'sort', 'bulk'].filter(key => params.has(key)).length;

  useEffect(() => {
    if (loading || !scrollPositions.has(location.key)) return;
    const top = scrollPositions.get(location.key);
    scrollPositions.delete(location.key);
    window.scrollTo(0, top);
  }, [loading, location.key]);

  const rememberScroll = () => {
    if (scrollPositions.size >= 20) scrollPositions.delete(scrollPositions.keys().next().value);
    scrollPositions.set(location.key, window.scrollY);
  };

  const changeView = (view) => {
    setViewMode(view);
    sessionStorage.setItem('dailydropp:catalog-view', view);
  };

  function updateFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key === 'categoryId') next.delete('page');
    setParams(next, { replace: true });
  }

  function clearFilters() {
    const next = new URLSearchParams();
    if (query) next.set('q', query);
    setParams(next, { replace: true });
  }

  function changePage(target) {
    const next = new URLSearchParams(params);
    if (target > 1) next.set('page', target); else next.delete('page');
    setParams(next);
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);


  const selectedProducts = useMemo(() => Object.values(selectedById), [selectedById]);
  const selectedCount = selectedProducts.length;
  const visibleSelectableProducts = useMemo(
    () => filteredProducts.filter(isProductSelectable),
    [filteredProducts]
  );
  const allVisibleSelected =
    visibleSelectableProducts.length > 0 &&
    visibleSelectableProducts.every((product) => selectedById[getProductId(product)]);

  const showToast = (type, message, extra = null) => {
    setToast({ type, message, extra });
  };

  const toggleSelect = (product) => {
    const productId = getProductId(product);
    if (!productId || !isProductSelectable(product)) return;

    setSelectedById((prev) => {
      const next = { ...prev };
      if (next[productId]) {
        delete next[productId];
      } else {
        next[productId] = product;
      }
      return next;
    });
    setQuantities((prev) => {
      if (prev[productId]) return prev;
      return { ...prev, [productId]: getDefaultCartQuantity(product) };
    });
  };

  const handleSelectAllVisible = () => {
    setSelectedById((prev) => {
      const next = { ...prev };
      visibleSelectableProducts.forEach((product) => {
        next[getProductId(product)] = product;
      });
      return next;
    });
    setQuantities((prev) => {
      const next = { ...prev };
      visibleSelectableProducts.forEach((product) => {
        const productId = getProductId(product);
        if (next[productId] == null) {
          next[productId] = getDefaultCartQuantity(product);
        }
      });
      return next;
    });
  };

  const handleClearSelection = () => {
    setSelectedById({});
    setFailedAdds([]);
  };

  const handleQuantityChange = (product, delta) => {
    const productId = getProductId(product);
    setQuantities((prev) => ({
      ...prev,
      [productId]: clampCartQuantity(
        product,
        (prev[productId] ?? getDefaultCartQuantity(product)) + delta
      ),
    }));
  };

  const handleAddToWishlist = async (product) => {
    if (saveLock.current || wishlistLoading) return;
    saveLock.current = true;
    const productId = getProductId(product);
    try {
      if (saved.has(productId)) {
        await removeFromWishlist(productId);
        showToast('success', 'Removed from wishlist');
      } else {
        await addToWishlist(productId);
        showToast('success', product.name + ' added to wishlist');
      }
    } catch (wishlistError) {
      showToast('error', getCartAddErrorMessage(wishlistError));
    } finally {
      saveLock.current = false;
    }
  };

  const handleSingleAddToCart = async (product) => {
    if (addLock.current || bulkAddingRef.current) return;
    addLock.current = true;
    const productId = getProductId(product);
    const quantity = clampCartQuantity(
      product,
      product.selectedQuantity ?? getDefaultCartQuantity(product)
    );

    try {
      await addToCart(productId, quantity);
      showToast('success', `${product.name} added to cart`);
    } catch (addError) {
      showToast('error', getCartAddErrorMessage(addError));
    } finally {
      addLock.current = false;
    }
  };

  const openSummary = () => {
    if (selectedCount === 0 || bulkAdding) return;
    setFailedAdds([]);
    setQuantities((prev) => {
      const next = { ...prev };
      selectedProducts.forEach((product) => {
        const productId = getProductId(product);
        next[productId] = clampCartQuantity(product, next[productId] ?? getDefaultCartQuantity(product));
      });
      return next;
    });
    setSummaryOpen(true);
  };

  const closeSummary = useCallback(() => {
    if (bulkAdding) return;
    setSummaryOpen(false);
  }, [bulkAdding]);

  const handleBulkAddToCart = async () => {
    if (selectedProducts.length === 0 || bulkAddingRef.current) return;

    bulkAddingRef.current = true;
    setBulkAdding(true);
    setProgressLabel(`Adding ${selectedProducts.length} products...`);
    const successes = [];
    const failures = [];

    try {
      for (const product of selectedProducts) {
        const productId = getProductId(product);
        const quantity = clampCartQuantity(product, quantities[productId] ?? getDefaultCartQuantity(product));

        if (!isProductSelectable(product)) {
          failures.push({
            productId,
            name: product.name,
            reason: 'This product is not available.',
          });
          continue;
        }

        try {
          const result = await addToCart(productId, quantity);
          if (result === undefined) {
            failures.push({
              productId,
              name: product.name,
              reason: 'Please wait for the current request to finish.',
            });
            continue;
          }
          successes.push(productId);
        } catch (addError) {
          failures.push({
            productId,
            name: product.name,
            reason: getCartAddErrorMessage(addError),
          });
        }
      }

      if (successes.length > 0 && failures.length === 0) {
        showToast(
          'success',
          `${successes.length} product${successes.length === 1 ? '' : 's'} added to your cart.`,
          'viewCart'
        );
        setSelectedById({});
        setFailedAdds([]);
        setSummaryOpen(false);
      } else if (successes.length > 0) {
        showToast(
          'error',
          `${successes.length} product${successes.length === 1 ? '' : 's'} added successfully. ${failures.length} product${failures.length === 1 ? '' : 's'} could not be added.`
        );
        setFailedAdds(failures);
        setSelectedById((prev) => {
          const next = { ...prev };
          successes.forEach((id) => {
            delete next[id];
          });
          return next;
        });
        setSummaryOpen(false);
      } else {
        showToast('error', 'No products could be added to your cart.');
        setFailedAdds(failures);
      }
    } finally {
      bulkAddingRef.current = false;
      setBulkAdding(false);
      setProgressLabel('');
    }
  };

  const filterPanel = <CatalogFilters filters={filters} categories={categories} brands={brands}
    canSort={canSort} update={updateFilter} clear={clearFilters} />;

  return <div className="vc-flow vc-flow-tight">
    <nav aria-label="Breadcrumb" className="vc-breadcrumb"><Link to="/vendor/dashboard">Home</Link><FiChevronRight />
      <Link to="/vendor/categories">Categories</Link><FiChevronRight /><span aria-current="page">{category?.name || 'Products'}</span></nav>
    <header className="vc-section-head vc-heading"><div><h1>{category?.name || 'Browse Products'}</h1>
      <p>{query ? 'Search results for “' + query + '”' : 'Compare pack sizes, order minimums, and bulk prices.'}</p></div>
      <div className="vc-toolbar">
        <button className="vc-outline vc-mobile-filter" type="button" aria-expanded={showFilters} onClick={() => setShowFilters(true)}>
          <FiFilter aria-hidden="true" />Filters{activeFilterCount > 0 && ' (' + activeFilterCount + ')'}</button>
        <div className="vc-view-toggle" role="group" aria-label="Product layout">
          <button className="vc-outline" type="button" aria-label="Grid view" aria-pressed={viewMode === 'grid'} onClick={() => changeView('grid')}><FiGrid /></button>
          <button className="vc-outline" type="button" aria-label="Quick-order list" aria-pressed={viewMode === 'list'} onClick={() => changeView('list')}><FiList /></button>
        </div>
      </div>
    </header>
    {showFilters && <CommerceDialog title="Filters" onClose={() => setShowFilters(false)} variant="vc-filter-dialog">
      {filterPanel}<button className="vc-button vc-filter-apply" type="button" onClick={() => setShowFilters(false)}>Show products</button>
    </CommerceDialog>}
    {toast && <div className="vc-toast" role={toast.type === 'error' ? 'alert' : 'status'}><p>{toast.message}</p>
      {toast.extra === 'viewCart' && <Link className="vc-link" to="/vendor/cart">View Cart</Link>}</div>}
    {failedAdds.length > 0 && <div className="vc-panel vc-information" role="alert">
      <h2>Some products could not be added</h2><ul>{failedAdds.map(failure =>
        <li key={failure.productId}>{failure.name} — Could not be added: {failure.reason}</li>)}</ul></div>}

    <div className="vc-listing">
      <aside className="vc-desktop-filter vc-panel" aria-label="Catalog filters"><h2>Filters</h2>{filterPanel}</aside>
      <div className="vc-listing-body">
        <div className="vc-listing-info">
          <span>{loading ? 'Loading catalog…' : 'Showing ' + filteredProducts.length + ' of ' + products.length + ' products' + (pages > 1 ? ' on this page' : '')}</span>
          <div className="flex flex-wrap gap-3">
            {activeFilterCount > 0 && <button type="button" onClick={clearFilters}>Clear filters ({activeFilterCount})</button>}
            {visibleSelectableProducts.length > 0 && <button type="button" onClick={handleSelectAllVisible}>
              {allVisibleSelected ? 'All visible selected' : 'Select All'}</button>}
          </div>
        </div>
        {filters.bulk && <p className="vc-bulk-filter-label">Bulk Savings {pages > 1 && '· Matches on this catalog page. Browse other pages for more.'}</p>}
        {loading ? <StorefrontSkeleton label="Loading products" />
          : error ? <StorefrontError message={error} retry={refetch} />
          : filteredProducts.length === 0 ? <div className="vc-panel vc-status"><FiGrid size={32} aria-hidden="true" />
            <h2>No products found</h2><p>Try a different search or clear your filters.</p>
            <Link className="vc-outline" to="/vendor/products">Reset search and filters</Link></div>
          : <div className={viewMode === 'grid' ? 'vc-product-grid' : 'vc-product-list'}>
            {filteredProducts.map(product => <ProductCard key={product.id} product={product} list={viewMode === 'list'}
              selectable selected={Boolean(selectedById[getProductId(product)])} onToggleSelect={toggleSelect}
              saved={saved.has(product.id)} busy={bulkAdding || actionLoading || wishlistLoading}
              onAddToCart={handleSingleAddToCart} onAddToWishlist={handleAddToWishlist}
              linkState={{ catalogFrom: location.pathname + location.search }} onOpenProduct={rememberScroll} />)}
          </div>}
        {!loading && pages > 1 && <nav className="vc-pagination" aria-label="Catalog pages">
          <button className="vc-outline" type="button" disabled={page <= 1} onClick={() => changePage(page - 1)}>Previous</button>
          <span>Page {page} of {pages}</span>
          <button className="vc-outline" type="button" disabled={page >= pages} onClick={() => changePage(page + 1)}>Next</button>
        </nav>}
      </div>
    </div>

    {selectedCount > 0 && <div className="vc-selection">
      <p>{selectedCount} product{selectedCount === 1 ? '' : 's'} selected</p>
      <button className="vc-outline" type="button" onClick={handleClearSelection} disabled={bulkAdding}>Clear Selection</button>
      <button className="vc-button" type="button" onClick={openSummary} disabled={bulkAdding || actionLoading || wishlistLoading}>
        <FiShoppingCart aria-hidden="true" />Add Selected to Cart ({selectedCount})</button>
    </div>}
    <BulkAddToCartModal isOpen={summaryOpen} products={selectedProducts} quantities={quantities}
      onQuantityChange={handleQuantityChange} onClose={closeSummary} onConfirm={handleBulkAddToCart}
      busy={bulkAdding} progressLabel={progressLabel} />
  </div>;
};

export default Products;
