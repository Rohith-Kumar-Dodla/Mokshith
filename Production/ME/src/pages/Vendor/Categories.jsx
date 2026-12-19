import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { FiChevronRight } from 'react-icons/fi';
import CategoryTile from '../../components/vendor/CategoryTile';
import { StorefrontError, StorefrontSkeleton } from '../../components/vendor/StorefrontFeedback';
import { parentCategoryId } from '../Home/catalog';
import useCategories from '../../hooks/useCategories';

export default function Categories() {
  const [query, setQuery] = useState('');
  const shared = useOutletContext()?.categoryData;
  const local = useCategories({ autoLoad: !shared });
  const { categories = [], loading, error, refetch } = shared || local;
  const filter = query.trim().toLowerCase();
  const matches = categories.filter(category => filter ? category.name.toLowerCase().includes(filter) : !parentCategoryId(category));

  return <div className="vc-flow vc-flow-tight">
    <nav aria-label="Breadcrumb" className="vc-breadcrumb"><Link to="/vendor/dashboard">Home</Link><FiChevronRight /><span aria-current="page">Categories</span></nav>
    <div className="vc-heading"><h1>Shop by category</h1><p>Explore ingredients, packaging, and everyday business supplies.</p></div>
    <div className="vc-search-row"><input className="vc-input" type="search" aria-label="Search categories" placeholder="Search categories"
      value={query} onChange={(event) => setQuery(event.target.value)} />
      {query && <button type="button" className="vc-outline" onClick={() => setQuery('')}>Clear</button>}</div>
    {loading ? <StorefrontSkeleton label="Loading categories" categories count={6} />
      : error ? <StorefrontError message={error} retry={refetch} />
      : matches.length > 0 ? <div className="vc-category-grid">{matches.map(category =>
        <CategoryTile key={category.id} category={category} childrenCategories={filter ? [] : categories} />)}</div>
      : <div className="vc-panel vc-status"><h2>{filter ? 'No matching categories' : 'No categories available'}</h2>
        <Link className="vc-link" to="/vendor/products">Browse all products</Link></div>}
  </div>;
}
