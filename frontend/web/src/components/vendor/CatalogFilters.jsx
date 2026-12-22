

export default function CatalogFilters({ params, categories, facets, update, clear }) {
  const brands = [...new Set([...(facets.brands || []), ...params.getAll('brand')])].sort();
  return <div className="vc-filter-fields vd-filter-fields">
    <label>Category<select className="vc-input" value={params.get('categoryId') || ''} onChange={event => update('categoryId', event.target.value)}>
      <option value="">All categories</option>{categories.map(category =>
        <option value={category.id} key={category.id}>{category.name}</option>)}
    </select></label>
    {!!brands.length && <fieldset><legend>Brand</legend>{brands.map(brand => <label key={brand} className="vc-filter-check">
      <input type="checkbox" checked={params.getAll('brand').includes(brand)} onChange={event => update('brand', event.target.checked ? [...params.getAll('brand'), brand] : params.getAll('brand').filter(value => value !== brand))} />{brand}
    </label>)}</fieldset>}
    <fieldset><legend>Offers</legend>
      <label className="vc-filter-check"><input type="checkbox" checked={params.get('bulk') === '1'} onChange={event => update('bulk', event.target.checked ? '1' : '')} /> Bulk Savings</label>
      <label className="vc-filter-check"><input type="checkbox" checked={params.get('offers') === '1'} onChange={event => update('offers', event.target.checked ? '1' : '')} /> Active offers</label>
    </fieldset>
    <button type="button" className="vc-outline" onClick={clear}>Clear All</button>
  </div>;
}
