import { useRef, useState } from 'react';
import returnService from '../../services/returnService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

export default function ReturnEvidenceUpload({ request, onUpdate }) {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const busy = useRef(false);
  const count = request.evidence?.length || 0;

  async function upload(event) {
    const field = event.currentTarget;
    const file = field.files?.[0];
    if (!file || busy.current) return;
    field.value = '';
    setError('');
    setMessage('');
    if (file.size > 1024 * 1024) {
      setError('Choose an image no larger than 1 MB.');
      return;
    }
    busy.current = true;
    setSaving(true);
    try {
      const evidence = await returnService.addEvidence(request._id, file);
      onUpdate(request._id, evidence);
      setMessage('Evidence attached.');
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to attach the return evidence.'));
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  return <section aria-label="Return evidence" className="mt-4 space-y-2 rounded-lg border p-3 text-sm">
    <p>{count} of 3 evidence images attached.</p>
    {request.status === 'REQUESTED' && count < 3 && <label className="grid gap-1">
      Attach evidence image (JPEG or PNG, up to 1 MB)
      <input type="file" accept="image/jpeg,image/png" disabled={saving} onChange={upload} />
    </label>}
    {saving && <p role="status">Uploading evidence…</p>}
    {message && <p role="status">{message}</p>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
