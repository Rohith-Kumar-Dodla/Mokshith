import { displayProductSku } from '../../utils/productMapper';
import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../../components/superadmin/Modal';
import { ListState, useOperationsResource } from '../../components/superadmin/OperationsView';
import superAdminService from '../../services/superAdminService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const data = (response) => response?.data ?? response;
const quoteDefaults = { supplierId: '', supplierPrice: '', quantity: '', minimumOrderQuantity: '1' };

export default function ProductEditor({ product, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [quotes, setQuotes] = useState([{ ...quoteDefaults, index: 0 }]);
  const [savedIds, setSavedIds] = useState([]);
  const saved = useRef(new Set());
  const writing = useRef(false);
  const index = useRef(1);
  const loadSuppliers = useCallback(async () => data(await superAdminService.getSuppliers({ status: 'ACTIVE', limit: 100 })), []);
  const suppliers = useOperationsResource(loadSuppliers, 'Unable to load active suppliers.', Boolean(product));

  function edit(index, key, value) {
    setQuotes((current) => current.map((item) => item.index === index ? { ...item, [key]: value } : item));
  }

  async function run(work, fallback) {
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    setError('');
    try { await work(); }
    catch (failure) { setError(getUserFacingErrorMessage(failure, fallback)); }
    finally { writing.current = false; setBusy(false); }
  }

  function associate(event) {
    event.preventDefault();
    run(async () => {
      if (new Set(quotes.map((entry) => entry.supplierId)).size !== quotes.length) throw new Error('Select each supplier once.');
      for (const quote of quotes) {
        if (saved.current.has(quote.supplierId)) continue;
        await superAdminService.createSupplierProduct(quote.supplierId, {
          productId: product._id,
          supplierPrice: Number(quote.supplierPrice),
          quantity: Number(quote.quantity),
          minimumOrderQuantity: Number(quote.minimumOrderQuantity),
          linkCategory: true,
        });
        saved.current.add(quote.supplierId);
        setSavedIds([...saved.current]);
      }
      onClose();
    }, 'Unable to save the remaining supplier associations.');
  }

  return <Modal variant="management" size="xl" title="Associate suppliers" isOpen onClose={() => { if (!busy) onClose(); }}>
    {error && <p role="alert" className="sa-error">{error}</p>}
    <form className="sa-form" onSubmit={associate}>
      <p className="text-sm"><strong>{product.name}</strong> · {[displayProductSku(product.sku), product.unit, product.packSize].filter(Boolean).join(' · ')}</p>
      {suppliers.loading || suppliers.error ? <ListState resource={suppliers} /> : !suppliers.data?.suppliers?.length
        ? <p className="text-sm">No active suppliers are available. <Link className="sa-link" to="/super-admin/user-management?tab=suppliers">Open supplier onboarding</Link></p>
        : quotes.map((quote, position) => {
          const finished = savedIds.includes(quote.supplierId);
          return <fieldset disabled={busy || finished} key={quote.index} className="sa-form rounded-lg border p-3">
            <legend className="px-1 text-sm font-semibold">{finished ? 'Saved supplier' : 'Supplier quote'}</legend>
            <label>Supplier<select required value={quote.supplierId} onChange={(event) => edit(quote.index, 'supplierId', event.target.value)}>
              <option value="">Select supplier</option>{suppliers.data.suppliers.map((row) => <option value={row._id} key={row._id}>{row.supplierName}</option>)}
            </select></label>
            <div className="grid gap-3 sm:grid-cols-3">
              <label>Procurement price (INR)<input type="number" required min="0.01" step="0.01" value={quote.supplierPrice}
                onChange={(event) => edit(quote.index, 'supplierPrice', event.target.value)} /></label>
              <label>Recorded quantity<input type="number" required min="0" step="1" value={quote.quantity}
                onChange={(event) => edit(quote.index, 'quantity', event.target.value)} /></label>
              <label>Minimum order quantity<input type="number" required min="1" step="1" value={quote.minimumOrderQuantity}
                onChange={(event) => edit(quote.index, 'minimumOrderQuantity', event.target.value)} /></label>
            </div>
            {position > 0 && !finished && <button type="button" className="sa-action" onClick={() => setQuotes(quotes.filter((item) => item.index !== quote.index))}>Remove supplier row</button>}
          </fieldset>;
        })}
      <div className="sa-form-footer"><button type="button" className="sa-action" disabled={busy} onClick={onClose}>Close</button>
        <button type="button" className="sa-action" disabled={busy || !suppliers.data?.suppliers?.length}
          onClick={() => setQuotes([...quotes, { ...quoteDefaults, index: index.current++ }])}>Add another supplier</button>
        <button className="sa-button" disabled={busy || !suppliers.data?.suppliers?.length} type="submit">{busy ? 'Saving…' : 'Save associations'}</button></div>
    </form>
  </Modal>;
}
