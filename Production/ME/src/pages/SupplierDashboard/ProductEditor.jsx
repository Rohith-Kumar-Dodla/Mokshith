import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../../components/superadmin/Modal';
import { ListState, Paginator, useOperationsResource } from '../../components/superadmin/OperationsView';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import catalogService from '../../services/procurementCatalogService';
import superAdminService from '../../services/superAdminService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const data = (response) => response?.data ?? response;
const units = [['kg', 'Kilograms'], ['g', 'Grams'], ['L', 'Litres'], ['mL', 'Millilitres'],
  ['piece', 'Pieces'], ['pack', 'Packs'], ['unit', 'Units'], ['box', 'Boxes'], ['dozen', 'Dozens']];
const quoteDefaults = { supplierId: '', supplierPrice: '', quantity: '', minimumOrderQuantity: '1' };

export default function ProductEditor({ categoryId, supplierId, product, onClose }) {
  const [chosen, setChosen] = useState(product || null);
  const [create, setCreate] = useState(false);
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState({ name: '', sku: '', categoryId: categoryId || '', unit: 'piece', packSize: '' });
  const [quotes, setQuotes] = useState([{ ...quoteDefaults, supplierId: supplierId || '', index: 0 }]);
  const [savedIds, setSavedIds] = useState([]);
  const saved = useRef(new Set());
  const writing = useRef(false);
  const index = useRef(1);
  const search = useDebouncedValue(term, 250);
  const loadMaster = useCallback(() => catalogService.products({ view: 'master', search, page, limit: 12 }), [search, page]);
  const master = useOperationsResource(loadMaster, 'Unable to search product identities.', !chosen && !create);
  const loadCategories = useCallback(async () => data(await superAdminService.getSupplierNetworkCategories({ limit: 100 })), []);
  const categories = useOperationsResource(loadCategories, 'Unable to load categories.', create && !chosen);
  const loadSuppliers = useCallback(async () => data(await superAdminService.getSuppliers({ status: 'ACTIVE', limit: 100 })), []);
  const suppliers = useOperationsResource(loadSuppliers, 'Unable to load active suppliers.', Boolean(chosen));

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

  function createProduct(event) {
    event.preventDefault();
    run(async () => { setChosen(await catalogService.createProduct(draft)); }, 'Unable to create product.');
  }

  function associate(event) {
    event.preventDefault();
    run(async () => {
      if (new Set(quotes.map((entry) => entry.supplierId)).size !== quotes.length) throw new Error('Select each supplier once.');
      for (const quote of quotes) {
        if (saved.current.has(quote.supplierId)) continue;
        await superAdminService.createSupplierProduct(quote.supplierId, {
          productId: chosen._id,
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

  return <Modal variant="management" size="xl" title={chosen ? 'Associate suppliers' : 'Add Product'} isOpen onClose={() => { if (!busy) onClose(); }}>
    {error && <p role="alert" className="sa-error">{error}</p>}
    {!chosen && !create && <div className="sa-form">
      <h3 className="font-semibold">Select an existing product</h3>
      <label>Search the product catalogue<input value={term} maxLength={100} placeholder="Product name or SKU"
        onChange={(event) => { setPage(1); setTerm(event.target.value); }} /></label>
      {master.data?.products?.length ? <ul className="divide-y">
        {master.data.products.map((row) => <li key={row._id} className="flex flex-wrap items-center justify-between gap-2 py-2">
          <span className="min-w-0 break-words text-sm"><strong>{row.name}</strong> · {row.sku || 'No SKU'} · {[row.unit, row.packSize].filter(Boolean).join(' ')}</span>
          <button type="button" className="sa-action" onClick={() => setChosen(row)}>Select<span className="sr-only"> {row.name}</span></button>
        </li>)}
      </ul> : <ListState resource={master} empty="No products match your search." />}
      <Paginator page={page} pages={master.data?.pages} loading={master.loading} onPage={setPage} />
      <div className="sa-form-footer"><button className="sa-button" type="button" onClick={() => setCreate(true)}>Create new product</button></div>
    </div>}
    {!chosen && create && <form className="sa-form" onSubmit={createProduct}>
      <h3 className="font-semibold">Create a procurement product</h3>
      <label>Product name<input required maxLength={160} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
      <label>SKU<input required maxLength={80} value={draft.sku} onChange={(event) => setDraft({ ...draft, sku: event.target.value })} /></label>
      <label>Category<select required value={draft.categoryId} onChange={(event) => setDraft({ ...draft, categoryId: event.target.value })}>
        <option value="">Select category</option>{categories.data?.categories?.map((row) => <option value={row._id} key={row._id}>{row.name}</option>)}
      </select></label>
      {categories.error && <ListState resource={categories} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <label>Ordering unit<select value={draft.unit} onChange={(event) => setDraft({ ...draft, unit: event.target.value })}>
          {units.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select></label>
        <label>Pack size<input required={['pack', 'box'].includes(draft.unit)} value={draft.packSize} maxLength={80}
          onChange={(event) => setDraft({ ...draft, packSize: event.target.value })} placeholder="For example, 25 kg per pack" /></label>
      </div>
      <div className="sa-form-footer"><button className="sa-action" type="button" disabled={busy} onClick={() => { setCreate(false); setError(''); }}>Back</button>
        <button className="sa-button" type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create and continue'}</button></div>
    </form>}
    {chosen && <form className="sa-form" onSubmit={associate}>
      <p className="text-sm"><strong>{chosen.name}</strong> · {[chosen.sku, chosen.unit, chosen.packSize].filter(Boolean).join(' · ')}</p>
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
    </form>}
  </Modal>;
}
