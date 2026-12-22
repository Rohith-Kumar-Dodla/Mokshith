import { useCallback, useRef, useState } from 'react';
import Modal from '../superadmin/Modal';
import { ListState, useOperationsResource } from '../superadmin/OperationsView';
import warehouseService from '../../services/warehouseService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const fields = [['address', 'Street address'], ['city', 'City'], ['state', 'State'], ['pincode', 'PIN code'], ['country', 'Country']];
const empty = { name: '', address: '', city: '', state: '', pincode: '', country: '', latitude: '', longitude: '' };

export default function WarehouseOriginPanel({ readOnly = false }) {
  const [selection, setSelection] = useState('');
  const [draft, setDraft] = useState(null);
  const [confirmation, setConfirmation] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const writing = useRef(false);
  const load = useCallback(async () => {
    const response = await warehouseService.list();
    return response?.data ?? response;
  }, []);
  const resource = useOperationsResource(load, 'Unable to load warehouses.');
  const rows = resource.data || [];
  const origin = rows.find((row) => row.isDeliveryOrigin);
  const warehouse = rows.find((row) => row._id === (selection || origin?._id));
  const form = draft || (warehouse ? { ...empty, ...warehouse.location, ...warehouse.location?.coordinates, name: warehouse.name } : empty);
  const update = (key, value) => setDraft({ ...form, [key]: value });

  async function save() {
    if (writing.current || !warehouse) return;
    writing.current = true;
    setSaving(true);
    setFeedback(null);
    const latitude = Number(form.latitude);
    const longitude = Number(form.longitude);
    try {
      if (!form.name.trim() || !form.address.trim() || String(form.latitude).trim() === '' || String(form.longitude).trim() === ''
        || !Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
        throw new Error('Enter a warehouse name, street address, and valid coordinates.');
      }
      const location = Object.fromEntries(fields.map(([key]) => [key, form[key]?.trim() || '']));
      const response = await warehouseService.update(warehouse._id, {
        name: form.name.trim(), isActive: true, isDeliveryOrigin: true, location: { ...location, coordinates: { latitude, longitude } },
      });
      const updated = response?.data ?? response;
      setSelection(updated._id);
      setDraft(null);
      setConfirmation(false);
      setFeedback({ text: 'Warehouse pickup location saved.' });
      resource.refresh();
    } catch (failure) {
      setFeedback({ error: true, text: getUserFacingErrorMessage(failure, 'Unable to save the warehouse.') });
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }

  return <section className="sa-panel space-y-4 p-4 sm:p-6">
    <div><h2 className="font-semibold">Warehouse Pickup Location</h2><p className="text-sm text-slate-600">The active pickup origin supplies the location for future delivery assignments and procurement requests.</p></div>
    {readOnly && !resource.loading && !resource.error && <p className="text-sm">{origin
      ? [origin.name, origin.location?.address].filter(Boolean).join(' · ')
      : 'No warehouse pickup origin is configured.'}</p>}
    {readOnly && resource.error && <ListState resource={resource} empty="" />}
    {feedback && <p role={feedback.error ? 'alert' : 'status'} className={feedback.error ? 'sa-error' : 'sa-success'}>{feedback.text}</p>}
    {readOnly ? resource.loading && <ListState resource={resource} empty="" /> : resource.loading || resource.error || !rows.length ? <ListState resource={resource} empty="Create a warehouse in warehouse management to configure a pickup origin." /> : <form className="sa-form" onSubmit={(event) => { event.preventDefault(); setConfirmation(true); }}>
      <label>Warehouse<select value={warehouse?._id || ''} onChange={(event) => { setSelection(event.target.value); setDraft(null); setFeedback(null); }}>
        <option value="">Select a warehouse</option>
        {rows.map((row) => <option key={row._id} value={row._id}>{row.name}{row.isDeliveryOrigin ? ' (current pickup origin)' : ''}</option>)}
      </select></label>
      {warehouse && <>
        <label>Warehouse name<input value={form.name} required onChange={(event) => update('name', event.target.value)} /></label>
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          {fields.map(([key, label]) => <label key={key}>{label}<input required={key === 'address'} value={form[key] || ''} onChange={(event) => update(key, event.target.value)} /></label>)}
          <label>Latitude<input type="number" required min="-90" max="90" step="any" value={form.latitude ?? ''} onChange={(event) => update('latitude', event.target.value)} /></label>
          <label>Longitude<input type="number" required min="-180" max="180" step="any" value={form.longitude ?? ''} onChange={(event) => update('longitude', event.target.value)} /></label>
        </div>
        <div className="sa-form-footer"><button className="sa-button" type="submit" disabled={saving || (!draft && warehouse.isDeliveryOrigin)}>Save pickup location</button></div>
      </>}
    </form>}
    <Modal variant="management" isOpen={confirmation} title="Confirm warehouse pickup location" onClose={() => { if (!saving) setConfirmation(false); }}>
      <p className="break-words text-sm">Use {form.name} as the active pickup origin for future assignments?</p>
      {feedback?.error && <p role="alert" className="sa-error">{feedback.text}</p>}
      <div className="sa-form-footer"><button className="sa-action" type="button" disabled={saving} onClick={() => setConfirmation(false)}>Cancel</button>
        <button className="sa-button" type="button" disabled={saving} onClick={save}>{saving ? 'Saving…' : 'Confirm pickup location'}</button></div>
    </Modal>
  </section>;
}
