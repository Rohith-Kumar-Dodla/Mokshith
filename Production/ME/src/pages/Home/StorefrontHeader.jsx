import { EntryLink, useStorefrontAccess } from './StorefrontAccess';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Grid2X2, Heart, Search, ShoppingCart, UserRound } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import BrandMark from '../../components/BrandMark';
import { catalogLink } from './catalog';

export default function StorefrontHeader({ accountLabel, showShoppingActions, cartCount, categories, query, categoryId, hasOffers }) {
  const { enter } = useStorefrontAccess();
  const { key: locationKey } = useLocation();
  const [search, setSearch] = useState(query);
  const departments = useRef(null);

  useEffect(() => {
    if (departments.current) departments.current.open = false;
  }, [locationKey]);

  useEffect(() => {
    function dismissOutside(event) {
      const menu = departments.current;
      if (menu?.open && !menu.contains(event.target)) menu.open = false;
    }
    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, []);

  function submitSearch(event) {
    event.preventDefault();
    enter(catalogLink({ query: search.trim() }));
  }

  return (
    <header className="dd-header">
      <a className="dd-skip" href="#main">Skip to main content</a>
      <div className="dd-topline"><div className="dd-shell"><span>Wholesale marketplace for businesses</span><Link to="/#how-it-works">How it works</Link></div></div>
      <div className="dd-shell dd-header-row">
        <Link to="/" className="dd-brand"><BrandMark /></Link>
        <form className="dd-search" role="search" onSubmit={submitSearch}>
          <Search size={19} aria-hidden="true" />
          <label className="sr-only" htmlFor="storefront-search">Search products</label>
          <input id="storefront-search" type="search" maxLength={100} value={search}
            onChange={(event) => setSearch(event.target.value)} placeholder="Search products" />
          <button type="submit" aria-label="Submit product search"><Search size={17} aria-hidden="true" /><span>Search</span></button>
        </form>
        <nav className={`dd-actions${showShoppingActions ? ' dd-actions-buyer' : ''}`} aria-label="Account and shopping">
          <EntryLink aria-label={accountLabel}><UserRound size={19} aria-hidden="true" /><span>{accountLabel}</span></EntryLink>
          {accountLabel === 'Sign in' && <Link className="dd-register" to="/register">Register</Link>}
          {showShoppingActions && <>
            <EntryLink to="/vendor/wishlist" aria-label="Wishlist"><Heart size={19} aria-hidden="true" /></EntryLink>
            <EntryLink to="/vendor/cart" aria-label={cartCount ? `Cart, ${cartCount} ${cartCount === 1 ? 'product' : 'products'}` : 'Cart'}>
              <ShoppingCart size={19} aria-hidden="true" />{cartCount > 0 && <small>{cartCount}</small>}
            </EntryLink>
          </>}
        </nav>
      </div>
      <div className="dd-nav-border">
        <div className="dd-shell dd-nav-layout">
        <details className="dd-menu" ref={departments} onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
            event.currentTarget.open = false;
          }
        }} onKeyDown={(event) => {
          if (event.key === 'Escape' && event.currentTarget.open) {
            event.currentTarget.open = false;
            event.currentTarget.querySelector('summary')?.focus();
          }
        }}>
          <summary><Grid2X2 size={17} aria-hidden="true" /> Departments <ChevronDown size={15} aria-hidden="true" /></summary>
          <nav aria-label="All departments">
            <EntryLink to="/#categories">Shop by category</EntryLink>
            {categories.map((category) => <EntryLink key={category.id} to={catalogLink({ categoryId: category.id })}>{category.name}</EntryLink>)}
            <EntryLink to="/#bulk">Bulk buying</EntryLink>
            {hasOffers && <EntryLink to="/#active-offer">Offers</EntryLink>}
          </nav>
        </details>
        <nav className="dd-category-nav" aria-label="Shop departments">
          <EntryLink to={catalogLink()} className="dd-all-products"><Grid2X2 size={17} aria-hidden="true" /> All products</EntryLink>
          {categories.map((category) => (
            <EntryLink key={category.id} to={catalogLink({ categoryId: category.id })} className="dd-department-shortcut"
              aria-current={categoryId === category.id ? 'true' : undefined}>{category.name}</EntryLink>
          ))}
          <EntryLink to="/#bulk" className="dd-department-shortcut">Bulk buying</EntryLink>
          {hasOffers && <EntryLink to="/#active-offer" className="dd-department-shortcut">Offers</EntryLink>}
        </nav>
        </div>
      </div>
    </header>
  );
}
