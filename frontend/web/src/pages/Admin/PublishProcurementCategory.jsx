import { useRef, useState } from 'react';
import Modal from '../../components/superadmin/Modal';
import catalogService from '../../services/procurementCatalogService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import '../../layouts/superAdmin.css';

export default function PublishProcurementCategory({ category, onPublished }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const saving = useRef(false);

  async function confirm() {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setError('');
    try {
      await catalogService.publishCategory(category.id);
      setOpen(false);
      onPublished();
    } catch (failure) { setError(getUserFacingErrorMessage(failure, 'Unable to publish the category.')); }
    finally { saving.current = false; setBusy(false); }
  }

  return <>
    <button className="min-h-11 px-2 text-sm font-medium text-blue-800" type="button" onClick={() => setOpen(true)}>Publish category</button>
    <Modal variant="management" isOpen={open} onClose={() => { if (!busy) setOpen(false); }} title="Publish category">
      <p className="text-sm">Make <strong>{category.name}</strong> visible in the customer catalogue?</p>
      {error && <p role="alert" className="sa-error">{error}</p>}
      <div className="sa-form-footer">
        <button type="button" className="sa-action" disabled={busy} onClick={() => setOpen(false)}>Cancel</button>
        <button type="button" className="sa-button" disabled={busy} onClick={confirm}>{busy ? 'Publishing…' : 'Confirm publication'}</button>
      </div>
    </Modal>
  </>;
}
