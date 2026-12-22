import { useCallback, useRef, useState } from 'react';
import { FiBox, FiEdit2, FiPlus, FiSliders, FiTrash2 } from 'react-icons/fi';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/superadmin/Modal';
import DeleteRequestDialog from '../../components/admin/DeleteRequestDialog';
import { FilterSelect, inr, ListState, OperationsHeading, OperationsTable, OpsStatus, Paginator, useOperationsResource } from '../../components/superadmin/OperationsView';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import useCategories from '../../hooks/useCategories';
import catalog from '../../services/procurementCatalogService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';
import CommercialEditor from './CommercialEditor';
import ProductIdentityEditor from './ProductIdentityEditor';
import './productManagement.css';

const stockOptions = [['healthy', 'Healthy stock'], ['low', 'Low stock'], ['out', 'Out of stock'], ['no-supplier', 'No eligible supplier']];
const formatQuantity = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 3 });
const stockLabel = (quantity, unit) => quantity == null ? '—' : `${formatQuantity.format(quantity)}${unit && unit !== 'unit' ? ' ' + unit : ''}`;

function RemoveProduct({ product, onClose, onSaved }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);
  async function confirm(event) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await catalog.removeProduct(product._id, product.updatedAt);
      onSaved(result.message);
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to remove this product.'));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return <Modal variant="management" isOpen title="Permanently delete product?" onClose={() => !pending.current && onClose()}>
    <form className="sa-form" onSubmit={confirm}>
      <p className="break-words"><strong>{product.name}</strong> will be permanently removed from catalogue use.</p>
      <p>Order history, financial records and stock required for operations will be retained.</p>
      {error && <p role="alert" className="sa-error">{error}</p>}
      <div className="sa-form-footer">
        <button type="button" className="sa-action" disabled={busy} onClick={onClose}>Cancel</button>
        <button type="submit" className="min-h-10 rounded-lg bg-red-700 px-3 font-semibold text-white hover:bg-red-800 disabled:opacity-50" disabled={busy}>
          {busy ? 'Removing…' : 'Permanently Delete'}
        </button>
      </div>
    </form>
  </Modal>;
}

export default function ProductManagement() {
  const { role } = useAuth();
  const privileged = role === 'super-admin';
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const { categories } = useCategories({ staffCatalog: true });
  const search = useDebouncedValue(query.trim(), 250);
  const categoryId = params.get('category') || '';
  const productStatus = params.get('productStatus') || '';
  const publicationStatus = params.get('publication') || '';
  const legacyStatus = params.get('status') || '';
  const stock = params.get('stock') || '';
  const load = useCallback((signal) => catalog.staffProducts({
    view: 'management', search, categoryId: categoryId || undefined, productStatus: productStatus || undefined,
    publicationStatus: publicationStatus || undefined, status: legacyStatus || undefined, stock: stock || undefined, page, limit: 10,
  }, signal), [search, categoryId, productStatus, publicationStatus, legacyStatus, stock, page]);
  const list = useOperationsResource(load, 'Unable to load products.');
  const id = modal?.mode === 'edit' || modal?.mode === 'configure' ? modal.row._id : '';
  const loadProduct = useCallback((signal) => catalog.staffProduct(id, signal), [id]);
  const detail = useOperationsResource(loadProduct, 'Unable to load product details.', Boolean(id));
  const close = () => setModal(null);
  const saved = (message) => { setNotice(message); close(); setPage(1); list.refresh(); };

  function filter(key, value) {
    setPage(1);
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (key === 'productStatus' || key === 'publication') next.delete('status');
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    });
  }

  const columns = [
    { key: 'name', label: 'Product Name', render: (name, row) => <div className="dd-product-name">
      <span className="dd-product-image"><FiBox aria-hidden="true" />
        {(row.imageUrl || row.image) && <img src={resolveUploadUrl(row.imageUrl || row.image)} alt="" loading="lazy"
          onError={(event) => { event.currentTarget.hidden = true; }} />}
      </span><span>{name}</span>
    </div> },
    { key: 'category', label: 'Category', render: (value) => value?.name || '—' },
    { key: 'price', label: 'Selling Price', render: (value) => value > 0 ? <strong>{inr(value)}</strong> : 'Not configured' },
    { key: 'gst', label: 'GST', render: (value) => value == null ? '-' : `${value}%` },
    { key: 'moq', label: 'MOQ', render: (_, row) => row.minOrderQty || row.moq || 1 },
    { key: 'status', label: 'Status', render: (_, row) => {
      const draft = row.catalogScope === 'SUPPLIER_ONLY';
      const status = row.isActive === false ? 'inactive' : draft ? 'draft' : 'active';
      return <div className="dd-product-status">
        <OpsStatus value={status} />
        {status !== 'draft' && <small>{draft ? 'Draft' : 'Published'}</small>}
      </div>;
    } },
    { key: 'currentStock', label: 'Supplier Stock', render: (value, row) => stockLabel(value, row.unit) },
    { key: 'stock', label: 'Warehouse Stock', render: (value, row) => stockLabel(value, row.unit) },
    { key: 'checkoutStock', label: 'Fulfilled Sales', render: (value, row) => stockLabel(value, row.unit) },
    { key: 'remainingStock', label: 'Available to Sell', render: (value, row) => <span className={row.stockStatus === 'low' ? 'dd-product-low' : undefined}>
      {stockLabel(value, row.unit)}
      {row.vendorPurchasable === false && <small className="block">{value > 0 && value < row.minimumOrderQuantity ? 'Below minimum order' : 'Unavailable to vendors'}</small>}
      {row.vendorPurchasable && row.stockStatus === 'low' && <small className="block">Low stock</small>}
    </span> },
    { key: 'actions', label: 'Actions', render: (_, row) => <div className="dd-product-actions">
      {[['edit', 'Edit', FiEdit2], ['configure', 'Configure', FiSliders], ['delete', 'Delete', FiTrash2]].map(([mode, title, Icon]) =>
        <button key={mode} type="button" onClick={() => { setNotice(''); setModal({ mode, row }); }} className="sa-action" data-action={mode}>
          <Icon aria-hidden="true" />{title}<span className="sr-only"> {row.name}</span>
        </button>)}
    </div> },
  ];
  return <div className="sa-page dd-products">
    <OperationsHeading title="Products" description="Manage product details, selling prices and publication."
      actions={<button type="button" className="sa-button" onClick={() => { setNotice(''); setModal({ mode: 'add' }); }}><FiPlus aria-hidden="true" /> Add Product</button>} />
    {notice && <p className="sa-success" role="status">{notice}</p>}
    <p className="dd-stock-note">Available to Sell is warehouse stock after reservations. Supplier stock is available for procurement.</p>
    <OperationsTable label="Catalogue products" columns={columns} rows={list.data?.products} resource={list}
      empty="No products match these filters."
      toolbar={<div className="sa-ops-toolbar dd-product-filters">
        <label className="sa-query">Search products<input maxLength={100} placeholder="Name or SKU" value={query}
          onChange={(event) => { setQuery(event.target.value); setPage(1); }} /></label>
        <FilterSelect label="Category" all="All categories" options={categories.map(({ id, name }) => [id, name])} value={categoryId} onChange={(value) => filter('category', value)} />
        <FilterSelect label="Product Status" all="All products" options={['active', 'draft', 'inactive']} value={productStatus} onChange={(value) => filter('productStatus', value)} />
        <FilterSelect label="Publication Status" all="All publications"
          options={['published', 'draft']} value={publicationStatus || (legacyStatus === 'draft' ? 'draft' : '')} onChange={(value) => filter('publication', value)} />
        <FilterSelect label="Stock Availability" all="All stock levels" options={stockOptions} value={stock} onChange={(value) => filter('stock', value)} />
      </div>}
      pagination={<Paginator page={page} pages={list.data?.pages} total={list.data?.total} loading={list.loading} onPage={setPage} />} />
    {modal?.mode === 'add' && <CommercialEditor adding onClose={close} onSaved={saved} />}
    {id && (!detail.data ? <Modal variant="management" isOpen title="Product details" onClose={close}>
      <ListState resource={detail} empty="Product unavailable." />
    </Modal> : modal.mode === 'edit' ? <ProductIdentityEditor product={detail.data} categories={categories} canManageStatus={privileged} onClose={close} onSaved={saved} />
      : <CommercialEditor product={detail.data} onClose={close} onSaved={saved} />)}
    {modal?.mode === 'delete' && (privileged ? <RemoveProduct product={modal.row} onClose={close} onSaved={saved} />
      : <DeleteRequestDialog entityType="PRODUCT" permanentCatalogueRemoval target={modal.row} onClose={close}
        onSent={() => saved('Deletion request sent to Super Admin for approval.')} />)}
  </div>;
}
