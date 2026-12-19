import { useCallback, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Modal from '../../components/superadmin/Modal';
import { ListState, OperationsHeading, OpsStatus, Paginator, useOperationsResource } from '../../components/superadmin/OperationsView';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import superAdminService from '../../services/superAdminService';
import catalogService from '../../services/procurementCatalogService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import Products from './Products';

const data = (result) => result?.data ?? result;
const blank = { name: '', description: '', parentId: '' };

export default function Categories() {
  const { categoryId } = useParams();
  const [page, setPage] = useState(1);
  const [term, setTerm] = useState('');
  const [show, setShow] = useState(false);
  const [draft, setDraft] = useState(blank);
  const [response, setResponse] = useState(null);
  const [busy, setBusy] = useState(false);
  const working = useRef(false);
  const search = useDebouncedValue(term, 250);
  const list = useCallback(async () => data(await superAdminService.getSupplierNetworkCategories({ page, limit: 18, search })), [page, search]);
  const getParents = useCallback(async () => data(await superAdminService.getSupplierNetworkCategories({ limit: 100 })), []);
  const getDetail = useCallback(() => catalogService.category(categoryId), [categoryId]);
  const resource = useOperationsResource(list, 'Unable to load procurement categories.', !categoryId);
  const detail = useOperationsResource(getDetail, 'Unable to load this category.', Boolean(categoryId));
  const parents = useOperationsResource(getParents, 'Unable to load parent categories.', show);
  const record = detail.data;

  async function submit(event) {
    event.preventDefault();
    if (working.current) return;
    working.current = true;
    setBusy(true);
    setResponse(null);
    try {
      await catalogService.createCategory({ name: draft.name.trim(), description: draft.description.trim(), parentId: draft.parentId || null });
      setShow(false);
      setDraft(blank);
      setResponse({ text: 'Procurement category saved.' });
      resource.refresh();
    } catch (failure) { setResponse({ error: true, text: getUserFacingErrorMessage(failure, 'Unable to create category.') }); }
    finally { setBusy(false); working.current = false; }
  }

  if (categoryId) return <div className="sa-page">
    <Link to="/supplier-dashboard/categories" className="sa-link">Back to Categories</Link>
    <OperationsHeading title={record?.name || 'Procurement category'} description={record?.description || 'Procurement products associated with this category.'}
      refresh={detail.refresh} loading={detail.loading} />
    {record ? <Products key={categoryId} fixedCategory={categoryId} embedded />
      : <div className="sa-panel"><ListState resource={detail} empty="Category unavailable." /></div>}
  </div>;

  return <div className="sa-page">
    <OperationsHeading title="Categories" description="Browse the product categories supplied by the network." refresh={resource.refresh} loading={resource.loading} />
    <div className="sa-panel sa-ops-toolbar">
      <label className="sa-query">Search categories<input value={term} maxLength={100} onChange={(event) => { setTerm(event.target.value); setPage(1); }} /></label>
      <button className="sa-button" type="button" onClick={() => { setResponse(null); setShow(true); }}>Add Category</button>
    </div>
    {response && !show && <p role="status" className="sa-success">{response.text}</p>}
    {resource.data?.categories?.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {resource.data.categories.map((row) => <article key={row._id} className="sa-panel min-w-0 space-y-3 p-4">
        <h2 className="break-words font-semibold">{row.name}</h2>
        <OpsStatus value={row.isActive === false ? 'INACTIVE' : 'ACTIVE'} />
        <p className="text-sm text-slate-700">{row.supplierCount} suppliers · {row.productCount} unique products</p>
        {row.procurementOnly && <p className="text-sm text-slate-600">Procurement only</p>}
        <Link className="sa-action" to={`/supplier-dashboard/categories/${row._id}`}>View Category<span className="sr-only"> {row.name}</span></Link>
      </article>)}
    </div> : <div className="sa-panel"><ListState resource={resource} empty="No categories match your search." /></div>}
    <Paginator page={page} pages={resource.data?.pages} loading={resource.loading} onPage={setPage} />
    <Modal variant="management" isOpen={show} onClose={() => { if (!busy) setShow(false); }} title="Add Category">
      <form className="sa-form" onSubmit={submit}>
        {response?.error && <p role="alert" className="sa-error">{response.text}</p>}
        <label>Category name<input required maxLength={120} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
        <label>Description<textarea maxLength={500} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>
        <label>Parent category<select value={draft.parentId} onChange={(event) => setDraft({ ...draft, parentId: event.target.value })}>
          <option value="">No parent</option>{parents.data?.categories?.map((row) => <option value={row._id} key={row._id}>{row.name}</option>)}
        </select></label>
        {parents.error && <ListState resource={parents} />}
        <div className="sa-form-footer"><button type="button" className="sa-action" disabled={busy} onClick={() => setShow(false)}>Cancel</button>
          <button className="sa-button" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save Category'}</button></div>
      </form>
    </Modal>
  </div>;
}
