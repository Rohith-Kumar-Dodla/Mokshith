import { useMemo } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { FiArrowRight, FiPackage } from 'react-icons/fi';
import ProductCard from '../../components/vendor/ProductCard';
import CategoryTile from '../../components/vendor/CategoryTile';
import DiscoveryShelf from '../../components/vendor/DiscoveryShelf';
import { VendorLinkCard } from '../../components/vendor/VendorCard';
import { selectHomeProducts } from '../../utils/vendorDiscovery';
import { StorefrontNotice, useStorefrontActions } from '../../components/vendor/StorefrontFeedback';
import { heroImage, parentCategoryId } from '../Home/catalog';
import useProducts from '../../hooks/useProducts';
import useCategories from '../../hooks/useCategories';
import useOrders from '../../hooks/useOrders';
import { getDefaultCartQuantity, isProductSelectable } from '../../utils/bulkAddToCartUtils';
import brand from '../../brand.json';
import { orderMoney, purchaseState } from '../../utils/postPurchase';
import CatalogImage from '../Home/CatalogImage';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';

const activeStatuses = new Set(['pending', 'processing', 'confirmed', 'packed', 'ready_to_dispatch', 'shipped',
  'assigned', 'accepted', 'out_for_pickup', 'picked_up', 'dispatched']);

export default function VendorDashboard() {
  const session = useOutletContext();
  const catalog = useProducts({ vendor: true, limit: 24 });
  const localCategories = useCategories({ autoLoad: !session?.categoryData });
  const categoryData = session?.categoryData || localCategories;
  const { orders = [], loading: ordersLoading, error: ordersError, loadOrders } = useOrders();
  const actions = useStorefrontActions();
  const { bulk, featured } = useMemo(() => selectHomeProducts(catalog.products || []), [catalog.products]);
  const products = catalog.products || [];
  const categories = [...new Map((categoryData.categories || []).filter(category => category.id && !parentCategoryId(category))
    .map(category => [String(category.id), category])).values()].slice(0, 6);
  const activeOrders = orders.filter(order => activeStatuses.has(order.status)).slice(0, 3);
  const priorPurchases = new Set(orders.filter(order => ['delivered', 'completed'].includes(order.status))
    .flatMap(order => (order.items || []).map(item => item.productId)));
  const buyAgain = products.filter(product => priorPurchases.has(product.id) && isProductSelectable(product)
    && (product.stock == null || product.stock >= getDefaultCartQuantity(product))).slice(0, 4);

  function renderProduct(product, showBulkSavings = false) {
    return <ProductCard key={product.id} product={product} showBulkSavings={showBulkSavings}
      busy={actions.busy} saved={actions.saved.has(product.id)} onAddToCart={actions.purchase} onAddToWishlist={actions.toggleSaved} />;
  }

  return <div className="vc-flow vc-home">
    <section className="vc-hero">
      <div className="vc-hero-content">
        {session?.displayName && <p>Welcome, {session.displayName}</p>}
        <h1>Stock up for business.</h1>
        <p>Shop everyday staples, compare pack sizes, and see which quantities unlock bulk prices.</p>
        <div className="vc-hero-links">
          <Link to="/vendor/products" className="vc-button">Shop all products <FiArrowRight aria-hidden="true" /></Link>
          <Link to="/vendor/categories" className="vc-link">Browse categories</Link>
        </div>
      </div>
      <picture><source media={heroImage.media} srcSet={heroImage.small} />
        <img src={heroImage.large} alt="" fetchpriority="high" decoding="async" />
      </picture>
    </section>

    {activeOrders.length > 0 && <DiscoveryShelf title="Active orders" variant="orders" to="/vendor/orders?view=active"
      actionLabel="View all orders" items={activeOrders} renderItem={order => <VendorLinkCard
        to={'/vendor/orders/' + order.id} media={order.items[0]?.image
          ? <CatalogImage src={resolveUploadUrl(order.items[0].image)} alt="" />
          : <FiPackage size={24} aria-hidden="true" />}
        title={order.orderNumber || order.id}
        detail={purchaseState(order) + (order.items.length ? ` · ${order.items.length} products · ${orderMoney(order.amount)}` : '')}
        action="View order" />} />}

    <DiscoveryShelf title="Browse categories" variant="categories" to="/vendor/categories" allLabel="See all categories"
      description="Find essentials for your business."
      items={categories} renderItem={category => <CategoryTile category={category} storefront />}
      loading={categoryData.loading} error={categoryData.error} retry={categoryData.refetch}
      empty="Categories will appear when they are available." />

    <DiscoveryShelf title="Browse products" variant="products" to="/vendor/products" allLabel="See all products"
      description="Compare pack sizes and order minimums across the catalog."
      items={featured} renderItem={renderProduct} loading={catalog.loading} error={catalog.error}
      retry={catalog.refetch} empty="Browse the catalog for more products." />

    <DiscoveryShelf title="Bulk offers" variant="bulk" to="/vendor/products?bulk=1" allLabel="See all bulk offers"
      description="Order qualifying quantities for a lower price per unit." items={bulk}
      renderItem={product => renderProduct(product, true)} loading={catalog.loading}
      error={catalog.error} retry={catalog.refetch} empty="There are no eligible bulk offers right now." />

    <DiscoveryShelf title="Buy again" variant="reorder" to="/vendor/orders" actionLabel="View order history"
      description="Reorder your business essentials at today’s catalog prices." items={buyAgain} renderItem={renderProduct}
      loading={ordersLoading || catalog.loading} error={ordersError || catalog.error} retry={ordersError ? loadOrders : catalog.refetch}
      empty="Products from completed orders will appear here when available." />

    <footer className="vc-home-footer" role="contentinfo">
      <Link className="vc-brand" to="/vendor/dashboard"><img src={brand.logo} alt="" width="34" height="34" />{brand.name}</Link>
      <nav aria-label="Orders and purchases">
        <Link aria-label="View Total Orders" to="/vendor/orders">All orders</Link>
        <Link aria-label="View Pending Orders" to="/vendor/orders?status=pending">Pending orders</Link>
        <Link aria-label="View Delivered Orders" to="/vendor/orders?status=delivered">Delivered orders</Link>
        <Link to="/vendor/invoices">Invoices</Link>
      </nav>
      <nav aria-label="Shopping help">
        <Link aria-label="View Wishlist Products" to="/vendor/wishlist">Saved products</Link>
        <Link to="/vendor/support">Customer support</Link>
      </nav>
    </footer>
    <StorefrontNotice notice={actions.notice} />
  </div>;
}
