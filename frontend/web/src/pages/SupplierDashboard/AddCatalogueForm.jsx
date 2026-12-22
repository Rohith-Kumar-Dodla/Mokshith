import { useCallback, useEffect, useRef, useState } from 'react';
import Modal from '../../components/superadmin/Modal';
import CatalogueAutocomplete from '../../components/superadmin/CatalogueAutocomplete';
import { readSupplierCatalogue, saveSupplierCatalogue } from '../../services/supplierCatalogueService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';

const categoryLabel = row => [row.parentId?.name, row.name].filter(Boolean).join(' / ');
const loadCategories = async (params, signal) => (
  await readSupplierCatalogue('/categories', { ...params, eligibleForProduct: true }, signal)
).categories;

export default function AddCatalogueForm({ mode, onClose, onSaved, supplierId, category, product: initialProduct, existingOnly = false }) {
  const isCategory = mode === 'category';
  const isOffer = mode === 'offer';
  const title = isCategory ? 'Add Category' : 'Add Product';
  const submitLabel = isCategory ? 'Submit Category' : 'Submit Product';
  const [name, setName] = useState(initialProduct?.name || '');
  const [product, setProduct] = useState(initialProduct || null);
  const [selection, setSelection] = useState(category || null);
  const [categorySearch, setCategorySearch] = useState(category?.name || '');
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState('');
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const loadProducts = useCallback(async (params, signal) => (
    await readSupplierCatalogue('/products', { ...params, categoryId: category?._id }, signal)
  ).products, [category?._id]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function chooseProduct(item) {
    setProduct(item);
    setName(item.name);
    setImageError('');
    setPreview('');
  }

  function selectImage(event) {
    const file = event.currentTarget.files[0];
    const valid = file && ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
      && file.size > 0 && file.size <= 10 * 1024 * 1024;
    const issue = file && !valid ? 'Choose a JPEG, PNG or WebP image up to 10 MB.' : '';
    event.currentTarget.setCustomValidity(issue);
    setImageError(issue);
    setPreview(valid ? URL.createObjectURL(file) : '');
  }

  async function submit(event) {
    event.preventDefault();
    if (saving.current) return;
    const trimmed = name.trim();
    const form = new FormData(event.currentTarget);
    if (!trimmed) return setError(isCategory ? 'Enter a category name.' : 'Enter a product name.');
    if (existingOnly && !product) return setError('Select an existing master product.');
    if (!isCategory && !product && !selection) return setError('Select an active product category.');
    if (!product && !form.get('image')?.size) return setError('Choose an image.');
    saving.current = true;
    setBusy(true);
    setError('');
    try {
      if (isOffer && product) {
        await saveSupplierCatalogue('/offers', {
          productId: product._id, ...(supplierId && { supplierId }), ...(category && { categoryId: category._id }),
          supplierPrice: Number(form.get('supplierPrice')), quantity: Number(form.get('quantity')),
          ...(supplierId && { minimumOrderQuantity: Number(form.get('minimumOrderQuantity')) }),
        });
      } else {
        form.set('name', trimmed);
        if (!isCategory) form.set('categoryId', selection._id);
        if (supplierId) form.set('supplierId', supplierId);
        await saveSupplierCatalogue(isCategory ? '/categories' : isOffer ? '/offers' : '/products', form);
      }
      onSaved(isCategory ? 'Category created.' : isOffer ? 'Supplier product saved.' : 'Master product created.');
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to save your change.'));
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  const savedImage = product?.imageUrl || product?.image;
  return <Modal variant="management" isOpen title={title} onClose={() => { if (!saving.current) onClose(); }}>
    <form aria-label={title} className="sa-form" onSubmit={submit}>
      <fieldset className="space-y-3" disabled={busy}>
        {isOffer ? <CatalogueAutocomplete label="Product Name" value={name} selection={product} load={loadProducts}
          maxLength={160} placeholder={existingOnly ? 'Search for a master product' : 'Search or enter a new product name'} empty="No matching products."
          onChange={value => { setName(value); setProduct(null); }} onSelect={chooseProduct}
          renderOption={item => <>{item.name}<small className="block text-slate-600">{item.categoryId?.name || item.category?.name}</small></>} />
          : <label>{isCategory ? 'Category Name' : 'Product Name'}<input value={name} required maxLength={isCategory ? 120 : 160}
            onChange={event => setName(event.target.value)} /></label>}
        {!isCategory && (!existingOnly || product) && (product || category
          ? <label>Product Category<input readOnly value={product?.categoryId?.name || product?.category?.name || category?.name || ''} /></label>
          : <CatalogueAutocomplete label="Product Category" value={categorySearch} selection={selection} load={loadCategories}
            placeholder="Search active categories" empty="No active categories match your search."
            onChange={value => { setCategorySearch(value); setSelection(null); }}
            onSelect={row => { setSelection(row); setCategorySearch(categoryLabel(row)); }} renderOption={categoryLabel} />)}
        {product ? <div className="space-y-1"><span className="block font-medium">Product Image</span>
          {savedImage ? <img className="h-24 w-32 rounded border object-contain" src={resolveUploadUrl(savedImage)} alt={product.name} />
            : <p className="text-sm text-slate-600">No image on file.</p>}</div>
          : !existingOnly && <label>{isCategory ? 'Category Image' : 'Product Image'}<input type="file" name="image" required
            accept="image/jpeg,image/png,image/webp" onChange={selectImage} /></label>}
        {!product && preview && <img className="h-24 w-32 rounded border object-contain" src={preview} alt="Image preview" />}
        {isCategory && <>
          <label>Description<textarea name="description" rows={4} maxLength={500} /></label>
          <label>Status<select name="isActive" required defaultValue="true">
            <option value="true">Active</option><option value="false">Inactive</option>
          </select></label>
        </>}
        {isOffer && <div className="grid gap-3 sm:grid-cols-2">
          <label>Supplier Price (₹)<input type="number" name="supplierPrice" min="0.01" step="0.01" required /></label>
          <label>Available Quantity<input type="number" name="quantity" min="0" step="1" required /></label>
          {supplierId && <label>Minimum Order Quantity<input type="number" name="minimumOrderQuantity" min="1" step="1" defaultValue="1" required /></label>}
        </div>}
      </fieldset>
      {(imageError || error) && <p className="sa-error" role="alert">{imageError || error}</p>}
      <div className="sa-form-footer">
        <button type="button" className="sa-action" disabled={busy} onClick={onClose}>Cancel</button>
        <button type="submit" className="sa-button" disabled={busy}>{busy ? 'Submitting…' : submitLabel}</button>
      </div>
    </form>
  </Modal>;
}
