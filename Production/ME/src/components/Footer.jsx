import { EntryLink } from '../pages/Home/StorefrontAccess';
import { Link } from 'react-router-dom';
import BrandMark from './BrandMark';

export default function Footer({ accountLabel, canOrder }) {
  return (
    <footer className="dd-footer">
      <div className="dd-shell">
        <div className="dd-footer-grid">
          <div>
            <Link className="dd-brand" to="/"><BrandMark /></Link>
            <p>Wholesale shopping for businesses.</p>
          </div>
          <nav aria-label="Shop footer links">
            <h2>Explore</h2>
            <EntryLink to="/#catalog">Wholesale catalog</EntryLink>
            <EntryLink to="/#categories">Shop by category</EntryLink>
            <EntryLink to="/#bulk">Bulk buying</EntryLink>
          </nav>
          <nav aria-label="Account footer links">
            <h2>Account</h2>
            <EntryLink>{accountLabel}</EntryLink>
            {accountLabel === 'Sign in' && <Link to="/register">Register your business</Link>}
            {canOrder && <EntryLink to="/vendor/orders">Your orders</EntryLink>}
            {canOrder && <EntryLink to="/vendor/invoices">Invoices &amp; billing</EntryLink>}
          </nav>
          <nav aria-label="Buying help">
            <h2>Buying help</h2>
            <Link to="/#how-it-works">How DailyDropp works</Link>
            <Link to="/#faq">Frequently asked questions</Link>
            {canOrder && <EntryLink to="/vendor/support">Customer support</EntryLink>}
          </nav>
        </div>
        <p className="dd-legal">&copy; {new Date().getFullYear()} Mokshith Enterprises. All rights reserved.</p>
      </div>
    </footer>
  );
}
