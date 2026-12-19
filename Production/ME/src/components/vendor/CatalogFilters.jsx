const validAvailability = ['in_stock', 'out_of_stock'];

export function readCatalogFilters(params, canSort) {
  const availability = params.get('availability');
  return {
    categoryId: params.get('categoryId') || '',
    bulk: params.get('bulk') === '1',
    brands: params.getAll('brand'),
    priceRange: { min: params.get('min') || '', max: params.get('max') || '' },
    availability: validAvailability.includes(availability) ? availability : 'all',
    sortBy: canSort && ['price_low', 'price_high'].includes(params.get('sort')) ? params.get('sort') : 'relevance',
  };
}

export default function CatalogFilters({ filters, categories, brands, canSort, update, clear }) {
  const availableBrands = [...new Set([...brands, ...filters.brands])].sort();
  return <div className="vc-filter-fields">
    <label>Category<select className="vc-input" value={filters.categoryId} onChange={event => update('categoryId', event.target.value)}>
      <option value="">All categories</option>{categories.map(category =>
        <option value={category.id} key={category.id}>{category.name}</option>)}
    </select></label>
    {!canSort && <p className="vc-filter-note">Brand, price, bulk savings and availability filter the current page.</p>}
    <label className="vc-filter-check"><input type="checkbox" checked={filters.bulk}
      onChange={event => update('bulk', event.target.checked ? '1' : '')} /> Bulk Savings</label>
    <label>Availability<select className="vc-input" value={filters.availability} onChange={event => update('availability', event.target.value === 'all' ? '' : event.target.value)}>
      <option value="all">Any availability</option><option value="in_stock">In Stock</option><option value="out_of_stock">Out of Stock</option>
    </select></label>
    <fieldset><legend>Price range (₹)</legend><div className="vc-price-range">
      <input type="number" min={0} className="vc-input" aria-label="Minimum price" placeholder="Min" value={filters.priceRange.min}
        onChange={event => update('min', event.target.value)} />
      <input type="number" min={0} className="vc-input" aria-label="Maximum price" placeholder="Max" value={filters.priceRange.max}
        onChange={event => update('max', event.target.value)} />
    </div></fieldset>
    {availableBrands.length > 0 && <label>Brand<select className="vc-input" value={filters.brands[0] || ''} onChange={event => update('brand', event.target.value)}>
      <option value="">All brands</option>{availableBrands.map(brand => <option key={brand}>{brand}</option>)}
    </select></label>}
    {canSort && <label>Sort by<select className="vc-input" value={filters.sortBy} onChange={event => update('sort', event.target.value)}>
      <option value="relevance">Newest First</option><option value="price_low">Price: Low to High</option>
      <option value="price_high">Price: High to Low</option>
    </select></label>}
    <button type="button" className="vc-outline" onClick={clear}>Clear All</button>
  </div>;
}
