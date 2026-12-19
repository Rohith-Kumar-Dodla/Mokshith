import { useRef, useState } from 'react';
import Modal from '../../components/superadmin/Modal';
import { inr } from '../../components/superadmin/OperationsView';
import catalog from '../../services/procurementCatalogService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import SupplierQuotes from './SupplierQuotes';

export default function CommercialEditor({ product, onClose, onSaved }) {
  const draft = product.catalogScope === 'SUPPLIER_ONLY';
  const [form, setForm] = useState({
    price: product.price || '', gst: product.gst ?? '', moq: product.minOrderQty || product.moq || 1,
    bulkPricing: (product.bulkPricing || []).map(({ minQuantity, price }) => ({ minQuantity, price })),
    publication: draft ? 'draft' : 'preserve',
  });
  const [quantity, setQuantity] = useState(form.moq);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const change = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setPreview(null);
  };

  async function submit(event) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    const { publication, ...commercial } = form;
    const payload = { ...commercial, price: Number(form.price), gst: Number(form.gst), moq: Number(form.moq),
      bulkPricing: form.bulkPricing.map((tier) => ({ minQuantity: Number(tier.minQuantity), price: Number(tier.price) })) };
    try {
      if (event.nativeEvent.submitter?.value === 'preview') {
        setPreview(await catalog.previewCommercial({ ...payload, quantity: Number(quantity) }));
      } else {
        await catalog.saveCommercial(product._id, { ...payload, publication, version: product.updatedAt });
        onSaved();
      }
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to update the commercial configuration.'));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  const quotes = product.suppliers.filter((row) => row.eligible).map((row) => row.currentSupplierPrice);
  return <Modal variant="management" presentation="drawer" isOpen title="Configure customer listing" size="lg" onClose={() => { if (!pending.current) onClose(); }}>
    <form className="sa-form" onSubmit={submit}>
      <section className="dd-detail-section space-y-2">
        {(product.imageUrl || product.image) && <img src={product.imageUrl || product.image} alt="" className="size-16 rounded object-cover" />}
        <h3 className="font-semibold">{product.name}</h3>
        <p>{[product.sku, product.categoryId?.name, product.unit, product.packSize].filter(Boolean).join(' · ')}</p>
        {product.description && <p>{product.description}</p>}
      </section>
      <details className="dd-detail-section">
        <summary className="cursor-pointer font-semibold">Supplier quotes</summary>
        <SupplierQuotes suppliers={product.suppliers} />
      </details>
      {!!quotes.length && form.price > 0 && <p className="text-sm">Supplier quotes from {inr(Math.min(...quotes))} to {inr(Math.max(...quotes))}.
        {Number(form.price) < Math.max(...quotes) && ' The customer price is below one or more eligible quotes. Compare the tax basis before using these quotes to estimate margin.'}</p>}
      <fieldset disabled={busy} className="space-y-3">
        <legend className="font-semibold">Customer pricing</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          <label>Selling price before GST<input required type="number" min="0.01" step="0.01" value={form.price} onChange={(e) => change('price', e.target.value)} /></label>
          <label>GST percent<input required type="number" min="0" max="100" step="0.01" value={form.gst} onChange={(e) => change('gst', e.target.value)} /></label>
          <label>Minimum order quantity<input required type="number" min="1" step="1" value={form.moq} onChange={(e) => change('moq', e.target.value)} /></label>
        </div>
        <fieldset className="space-y-2">
          <legend className="font-semibold">Bulk pricing</legend>
          {form.bulkPricing.map((tier, index) => <div className="grid gap-2 sm:grid-cols-3" key={index}>
            {[['minQuantity', 'Minimum quantity', '1'], ['price', 'Unit price before GST', '0.01']].map(([key, label, step]) =>
              <label key={key}>{label}<input required type="number" min={step} step={step} value={tier[key]}
                onChange={(e) => change('bulkPricing', form.bulkPricing.map((row, i) => i === index ? { ...row, [key]: e.target.value } : row))} /></label>)}
            <button className="sa-action self-end" type="button" onClick={() => change('bulkPricing', form.bulkPricing.filter((_, i) => i !== index))}>Remove tier {index + 1}</button>
          </div>)}
          <button className="sa-action" type="button" disabled={form.bulkPricing.length >= 50}
            onClick={() => change('bulkPricing', [...form.bulkPricing, { minQuantity: '', price: '' }])}>Add tier</button>
        </fieldset>
        <label>Customer status<select value={form.publication} onChange={(e) => change('publication', e.target.value)}>
          {draft && <option value="draft">Keep procurement draft</option>}
          <option value="publish">Publish and activate</option>
          {!draft && <option value="preserve">Keep current publication status</option>}
        </select></label>
        <label>Example quantity<input type="number" min="1" step="1" value={quantity} onChange={(e) => { setQuantity(e.target.value); setPreview(null); }} /></label>
        <button className="sa-action" type="submit" value="preview">Preview quantity pricing</button>
      </fieldset>
      {preview && <p role="status">Base unit price {inr(preview.basePrice)} · Quantity discount {inr(preview.discountAmount)} ·
        Subtotal {inr(preview.itemTotal)} · GST {inr(preview.tax)} · Total {inr(preview.total)}</p>}
      {error && <p role="alert" className="sa-error">{error}</p>}
      <div className="sa-form-footer dd-dialog-actions"><button className="sa-action" type="button" disabled={busy} onClick={onClose}>Cancel</button>
        <button className="sa-button" type="submit" disabled={busy}>{busy ? 'Working…' : 'Save customer listing'}</button></div>
    </form>
  </Modal>;
}
