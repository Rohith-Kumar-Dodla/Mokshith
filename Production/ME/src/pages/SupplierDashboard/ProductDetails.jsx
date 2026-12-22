import { displayProductSku } from '../../utils/productMapper';
import { useCallback, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { inr, ListState, OperationsHeading, OperationsTable, OpsStatus, Summary, useOperationsResource } from '../../components/superadmin/OperationsView';
import Modal from '../../components/superadmin/Modal';
import superAdminService from '../../services/superAdminService';
import catalogService from '../../services/procurementCatalogService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import ProductEditor from './ProductEditor';

export default function ProductDetails() {
  const { productId } = useParams();
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const writing = useRef(false);
  const load = useCallback(async () => (await catalogService.products({ view: 'unique', productId, limit: 1 })).products[0] || null, [productId]);
  const resource = useOperationsResource(load, 'Unable to load this procurement product.');
  const product = resource.data;

  function edit(row) {
    setMessage(null);
    setEditing(row);
    setForm({ currentSupplierPrice: row.currentSupplierPrice ?? '', quantity: row.quantity || 0,
      minimumOrderQuantity: row.minimumOrderQuantity || 1, availabilityStatus: row.availabilityStatus });
  }

  async function update(event) {
    event.preventDefault();
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    setMessage(null);
    try {
      const changedPrice = form.currentSupplierPrice !== '' && Number(form.currentSupplierPrice) !== editing.currentSupplierPrice;
      if (changedPrice && form.availabilityStatus === 'INACTIVE') throw new Error('Save an active association before changing its price.');
      await superAdminService.updateSupplierProduct(editing.supplierId, editing._id, {
        quantity: Number(form.quantity), minimumOrderQuantity: Number(form.minimumOrderQuantity), availabilityStatus: form.availabilityStatus,
      });
      if (changedPrice) await superAdminService.updateSupplierProductPrice(editing.supplierId, editing._id, Number(form.currentSupplierPrice));
      setEditing(null);
      resource.refresh();
      setMessage({ text: 'Supplier association saved.' });
    } catch (error) {
      setMessage({ error: true, text: getUserFacingErrorMessage(error, 'Unable to save the supplier association.') });
      resource.refresh();
    } finally { writing.current = false; setBusy(false); }
  }

  const columns = [
    { key: 'supplier', label: 'Supplier', render: (value) => <Link className="sa-link" to={`/supplier-dashboard/suppliers/${value._id}`}>{value.supplierName}</Link> },
    { key: 'currentSupplierPrice', label: 'Procurement quote', render: inr },
    { key: 'quantity', label: 'Recorded quantity' }, { key: 'minimumOrderQuantity', label: 'Minimum quantity' },
    { key: 'availabilityStatus', label: 'Association status', render: (value) => <OpsStatus value={value} /> },
    { key: 'actions', label: 'Actions', render: (_, row) => <button className="sa-action" type="button" onClick={() => edit(row)}>Manage Association</button> },
  ];
  return <div className="sa-page">
    <Link className="sa-link" to="/supplier-dashboard/products">Back to Products</Link>
    <OperationsHeading title={product?.name || 'Procurement product'} description={product ? [displayProductSku(product.sku), product.category?.name, product.unit, product.packSize].filter(Boolean).join(' · ') : ''}
      refresh={resource.refresh} loading={resource.loading} />
    {message && !editing && <p role={message.error ? 'alert' : 'status'} className={message.error ? 'sa-error' : 'sa-success'}>{message.text}</p>}
    {!product ? <div className="sa-panel"><ListState resource={resource} empty="This procurement product is unavailable." /></div> : <>
      <Summary label="Product sourcing summary" items={[
        ['Associated suppliers', product.supplierCount],
        ['Price comparison', product.priceComparison ? inr(product.priceComparison.minimum) : 'Compare individual quotes',
          'A shared tax basis is needed to rank supplier prices.'],
      ]} />
      <div className="flex justify-end"><button type="button" className="sa-button" onClick={() => setAdding(true)}>Associate Suppliers</button></div>
      <OperationsTable label="Supplier associations" rows={product.associations} columns={columns} resource={resource} empty="No suppliers are associated with this product." />
    </>}
    {adding && <ProductEditor product={product} onClose={() => { setAdding(false); resource.refresh(); }} />}
    <Modal variant="management" title="Manage Association" isOpen={Boolean(editing)} onClose={() => { if (!busy) setEditing(null); }}>
      {editing && <form className="sa-form" onSubmit={update}>
        <p className="text-sm">{editing.supplier?.supplierName}</p>
        {message && <p role="alert" className="sa-error">{message.text}</p>}
        <label>Procurement price (INR)<input type="number" min="0.01" step="0.01" value={form.currentSupplierPrice}
          onChange={(event) => setForm({ ...form, currentSupplierPrice: event.target.value })} /></label>
        <label>Recorded quantity<input type="number" required min="0" step="1" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} /></label>
        <label>Minimum quantity<input type="number" required min="1" step="1" value={form.minimumOrderQuantity} onChange={(event) => setForm({ ...form, minimumOrderQuantity: event.target.value })} /></label>
        <label>Association status<select value={form.availabilityStatus} onChange={(event) => setForm({ ...form, availabilityStatus: event.target.value })}>
          <option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option>
        </select></label>
        <div className="sa-form-footer"><button className="sa-action" type="button" disabled={busy} onClick={() => setEditing(null)}>Cancel</button>
          <button className="sa-button" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save Association'}</button></div>
      </form>}
    </Modal>
  </div>;
}
