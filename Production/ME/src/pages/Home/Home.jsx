import { EntryLink, StorefrontAccess, useStorefrontAccess } from './StorefrontAccess';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Package, Tag } from 'lucide-react';
import { useLocation, useSearchParams } from 'react-router-dom';
import Footer from '../../components/Footer';
import useCart from '../../hooks/useCart';
import useCategories from '../../hooks/useCategories';
import useWishlist from '../../hooks/useWishlist';
import productService from '../../services/productService';
import { unwrapApiData } from '../../utils/apiResponse';
import { mapBackendProducts } from '../../utils/productMapper';
import CatalogImage from './CatalogImage';
import StorefrontHeader from './StorefrontHeader';
import { AdvantageStrip, BusinessNeeds, BusinessSections, Discovery, StorefrontHero } from './StorefrontEditorial';
import StorefrontProductCard from './StorefrontProductCard';
import { catalogLink, editorialCategoryImage, parentCategoryId } from './catalog';
import './home.css';

const PAGE_SIZE = 8;
function CategoryShelf({ categories, loading, error, retry, products, allCategories }) {
  const parentById = new Map(allCategories.map((category) => [category.id, parentCategoryId(category)]));
  const productImages = new Map();
  products.forEach((product) => {
    if (product.imageUrl && !productImages.has(product.categoryId)) productImages.set(product.categoryId, product.imageUrl);
    const parent = parentById.get(product.categoryId);
    if (parent && product.imageUrl && !productImages.has(parent)) productImages.set(parent, product.imageUrl);
  });

  return (
    <section className="dd-section" id="categories" aria-labelledby="categories-title">
      <div className="dd-section-heading">
        <h2 id="categories-title">Shop by category</h2>
        <EntryLink to={catalogLink()} className="dd-text-link">All products <ArrowRight size={16} aria-hidden="true" /></EntryLink>
      </div>
      {!loading && !categories.length && (
        <div className="dd-category-empty">
          <p>{error ? 'Departments are temporarily unavailable.' : 'No departments are listed yet.'}</p>
          {error && <button type="button" onClick={retry} className="dd-text-link">Retry departments</button>}
        </div>
      )}
      {(loading || categories.length > 0) && <ul className="dd-category-shelf" aria-busy={loading}>
        {loading ? Array.from({ length: 6 }, (_, index) => (
          <li className="dd-skeleton dd-category-skeleton" key={index} aria-hidden="true" />
        )) : categories.map((category) => {
          const initials = <span className="dd-category-initial" aria-hidden="true">{category.name.slice(0, 2)}</span>;
          return (
            <li key={category.id}>
              <EntryLink to={catalogLink({ categoryId: category.id })} className="dd-category-card">
                <span className="dd-category-image">
                  <CatalogImage src={category.storedImage || productImages.get(category.id)} alt=""
                    fallback={<CatalogImage src={editorialCategoryImage(category.name)} alt="" fallback={initials} />} />
                </span>
                <span>{category.name}</span><ArrowUpRight size={16} aria-hidden="true" />
              </EntryLink>
            </li>
          );
        })}
      </ul>}
    </section>
  );
}

function useHomeCatalog(query, categoryId, page) {
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState(null);
  const key = JSON.stringify([query, categoryId, page, attempt]);

  useEffect(() => {
    const controller = new AbortController();
    productService.getAllProducts({
      page, limit: PAGE_SIZE, search: query || undefined, categoryId: categoryId || undefined,
    }, { signal: controller.signal, bustCache: attempt > 0 })
      .then((response) => {
        const payload = unwrapApiData(response);
        const rows = payload?.products ?? payload?.data?.products ?? payload;
        if (!Array.isArray(rows)) throw new Error('Unexpected product response');
        if (!controller.signal.aborted) {
          setResponse({ key, result: {
            products: mapBackendProducts(rows).filter((product) => product.id),
            pagination: payload?.pagination ?? payload?.data?.pagination,
          } });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setResponse({ key, result: { error: true } });
      });
    return () => controller.abort();
  }, [query, categoryId, page, attempt, key]);

  function retry() {
    setAttempt((value) => value + 1);
  }

  return { result: response?.key === key ? response.result : null, retry };
}

function ProductShelf({ query, categoryId, page, category, subcategories, headingRef, commerce, result, retry }) {
  const products = result?.products ?? [];
  const pagination = result?.pagination;
  const promoted = !query && !categoryId && page === 1
    ? products.find((product) => product.activePromotion?.name && product.stock >= product.minimumOrderQuantity)
    : null;

  return (
    <section className="dd-section" id="catalog" aria-labelledby="catalog-title">
      <div className="dd-section-heading">
        <div>
          <h2 id="catalog-title" ref={headingRef} tabIndex={-1}>
            {query ? `Results for “${query}”` : category?.name || 'Wholesale catalog'}
          </h2>
          {!query && !categoryId && <p>Explore current stock, pack sizes and order minimums.</p>}
        </div>
        {(query || categoryId || page > 1) && <EntryLink to={catalogLink()} className="dd-text-link">Clear filters <ArrowRight size={16} aria-hidden="true" /></EntryLink>}
      </div>
      {subcategories.length > 0 && (
        <nav className="dd-subcategories" aria-label="Subcategories">
          {subcategories.map((child) => <EntryLink key={child.id} to={catalogLink({ categoryId: child.id })}>{child.name}</EntryLink>)}
        </nav>
      )}
      {promoted && (
        <aside className="dd-promotion" id="active-offer" aria-label="Active catalog promotion">
          <Tag size={23} aria-hidden="true" />
          <div><strong>{promoted.activePromotion.name}</strong><p>{promoted.name}</p></div>
          <EntryLink to={`#product-${promoted.id}`} className="dd-text-link">See product <ArrowDown size={16} aria-hidden="true" /></EntryLink>
        </aside>
      )}
      <p className="sr-only" role="status">
        {!result ? 'Loading products.' : result.error ? 'Products unavailable.' : `${products.length} products on this page.`}
      </p>
      <div aria-busy={!result}>
        {!result ? (
          <div className="dd-product-grid" aria-hidden="true">
            {Array.from({ length: 4 }, (_, index) => <div className="dd-skeleton dd-product-skeleton" key={index} />)}
          </div>
        ) : result.error || !products.length ? (
          <div className="dd-empty">
            <Package size={32} aria-hidden="true" />
            <p>{result.error ? 'We couldn’t load the catalog.' : 'No products found.'}</p>
            {result.error ? (
              <button type="button" className="dd-button dd-button-primary" onClick={retry}>Try again</button>
            ) : (query || categoryId || page > 1) && <EntryLink to={catalogLink()} className="dd-text-link">Browse all products</EntryLink>}
          </div>
        ) : (
          <>
            {!query && !categoryId && page === 1 && <h3 className="dd-featured-title">Featured products</h3>}
            <div className="dd-product-grid">
              {products.map((product) => <StorefrontProductCard key={product.id} product={product} commerce={commerce} />)}
            </div>
          </>
        )}
      </div>
      {(pagination?.hasPrevPage || pagination?.hasNextPage) && (
        <nav className="dd-pagination" aria-label="Catalog pages">
          {pagination.hasPrevPage && <EntryLink to={catalogLink({ query, categoryId, page: pagination.prevPage })} className="dd-text-link"><ArrowLeft size={16} aria-hidden="true" /> Previous</EntryLink>}
          <span>Page {pagination.currentPage}</span>
          {pagination.hasNextPage && <EntryLink to={catalogLink({ query, categoryId, page: pagination.nextPage })} className="dd-text-link">Next <ArrowRight size={16} aria-hidden="true" /></EntryLink>}
        </nav>
      )}
    </section>
  );
}

function Home({ query, categoryId, page }) {
  const { hash, key: locationKey } = useLocation();
  const { result, retry } = useHomeCatalog(query, categoryId, page);
  const products = result?.products ?? [];
  const isCollectionPage = !query && !categoryId && page === 1;
  const headingRef = useRef(null);
  const { isAuthenticated, loading: authLoading, canOrder } = useStorefrontAccess();
  const { itemCount, addToCart, actionLoading: cartBusy } = useCart({ autoLoad: canOrder });
  const { wishlistItems, addToWishlist, removeFromWishlist, actionLoading: wishlistBusy, loading: wishlistLoading } = useWishlist({ autoLoad: canOrder });
  const { categories, loading: categoriesLoading, refreshing, error: categoryError, refetch } = useCategories();
  const visibleCategories = categories.filter((category) => category.id && category.status === 'active');
  const departments = visibleCategories.filter((category) => !parentCategoryId(category));
  const childCategories = categoryId ? visibleCategories.filter((category) => parentCategoryId(category) === categoryId) : [];
  const accountLabel = authLoading ? 'Account' : isAuthenticated ? 'Dashboard' : 'Sign in';
  const commerce = canOrder ? {
    addToCart, addToWishlist, removeFromWishlist, cartBusy, wishlistBusy: wishlistLoading || wishlistBusy,
    savedIds: new Set(wishlistItems.map((item) => item.productId)),
  } : !authLoading && !isAuthenticated ? null : undefined;

  useEffect(() => {
    if (hash === '#catalog') {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.scrollIntoView({ block: 'start' });
    } else if (hash.startsWith('#product-') || ['#categories', '#features', '#how-it-works', '#bulk', '#collections', '#faq', '#solutions', '#new-arrivals', '#active-offer'].includes(hash)) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
    }
  }, [hash, locationKey, categoriesLoading]);

  return (
    <div className="dd-home">
      <StorefrontHeader key={query} accountLabel={accountLabel} showShoppingActions={authLoading || !isAuthenticated || canOrder} cartCount={canOrder ? itemCount : 0}
        categories={departments} categoryId={categoryId} query={query} hasOffers={isCollectionPage && products.some((product) => product.activePromotion?.name && product.stock >= product.minimumOrderQuantity)} />
      <main id="main" className="dd-shell" tabIndex={-1}>
        <StorefrontHero />
        <AdvantageStrip />
        <CategoryShelf categories={departments.length ? departments : visibleCategories} loading={categoriesLoading || refreshing}
          error={categoryError} retry={refetch} products={products} allCategories={visibleCategories} />
        <ProductShelf query={query} categoryId={categoryId} result={result} retry={retry}
          page={page} category={visibleCategories.find((category) => category.id === categoryId)}
          headingRef={headingRef} commerce={commerce} subcategories={childCategories} />
        <Discovery category={departments.find((department) => /\b(packaging|paper bags|takeout)\b/i.test(department.name))} />
        <ProductCollection id="bulk" title="Bulk buying essentials" result={isCollectionPage ? result : null} filtered={!isCollectionPage}
          entries={products.filter((product) => product.promotionEligibility?.bulk || product.minimumOrderQuantity > 1)}
          empty="No bulk-eligible products are listed on this catalog page." />
        <BusinessNeeds categories={departments} />
        {isCollectionPage && <ProductCollection id="new-arrivals" title="New arrivals" result={result}
          entries={products.slice(0, 4)} empty="No new products are listed yet." />}
        <BusinessSections isAuthenticated={isAuthenticated} />
      </main>
      <Footer accountLabel={accountLabel} canOrder={canOrder} />
    </div>
  );
}

function ProductCollection({ id, title, result, filtered, entries, empty }) {
  return (
    <section className="dd-section dd-collection" id={id} aria-labelledby={`${id}-title`}>
      <div className="dd-section-heading">
        <h2 id={`${id}-title`}>{title}</h2>
        <EntryLink to={catalogLink()} className="dd-text-link">Visit catalog <ArrowRight size={16} aria-hidden="true" /></EntryLink>
      </div>
      {filtered ? <p className="dd-collection-state">Open the main catalog to see the wholesale collection.</p>
        : !result ? <div className="dd-skeleton dd-collection-skeleton" role="status"><span className="sr-only">Loading {title.toLowerCase()}</span></div>
        : result.error || !entries.length ? <p className="dd-collection-state">{result.error ? 'The product collection is temporarily unavailable.' : empty}</p>
        : <ul>{entries.slice(0, 4).map((product) => (
          <li key={product.id}>
            <EntryLink to={`#product-${product.id}`}>
              <span className="dd-collection-image"><CatalogImage src={product.imageUrl} alt="" /></span>
              <span><strong>{product.name}</strong><small>{product.unit} · Min. {product.minimumOrderQuantity}</small>
                {product.promotionEligibility?.bulk && <small>Bulk pricing available</small>}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </EntryLink>
          </li>
        ))}</ul>}
    </section>
  );
}

function StorefrontPage() {
  const [params] = useSearchParams();
  const { canOrder } = useStorefrontAccess();
  const query = canOrder ? (params.get('q') || '').trim().slice(0, 100) : '';
  const rawCategoryId = canOrder ? params.get('categoryId') || '' : '';
  const categoryId = !query && /^[a-f0-9]{24}$/i.test(rawCategoryId) ? rawCategoryId.toLowerCase() : '';
  const page = canOrder ? Math.min(1000, Math.max(1, Number.parseInt(params.get('page'), 10) || 1)) : 1;
  return <Home query={query} categoryId={categoryId} page={page} />;
}

export default function StorefrontRoute() {
  return <StorefrontAccess><StorefrontPage /></StorefrontAccess>;
}
