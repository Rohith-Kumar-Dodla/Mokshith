import { useCallback, useEffect, useRef, useState } from 'react';
import Modal from '../../components/superadmin/Modal';
import CatalogueAutocomplete from '../../components/superadmin/CatalogueAutocomplete';
import { inr, ListState, useOperationsResource } from '../../components/superadmin/OperationsView';
import catalog from '../../services/procurementCatalogService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';
import SupplierQuotes from './SupplierQuotes';

const searchDrafts = async (filters, signal) =>
  (await catalog.staffProducts({ ...filters, status: 'awaiting-configuration' }, signal)).products;

export default function CommercialEditor({ product, adding = false, onClose, onSaved }) {
  const [choice, setChoice] = useState(null);
  const [name, setName] = useState('');
  const pending = useRef(false);
  const selectedId = choice?._id;
  const load = useCallback(signal => catalog.staffProduct(selectedId, signal), [selectedId]);
  const detail = useOperationsResource(load, 'Unable to load the selected product.', adding && Boolean(selectedId));
  const current = adding ? detail.data : product;
  const category = current?.categoryId?.name || choice?.category?.name || '';
  const image = current?.imageUrl || current?.image || choice?.imageUrl || choice?.image;

  return <Modal variant="management" presentation="drawer" isOpen title={adding ? 'Add Product' : 'Configure customer listing'} size="lg"
    onClose={() => { if (!pending.current) onClose(); }}>
    <CommercialFields key={current?._id || 'empty'} product={current} adding={adding} pending={pending} onClose={onClose} onSaved={onSaved}
      identity={adding && <>
        <CatalogueAutocomplete label="Product Name" value={name} selection={choice} load={searchDrafts}
          placeholder="Search master products awaiting pricing" empty="No matching master products."
          onChange={value => { setName(value); setChoice(null); }}
          onSelect={entry => { setName(entry.name); setChoice(entry); }}
          renderOption={entry => <>{entry.name}<small className="block text-slate-600">{entry.category?.name}</small></>} />
        <label>Product Category<input readOnly value={category} /></label>
        <div className="space-y-1"><span className="block font-medium">Product Image</span>
          {image ? <img src={resolveUploadUrl(image)} alt={choice?.name || current?.name} className="size-20 rounded border object-contain" />
            : <p className="text-sm text-slate-600">{choice ? 'No image on file.' : 'Select a master product to see its image.'}</p>}</div>
        {current?.description && <p className="break-words text-sm">{current.description}</p>}
        {(detail.error || detail.loading) && <ListState resource={detail} />}
      </>} />
  </Modal>;
}

function CommercialFields({ product, adding, pending, identity, onClose, onSaved }) {
  const [form, setForm] = useState({
    price: product?.price || '', gst: product?.gst ?? '', moq: product?.minOrderQty || product?.moq || 1,
    bulkPricing: (product?.bulkPricing || []).map(({ minQuantity, price }) => ({ minQuantity, price })),
    publication: 'draft-inactive',
  });
  const [quantity, setQuantity] = useState(form.moq);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const priceField = useRef(null);
  useEffect(() => {
    if (adding && product) priceField.current?.focus({ preventScroll: true });
  }, [adding, product]);
  const change = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setPreview(null);
  };

  async function submit(event) {
    event.preventDefault();
    if (pending.current) return;
    if (!product) return setError('Select an existing master product.');
    pending.current = true;
    setBusy(true);
    setError('');
    const { publication, ...commercial } = form;
    const payload = { ...commercial, price: Number(form.price), gst: Number(form.gst), moq: Number(form.moq),
      bulkPricing: form.bulkPricing.map((tier) => ({ minQuantity: Number(tier.minQuantity), price: Number(tier.price) })) };
    try {
      const action = event.nativeEvent.submitter?.value;
      if (action === 'preview') {
        setPreview(await catalog.previewCommercial({ ...payload, quantity: Number(quantity) }));
      } else {
        const destination = adding ? publication : action === 'publish' ? 'publish' : 'draft';
        const updated = await catalog.saveCommercial(product._id, { ...payload, publication: destination, version: product.updatedAt });
        onSaved(adding ? 'Customer listing saved.' : destination === 'draft' ? 'Product saved as a draft.'
          : updated.isActive === false ? 'Listing published. The product is inactive.' : 'Product published.');
      }
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to update the commercial configuration.'));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  const image = product?.imageUrl || product?.image;
  return <form className="sa-form" aria-label={adding ? 'Add Product' : 'Configure customer listing'} onSubmit={submit}>
      {adding ? <fieldset className="space-y-3" disabled={busy}>{identity}</fieldset> :
      <section className="dd-detail-section flex min-w-0 items-start gap-4">
        {image && <img src={resolveUploadUrl(image)} alt={product.name} className="size-20 shrink-0 rounded border object-contain" />}
        <div className="min-w-0 space-y-1">
          <h3 className="break-words font-semibold">{product.name}</h3>
          <p className="text-sm text-slate-600">{product.categoryId?.name || 'Category unavailable'}</p>
          {product.description && <p className="break-words">{product.description}</p>}
        </div>
      </section>}
      <div className="dd-detail-section">
        {product ? <SupplierQuotes suppliers={product.suppliers} productId={product._id} sellingPrice={form.price} />
          : <section aria-label="Supplier prices"><h3 className="font-semibold">Supplier prices</h3><p>Select a master product to see its supplier offers.</p></section>}
      </div>
      <fieldset disabled={busy || (adding && !product)} className="space-y-3">
        <legend className="font-semibold">Customer pricing</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          <label>{adding ? 'Customer-Facing Price (before GST)' : 'Selling price before GST'}<input ref={priceField} required type="number" min="0.01" step="0.01" value={form.price} onChange={(e) => change('price', e.target.value)} /></label>
          {adding && <label>Status<select required value={form.publication} onChange={e => change('publication', e.target.value)}>
            <option value="publish">Active</option><option value="draft-inactive">Inactive</option>
          </select></label>}
          <label>GST percent (optional)<input type="number" min="0" max="100" step="0.01" value={form.gst} onChange={(e) => change('gst', e.target.value)} /></label>
          {!adding && <label>Minimum order quantity<input required type="number" min="1" step="1" value={form.moq} onChange={(e) => change('moq', e.target.value)} /></label>}
        </div>
        <fieldset className="space-y-2">
          <legend className="font-semibold">Bulk pricing{adding && ' (optional)'}</legend>
          {form.bulkPricing.map((tier, index) => <div className="grid gap-2 sm:grid-cols-3" key={index}>
            {[['minQuantity', 'Minimum quantity', '1'], ['price', 'Unit price before GST', '0.01']].map(([key, label, step]) =>
              <label key={key}>{label}<input required type="number" min={step} step={step} value={tier[key]}
                onChange={(e) => change('bulkPricing', form.bulkPricing.map((row, i) => i === index ? { ...row, [key]: e.target.value } : row))} /></label>)}
            <button className="sa-action self-end" type="button" onClick={() => change('bulkPricing', form.bulkPricing.filter((_, i) => i !== index))}>Remove tier {index + 1}</button>
          </div>)}
          <button className="sa-action" type="button" disabled={form.bulkPricing.length >= 50}
            onClick={() => change('bulkPricing', [...form.bulkPricing, { minQuantity: '', price: '' }])}>Add tier</button>
        </fieldset>
        {!adding && <div className="flex flex-wrap items-end gap-3">
          <label>Example quantity<input type="number" min="1" step="1" value={quantity} onChange={(e) => { setQuantity(e.target.value); setPreview(null); }} /></label>
          <button className="sa-action" type="submit" value="preview">Preview quantity pricing</button>
        </div>}
      </fieldset>
      {preview && <p role="status">Base unit price {inr(preview.basePrice)} · Quantity discount {inr(preview.discountAmount)} ·
        Subtotal {inr(preview.itemTotal)} · GST {inr(preview.tax)} · Total {inr(preview.total)}</p>}
      {error && <p role="alert" className="sa-error">{error}</p>}
      <div className="sa-form-footer dd-dialog-actions"><button className="sa-action" type="button" disabled={busy} onClick={onClose}>Cancel</button>
        {adding ? <button className="sa-button" type="submit" disabled={busy}>{busy ? 'Working…' : 'Submit Product'}</button>
          : <>
            <button className="sa-action" type="submit" value="draft" disabled={busy}>Save as Draft</button>
            <button className="sa-button" type="submit" value="publish" disabled={busy}>Publish</button>
          </>}
      </div>
    </form>;
}
