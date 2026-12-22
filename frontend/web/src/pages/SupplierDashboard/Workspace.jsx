import { useCallback, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFolder, FiInbox, FiPackage, FiTag } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import OperationalLayout, { OperationalNavLink } from '../../layouts/OperationalLayout';
import Modal from '../../components/superadmin/Modal';
import { inr, ListState, OperationsHeading, OperationsTable, OpsStatus, Paginator, useOperationsResource } from '../../components/superadmin/OperationsView';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import api from '../../services/api';
import { getUserFacingErrorMessage, unwrapApiData } from '../../utils/apiResponse';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';
import AddCatalogueForm from './AddCatalogueForm';
import ProcurementRequests from './ProcurementRequests';

const root = '/supplier-dashboard/my';
const sections = [
  ['products', 'Master Product Catalogue', FiPackage],
  ['categories', 'Categories', FiFolder],
  ['offers', 'My Supplier Products', FiTag],
  ['requests', 'Procurement Requests', FiInbox],
];
const endpoint = '/supplier-catalog';
const get = (path, params, signal) => api.get(endpoint + path, { params, signal }).then(response => unwrapApiData(response.data));
const getProfile = (signal) => get('/profile', {}, signal);
const sectionLink = (section) => section === 'products' ? root : root + '?section=' + section;

function SupplierLayout() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const current = sections.find(([id]) => id === params.get('section')) || sections[0];
  return <OperationalLayout className="op-supplier" workspace="Supplier Dashboard" accountLabel="Supplier"
    sidebarId="supplier-workspace-sidebar" home={root} page={current[1]} user={user}
    renderNavigation={(showLabels, close) => sections.map(([id, label, Icon]) => <OperationalNavLink key={id}
      to={sectionLink(id)} label={label} icon={Icon} active={id === current[0]} showLabels={showLabels} close={close} />)} />;
}

function ProductLabel({ product }) {
  if (!product) return 'Product unavailable';
  const image = product.imageUrl || product.image;
  return <span className="flex items-center gap-2">
    {image && <img className="size-12 rounded object-contain" src={resolveUploadUrl(image)} alt="" loading="lazy" />}
    <strong className="break-words">{product.name}</strong>
  </span>;
}


function Editor({ editor, onClose, onSaved }) {
  const { mode, offer } = editor;
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const title = mode === 'price' ? 'Edit Supplier Price' : 'Edit Stock and Availability';

  async function submit(event) {
    event.preventDefault();
    if (pending.current) return;
    const form = new FormData(event.currentTarget);
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      if (mode === 'price') {
        await api.patch(endpoint + '/offers/' + offer._id + '/price', { supplierPrice: Number(form.get('supplierPrice')) });
      } else {
        await api.patch(endpoint + '/offers/' + offer._id, { minimumOrderQuantity: Number(form.get('minimumOrderQuantity')),
          quantity: Number(form.get('quantity')), availabilityStatus: form.get('availabilityStatus') });
      }
      onSaved('Supplier offer saved.');
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to save your change.'));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return <Modal variant="management" isOpen title={title} onClose={() => { if (!pending.current) onClose(); }}>
    <form className="sa-form" aria-label={title} onSubmit={submit}>
      <fieldset className="space-y-3" disabled={busy}>
        <ProductLabel product={offer.product} />
          {mode !== 'availability' && <label>Supplier Price (₹)<input type="number" name="supplierPrice" min="0.01" step="0.01"
            defaultValue={offer?.currentSupplierPrice ?? ''} required /></label>}
          {mode !== 'price' && <>
            <label>Minimum Order Quantity<input type="number" name="minimumOrderQuantity" min="1" step="1"
              defaultValue={offer?.minimumOrderQuantity ?? 1} required /></label>
            <label>Available Quantity<input type="number" name="quantity" min="0" step="1" defaultValue={offer?.quantity ?? 0} required /></label>
          </>}
          {mode === 'availability' && <label>Availability<select name="availabilityStatus" defaultValue={offer.availabilityStatus}>
            <option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option>
          </select></label>}
      </fieldset>
      {error && <p className="sa-error" role="alert">{error}</p>}
      <div className="sa-form-footer">
        <button type="button" className="sa-action" disabled={busy} onClick={onClose}>Cancel</button>
        <button type="submit" className="sa-button" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </div>
    </form>
  </Modal>;
}

function WorkspaceList({ section, profile }) {
  const [page, setPage] = useState(1);
  const [term, setTerm] = useState('');
  const [status, setStatus] = useState('');
  const [editor, setEditor] = useState(null);
  const [notice, setNotice] = useState('');
  const search = useDebouncedValue(term.trim(), 220);
  const load = useCallback((signal) => get('/' + section, {
    page, limit: 10, search, ...(section === 'offers' && status && { status }),
  }, signal), [page, search, section, status]);
  const resource = useOperationsResource(load, 'Unable to load the supplier catalogue.');
  const listing = resource.data;
  const categories = section === 'categories';
  const offers = section === 'offers';
  const label = sections.find(([id]) => id === section)[1];
  const onSaved = message => {
    setEditor(null); setNotice(message);
    if (offers) { setPage(1); setTerm(''); setStatus(''); }
    resource.refresh();
  };
  const columns = categories ? [
    { key: 'name', label: 'Category', render: (_, row) => <ProductLabel product={row} /> },
    { key: 'description', label: 'Description' },
    { key: 'isActive', label: 'Status', render: (active) => <OpsStatus value={active === false ? 'inactive' : 'active'} /> },
  ] : offers ? [
    { key: 'product', label: 'Master Product', render: (value) => <ProductLabel product={value} /> },
    { key: 'currentSupplierPrice', label: 'Supplier Price', render: inr },
    { key: 'quantity', label: 'Available Quantity' },
    { key: 'minimumOrderQuantity', label: 'Minimum Order' },
    { key: 'availabilityStatus', label: 'Status', render: (value) => <OpsStatus value={value} /> },
    { key: 'actions', label: 'Actions', render: (_, offer) => <div className="sa-row-actions">
      <button type="button" className="sa-action" disabled={offer.availabilityStatus !== 'ACTIVE'}
        onClick={() => setEditor({ mode: 'price', offer })}>Edit Price</button>
      <button type="button" className="sa-action" onClick={() => setEditor({ mode: 'availability', offer })}>Edit Stock and Availability</button>
    </div> },
  ] : [
    { key: 'name', label: 'Master Product', render: (_, row) => <ProductLabel product={row} /> },
    { key: 'categoryId', label: 'Category', render: (value) => value?.name || 'Unavailable' },
    { key: 'isActive', label: 'Status', render: (value) => <OpsStatus value={value === false ? 'inactive' : 'active'} /> },
    { key: 'actions', label: 'Actions', render: (_, product) =>
      <button type="button" className="sa-action" onClick={() => setEditor({ mode: 'offer', product })}>Add Product Pricing</button> },
  ];

  return <div className="sa-page">
    <OperationsHeading title={label} description={offers ? profile.supplierName : categories
      ? 'Create and browse shared categories.' : 'Create a product identity or add your price to an existing product.'}
    actions={<button type="button" className="sa-button" onClick={() => setEditor({ mode: offers ? 'offer' : categories ? 'category' : 'master' })}>
      {categories ? 'Add Category' : 'Add Product'}</button>} />
    {notice && <p role="status" className="sa-success">{notice}</p>}
    <OperationsTable label={label} resource={resource} rows={offers ? listing?.mappings : listing?.[section]} columns={columns}
      empty="No records match your search." toolbar={<div className="sa-ops-toolbar">
        <label className="sa-query">Search {categories ? 'categories' : 'products'}<input value={term} maxLength={100}
          onChange={(event) => { setPage(1); setTerm(event.target.value); }} /></label>
        {offers && <label>Availability<select value={status} onChange={(event) => { setPage(1); setStatus(event.target.value); }}>
          <option value="">All statuses</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option>
        </select></label>}
      </div>} pagination={<Paginator page={page} pages={listing?.pages ?? listing?.pagination?.totalPages}
        total={listing?.total ?? listing?.pagination?.totalItems} loading={resource.loading} onPage={setPage} />} />
    {editor && (editor.offer ? <Editor editor={editor} onClose={() => setEditor(null)} onSaved={onSaved} />
      : <AddCatalogueForm mode={editor.mode} product={editor.product} onClose={() => setEditor(null)} onSaved={onSaved} />)}
  </div>;
}

function WorkspaceContent() {
  const [params] = useSearchParams();
  const section = sections.find(([id]) => id === params.get('section'))?.[0] || 'products';
  const profile = useOperationsResource(getProfile, 'Unable to load your supplier profile.');
  if (!profile.data) return <ListState resource={profile} />;
  return section === 'requests' ? <ProcurementRequests /> : <WorkspaceList key={section} section={section} profile={profile.data} />;
}

export default function SupplierWorkspace({ layout = false }) {
  return layout ? <SupplierLayout /> : <WorkspaceContent />;
}
