import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiFolder, FiPackage, FiPlus } from 'react-icons/fi';
import { inr, OperationsTable, OpsStatus, Paginator, useOperationsResource } from '../../components/superadmin/OperationsView';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import superAdminService from '../../services/superAdminService';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';
import AddCatalogueForm from './AddCatalogueForm';

function CatalogLabel({ name, image, icon: Icon }) {
  return <div className="flex min-w-36 items-center gap-3">
    {image ? <img src={resolveUploadUrl(image)} alt="" loading="lazy" className="size-10 shrink-0 rounded-lg border object-contain" />
      : <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500"><Icon aria-hidden="true" /></span>}
    <strong>{name}</strong>
  </div>;
}

export default function SupplierWorkspaceCatalog({ supplierId, section, onChange }) {
  const categories = section === 'categories';
  const name = categories ? 'Categories' : 'Products';
  const [term, setTerm] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState('');
  const search = useDebouncedValue(term.trim(), 220);
  const load = useCallback(async () => {
    const query = { search, page, limit: 10, status };
    const response = categories
      ? await superAdminService.getSupplierCategories(supplierId, { ...query, productLinkedOnly: true })
      : await superAdminService.getSupplierProducts(supplierId, query);
    return response?.data ?? response;
  }, [categories, page, search, status, supplierId]);
  const resource = useOperationsResource(load, `Unable to load supplier ${section}.`);
  const listing = resource.data;
  const categoryPath = (categoryId) => `/supplier-dashboard/suppliers/${supplierId}/categories/${categoryId}`;
  const columns = categories ? [
    { key: 'name', label: 'Category', render: (value, row) => <CatalogLabel name={value} image={row.image} icon={FiFolder} /> },
    { key: 'productCount', label: 'Supplier Products' },
    { key: 'status', label: 'Status', render: (value) => <OpsStatus value={value} /> },
    { key: 'actions', label: 'Actions', render: (_, row) => <Link className="sa-link" to={categoryPath(row.categoryId)}>View products<span className="sr-only"> in {row.name}</span></Link> },
  ] : [
    { key: 'product', label: 'Product', render: (product) => <CatalogLabel name={product?.name || 'Product unavailable'} image={product?.imageUrl || product?.image} icon={FiPackage} /> },
    { key: 'category', label: 'Category', render: (_, row) => row.product?.category?.name || '—' },
    { key: 'currentSupplierPrice', label: 'Supplier Price', render: inr },
    { key: 'quantity', label: 'Available Quantity' },
    { key: 'minimumOrderQuantity', label: 'Minimum Order' },
    { key: 'availabilityStatus', label: 'Availability', render: (value) => <OpsStatus value={value} /> },
    { key: 'isActive', label: 'Product Status', render: (_, row) => row.product ? <OpsStatus value={row.product.isActive === false ? 'INACTIVE' : 'ACTIVE'} /> : '—' },
    { key: 'actions', label: 'Actions', render: (_, row) => row.product?.categoryId && <Link className="sa-link" to={categoryPath(row.product.categoryId)}>Manage<span className="sr-only"> {row.product.name}</span></Link> },
  ];
  return <section className="sa-page">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-semibold">{name}</h2>
      {!categories && <button type="button" className="sa-button" onClick={() => setAdding(true)}><FiPlus aria-hidden="true" /> Add Product</button>}
    </div>
    {notice && <p role="status" className="sa-success">{notice}</p>}
    <OperationsTable label={name} resource={resource} rows={categories ? listing?.categories : listing?.mappings}
      columns={columns} empty={search || status !== 'all' ? 'No records match these filters.' : `No supplier ${section} yet.`}
      toolbar={<div className="sa-ops-toolbar">
        <label className="sa-query">Search {section}<input value={term} maxLength={100}
          onChange={(event) => { setPage(1); setTerm(event.target.value); }} /></label>
        <label>Status<select value={status} onChange={(event) => { setPage(1); setStatus(event.target.value); }}>
          <option value="all">All statuses</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option>
        </select></label>
      </div>}
      pagination={<Paginator page={page} pages={listing?.pages} total={listing?.total} loading={resource.loading} onPage={setPage} />} />
    {adding && <AddCatalogueForm mode="offer" supplierId={supplierId} existingOnly onClose={() => setAdding(false)}
      onSaved={(message) => { setAdding(false); setNotice(message); setPage(1); resource.refresh(); onChange(); }} />}
  </section>;
}
