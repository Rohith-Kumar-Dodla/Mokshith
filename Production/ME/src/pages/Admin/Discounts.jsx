import { displayProductSku } from '../../utils/productMapper';
import { FiPlus } from 'react-icons/fi';
import { useCallback, useRef, useState } from 'react';
import Modal from '../../components/superadmin/Modal';
import { dateLabel, FilterSelect, inr, ListState, OperationsHeading, OperationsTable, OpsStatus, Paginator, useOperationsResource } from '../../components/superadmin/OperationsView';
import useCategories from '../../hooks/useCategories';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import catalog from '../../services/procurementCatalogService';
import promotions from '../../services/promotionService';
import { getUserFacingErrorMessage, unwrapApiData } from '../../utils/apiResponse';
import '../../layouts/superAdmin.css';

const empty = { name: '', code: '', message: '', promotionKind: 'SPECIAL', discountType: 'FLAT',
  discountApplication: 'PER_UNIT', value: '', minimumQuantity: 1, startAt: '', endAt: '', isActive: true };
const timeField = { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' };
const dateField = (value) => value ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(value))
  + 'T' + new Intl.DateTimeFormat('en-GB', timeField).format(new Date(value)) : '';
const toInstant = (value) => value ? new Date(value + ':00+05:30').toISOString() : null;
const application = (row) => row.discountApplication === 'PER_UNIT' ? 'Per unit' : 'Once per product line';

function ProductPicker({ selected, setSelected }) {
  const [searchText, setSearch] = useState('');
  const [categoryId, setCategory] = useState('');
  const [status, setStatus] = useState('published');
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(searchText, 250);
  const { categories } = useCategories({ staffCatalog: true });
  const load = useCallback((signal) => catalog.staffProducts({ search, page, limit: 10, status, categoryId: categoryId || undefined }, signal),
    [search, page, status, categoryId]);
  const resource = useOperationsResource(load, 'Unable to load products.');
  const rows = resource.data?.products || [];
  function choose(products) {
    setSelected((current) => ({ ...current, ...Object.fromEntries(products.map((row) => [row._id, row])) }));
  }
  function remove(id) {
    setSelected((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== id)));
  }
  return <fieldset className="space-y-3">
    <legend className="font-semibold">Eligible products</legend>
    <div className="grid gap-2 sm:grid-cols-3">
      <label>Search products<input placeholder="Name or SKU" value={searchText} maxLength={100}
        onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label>
      <FilterSelect label="Category" all="All categories" options={categories.map((row) => [row.id, row.name])} value={categoryId}
        onChange={(value) => { setCategory(value); setPage(1); }} />
      <label>Publication<select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
        <option value="published">Published and active</option><option value="inactive">Inactive customer listings</option>
      </select></label>
    </div>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="sa-action" disabled={!rows.length} onClick={() => choose(rows.filter((row) => row.catalogScope !== 'SUPPLIER_ONLY' && row.price > 0))}>Select all on this page</button>
      <button type="button" className="sa-action" disabled={!Object.keys(selected).length} onClick={() => setSelected({})}>Clear selection</button>
    </div>
    {rows.length ? <ul className="divide-y rounded border px-3">
      {rows.map((row) => <li key={row._id}>
        <label className="flex min-h-12 items-center gap-2 py-2">
          <input className="!min-h-0 !w-auto" type="checkbox" disabled={row.catalogScope === 'SUPPLIER_ONLY' || !(row.price > 0)}
            checked={Boolean(selected[row._id])} onChange={(event) => event.target.checked ? choose([row]) : remove(row._id)} />
          {(row.imageUrl || row.image) && <img src={row.imageUrl || row.image} alt="" className="size-9 rounded object-cover" />}
          <span>{row.name} {displayProductSku(row.sku) && '· ' + displayProductSku(row.sku)} · {inr(row.price)}</span>
        </label>
      </li>)}
    </ul> : <ListState resource={resource} empty="No products match this page." />}
    <Paginator page={page} pages={resource.data?.pages} total={resource.data?.total} loading={resource.loading} onPage={setPage} />
    <details>
      <summary>{Object.keys(selected).length} selected products</summary>
      <ul className="divide-y">
        {Object.entries(selected).map(([id, row]) => <li className="flex items-center justify-between gap-2 py-2" key={id}>
          <span>{row.name || id}{displayProductSku(row.sku) && ' · ' + displayProductSku(row.sku)}</span>
          <button type="button" className="sa-action" onClick={() => remove(id)} aria-label={'Remove ' + (row.name || id)}>Remove</button>
        </li>)}
      </ul>
    </details>
  </fieldset>;
}

function OfferEditor({ row, onClose, onSaved }) {
  const [form, setForm] = useState(() => Object.fromEntries(Object.entries(empty).map(([key, value]) =>
    [key, key === 'startAt' || key === 'endAt' ? dateField(row?.[key]) : row?.[key] ?? value])));
  const [selected, setSelected] = useState(() => Object.fromEntries((row?.productIds || []).map((product) => [product._id || product, product])));
  const [quantity, setQuantity] = useState(10);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const change = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value }));
    setPreview(null);
  };
  const updateSelection = (value) => { setSelected(value); setPreview(null); };

  async function submit(event) {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const { code, ...fields } = form;
      const productIds = Object.keys(selected);
      const target = !row || row.target === 'PRODUCTS' ? 'PRODUCTS' : undefined;
      if ((!row || row.target || row.productIds?.length) && !productIds.length) throw new Error('Select at least one customer product.');
      const payload = { ...fields, ...(code.trim() && { code: code.trim() }), target, productIds, name: form.name.trim(),
        value: Number(form.value), minimumQuantity: Number(form.minimumQuantity), startAt: toInstant(form.startAt), endAt: toInstant(form.endAt),
        status: form.isActive ? (row?.status === 'DRAFT' ? 'DRAFT' : 'ACTIVE') : 'PAUSED' };
      if (payload.startAt && payload.endAt && payload.endAt <= payload.startAt) throw new Error('End time must be after start time.');
      if (event.nativeEvent.submitter?.value === 'preview') {
        setPreview(await promotions.preview({ ...payload, quantity: Number(quantity) }));
      } else {
        if (row) await promotions.update(row._id, payload);
        else await promotions.create(payload);
        onSaved();
      }
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, failure.message || 'Unable to save this offer.'));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return <Modal variant="management" isOpen size="xl" title={row ? 'Edit offer' : 'Create product offer'} onClose={() => { if (!lock.current) onClose(); }}>
    <form className="sa-form" onSubmit={submit}>
      <fieldset disabled={busy} className="dd-detail-section space-y-3">
        <legend className="font-semibold">Offer terms</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>Offer name<input required maxLength={120} value={form.name} onChange={change('name')} /></label>
          <label>Offer code (optional)<input maxLength={40} value={form.code} onChange={change('code')} /></label>
          <label>Discount type<select value={form.discountType} onChange={change('discountType')}>
            <option value="FLAT">Flat amount</option><option value="PERCENTAGE">Percentage</option>
          </select></label>
          <label>Application<select value={form.discountApplication} onChange={change('discountApplication')}>
            <option value="PER_UNIT">Per unit</option><option value="ORDER_FLAT">Once per product line</option>
          </select></label>
          <label>Discount value<input required type="number" min="0.01" max={form.discountType === 'PERCENTAGE' ? 100 : undefined} step="0.01"
            value={form.value} onChange={change('value')} /></label>
          {row?.promotionKind === 'BULK' && <label>Offer minimum quantity<input required min="1" type="number" value={form.minimumQuantity} onChange={change('minimumQuantity')} /></label>}
          <label>Starts (IST)<input type="datetime-local" value={form.startAt} onChange={change('startAt')} /></label>
          <label>Ends (IST)<input type="datetime-local" value={form.endAt} onChange={change('endAt')} /></label>
        </div>
        <label>Customer message<textarea maxLength={500} value={form.message} onChange={change('message')} /></label>
        <label className="flex items-center gap-2"><input className="!min-h-0 !w-auto" type="checkbox" checked={form.isActive} onChange={change('isActive')} /> Enable offer</label>
        <section className="dd-detail-section">
          <ProductPicker key={row?._id || 'create'} selected={selected} setSelected={updateSelection} />
        </section>
        <label>Example quantity<input type="number" min="1" step="1" value={quantity} onChange={(event) => { setQuantity(event.target.value); setPreview(null); }} /></label>
        <button className="sa-action" type="submit" value="preview" disabled={!Object.keys(selected).length}>Preview offer</button>
      </fieldset>
      {preview && <section aria-label="Offer preview" className="dd-detail-section space-y-2" role="status">
        <strong>{form.name} · {Object.keys(selected).length} products · {application(form)}</strong>
        <p className="text-sm">Example prices for this offer before other live offers are considered.</p>
        {preview.map((line) => <p key={line.product}>{line.product} · {line.quantity} units · original {inr(line.original)} · discount {inr(line.discount)} ·
          subtotal {inr(line.subtotal)} · GST {inr(line.tax)} · total {inr(line.total)}</p>)}
      </section>}
      {error && <p className="sa-error" role="alert">{error}</p>}
      <div className="sa-form-footer dd-dialog-actions">
        <button type="button" className="sa-action" disabled={busy} onClick={onClose}>Cancel</button>
        <button type="submit" className="sa-button" disabled={busy}>{busy ? 'Working…' : 'Save offer'}</button>
      </div>
    </form>
  </Modal>;
}

export default function Discounts({ canDelete = false }) {
  const [searchText, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const lock = useRef(false);
  const search = useDebouncedValue(searchText, 250);
  const load = useCallback(async (signal) => unwrapApiData(await promotions.getAll({ page, limit: 10, search, status: status || undefined, sort }, signal)),
    [page, search, status, sort]);
  const resource = useOperationsResource(load, 'Unable to load offers.');

  async function act(operation, message) {
    if (lock.current) return;
    lock.current = true;
    setError('');
    setNotice('');
    try {
      await operation();
      setNotice(message);
      resource.refresh();
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to update the offer.'));
    } finally {
      lock.current = false;
    }
  }

  const columns = [
    { key: 'name', label: 'Offer', render: (name, row) => <span>{name || row.code}<small className="block text-slate-600">{row.code}</small></span> },
    { key: 'value', label: 'Discount', render: (value, row) => row.discountType === 'PERCENTAGE' ? value + '%' : inr(value) },
    { key: 'discountApplication', label: 'Application', render: (_, row) => application(row) },
    { key: 'productIds', label: 'Products', render: (value) => value?.length ?? 0 },
    { key: 'startAt', label: 'Validity', render: (_, row) => (row.startAt ? dateLabel(row.startAt) : 'Immediate') + ' – ' + (row.endAt || row.expiresAt ? dateLabel(row.endAt || row.expiresAt) : 'Open-ended') },
    { key: 'effectiveStatus', label: 'Status', render: (value) => <OpsStatus value={value} /> },
    { key: 'updatedAt', label: 'Updated', render: dateLabel },
    { key: '_id', label: 'Actions', render: (id, row) => <div className="sa-row-actions">
      <button className="sa-action" type="button" onClick={() => setEditor({ row })}>View or edit</button>
      <button className="sa-action" type="button" onClick={() => act(() => promotions.toggle(id), 'Offer status updated.')}>{row.isActive ? 'Disable' : 'Enable'}</button>
      {canDelete && <button className="sa-action" type="button" onClick={() => {
        if (window.confirm('Delete offer ' + (row.name || row.code) + '?')) act(() => promotions.remove(id), 'Offer deleted.');
      }}>Delete</button>}
    </div> },
  ];
  return <div className="sa-page">
    <OperationsHeading title="Discounts" description="Create scheduled offers for selected customer products." refresh={resource.refresh} loading={resource.loading}
      actions={<button className="sa-button" type="button" onClick={() => setEditor({})}><FiPlus aria-hidden="true" /> Create offer</button>} />
    {error && <p role="alert" className="sa-error">{error}</p>}
    {notice && <p role="status">{notice}</p>}
    <OperationsTable label="Offers" resource={resource} rows={resource.data?.promotions}
      columns={columns} empty="No offers match these filters." pagination={<Paginator page={page} pages={resource.data?.pages} total={resource.data?.total} loading={resource.loading} onPage={setPage} />}
      toolbar={<div className="sa-ops-toolbar">
        <label className="sa-query">Search offers<input placeholder="Offer name or code" maxLength={100} value={searchText} onChange={(event) => { setPage(1); setSearch(event.target.value); }} /></label>
        <FilterSelect label="Status" options={['ACTIVE', 'SCHEDULED', 'EXPIRED', 'PAUSED', 'DRAFT']} value={status} onChange={(value) => { setPage(1); setStatus(value); }} />
        <label>Sort by<select value={sort} onChange={(event) => { setPage(1); setSort(event.target.value); }}>
          <option value="newest">Newest</option><option value="oldest">Oldest</option><option value="name">Name</option>
        </select></label>
      </div>} />
    {editor && <OfferEditor row={editor.row} onClose={() => setEditor(null)} onSaved={() => {
      setEditor(null); setNotice('Offer saved.'); setPage(1); resource.refresh();
    }} />}
  </div>;
}
