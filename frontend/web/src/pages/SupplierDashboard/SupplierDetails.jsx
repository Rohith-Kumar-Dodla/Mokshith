import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { FiArrowLeft, FiBriefcase, FiCreditCard, FiEdit2, FiFolder, FiGrid, FiInbox, FiPackage } from 'react-icons/fi';
import Modal from '../../components/superadmin/Modal';
import { dateLabel, inr, ListState, OpsStatus, Summary, useOperationsResource } from '../../components/superadmin/OperationsView';
import { readable } from '../../components/superadmin/ManagementView';
import superAdminService from '../../services/superAdminService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';
import { mapSupplier } from '../../utils/supplierMapper';
import SupplierOperations from './Operations';
import SupplierWorkspaceCatalog from './SupplierWorkspaceCatalog';
import SupplierCategoryProducts from './SupplierCategoryProducts';

const tabs = [
  ['overview', 'Overview', FiGrid], ['categories', 'Categories', FiFolder], ['products', 'Products', FiPackage],
  ['requests', 'Requests', FiInbox], ['payments', 'Payments', FiCreditCard],
];
const contactFields = [
  ['supplierName', 'Supplier name', true], ['companyName', 'Company name', true],
  ['contactPerson', 'Contact person'], ['phone', 'Phone', true], ['email', 'Email'],
  ['gstNumber', 'GST number'], ['businessAddress', 'Business address'],
];
const activityLabels = {
  product: 'Product associated', price: 'Price updated', request: 'Request created',
  response: 'Supplier response recorded', receiving: 'Warehouse receipt recorded',
};

function SupplierOverview({ supplier, tabLink, onSaved }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  async function save(event) {
    event.preventDefault();
    setFeedback('');
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (!/^\d{10}$/.test(fields.phone.trim())) {
      setFeedback('Phone number must be exactly 10 digits.');
      return;
    }
    setSaving(true);
    try {
      await superAdminService.updateSupplier(supplier.id, fields);
      setEditing(false);
      onSaved();
    } catch (error) {
      setFeedback(getUserFacingErrorMessage(error, 'Unable to update supplier information.'));
    } finally {
      setSaving(false);
    }
  }

  return <>
    <Summary label="Supplier operations summary" items={[
      ['Associated categories', supplier.categoryCount], ['Supplied products', supplier.productCount],
      ['Active supplier products', supplier.activeProductCount], ['Pending procurement requests', supplier.pendingRequests],
      ['Completed procurement requests', supplier.completedRequests], ['Pending payments', 'Unavailable'],
      ['Total payments made', 'Unavailable'],
    ]} />
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="op-panel p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Supplier Information</h2>
          <button type="button" onClick={() => { setFeedback(''); setEditing(true); }} className="sa-action"><FiEdit2 aria-hidden="true" /> Edit</button>
        </div>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          {[...contactFields.slice(2).map(([key, label]) => [label, supplier[key]]), ['Registered', dateLabel(supplier.createdAt)]]
            .map(([label, value]) => <div key={label}><dt className="text-slate-600">{label}</dt><dd className="mt-1 break-words font-medium">{value}</dd></div>)}
        </dl>
      </section>
      <section className="op-panel p-5">
        <h2 className="text-lg font-semibold">Recent Activity</h2>
        {supplier.recentActivity.length ? <ul className="mt-2 divide-y divide-slate-100">
          {supplier.recentActivity.map((entry, index) => <li className="flex flex-wrap justify-between gap-2 py-3 text-sm" key={index}>
            <div><p className="font-medium">{activityLabels[entry.kind]}</p>
              <Link className="sa-link" to={entry.requestId ? `${tabLink('requests')}&requestId=${entry.requestId}` : tabLink('products')}>{entry.name}</Link>
              {entry.status && <span> · {readable(entry.status)}</span>}
              {entry.amount != null && <span> · {inr(entry.amount)}</span>}
            </div>
            <time className="text-slate-600" dateTime={entry.at}>{dateLabel(entry.at)}</time>
          </li>)}
        </ul> : <p className="mt-3 text-sm text-slate-600">No recent activity recorded.</p>}
      </section>
    </div>
    {editing && <Modal isOpen variant="management" onClose={() => !saving && setEditing(false)} title="Edit Supplier Information" size="lg">
      <form onSubmit={save} className="sa-form">
        <fieldset disabled={saving} className="grid gap-4 sm:grid-cols-2">
          {contactFields.map(([key, label, required]) => {
            const value = supplier[key] === '—' ? '' : supplier[key];
            return key === 'businessAddress'
              ? <label key={key} className="sm:col-span-2">{label}<textarea name={key} rows={3} defaultValue={value} /></label>
              : <label key={key}>{label}<input name={key} required={required} type={key === 'email' ? 'email' : 'text'} defaultValue={value} /></label>;
          })}
        </fieldset>
        {feedback && <p role="alert" className="sa-error">{feedback}</p>}
        <div className="sa-form-footer">
          <button type="button" className="sa-action" disabled={saving} onClick={() => setEditing(false)}>Cancel</button>
          <button type="submit" className="sa-button" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
        </div>
      </form>
    </Modal>}
  </>;
}

function SupplierWorkspace({ supplierId, initialTab = 'overview', categoryProducts = false }) {
  const { categoryId } = useParams();
  const [params] = useSearchParams();
  const [notice, setNotice] = useState('');
  const changed = useRef(false);
  const load = useCallback(async () => {
    const response = await superAdminService.getSupplier(supplierId);
    return mapSupplier(response?.data ?? response);
  }, [supplierId]);
  const resource = useOperationsResource(load, 'Unable to load supplier.');
  const { data: supplier } = resource;
  const root = `/supplier-dashboard/suppliers/${supplierId}`;
  const tabLink = (id) => id === 'overview' ? root : `${root}?tab=${id}`;
  const requestedTab = params.get('tab') === 'catalog' ? 'products' : params.get('tab');
  const tab = categoryProducts ? 'products' : tabs.some(([id]) => id === requestedTab) ? requestedTab : initialTab;
  const { refresh } = resource;
  useEffect(() => {
    if (tab === 'overview' && changed.current) {
      changed.current = false;
      refresh();
    }
  }, [tab, refresh]);
  const markChanged = () => { changed.current = true; };

  return <div className="min-w-0 space-y-5">
    <Link to="/supplier-dashboard/suppliers" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-blue-700">
      <FiArrowLeft aria-hidden="true" /> Back to Suppliers
    </Link>
    {!supplier ? <ListState resource={resource} empty="Supplier unavailable." /> : <>
      <header className="op-panel">
        <div className="flex flex-wrap items-center gap-4 p-5 sm:p-6">
          {supplier.image ? <img src={resolveUploadUrl(supplier.image)} alt="" className="size-14 rounded-xl border object-contain" />
            : <span className="grid size-14 place-items-center rounded-xl bg-blue-50 text-xl text-blue-700"><FiBriefcase aria-hidden="true" /></span>}
          <div className="min-w-0 flex-1">
            <h1 className="break-words text-2xl font-bold text-slate-900 sm:text-3xl">{supplier.supplierName}</h1>
            <p className="mt-1 text-sm text-slate-600">{supplier.companyName}</p>
          </div>
          <OpsStatus value={supplier.status} />
        </div>
        <nav className="flex gap-2 overflow-x-auto border-t border-slate-100 px-2 sm:px-5" aria-label="Supplier details">
          {tabs.map(([id, label, Icon]) => <Link key={id} to={tabLink(id)} aria-current={tab === id ? 'page' : undefined}
            className={`flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-3 text-sm font-medium focus-visible:outline-blue-500 ${tab === id ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-600 hover:bg-slate-50'}`}>
            <Icon aria-hidden="true" />{label}</Link>)}
        </nav>
      </header>
      {notice && <p role="status" className="sa-success">{notice}</p>}
      {(tab === 'requests' || tab === 'payments') && <SupplierOperations key={tab} supplierId={supplierId} mode={tab} onChange={markChanged} />}
      {categoryProducts ? <SupplierCategoryProducts key={categoryId} embedded onChange={markChanged} />
        : (tab === 'categories' || tab === 'products') && <SupplierWorkspaceCatalog key={tab} section={tab} supplierId={supplierId} onChange={markChanged} />}
      {tab === 'overview' && <SupplierOverview supplier={supplier} tabLink={tabLink} onSaved={() => {
        setNotice('Supplier information updated.');
        resource.refresh();
      }} />}
    </>}
  </div>;
}

export default function SupplierDetails(props) {
  const { supplierId } = useParams();
  return <SupplierWorkspace key={supplierId} supplierId={supplierId} {...props} />;
}
