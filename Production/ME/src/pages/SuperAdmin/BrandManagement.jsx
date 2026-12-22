import { useEffect, useState } from 'react';
import api from '../../services/api';
import productService from '../../services/productService';
import uploadService from '../../services/uploadService';
import { getUserFacingErrorMessage, unwrapApiData } from '../../utils/apiResponse';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';
import CatalogImage from '../Home/CatalogImage';
import MerchandisingSelection from './MerchandisingSelection';
import { Paginator } from '../../components/superadmin/OperationsView';
import StatusBadge from '../../components/superadmin/StatusBadge';
import { RowActions } from '../../components/superadmin/ManagementView';

const endpoint = '/settings/platform/brands';
const blankBrand = { name: '', logo: '', active: true };
const logoFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const maxLogoSize = 10 * 1024 * 1024;

function BrandEditor({ brand, busy, onSave, onCancel, error }) {
  const [draft, setDraft] = useState({ ...blankBrand, ...brand });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [validationError, setValidationError] = useState('');
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function update(key, value) {
    setDraft(current => ({ ...current, [key]: value }));
  }

  function chooseLogo(event) {
    const input = event.currentTarget;
    const selected = input.files[0];
    const invalid = selected && (!logoFormats.includes(selected.type) ? 'Choose a JPEG, PNG or WebP image.'
      : selected.size === 0 || selected.size > maxLogoSize ? 'Choose an image between 1 byte and 10 MB.' : '');
    input.setCustomValidity(invalid || '');
    setValidationError(invalid || '');
    setFile(invalid ? null : selected || null);
    setPreview(selected && !invalid ? URL.createObjectURL(selected) : '');
  }

  return <form className="sa-form" aria-label={brand.slug ? 'Edit brand' : 'Add brand'} onSubmit={event => {
    event.preventDefault();
    const name = draft.name.trim();
    if (!name || (!brand.slug && !file && !draft.logo)) {
      setValidationError(name ? 'Choose a brand logo.' : 'Enter a brand name.');
      return;
    }
    setValidationError('');
    onSave({ name, active: draft.active, logo: draft.logo, slug: brand.slug }, file, logo => {
      update('logo', logo);
      setFile(null);
      setPreview('');
    });
  }}>
    <fieldset className="space-y-4" disabled={busy}>
      <legend className="font-semibold mb-3">{brand.slug ? `Edit ${brand.name}` : 'Add new brand'}</legend>
      <div className="sa-form-fields">
        <label>Brand name<input value={draft.name} required maxLength={100} onChange={event => update('name', event.target.value)} /></label>
        <label>Brand logo<input type="file" accept={logoFormats.join(',')} required={!brand.slug && !draft.logo}
          onChange={chooseLogo} /></label>
        <label>Status<select required value={draft.active ? 'active' : 'inactive'} onChange={event => update('active', event.target.value === 'active')}>
          <option value="active">Active</option><option value="inactive">Inactive</option>
        </select></label>
      </div>
      {(preview || draft.logo) && <div className="w-24 h-16 border rounded p-1 [&>img]:size-full [&>img]:object-contain"><CatalogImage
        src={preview || resolveUploadUrl(draft.logo)} alt={preview ? 'New brand logo preview' : 'Current brand logo'}
        fallback={<span className="text-xs">Logo unavailable</span>} /></div>}
      {(validationError || error) && <p className="sa-error" role="alert">{validationError || error}</p>}
      <div className="sa-form-footer">
        <button type="button" className="sa-action" onClick={onCancel}>Cancel</button>
        <button type="submit" className="sa-button">{busy ? 'Saving…' : 'Save brand'}</button>
      </div>
    </fieldset>
  </form>;
}

export default function BrandManagement() {
  const [brands, setBrands] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [listing, setListing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [associating, setAssociating] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [search, setSearch] = useState('');
  const [catalogue, setCatalogue] = useState({ options: [], error: false });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const listingKey = JSON.stringify([page, query, loadAttempt]);
  const loading = listing?.key !== listingKey;
  const managingProducts = Boolean(associating);

  useEffect(() => {
    const controller = new AbortController();
    const load = setTimeout(() => {
      api.get(endpoint, { params: { page, limit: 10, search: query.trim() || undefined }, signal: controller.signal }).then(({ data }) => {
        if (controller.signal.aborted) return;
        const response = unwrapApiData(data);
        const lastPage = Math.max(1, response.pagination?.totalPages || 1);
        if (page > lastPage) return setPage(lastPage);
        setListing({ ...response, key: listingKey });
        setBrands(response.brands || []);
      }).catch(error => {
        if (!controller.signal.aborted) setNotice({ error: true, text: getUserFacingErrorMessage(error, 'Unable to load brands.') });
      });
    }, query.trim() ? 180 : 0);
    return () => { clearTimeout(load); controller.abort(); };
  }, [listingKey, page, query]);

  useEffect(() => {
    if (!managingProducts) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      productService.getAllProducts({ limit: 20, search: search.trim() || undefined }, { signal: controller.signal }).then(response => {
        if (controller.signal.aborted) return;
        const rows = unwrapApiData(response)?.products || [];
        setCatalogue({ options: rows.map(product => ({ id: product._id, name: product.name })), error: false });
      }).catch(() => {
        if (!controller.signal.aborted) setCatalogue({ options: [], error: true });
      });
    }, 200);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [managingProducts, search]);

  function edit(brand) {
    setEditing(brand);
    setDeleting(null);
    setNotice(null);
  }

  function openAssociations(brand) {
    setAssociating({ slug: brand.slug, name: brand.name, productIds: brand.productIds });
    setDeleting(null);
    setSearch('');
    setCatalogue({ options: [], error: false });
    setNotice(null);
  }

  async function mutate(request, success) {
    setBusy(true);
    setNotice(null);
    try {
      await request();
      setLoadAttempt(value => value + 1);
      setEditing(null);
      setAssociating(null);
      setDeleting(null);
      setNotice({ text: success });
    } catch (error) {
      setNotice({ error: true, text: getUserFacingErrorMessage(error, 'Unable to save the brand change.') });
    } finally {
      setBusy(false);
    }
  }

  function save({ name, logo, active, slug }, file, onUploaded) {
    return mutate(async () => {
      if (file) {
        const uploaded = await uploadService.uploadImage(file, 'homepage');
        logo = uploaded.url;
        onUploaded(logo);
      }
      const payload = { name, active };
      if (file || !slug) payload.logo = logo;
      else if (logo && logo !== editing.logo) payload.logo = logo;
      return slug ? api.put(`${endpoint}/${slug}`, payload) : api.post(endpoint, payload);
    }, slug ? 'Brand updated.' : 'Brand added.');
  }

  const term = query.trim().toLowerCase();
  const editingBrand = Boolean(editing || associating);
  return <section className="sa-panel p-4 sm:p-6 space-y-4" aria-labelledby="brand-management-heading">
    <div className="flex flex-wrap justify-between gap-3 items-center">
      <h1 id="brand-management-heading" className="text-xl font-semibold">Brand Management</h1>
      <button type="button" className="sa-button" disabled={!brands || busy || editingBrand} onClick={() => edit(blankBrand)}>Add new brand</button>
    </div>
    {notice && !editing && <p role={notice.error ? 'alert' : 'status'}>{notice.text}</p>}
    {loading && (notice?.error ? <button type="button" className="sa-action" onClick={() => {
      setNotice(null); setLoadAttempt(attempt => attempt + 1);
    }}>Retry</button> : <p role="status">Loading brands…</p>)}
    {editing && <BrandEditor key={editing.slug || 'new'} brand={editing} busy={busy} error={notice?.error ? notice.text : ''}
      onSave={save} onCancel={() => { setEditing(null); setNotice(null); }} />}
    {associating && <form className="sa-form" aria-label="Manage associated products" onSubmit={event => {
      event.preventDefault();
      mutate(() => api.put(`${endpoint}/${associating.slug}`, { productIds: associating.productIds }), 'Brand products updated.');
    }}>
      <fieldset className="space-y-4" disabled={busy}>
        <legend className="font-semibold mb-3">Products associated with {associating.name}</legend>
        <label>Find catalogue products<input type="search" value={search} maxLength={100} onChange={event => setSearch(event.target.value)} /></label>
        {catalogue.error && <p role="status">Unable to load catalogue products. Try another search.</p>}
        <MerchandisingSelection label="Associated products" options={catalogue.options} selected={associating.productIds}
          onChange={productIds => setAssociating(current => ({ ...current, productIds }))} max={200} />
        <div className="sa-form-footer">
          <button type="button" className="sa-action" onClick={() => { setAssociating(null); setNotice(null); }}>Cancel</button>
          <button type="submit" className="sa-button">Save associated products</button>
        </div>
      </fieldset>
    </form>}
    {brands && <div className="sa-form">
      <label>Search brands<input type="search" value={query} maxLength={100} onChange={event => { setPage(1); setQuery(event.target.value); }} /></label>
      {loading ? null : !brands.length ? <p>{term ? 'No brands match your search.' : 'No brands have been added.'}</p> :
        <ul className="divide-y">
          {brands.map((brand, index) => {
            const previousSlug = index ? brands[index - 1].slug : listing?.beforeSlug;
            const count = brand.productIds.length;
            return <li key={brand.slug} className="py-3 flex flex-wrap items-center gap-3">
              <div className="w-16 h-12 grid place-items-center overflow-hidden border rounded p-1 bg-white">
                <div className="min-h-0 h-full w-full [&>img]:w-full [&>img]:h-full [&>img]:object-contain"><CatalogImage src={resolveUploadUrl(brand.logo)} alt="" /></div>
              </div>
              <div className="grow min-w-32">
                <strong className="break-words">{brand.name}</strong>
              </div>
              <StatusBadge status={brand.active ? 'active' : 'inactive'} />
              <RowActions>
                {!term && <button type="button" className="sa-action" disabled={!previousSlug || busy || editingBrand}
                  aria-label={`Move ${brand.name} up`} onClick={() => mutate(
                    () => api.patch(`${endpoint}/${brand.slug}`, { before: previousSlug }), 'Brand order updated.')}>Move up</button>}
                <button type="button" className="sa-action" disabled={busy || editingBrand}
                  aria-label={`Edit ${brand.name}`} onClick={() => edit(brand)}>Edit</button>
                <button type="button" className="sa-action" disabled={busy || editingBrand}
                  aria-label={`Manage products for ${brand.name}`} onClick={() => openAssociations(brand)}>Associated products</button>
                <button type="button" className="sa-action" data-danger="true" disabled={busy || editingBrand}
                  aria-label={`Delete ${brand.name}`} onClick={() => { setDeleting(brand.slug); setNotice(null); }}>Delete</button>
              </RowActions>
              {deleting === brand.slug && <div className="flex flex-wrap items-center gap-2 w-full" role="group" aria-label={`Delete ${brand.name}`}>
                <span>{count ? 'Remove associated products before deleting this brand.' : `Delete ${brand.name}?`}</span>
                <button type="button" className="sa-action" disabled={busy} onClick={() => setDeleting(null)}>Cancel</button>
                {!count && <button type="button" className="sa-action" data-danger="true" disabled={busy}
                  onClick={() => mutate(() => api.delete(`${endpoint}/${brand.slug}`), 'Brand deleted.')}>Confirm deletion</button>}
              </div>}
            </li>;
          })}
        </ul>}
      <Paginator page={page} pages={Math.max(1, listing?.pagination?.totalPages || 1)} total={listing?.pagination?.totalItems}
        onPage={setPage} loading={busy || loading} />
    </div>}
  </section>;
}
