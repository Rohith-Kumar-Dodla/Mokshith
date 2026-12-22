import { useRef, useState } from 'react';
import Modal from '../../components/superadmin/Modal';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';
import catalog from '../../services/procurementCatalogService';

export default function ProductIdentityEditor({ product, categories, canManageStatus, onClose, onSaved }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);
  const categoryId = product.categoryId?._id || product.categoryId;
  const image = product.imageUrl || product.image;

  async function submit(event) {
    event.preventDefault();
    if (pending.current) return;
    const fields = new FormData(event.currentTarget);
    const file = fields.get('image');
    const payload = {
      name: fields.get('name').trim(), categoryId: fields.get('categoryId'), description: fields.get('description').trim(),
      moq: Number(fields.get('moq')), version: product.updatedAt,
      ...(canManageStatus && { isActive: fields.get('isActive') === 'true' }),
    };
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      await catalog.saveIdentity(product._id, payload, file?.size ? file : null);
      onSaved('Product details saved.');
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to update product details.'));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return <Modal variant="management" presentation="drawer" isOpen size="lg" title="Edit Product" onClose={() => !pending.current && onClose()}>
    <form className="sa-form" aria-label="Edit Product" onSubmit={submit}>
      <fieldset className="space-y-4" disabled={busy}>
        <label>Product Name<input name="name" required maxLength={160} defaultValue={product.name} /></label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>Category<select name="categoryId" required defaultValue={categoryId || ''}>
            <option value="">Select category</option>
            {categoryId && !categories.some((category) => category.id === categoryId) &&
              <option value={categoryId}>{product.categoryId?.name || 'Current category'}</option>}
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select></label>
          <label>Minimum Order Quantity<input name="moq" required type="number" min="1" step="1"
            defaultValue={product.minOrderQty || product.moq || 1} /></label>
        </div>
        <label>Description<textarea name="description" rows="4" maxLength={2000} defaultValue={product.description || ''} /></label>
        {image && <img className="size-20 rounded-lg border object-contain" alt={product.name} src={resolveUploadUrl(image)} />}
        <label>Product Image<input name="image" type="file" accept="image/jpeg,image/png,image/webp" /></label>
        {canManageStatus && <label>Operational Status<select name="isActive" defaultValue={String(product.isActive !== false)}>
          <option value="true">Active</option><option value="false">Inactive</option>
        </select></label>}
      </fieldset>
      {error && <p role="alert" className="sa-error">{error}</p>}
      <div className="sa-form-footer">
        <button type="button" className="sa-action" onClick={onClose} disabled={busy}>Cancel</button>
        <button type="submit" className="sa-button" disabled={busy}>{busy ? 'Saving…' : 'Save Changes'}</button>
      </div>
    </form>
  </Modal>;
}
