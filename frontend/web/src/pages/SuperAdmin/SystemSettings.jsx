import HomepageSettings from './HomepageSettings';
import { useCallback, useRef, useState } from 'react';
import Modal from '../../components/superadmin/Modal';
import { ListState, OperationsHeading, useOperationsResource } from '../../components/superadmin/OperationsView';
import superAdminService from '../../services/superAdminService';
import { useMaintenanceMode } from '../../context/MaintenanceContext';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const policies = [
  ['allowRegistration', 'New account registration', 'Controls whether the public registration endpoint accepts new applications.'],
  ['enableCOD', 'Cash on delivery', 'Controls whether orders can use cash on delivery when the platform COD policy permits it.'],
];

function PlatformForms({ config, onSaved }) {
  const [maintenanceMode, setMaintenanceMode] = useState(Boolean(config.maintenanceMode));
  const [maintenanceMessage, setMaintenanceMessage] = useState(config.maintenanceMessage || '');
  const [supportPhone, setSupportPhone] = useState(config.supportPhone || '');
  const [supportEmail, setSupportEmail] = useState(config.supportEmail || '');
  const [confirmation, setConfirmation] = useState(false);
  const [saving, setSaving] = useState('');
  const [feedback, setFeedback] = useState(null);
  const writing = useRef(false);
  const { refreshMaintenanceStatus } = useMaintenanceMode();
  const modeChanged = Boolean(config.maintenanceMode) !== maintenanceMode;
  const maintenanceDirty = modeChanged || maintenanceMessage.trim() !== (config.maintenanceMessage || '');
  const contactDirty = supportPhone.trim() !== (config.supportPhone || '') || supportEmail.trim() !== (config.supportEmail || '');

  async function save(section) {
    if (writing.current) return;
    writing.current = true;
    setSaving(section);
    setFeedback(null);
    try {
      const payload = section === 'maintenance'
        ? { maintenanceMode, maintenanceMessage: maintenanceMessage.trim() }
        : section === 'support' ? { supportPhone: supportPhone.trim(), supportEmail: supportEmail.trim() }
          : { [section]: config[section] === false };
      const settings = await superAdminService.updatePlatformConfig(payload);
      onSaved(settings?.data ?? settings);
      setConfirmation(false);
      setFeedback({ text: section === 'maintenance' ? 'Maintenance settings saved.'
        : section === 'support' ? 'Support contact saved.' : 'Business policy saved.' });
      if (section === 'maintenance') await refreshMaintenanceStatus();
    } catch (failure) {
      setFeedback({ error: true, text: getUserFacingErrorMessage(failure, 'Unable to save platform settings.') });
    } finally {
      writing.current = false;
      setSaving('');
    }
  }

  return <>
    {feedback && <p role={feedback.error ? 'alert' : 'status'} className={feedback.error ? 'sa-error' : 'sa-success'}>{feedback.text}</p>}
    <section className="sa-panel space-y-4 p-4 sm:p-6">
      <div><h2 className="font-semibold">Platform Operations</h2><p className="text-sm text-slate-600">Control maintenance mode and the message shown while changes are restricted.</p></div>
      <form className="sa-form max-w-2xl" onSubmit={(event) => { event.preventDefault(); if (modeChanged) setConfirmation('maintenance'); else save('maintenance'); }}>
        <label><span id="system-maintenance-mode">Maintenance mode</span><select aria-labelledby="system-maintenance-mode" value={String(maintenanceMode)} onChange={(event) => setMaintenanceMode(event.target.value === 'true')}>
          <option value="false">Disabled</option><option value="true">Enabled</option>
        </select></label>
        <label>Maintenance message<textarea maxLength={1000} rows={3} required value={maintenanceMessage} onChange={(event) => setMaintenanceMessage(event.target.value)} /></label>
        <div className="sa-form-footer"><button className="sa-button" disabled={Boolean(saving) || !maintenanceDirty} type="submit">Save maintenance settings</button></div>
      </form>
    </section>
    <section className="sa-panel space-y-4 p-4 sm:p-6">
      <div><h2 className="font-semibold">Support Contact</h2><p className="text-sm text-slate-600">Set the contact details available in the Vendor Support Center.</p></div>
      <form className="sa-form max-w-2xl" onSubmit={(event) => { event.preventDefault(); save('support'); }}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>Support phone<input type="tel" maxLength={30} pattern="[+0-9() .-]{7,30}" value={supportPhone} onChange={(event) => setSupportPhone(event.target.value)} /></label>
          <label>Support email<input type="email" maxLength={254} value={supportEmail} onChange={(event) => setSupportEmail(event.target.value)} /></label>
        </div>
        <div className="sa-form-footer"><button className="sa-button" disabled={Boolean(saving) || !contactDirty} type="submit">Save support contact</button></div>
      </form>
    </section>
    <section className="sa-panel space-y-4 p-4 sm:p-6">
      <div><h2 className="font-semibold">Registration and Checkout</h2><p className="text-sm text-slate-600">Apply policy changes to future registrations and orders.</p></div>
      {policies.map(([key, label, description]) => {
        const blockedByPolicy = key === 'enableCOD' && config.cod === false;
        const enabled = config[key] !== false && !blockedByPolicy;
        return <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3" key={key}>
          <div><h3 className="text-sm font-semibold">{label}</h3><p className="text-sm text-slate-600">{description}</p>
            <p className="text-sm font-medium">{blockedByPolicy ? 'Disabled by the existing COD policy' : enabled ? 'Enabled' : 'Disabled'}</p></div>
          <button className="sa-action" disabled={Boolean(saving) || blockedByPolicy} type="button" onClick={() => setConfirmation(key)}>
            {enabled ? 'Disable' : 'Enable'} {label.toLowerCase()}
          </button>
        </div>;
      })}
    </section>
    <Modal variant="management" isOpen={Boolean(confirmation)} title={confirmation === 'maintenance'
      ? maintenanceMode ? 'Enable maintenance mode?' : 'Disable maintenance mode?'
      : 'Confirm business policy change'}
      onClose={() => { if (!saving) setConfirmation(false); }}>
      <p className="text-sm">{confirmation === 'maintenance'
        ? maintenanceMode ? 'This pauses platform writes covered by maintenance controls.' : 'This restores platform writes covered by maintenance controls.'
        : policies.find(([key]) => key === confirmation)?.[2]}</p>
      {feedback?.error && <p role="alert" className="sa-error">{feedback.text}</p>}
      <div className="sa-form-footer"><button className="sa-action" type="button" disabled={Boolean(saving)} onClick={() => setConfirmation(false)}>Cancel</button>
        <button className="sa-button" type="button" disabled={Boolean(saving)} onClick={() => save(confirmation)}>{saving ? 'Saving…' : 'Confirm change'}</button></div>
    </Modal>
  </>;
}

export default function SystemSettings() {
  const [saved, setSaved] = useState(null);
  const load = useCallback(async () => {
    const response = await superAdminService.getConfig();
    return response?.data ?? response;
  }, []);
  const resource = useOperationsResource(load, 'Unable to load platform settings.');
  const config = saved || resource.data;
  return <div className="sa-page">
    <OperationsHeading title="System Settings" description="Manage platform-wide business configurations."
      refresh={() => { setSaved(null); resource.refresh(); }} loading={resource.loading} />
    <HomepageSettings />
    {config ? <PlatformForms config={config} onSaved={setSaved} /> : <div className="sa-panel"><ListState resource={resource} empty="Platform settings are unavailable." /></div>}
  </div>;
}
