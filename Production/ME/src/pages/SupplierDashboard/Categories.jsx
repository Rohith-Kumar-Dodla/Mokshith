import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ListState, OperationsHeading, OpsStatus, Paginator, useOperationsResource } from '../../components/superadmin/OperationsView';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import superAdminService from '../../services/superAdminService';
import catalogService from '../../services/procurementCatalogService';
import AddCatalogueForm from './AddCatalogueForm';
import Products from './Products';

const data = (result) => result?.data ?? result;

export default function Categories() {
  const { categoryId } = useParams();
  const [page, setPage] = useState(1);
  const [term, setTerm] = useState('');
  const [show, setShow] = useState(false);
  const [response, setResponse] = useState(null);
  const search = useDebouncedValue(term, 250);
  const list = useCallback(async () => data(await superAdminService.getSupplierNetworkCategories({ page, limit: 10, search })), [page, search]);
  const getDetail = useCallback(() => catalogService.category(categoryId), [categoryId]);
  const resource = useOperationsResource(list, 'Unable to load procurement categories.', !categoryId);
  const detail = useOperationsResource(getDetail, 'Unable to load this category.', Boolean(categoryId));
  const record = detail.data;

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
    {response && !show && <p role="status" className="sa-success">{response}</p>}
    {resource.data?.categories?.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {resource.data.categories.map((row) => <article key={row._id} className="sa-panel min-w-0 space-y-3 p-4">
        <h2 className="break-words font-semibold">{row.name}</h2>
        <OpsStatus value={row.isActive === false ? 'INACTIVE' : 'ACTIVE'} />
        <p className="text-sm text-slate-700">{row.supplierCount} suppliers · {row.productCount} unique products</p>
        {row.procurementOnly && <p className="text-sm text-slate-600">Procurement only</p>}
        <Link className="sa-action" to={`/supplier-dashboard/categories/${row._id}`}>View Category<span className="sr-only"> {row.name}</span></Link>
      </article>)}
    </div> : <div className="sa-panel"><ListState resource={resource} empty="No categories match your search." /></div>}
    <Paginator page={page} pages={resource.data?.pages} total={resource.data?.total} loading={resource.loading} onPage={setPage} />
    {show && <AddCatalogueForm mode="category" onClose={() => setShow(false)} onSaved={message => {
      setShow(false); setResponse(message); resource.refresh();
    }} />}
  </div>;
}
