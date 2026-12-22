import { EntryLink, useStorefrontAccess } from './StorefrontAccess';
import { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, Search, ShoppingCart, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandMark from '../../components/BrandMark';
import { catalogLink, editorialCategoryImage } from './catalog';
import CatalogImage from './CatalogImage';

export default function StorefrontHeader({ accountLabel, showShoppingActions, cartCount, categories, query, categoryId }) {
  const { enter } = useStorefrontAccess();
  const [search, setSearch] = useState(query);
  const [compact, setCompact] = useState(() => window.scrollY > 120);
  const rail = useRef(null);
  const railId = useId();
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const nav = rail.current;
    function update() {
      const start = nav.scrollLeft <= 1;
      const end = nav.scrollLeft >= nav.scrollWidth - nav.clientWidth - 1;
      setEdges(current => current.start === start && current.end === end ? current : { start, end });
    }
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    for (const link of nav.children) observer.observe(link);
    nav.addEventListener('scroll', update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      nav.removeEventListener('scroll', update);
    };
  }, [categories]);

  function scrollCategories(direction) {
    const nav = rail.current;
    nav.scrollBy({ left: direction * nav.clientWidth * 0.8,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  useEffect(() => {
    function update() {
      setCompact(current => current ? window.scrollY > 60 : window.scrollY > 120);
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, []);
  function submitSearch(event) {
    event.preventDefault();
    enter(catalogLink({ query: search.trim() }));
  }

  return (
    <header className={`dd-header${compact ? ' dd-header-compact' : ''}`}>
      <a className="dd-skip" href="#main">Skip to main content</a>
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
      <div className="dd-nav-border dd-category-bar">
        <div className="dd-shell dd-category-controls">
          <button type="button" className="dd-category-arrow" aria-controls={railId} aria-label="Scroll categories left"
            disabled={edges.start} onClick={() => scrollCategories(-1)}><ChevronLeft size={20} aria-hidden="true" /></button>
          <nav id={railId} ref={rail} className="dd-category-nav" aria-label="Shop departments">
            {categories.map(category => (
              <EntryLink key={category.id} to={catalogLink({ categoryId: category.id })}
                aria-current={categoryId === category.id ? 'true' : undefined}>
                <span className="dd-nav-image" aria-hidden="true">
                  <CatalogImage src={category.storedImage} alt="" fallback={<CatalogImage src={editorialCategoryImage(category.name)} alt="" />} />
                </span>
                <span>{category.name}</span>
              </EntryLink>
            ))}
          </nav>
          <button type="button" className="dd-category-arrow" aria-controls={railId} aria-label="Scroll categories right"
            disabled={edges.end} onClick={() => scrollCategories(1)}><ChevronRight size={20} aria-hidden="true" /></button>
        </div>
      </div>
    </header>
  );
}
