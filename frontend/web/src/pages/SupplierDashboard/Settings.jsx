import { useCallback, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ListState, useOperationsResource } from '../../components/superadmin/OperationsView';
import superAdminService from '../../services/superAdminService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

export function SupplierRefreshPreferences() {
  const [draft, setDraft] = useState(null);
  const [saved, setSaved] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const writing = useRef(false);
  const load = useCallback(async () => {
    const result = await superAdminService.getSupplierDashboardSettings();
    return result?.data ?? result;
  }, []);
  const resource = useOperationsResource(load, 'Unable to load the supplier refresh preference.');
  const value = draft ?? saved ?? resource.data?.refreshSeconds ?? '';

  async function save(event) {
    event.preventDefault();
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      const response = await superAdminService.updateSupplierDashboardSettings({ refreshSeconds: Number(value) });
      setSaved((response?.data ?? response).refreshSeconds);
      setDraft(null);
      setFeedback({ text: 'Supplier dashboard preference saved.' });
    } catch (failure) { setFeedback({ error: true, text: getUserFacingErrorMessage(failure, 'Unable to save the refresh preference.') }); }
    finally { setBusy(false); writing.current = false; }
  }

  return <section className="sa-panel space-y-3 p-4">
    <h2 className="font-semibold">Supplier Dashboard Preferences</h2>
    {resource.loading || resource.error ? <ListState resource={resource} /> : <form className="sa-form" onSubmit={save}>
      <label>Refresh interval (seconds)<input type="number" required min="15" max="3600" step="1" value={value}
        onChange={(event) => setDraft(event.target.value)} /></label>
      <p className="text-sm text-slate-600">Refreshes the supplier overview while its browser tab is visible.</p>
      {feedback && <p role={feedback.error ? 'alert' : 'status'} className={feedback.error ? 'sa-error' : 'sa-success'}>{feedback.text}</p>}
      <div className="sa-form-footer"><button className="sa-button" type="submit" disabled={busy || draft == null}>{busy ? 'Saving…' : 'Save preference'}</button></div>
    </form>}
  </section>;
}

export default function SupplierSettings() {
  return <Navigate to="/super-admin/settings?tab=preferences" replace />;
}
