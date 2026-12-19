import { useCallback, useState } from 'react';
import { FiBox, FiPlus } from 'react-icons/fi';
import { useSearchParams } from 'react-router-dom';
import Modal from '../../components/superadmin/Modal';
import { dateLabel, FilterSelect, inr, ListState, OperationsHeading, OperationsTable, OpsStatus, Paginator, Summary, useOperationsResource } from '../../components/superadmin/OperationsView';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import useCategories from '../../hooks/useCategories';
import catalog from '../../services/procurementCatalogService';
import CommercialEditor from './CommercialEditor';
import SupplierQuotes from './SupplierQuotes';
import DeleteRequestDialog from '../../components/admin/DeleteRequestDialog';
import '../../layouts/superAdmin.css';

const statusOptions = [['draft', 'Procurement drafts'], ['unpriced', 'Awaiting pricing'], ['published', 'Published and active'], ['inactive', 'Inactive']];
const stockOptions = [['healthy', 'Healthy'], ['low', 'Low stock'], ['out', 'Out of stock'], ['no-supplier', 'No eligible supplier']];
const stockLabel = (value) => stockOptions.find(([key]) => key === value)?.[1];

export default function Catalogue({ inventory = false }) {
  const [params, setParams] = useSearchParams();
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [categoryId, setCategory] = useState('');
  const [selected, setSelected] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [supplier, setSupplier] = useState(null);
  const [sort, setSort] = useState('name');
  const [notice, setNotice] = useState('');
  const { categories } = useCategories({ staffCatalog: true });
  const search = useDebouncedValue(searchText, 250);
  const status = params.get('status') || '';
  const stock = params.get('stock') || '';
  const load = useCallback((signal) => catalog.staffProducts({ search, categoryId: categoryId || undefined, status: status || undefined, stock: stock || undefined, supplierId: supplier?._id, sort, page, limit: 20 }, signal),
    [search, categoryId, status, stock, supplier?._id, sort, page]);
  const loadDetail = useCallback((signal) => catalog.staffProduct(selected, signal), [selected]);
  const list = useOperationsResource(load, 'Unable to load the catalogue.');
  const details = useOperationsResource(loadDetail, 'Unable to load product details.', Boolean(selected));

  function filter(key, value) {
    setPage(1);
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    });
  }

  const columns = [
    { key: 'name', label: 'Product', render: (_, row) => <span className="flex items-center gap-2">
      <span className="dd-product-image"><FiBox aria-hidden="true" />{(row.imageUrl || row.image) &&
        <img src={row.imageUrl || row.image} alt="" onError={(event) => { event.currentTarget.hidden = true; }} />}</span>
      <span>{row.name}<small className="block text-slate-600">{[row.sku, row.unit, row.packSize].filter(Boolean).join(' · ')}</small></span>
    </span> },
    { key: 'category', label: 'Category', render: (value) => value?.name || 'Unavailable' },
    ...(!inventory ? [
      { key: 'price', label: 'Selling price', render: (value) => value > 0 ? inr(value) : 'Awaiting price' },
      { key: 'gst', label: 'GST', render: (value) => value == null ? 'Unavailable' : value + '%' },
      { key: 'moq', label: 'MOQ', render: (_, row) => row.minOrderQty || row.moq || 1 },
      { key: 'catalogScope', label: 'Publication', render: (value, row) => value === 'SUPPLIER_ONLY'
        ? 'Draft' : row.isActive === false || row.category?.isActive === false ? 'Inactive' : 'Published' },
    ] : [
      { key: 'reorderLevel', label: 'Reorder threshold', render: (value) => value ?? 'Not configured' },
      { key: 'stockStatus', label: 'Inventory status', render: (value) => <OpsStatus value={value} label={stockLabel(value)} /> },
      { key: 'inventoryUpdatedAt', label: 'Inventory updated', render: dateLabel },
    ]),
    { key: 'supplierCount', label: 'Eligible / mapped suppliers', render: (value, row) => row.eligibleSupplierCount + ' / ' + value },
    { key: 'stock', label: 'Checkout stock' },
    { key: '_id', label: 'Actions', render: (id, row) => <div className="sa-row-actions">
      <button type="button" className="sa-action" onClick={() => { setNotice(''); setSelected(id); }}>
        {inventory ? 'View inventory' : 'Configure listing'}<span className="sr-only"> for {row.name}</span>
      </button>
      {!inventory && <button type="button" className="sa-action" aria-label={'Request deletion of ' + row.name} onClick={() => setDeleteTarget({ ...row, id })}>Request deletion</button>}
    </div> },
  ];
  const summary = list.data?.summary;

  return <div className="sa-page">
    <OperationsHeading title={inventory ? 'Inventory' : 'Products'} description={inventory
      ? 'Monitor checkout stock and supplier quotes for the shared catalogue.'
      : 'Set customer prices and publication for products in the global catalogue.'} refresh={list.refresh} loading={list.loading} actions={!inventory && <button type="button" className="sa-button" onClick={() => filter('status', 'draft')}><FiPlus aria-hidden="true" /> Add Product to Store</button>} />
    {notice && <p role="status">{notice}</p>}
    {deleteTarget && <DeleteRequestDialog target={deleteTarget} entityType="PRODUCT" onClose={() => setDeleteTarget(null)}
      onSent={() => { setDeleteTarget(null); setNotice('Deletion request sent to Super Admin for approval.'); }} />}
    {!inventory && summary && <Summary label="Catalogue totals" items={[
      ['Catalogue products', summary.total ?? 0],
      ['With checkout stock', summary.available ?? 0, '', () => filter('stock', 'healthy')],
      ['Low stock', summary.low ?? 0, '', () => filter('stock', 'low')],
      ['No eligible supplier', summary.noSupplier ?? 0, '', () => filter('stock', 'no-supplier')],
    ]} />}
    {inventory && summary && <Summary label="Inventory totals" items={[
      ['Monitored products', summary.total || 0], ['In stock', summary.available || 0, 'Checkout stock'],
      ['Low stock', summary.low || 0, '', () => filter('stock', 'low')],
      ['Out of stock', summary.out || 0, '', () => filter('stock', 'out')],
      ['No eligible supplier', summary.noSupplier || 0, '', () => filter('stock', 'no-supplier')],
    ]} />}
    <OperationsTable label={inventory ? 'Inventory' : 'Catalogue products'} rows={list.data?.products} resource={list}
      columns={columns} empty="No catalogue products match these filters."
      pagination={<Paginator page={page} pages={list.data?.pages} loading={list.loading} onPage={setPage} />}
      toolbar={<div className="sa-ops-toolbar">
        <label className="sa-query">Search products<input maxLength={100} placeholder="Name or SKU" value={searchText}
          onChange={(event) => { setPage(1); setSearchText(event.target.value); }} /></label>
        <FilterSelect label="Category" options={categories.map((row) => [row.id, row.name])} value={categoryId}
          onChange={(value) => { setPage(1); setCategory(value); }} />
        {!inventory && <FilterSelect label="Publication" options={statusOptions} value={status} onChange={(value) => filter('status', value)} />}
        <FilterSelect label="Stock or sourcing" options={stockOptions} value={stock} onChange={(value) => filter('stock', value)} />
        {inventory && <FilterSelect label="Sort inventory" all="Name" value={sort === 'name' ? '' : sort}
          options={[[ 'stock', 'Lowest stock' ], [ 'updated', 'Recently updated' ]]}
          onChange={(value) => { setPage(1); setSort(value || 'name'); }} />}
        {supplier && <button className="sa-action" type="button" onClick={() => { setPage(1); setSupplier(null); }}>Clear supplier {supplier.supplierName}</button>}
        {!inventory && status === 'draft' && <p className="sa-ops-muted">Select a draft below. New product identities are created in the global catalogue by Super Admin.</p>}
      </div>} />
    {selected && (inventory && details.data ? <Modal variant="management" presentation="drawer" isOpen title={details.data.name} onClose={() => setSelected('')}>
      <section className="dd-detail-section">
        <h3>Checkout inventory</h3>
        <dl className="dd-detail-grid">
          <div><dt>Checkout stock</dt><dd>{details.data.stock ?? 0}</dd></div>
          <div><dt>Reorder threshold</dt><dd>{details.data.inventory?.reorderLevel ?? 'Not configured'}</dd></div>
          <div><dt>Updated</dt><dd>{dateLabel(details.data.inventory?.updatedAt)}</dd></div>
        </dl>
      </section>
      <section className="dd-detail-section">
        <h3>Supplier sourcing</h3>
        <SupplierQuotes suppliers={details.data.suppliers} onFilter={(vendor) => { setPage(1); setSupplier(vendor); setSelected(''); }} />
      </section>
    </Modal> : details.data ? <CommercialEditor key={selected} product={details.data} onClose={() => setSelected('')}
      onSaved={() => { setSelected(''); setNotice('Customer listing saved.'); list.refresh(); }} />
      : <Modal variant="management" isOpen title="Product details" onClose={() => setSelected('')}>
        <ListState resource={details} empty="Product unavailable." />
      </Modal>)}
  </div>;
}
