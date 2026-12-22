import { useMemo } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight, Package, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Footer from '../../components/Footer';
import CategoryShelf from '../Home/CategoryShelf';
import StorefrontProductCard from '../Home/StorefrontProductCard';
import { StorefrontAccess } from '../Home/StorefrontAccess';
import CatalogImage from '../Home/CatalogImage';
import { heroImage } from '../Home/catalog';
import useCategories from '../../hooks/useCategories';
import useCart from '../../hooks/useCart';
import useWishlist from '../../hooks/useWishlist';
import usePurchaseHistory from '../../hooks/usePurchaseHistory';
import { orderMoney, purchaseDate, purchaseMethod, purchasePayment, purchaseState } from '../../utils/postPurchase';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';
import { useBuyAgain, useHomepageCatalog } from './useHomepageShopping';
import '../Home/home.css';
import './dashboard.css';

function SectionHeading({ id, title, to, action, description }) {
  return <div className="dd-section-heading">
    <div><h2 id={id}>{title}</h2>{description && <p>{description}</p>}</div>
    <Link className="dd-text-link" to={to}>{action}<ArrowRight size={17} aria-hidden="true" /></Link>
  </div>;
}

function EmptyShelf({ error, retry, title, description, shop = false }) {
  return <div className="vd-empty" role={error ? 'alert' : undefined}>
    <span className="vd-empty-icon">{shop ? <ShoppingBag size={26} aria-hidden="true" /> : <Package size={26} aria-hidden="true" />}</span>
    <div><h3>{error ? 'Something went wrong' : title}</h3><p>{error || description}</p></div>
    {error ? <button type="button" className="dd-button dd-button-primary" onClick={retry}>Try again</button>
      : shop && <Link className="dd-button dd-button-primary" to="/vendor/products">Shop Products <ArrowRight size={16} /></Link>}
  </div>;
}

function ProductShelf({ id, title, description, to, action, products, commerce, loading, error, retry, emptyTitle, emptyDescription, offerTiers }) {
  return <section className="dd-section vd-section" aria-labelledby={id}>
    <SectionHeading {...{ id, title, description, to, action }} />
    {loading && !products.length ? <div className="dd-product-grid" aria-label={'Loading ' + title} aria-busy="true">
      {Array.from({ length: 12 }, (_, index) => <div className="dd-skeleton dd-product-skeleton" key={index} />)}
    </div> : products.length ? <div className="dd-product-grid" aria-busy={loading}>
      {products.map(product => <StorefrontProductCard key={product.id} product={product} commerce={commerce}
        sectionId={id} vendorPricing bulkTier={offerTiers?.get(product.id)} />)}
    </div> : !error && <EmptyShelf title={emptyTitle} description={emptyDescription} shop />}
    {error && <EmptyShelf error={error} retry={retry} />}
  </section>;
}

function ActiveOrders({ orders, loading, error, retry }) {
  return <section className="dd-section vd-section" aria-labelledby="active-orders-title">
    <SectionHeading id="active-orders-title" title="Your Active Orders" to="/vendor/orders" action="View All Orders" />
    {loading && !orders.length ? <div className="vd-order-grid" aria-busy="true" aria-label="Loading active orders">
      {Array.from({ length: 3 }, (_, index) => <div className="dd-skeleton vd-order-skeleton" key={index} />)}
    </div> : error ? <EmptyShelf error={error} retry={retry} /> : orders.length ? <div className="vd-order-grid">
      {orders.slice(0, 3).map(order => <article key={order.id} className="vd-order">
        <div className="vd-order-head">
          <div><small>{purchaseDate(order.createdAt) || order.orderDate}</small><h3><Link to={'/vendor/orders/' + order.id}>{order.orderNumber}</Link></h3></div>
          <span className="vd-order-status">{purchaseState(order)}</span>
        </div>
        <div className="vd-order-summary">
          <div className="vd-order-thumb"><CatalogImage src={resolveUploadUrl(order.items?.[0]?.image)} alt="" /></div>
          <div><strong>{order.items?.[0]?.productName || 'Order items'}</strong>
            <p>{order.items?.length || 0} product lines{order.items?.length > 1 && ' · +' + (order.items.length - 1) + ' more'}</p></div>
        </div>
        <div className="vd-order-details">
          <div><small>{purchaseMethod(order.paymentMethod)}</small><p>{purchasePayment(order)}</p></div>
          <strong>{orderMoney(order.amount)}</strong>
        </div>
        {order.estimatedDelivery && order.estimatedDelivery !== 'Processing' && <p className="vd-order-eta">Expected delivery {order.estimatedDelivery}</p>}
        <Link className="dd-button dd-button-primary vd-track" to={'/vendor/orders/' + order.id + '#tracking'}>Track Order <ArrowRight size={16} /></Link>
      </article>)}
    </div> : <EmptyShelf title="No active orders" description="Your next order will appear here once you check out." shop />}
  </section>;
}

function ShoppingHome({ vendorId }) {
  const session = useOutletContext();
  const localCategories = useCategories({ autoLoad: !session?.categoryData });
  const localCart = useCart({ autoLoad: !session?.shoppingCart });
  const localWishlist = useWishlist({ autoLoad: !session?.wishlist, idsOnly: true });
  const categoryData = session?.categoryData || localCategories;
  const cart = session?.shoppingCart || localCart;
  const wishlist = session?.wishlist || localWishlist;
  const categories = useMemo(() => [...new Map((categoryData.categories || [])
    .filter(category => category.id && category.status === 'active' && !category.procurementOnly)
    .map(category => [String(category.id), category])).values()], [categoryData.categories]);
  const catalog = useHomepageCatalog();
  const history = useBuyAgain(vendorId);
  const active = usePurchaseHistory({ view: 'active' });
  const commerce = {
    addToCart: cart.addToCart, cartBusy: cart.actionLoading,
    addToWishlist: wishlist.addToWishlist, removeFromWishlist: wishlist.removeFromWishlist,
    wishlistBusy: wishlist.loading || wishlist.actionLoading,
    savedIds: new Set((wishlist.wishlistItems || []).map(item => item.productId)),
  };
  const offers = catalog.offers.map(offer => offer.product);
  const offerTiers = new Map(catalog.offers.map(offer => [offer.product.id, offer.tier]));

  return <div className="dd-home vd-home">
    <section className="vd-hero" aria-labelledby="vendor-home-title">
      <div className="vd-hero-copy">
        <p className="vd-hero-kicker">Wholesale shopping for your business</p>
        <h1 id="vendor-home-title">Everything your business needs, all in one place.</h1>
        <p>Discover quality products, explore exclusive bulk deals and simplify your everyday purchasing.</p>
        <div className="vd-hero-actions">
          <Link to="/vendor/products" className="dd-button dd-button-primary">Shop Products <ArrowRight size={17} aria-hidden="true" /></Link>
          <Link to="/vendor/products?bulk=1" className="dd-button vd-secondary">Explore Bulk Offers</Link>
        </div>
      </div>
      <picture>
        <source media={heroImage.media} srcSet={heroImage.small} />
        <img src={heroImage.large} alt="Wholesale essentials for businesses" fetchpriority="high" decoding="async" />
      </picture>
    </section>
    <CategoryShelf vendor categories={categories} allCategories={categories} products={catalog.products}
      loading={categoryData.loading || categoryData.refreshing} error={categoryData.error} retry={categoryData.refetch} />
    <ProductShelf id="explore-products" title="Explore Products" to="/vendor/products" action="See More"
      products={catalog.products} commerce={commerce} loading={catalog.loading} error={catalog.error} retry={catalog.retry}
      emptyTitle="No products available" emptyDescription="Check the catalogue again as new stock becomes available." />
    <ProductShelf id="bulk-offers" title="Best Deals on Bulk Orders" description="Save on qualifying quantities of business essentials."
      to="/vendor/products?bulk=1" action="See More Offers" products={offers} offerTiers={offerTiers} commerce={commerce}
      loading={catalog.offersLoading} error={catalog.offersError} retry={catalog.retry}
      emptyTitle="No bulk offers available right now" emptyDescription="Explore the catalogue for current stock and prices." />
    <ActiveOrders orders={active.orders || []} loading={active.loading} error={active.error} retry={active.load} />
    <ProductShelf id="buy-again" title="Buy Again" description="Your recently purchased favourites, available to order again."
      to="/vendor/orders?view=delivered" action="View Purchase History" products={history.products} commerce={commerce}
      loading={history.loading} error={history.error} retry={history.retry}
      emptyTitle="Ready for your first repeat order?" emptyDescription="Available products from completed purchases will appear here." />
    <Footer accountLabel="Your account" canOrder vendor />
  </div>;
}

export default function VendorDashboard() {
  const { user } = useAuth();
  const vendorId = user?._id || user?.id;
  return <StorefrontAccess><ShoppingHome key={vendorId} vendorId={vendorId} /></StorefrontAccess>;
}
