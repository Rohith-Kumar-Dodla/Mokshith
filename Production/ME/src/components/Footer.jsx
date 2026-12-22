import { EntryLink } from '../pages/Home/StorefrontAccess';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import BrandMark from './BrandMark';
import supportService from '../services/supportService';

export default function Footer({ accountLabel, canOrder, vendor = false }) {
  const [contact, setContact] = useState(null);
  useEffect(() => {
    if (!vendor) return;
    let active = true;
    supportService.getContactInfo().then(data => { if (active) setContact(data); }).catch(() => {});
    return () => { active = false; };
  }, [vendor]);
  const phone = contact?.supportPhone?.replace(/[^+0-9]/g, '');
  return (
    <footer className="dd-footer" role={vendor ? 'contentinfo' : undefined}>
      <div className="dd-shell">
        <div className="dd-footer-grid">
          <div>
            <Link className="dd-brand" to={vendor ? '/vendor/dashboard' : '/'}><BrandMark /></Link>
            <p>Wholesale shopping for businesses.</p>
          </div>
          <nav aria-label="Shop footer links">
            <h2>Explore</h2>
            <EntryLink to={vendor ? '/vendor/products' : '/#catalog'}>All products</EntryLink>
            <Link to={vendor ? '/vendor/categories' : '/#categories'}>Shop by category</Link>
            {!vendor && <EntryLink to="/?collection=original-brands#catalog">Brands</EntryLink>}
            <EntryLink to={vendor ? '/vendor/products?bulk=1' : '/#bulk'}>Bulk buying</EntryLink>
            {!vendor && <Link to="/#active-offer">Featured collections</Link>}
          </nav>
          <nav aria-label="Account footer links">
            <h2>Account</h2>
            <EntryLink to={vendor ? '/vendor/profile' : undefined}>{accountLabel}</EntryLink>
            {accountLabel === 'Sign in' && <Link to="/register">Register your business</Link>}
            {canOrder && <EntryLink to="/vendor/orders" aria-label={vendor ? 'View Total Orders' : undefined}>Your orders</EntryLink>}
            {vendor && <>
              <EntryLink to="/vendor/orders?status=pending" aria-label="View Pending Orders">Pending orders</EntryLink>
              <EntryLink to="/vendor/orders?status=delivered" aria-label="View Delivered Orders">Delivered orders</EntryLink>
              <EntryLink to="/vendor/wishlist" aria-label="View Wishlist Products">Saved products</EntryLink>
            </>}
            {canOrder && <EntryLink to="/vendor/invoices">Invoices &amp; billing</EntryLink>}
          </nav>
          <nav aria-label="Buying help">
            <h2>Buying help</h2>
            <Link to="/#how-it-works">How DailyDropp works</Link>
            {vendor && <Link to="/#features">About DailyDropp</Link>}
            <Link to="/#faq">Frequently asked questions</Link>
            {canOrder && <EntryLink to="/vendor/support">Customer support</EntryLink>}
            {vendor && phone && <a href={'tel:' + phone}>{contact.supportPhone}</a>}
            {vendor && contact?.supportEmail && <a href={'mailto:' + contact.supportEmail}>{contact.supportEmail}</a>}
          </nav>
        </div>
        <p className="dd-legal">&copy; {new Date().getFullYear()} Mokshith Enterprises. All rights reserved.</p>
      </div>
    </footer>
  );
}
