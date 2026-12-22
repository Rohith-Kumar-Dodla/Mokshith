import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { FiChevronRight } from 'react-icons/fi';
import CategoryTile from '../../components/vendor/CategoryTile';
import { StorefrontError, StorefrontSkeleton } from '../../components/vendor/StorefrontFeedback';
import useCategories from '../../hooks/useCategories';
import './shopping.css';

export default function Categories() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const shared = useOutletContext()?.categoryData;
  const filter = query.trim().toLowerCase();
  const { categories, pagination, loading, error, refetch } = useCategories({ page, search: filter, status: 'active' });
  const matches = pagination ? categories : categories.filter(category => !filter || category.name.toLowerCase().includes(filter));
  const visible = pagination ? matches : matches.slice((page - 1) * 10, page * 10);
  const pages = Math.max(1, pagination?.totalPages ?? Math.ceil(matches.length / 10));
  const children = filter ? [] : shared?.categories || categories;

  return <div className="vc-flow vc-flow-tight vd-shopping vd-category-page">
    <nav aria-label="Breadcrumb" className="vc-breadcrumb"><Link to="/vendor/dashboard">Home</Link><FiChevronRight /><span aria-current="page">Categories</span></nav>
    <div className="vc-heading"><h1>Shop by Category</h1><p>Explore ingredients, packaging, and everyday business supplies.</p></div>
    <div className="vc-search-row"><input className="vc-input" type="search" aria-label="Search categories" placeholder="Search categories"
      value={query} onChange={(event) => { setPage(1); setQuery(event.target.value); }} />
      {query && <button type="button" className="vc-outline" onClick={() => { setPage(1); setQuery(''); }}>Clear</button>}</div>
    {loading ? <StorefrontSkeleton label="Loading categories" categories count={10} />
      : error ? <StorefrontError message={error} retry={refetch} />
      : visible.length > 0 ? <div className="vc-category-grid">{visible.map(category =>
        <CategoryTile key={category.id} category={category} childrenCategories={children} />)}</div>
      : <div className="vc-panel vc-status"><h2>{filter ? 'No matching categories' : 'No categories available'}</h2>
        <Link className="vc-link" to="/vendor/products">Browse all products</Link></div>}
    <nav className="vc-pagination" aria-label="Category pages">
      <button type="button" className="vc-outline" disabled={loading || page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page} of {pages} · {pagination?.totalItems ?? matches.length} categories</span>
      <button type="button" className="vc-outline" disabled={loading || page >= pages} onClick={() => setPage(page + 1)}>Next</button>
    </nav>
  </div>;
}
