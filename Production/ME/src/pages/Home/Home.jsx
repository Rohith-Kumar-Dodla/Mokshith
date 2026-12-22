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
import { mapBackendProduct } from '../../utils/productMapper';
import CatalogImage from './CatalogImage';
import StorefrontHeader from './StorefrontHeader';
import { AdvantageStrip, BusinessNeeds, BusinessSections, Discovery, StorefrontHero } from './StorefrontEditorial';
import StorefrontProductCard from './StorefrontProductCard';
import { OriginalBrands, CampaignBanner, AppPromotion, ExploreProducts, useHomepageMerchandising } from './StorefrontMerchandising';
import { catalogLink, parentCategoryId } from './catalog';
import CategoryShelf from './CategoryShelf';
import './home.css';

const PAGE_SIZE = 10;
function useHomeCatalog(query, categoryId, page, collection, limit, discovery) {
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState(null);
  const key = JSON.stringify([query, categoryId, page, collection, limit, discovery, attempt]);

  useEffect(() => {
    const controller = new AbortController();
    productService.getAllProducts({
      page, limit, discovery, collection: collection || undefined, search: query || undefined, categoryId: categoryId || undefined,
    }, { signal: controller.signal, bustCache: attempt > 0 })
      .then((response) => {
        const payload = unwrapApiData(response);
        const rows = payload?.products ?? payload?.data?.products ?? payload;
        if (!Array.isArray(rows)) throw new Error('Unexpected product response');
        if (!controller.signal.aborted) {
          setResponse({ key, result: {
            products: rows.filter(Boolean).map(row => ({ ...mapBackendProduct(row), brand: row.brand || null })).filter(product => product.id),
            pagination: payload?.pagination ?? payload?.data?.pagination,
          } });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setResponse({ key, result: { error: true } });
      });
    return () => controller.abort();
  }, [query, categoryId, page, collection, limit, discovery, attempt, key]);

  function retry() {
    setAttempt((value) => value + 1);
  }

  return { result: response?.key === key ? response.result : null, retry };
}

function ProductShelf({ query, categoryId, page, collection, category, subcategories, headingRef, commerce, result, retry }) {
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
            {query ? `Results for “${query}”` : category?.name || (collection ? 'Branded products' : 'Wholesale catalog')}
          </h2>
          {!query && !categoryId && <p>Explore current stock, pack sizes and order minimums.</p>}
        </div>
        {(query || categoryId || collection || page > 1) && <EntryLink to={catalogLink()} className="dd-text-link">Clear filters <ArrowRight size={16} aria-hidden="true" /></EntryLink>}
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
            ) : (query || categoryId || collection || page > 1) && <EntryLink to={catalogLink()} className="dd-text-link">Browse all products</EntryLink>}
          </div>
        ) : (
          <>
            {!query && !categoryId && !collection && page === 1 && <h3 className="dd-featured-title">Featured products</h3>}
            <div className="dd-product-grid">
              {products.map((product) => <StorefrontProductCard key={product.id} product={product} commerce={commerce} />)}
            </div>
          </>
        )}
      </div>
      {(pagination?.hasPrevPage || pagination?.hasNextPage) && (
        <nav className="dd-pagination" aria-label="Catalog pages">
          {pagination.hasPrevPage && <EntryLink to={catalogLink({ query, categoryId, collection, page: pagination.prevPage })} className="dd-text-link"><ArrowLeft size={16} aria-hidden="true" /> Previous</EntryLink>}
          <span>Page {pagination.currentPage}</span>
          {pagination.hasNextPage && <EntryLink to={catalogLink({ query, categoryId, collection, page: pagination.nextPage })} className="dd-text-link">Next <ArrowRight size={16} aria-hidden="true" /></EntryLink>}
        </nav>
      )}
    </section>
  );
}

function Home({ query, categoryId, page, collection }) {
  const { hash, key: locationKey } = useLocation();
  const config = useHomepageMerchandising();
  const isCollectionPage = !query && !categoryId && !collection && page === 1 && !["#catalog", "#bulk"].includes(hash) && !hash.startsWith("#product-");
  const { result, retry } = useHomeCatalog(query, categoryId, page, collection, isCollectionPage ? 12 : PAGE_SIZE,
    isCollectionPage ? 'homepage' : undefined);
  const products = result?.products ?? [];
  const headingRef = useRef(null);
  const { isAuthenticated, loading: authLoading, canOrder } = useStorefrontAccess();
  const { itemCount, addToCart, actionLoading: cartBusy } = useCart({ autoLoad: canOrder });
  const { wishlistItems, addToWishlist, removeFromWishlist, actionLoading: wishlistBusy, loading: wishlistLoading } = useWishlist({ autoLoad: canOrder });
  const { categories, loading: categoriesLoading, refreshing, error: categoryError, refetch } = useCategories();
  const visibleCategories = categories.filter((category) => category.id && category.status === 'active');
  const departments = visibleCategories.filter((category) => !parentCategoryId(category));
  const featuredCategories = config?.categoryIds?.length
    ? config.categoryIds.map(id => visibleCategories.find(category => category.id === id)).filter(Boolean)
    : [...departments, ...visibleCategories.filter(category => parentCategoryId(category))];
  const childCategories = categoryId ? visibleCategories.filter((category) => parentCategoryId(category) === categoryId) : [];
  const accountLabel = authLoading ? 'Account' : isAuthenticated ? 'Dashboard' : 'Sign in';
  const commerce = canOrder ? {
    addToCart, addToWishlist, removeFromWishlist, cartBusy, wishlistBusy: wishlistLoading || wishlistBusy,
    savedIds: new Set(wishlistItems.map((item) => item.productId)),
  } : !authLoading && !isAuthenticated ? null : undefined;

  useEffect(() => {
    if (hash === '#catalog' || hash === '#bulk') {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.scrollIntoView({ block: 'start' });
    } else if (hash.startsWith('#product-') || ['#categories', '#features', '#how-it-works', '#bulk', '#collections', '#faq', '#solutions', '#business-needs', '#new-arrivals', '#active-offer'].includes(hash)) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
    }
  }, [hash, locationKey, categoriesLoading]);

  return (
    <div className="dd-home">
      <StorefrontHeader key={query} accountLabel={accountLabel} showShoppingActions={authLoading || !isAuthenticated || canOrder} cartCount={canOrder ? itemCount : 0}
        categories={visibleCategories} categoryId={categoryId} query={query} />
      <main id="main" className="dd-shell" tabIndex={-1}>
        {isCollectionPage ? <>
          <StorefrontHero />
          <AdvantageStrip />
          <CategoryShelf categories={featuredCategories} loading={categoriesLoading || refreshing}
            error={categoryError} retry={refetch} products={products} allCategories={visibleCategories} />
          <OriginalBrands config={config} />
          <ExploreProducts result={result} retry={retry} commerce={commerce} />
          <CampaignBanner categories={visibleCategories} campaign={config?.campaign} />
          <AppPromotion app={config?.app} />
          {hash === '#collections' && <Discovery category={departments.find(department => /\b(packaging|paper bags|takeout)\b/i.test(department.name))} />}
          {hash === '#business-needs' && <BusinessNeeds categories={departments} />}
          {hash === '#new-arrivals' && <ProductCollection id="new-arrivals" title="New arrivals" result={result} entries={products.slice(0, 4)} empty="No new products are listed yet." />}
          <BusinessSections isAuthenticated={isAuthenticated} informationOnly={['#features', '#how-it-works', '#solutions'].includes(hash)} />
        </> : <>{hash === '#bulk' && <ProductCollection id="bulk" title="Bulk buying essentials" result={result} entries={products.filter(product => product.promotionEligibility?.bulk || product.minimumOrderQuantity > 1)} empty="No bulk-eligible products are listed on this catalog page." />}<ProductShelf collection={collection} query={query} categoryId={categoryId} result={result} retry={retry}
          page={page} category={visibleCategories.find((category) => category.id === categoryId)}
          headingRef={headingRef} commerce={commerce} subcategories={childCategories} /></>}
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
  const collection = canOrder && /^[a-z0-9-]{1,100}$/.test(params.get('collection') || '') ? params.get('collection') : '';
  return <Home query={query} categoryId={categoryId} page={page} collection={collection} />;
}

export default function StorefrontRoute() {
  return <StorefrontAccess><StorefrontPage /></StorefrontAccess>;
}
