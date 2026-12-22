import { displayProductSku } from '../../utils/productMapper';
import { useCallback, useRef, useState } from 'react';
import Modal from '../../components/superadmin/Modal';
import { ListState, Paginator, useOperationsResource } from '../../components/superadmin/OperationsView';
import catalogService from '../../services/procurementCatalogService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import '../../layouts/superAdmin.css';

export default function ProcurementListings({ onPublished }) {
  const [expanded, setExpanded] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const writing = useRef(false);
  const search = useDebouncedValue(searchInput, 250);
  const load = useCallback(() => catalogService.drafts({ search, page, limit: 10 }), [search, page]);
  const resource = useOperationsResource(load, 'Unable to load procurement products.', expanded);

  async function save(event) {
    event.preventDefault();
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      await catalogService.configure(editing._id, { ...form, price: Number(form.price), moq: Number(form.moq), gst: Number(form.gst) });
      setEditing(null);
      setFeedback({ text: form.publish ? 'Listing published.' : 'Customer listing configured.' });
      setPage(1);
      resource.refresh();
      if (form.publish) onPublished();
    } catch (failure) {
      setFeedback({ error: true, text: getUserFacingErrorMessage(failure, 'Unable to save the listing.') });
    } finally { writing.current = false; setBusy(false); }
  }

  return <section className="space-y-3 rounded-xl border bg-white p-4" aria-label="Procurement listings">
    <button type="button" className="min-h-11 font-semibold text-blue-800" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>Procurement listings</button>
    {feedback && !editing && <p role="status" className="text-sm text-emerald-800">{feedback.text}</p>}
    {expanded && <div className="space-y-3">
      <label className="block text-sm">Search procurement products<input value={searchInput} maxLength={100} className="mt-1 block min-h-11 w-full max-w-md rounded-md border px-3"
        onChange={(event) => { setPage(1); setSearchInput(event.target.value); }} /></label>
      {resource.data?.products?.length ? <ul className="divide-y">
        {resource.data.products.map((row) => <li key={row._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
          <div className="min-w-0 break-words"><strong>{row.name}</strong><p className="text-sm text-slate-600">
            {[displayProductSku(row.sku), row.categoryId?.name, row.unit, row.packSize].filter(Boolean).join(' · ')} · {row.price > 0 ? 'Configured draft' : 'Procurement product'}</p></div>
          <button className="min-h-11 rounded-lg border px-3 text-sm" type="button" onClick={() => {
            setFeedback(null); setEditing(row);
            setForm({ price: row.price > 0 ? row.price : '', description: row.description || '', moq: row.moq || 1, gst: row.gst || 0, publish: false });
          }}>Configure listing<span className="sr-only"> for {row.name}</span></button>
        </li>)}
      </ul> : <ListState resource={resource} empty="No procurement products match this search." />}
      <Paginator page={page} pages={resource.data?.pages} total={resource.data?.total} loading={resource.loading} onPage={setPage} />
    </div>}
    <Modal variant="management" isOpen={Boolean(editing)} title="Configure customer listing" onClose={() => { if (!busy) setEditing(null); }}>
      {editing && <form className="sa-form" onSubmit={save}>
        <p className="text-sm">{editing.name}{displayProductSku(editing.sku) && ' · ' + displayProductSku(editing.sku)}</p>
        {feedback?.error && <p role="alert" className="sa-error">{feedback.text}</p>}
        <label>Customer selling price (INR)<input required type="number" min="0.01" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} /></label>
        <label>Customer description<textarea maxLength={2000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
        <label>Minimum selling quantity<input type="number" required min="1" step="1" value={form.moq} onChange={(event) => setForm({ ...form, moq: event.target.value })} /></label>
        <label>GST percent<input type="number" required min="0" max="100" step="0.01" value={form.gst} onChange={(event) => setForm({ ...form, gst: event.target.value })} /></label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={form.publish} onChange={(event) => setForm({ ...form, publish: event.target.checked })} /> Publish this listing to customers</label>
        <div className="sa-form-footer"><button className="sa-action" type="button" disabled={busy} onClick={() => setEditing(null)}>Cancel</button>
          <button className="sa-button" disabled={busy} type="submit">{busy ? 'Saving…' : form.publish ? 'Confirm publication' : 'Save draft'}</button></div>
      </form>}
    </Modal>
  </section>;
}
