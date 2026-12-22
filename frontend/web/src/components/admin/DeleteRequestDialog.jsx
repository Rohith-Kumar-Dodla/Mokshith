import { useRef, useState } from 'react';
import Modal from '../superadmin/Modal';
import superAdminService from '../../services/superAdminService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

export default function DeleteRequestDialog({ target, entityType, permanentCatalogueRemoval = false, onClose, onSent }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      await superAdminService.createDeleteRequest({ entityType, entityId: target._id || target.id, reason: reason.trim(),
        ...(permanentCatalogueRemoval && { permanentCatalogueRemoval: true }) });
      onSent();
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to submit the deletion request.'));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return <Modal title="Request deletion" isOpen onClose={() => { if (!busy) onClose(); }}>
    <form className="space-y-4" onSubmit={submit}>
      <p className="break-words text-sm text-slate-700">Ask Super Admin to review {permanentCatalogueRemoval ? 'permanent catalogue removal' : 'deletion'} of <strong>{target.name}</strong>.</p>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <label className="block text-sm font-medium">Reason
        <textarea className="mt-1 w-full rounded-lg border border-slate-300 p-3" rows={4} value={reason} maxLength={500} required
          onChange={(event) => setReason(event.target.value)} />
      </label>
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" disabled={busy} className="min-h-11 rounded-lg border px-4" onClick={onClose}>Cancel</button>
        <button type="submit" disabled={busy || !reason.trim()} className="min-h-11 rounded-lg bg-blue-700 px-4 text-white">{busy ? 'Sending…' : 'Send request'}</button>
      </div>
    </form>
  </Modal>;
}
