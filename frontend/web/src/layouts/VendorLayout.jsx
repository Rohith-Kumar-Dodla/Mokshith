import { useEffect, useState } from 'react';
import { Outlet, Link, NavLink, useLocation, useNavigationType } from 'react-router-dom';
import { FiBell, FiFileText, FiGrid, FiHeart, FiHelpCircle, FiHome, FiLogOut, FiMapPin, FiPackage, FiRotateCcw, FiSettings, FiShoppingCart, FiUser } from 'react-icons/fi';
import NotificationDrawer from '../components/vendor/NotificationDrawer';
import CommerceDialog from '../components/vendor/CommerceDialog';
import CommerceSearch from '../components/vendor/CommerceSearch';
import { QuickCart } from '../components/vendor/CartReview';
import { useLogoutConfirm } from '../hooks/useLogoutConfirm';
import useNotifications from '../hooks/useNotifications';
import useCart, { CART_ITEM_ADDED_EVENT } from '../hooks/useCart';
import useWishlist from '../hooks/useWishlist';
import useCategories from '../hooks/useCategories';
import { useAuth } from '../context/AuthContext';
import brand from '../brand.json';
import './vendor.css';

const shopLinks = [['dashboard', 'Home'], ['categories', 'Categories'], ['products', 'All products'], ['orders', 'My orders']];
const accountLinks = [
  ['profile', 'Profile', FiUser], ['settings', 'Settings', FiSettings], ['orders', 'Orders', FiPackage],
  ['returns', 'Returns', FiRotateCcw], ['invoices', 'Invoices', FiFileText], ['wishlist', 'Saved products', FiHeart],
  ['support', 'Support', FiHelpCircle],
];

function Count({ amount }) {
  return amount > 0 ? <span className="vc-count">{amount > 99 ? '99+' : amount}</span> : null;
}

export default function VendorLayout() {
  const [panel, setPanel] = useState(null);
  const [added, setAdded] = useState(false);
  const location = useLocation();
  const navigationType = useNavigationType();
  const { requestLogout, LogoutConfirmDialog } = useLogoutConfirm();
  const inbox = useNotifications();
  const shoppingCart = useCart();
  const { itemCount: cartCount } = shoppingCart;
  const wishlist = useWishlist({ idsOnly: true });
  const categoryData = useCategories();
  const { user } = useAuth();
  const displayName = user?.businessName || user?.name || 'Your account';
  const initials = displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const city = user?.vendorAddress?.city || user?.addresses?.find(address => address.isDefault)?.city;
  const storefrontHome = /^\/vendor\/dashboard\/?$/.test(location.pathname);

  useEffect(() => { setPanel(null); }, [location.key]);
  useEffect(() => {
    const show = () => { setAdded(true); setPanel('cart'); };
    window.addEventListener(CART_ITEM_ADDED_EVENT, show);
    return () => window.removeEventListener(CART_ITEM_ADDED_EVENT, show);
  }, []);
  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [location.pathname, navigationType]);
  const close = () => setPanel(null);

  return <div className="vc-shell" data-storefront-home={storefrontHome}>
    <a className="vc-skip" href="#vendor-main">Skip to content</a>
    <header className="vc-header">
      <div className="vc-wrap vc-header-inner">
        <Link className="vc-brand" to="/vendor/dashboard" aria-label="DailyDropp home">
          <img src={brand.logo} width="38" height="38" alt="" /> <span>{brand.name}</span>
        </Link>
        <nav className="vc-shop-nav" aria-label="Shop">
          {shopLinks.map(([path, label]) => <NavLink key={path} to={'/vendor/' + path}>{label}</NavLink>)}
        </nav>
        <CommerceSearch categories={categoryData.categories} />
        <div className="vc-header-actions">
          {city && <span className="vc-location"><FiMapPin aria-hidden="true" /><span className="sr-only">Delivery location </span>{city}</span>}
          <button type="button" className="vc-icon" title="Notifications" aria-label="Notifications" onClick={() => setPanel('notifications')}>
            <FiBell aria-hidden="true" /><Count amount={inbox.unreadCount} />
          </button>
          <Link className="vc-icon" to="/vendor/wishlist" aria-label="Wishlist" title="Saved products">
            <FiHeart aria-hidden="true" /><Count amount={wishlist.itemCount} />
          </Link>
          <button type="button" className="vc-icon vc-header-cart" onClick={() => { setAdded(false); setPanel(current => current === 'cart' ? null : 'cart'); }} aria-label="Open quick cart" aria-expanded={panel === 'cart'} aria-haspopup="dialog" title="Quick cart">
            <FiShoppingCart aria-hidden="true" /><Count amount={cartCount} />
          </button>
          <button type="button" className="vc-account-trigger" aria-label="Account" aria-expanded={panel === 'account'} onClick={() => setPanel('account')}>
            <span className="vc-avatar" aria-hidden="true">{initials}</span>
          </button>
        </div>
      </div>
    </header>

    <main id="vendor-main" className="vc-wrap vc-main"><Outlet context={{ displayName, wishlist, categoryData, shoppingCart }} /></main>

    <nav className="vc-bottom" aria-label="Mobile shopping">
      <NavLink to="/vendor/dashboard"><FiHome />Home</NavLink>
      <NavLink to="/vendor/categories"><FiGrid />Categories</NavLink>
      <NavLink to="/vendor/cart" onClick={event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || location.pathname === '/vendor/cart') return;
        event.preventDefault();
        setAdded(false); setPanel('cart');
      }}><FiShoppingCart /><Count amount={cartCount} />Cart</NavLink>
      <NavLink to="/vendor/orders"><FiPackage />Orders</NavLink>
      <button type="button" aria-expanded={panel === 'account'} onClick={() => setPanel('account')}><FiUser />Account</button>
    </nav>
    {panel === 'cart' && <QuickCart cart={shoppingCart} onClose={close} added={added} />}
    {panel === 'account' && <CommerceDialog title="Your account" onClose={close} variant="vc-account-dialog">
      <p className="vc-account-name">{displayName}</p>
      <div className="vc-account-links">
        {accountLinks.map(([path, label, Icon]) => <Link key={path} to={'/vendor/' + path} onClick={close}><Icon aria-hidden="true" />{label}</Link>)}
        <Link to="/vendor/notifications" onClick={close}><FiBell aria-hidden="true" />Notifications</Link>
        <button type="button" onClick={() => { close(); requestLogout(); }}><FiLogOut aria-hidden="true" />Logout</button>
      </div>
    </CommerceDialog>}
    <NotificationDrawer isOpen={panel === 'notifications'} onClose={close} notifications={inbox.notifications} unreadCount={inbox.unreadCount} markAsRead={inbox.markAsRead} markAllAsRead={inbox.markAllAsRead} />
    <LogoutConfirmDialog />
  </div>;
}
