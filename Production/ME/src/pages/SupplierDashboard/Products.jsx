import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import { FilterSelect, inr, OperationsHeading, OperationsTable, Paginator, useOperationsResource } from '../../components/superadmin/OperationsView';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import superAdminService from '../../services/superAdminService';
import catalogService from '../../services/procurementCatalogService';
import AddCatalogueForm from './AddCatalogueForm';

const asData = (result) => result?.data ?? result;
const columns = [
  { key: 'name', label: 'Product', render: (name) => <strong>{name}</strong> },
  { key: 'category', label: 'Category', render: (value) => value?.name || 'Uncategorized' },
  { key: 'unit', label: 'Unit / pack', render: (value, row) => [value, row.packSize].filter(Boolean).join(' · ') },
  { key: 'supplierCount', label: 'Suppliers' },
  { key: 'priceComparison', label: 'Procurement quotes', render: (value, row) => value ? inr(value.minimum) : row.supplierCount ? 'Compare individual quotes' : 'No supplier quotes' },
  { key: 'catalogScope', label: 'Listing', render: (value, row) => value === 'SUPPLIER_ONLY' ? 'Procurement only' : row.isActive ? 'Customer listing' : 'Inactive listing' },
  { key: 'actions', label: 'Action', render: (_, row) => <Link className="sa-action" to={`/supplier-dashboard/products/${row._id}`}>View Suppliers</Link> },
];

export default function Products({ fixedCategory, fixedSupplier, embedded = false }) {
  const [params] = useSearchParams();
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState(fixedCategory || params.get('categoryId') || '');
  const [supplier, setSupplier] = useState(fixedSupplier || '');
  const [status, setStatus] = useState('');
  const [term, setTerm] = useState('');
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState('');
  const search = useDebouncedValue(term, 260);
  const load = useCallback(() => catalogService.products({ view: 'unique', search, categoryId: category || undefined, supplierId: supplier || undefined,
    status: status || undefined, page, limit: 10 }), [search, category, supplier, status, page]);
  const resource = useOperationsResource(load, 'Unable to load procurement products.');
  const loadFilters = useCallback(async () => {
    const [categories, suppliers] = await Promise.all([superAdminService.getSupplierNetworkCategories({ limit: 100 }), superAdminService.getSuppliers({ limit: 100 })]);
    return { categories: asData(categories)?.categories, suppliers: asData(suppliers)?.suppliers };
  }, []);
  const filters = useOperationsResource(loadFilters, 'Unable to load supplier or category filters.');

  return <div className="sa-page">
    {!embedded && <OperationsHeading title="Products" description="Manage shared product identities and their supplier associations." refresh={resource.refresh} loading={resource.loading} />}
    <div className="flex justify-end"><button type="button" className="sa-button" onClick={() => setAdding(true)}><FiPlus aria-hidden="true" /> Add Product</button></div>
    {notice && <p role="status" className="sa-success">{notice}</p>}
    <OperationsTable label="Procurement products" rows={resource.data?.products} columns={columns} resource={resource} empty="No procurement products match these filters."
      toolbar={<div className="sa-ops-toolbar">
        <label className="sa-query">Search products<input placeholder="Product name or SKU" maxLength={100} value={term}
          onChange={(event) => { setTerm(event.target.value); setPage(1); }} /></label>
        {!fixedCategory && <label>Category<select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}>
          <option value="">All categories</option>{filters.data?.categories?.map((entry) => <option key={entry._id} value={entry._id}>{entry.name}</option>)}
        </select></label>}
        {!fixedSupplier && <label>Supplier<select value={supplier} onChange={(event) => { setSupplier(event.target.value); setPage(1); }}>
          <option value="">All suppliers</option>{filters.data?.suppliers?.map((entry) => <option key={entry._id} value={entry._id}>{entry.supplierName}</option>)}
        </select></label>}
        <FilterSelect label="Association status" value={status} options={['ACTIVE', 'INACTIVE']} onChange={(value) => { setStatus(value); setPage(1); }} />
        {filters.error && <p role="alert">{filters.error} <button className="sa-action" onClick={filters.refresh}>Retry filters</button></p>}
      </div>} pagination={<Paginator page={page} pages={resource.data?.pages} total={resource.data?.total} loading={resource.loading} onPage={setPage} />} />
    {adding && <AddCatalogueForm mode={fixedSupplier ? 'offer' : 'master'} supplierId={fixedSupplier} onClose={() => setAdding(false)}
      onSaved={message => { setAdding(false); setNotice(message); resource.refresh(); }} />}
  </div>;
}
