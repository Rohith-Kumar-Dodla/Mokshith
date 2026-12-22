import { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AccountSections from '../../components/vendor/AccountSections';
import CommerceDialog from '../../components/vendor/CommerceDialog';
import PasswordInput from '../../components/common/PasswordInput';
import { useAuth } from '../../context/AuthContext';
import { useAppearance } from '../../context/AppearanceContext';
import useSettings from '../../hooks/useSettings';
import { getPasswordRequirementsText, validatePasswordLength } from '../../utils/authValidationPolicy';
import { purchaseDate } from '../../utils/postPurchase';

const tabs = [['preferences', 'Preferences'], ['security', 'Security'], ['notifications', 'Notifications'], ['account', 'Account requests']];

function Preferences({ settings, saveSettings, saving }) {
  const appearance = useAppearance();
  async function changeTheme(event) {
    const theme = event.target.value;
    appearance?.previewTheme(theme);
    try {
      const updated = await saveSettings({ preferences: { theme } });
      appearance?.commitTheme(updated.preferences.theme);
    } catch { appearance?.previewTheme(null); }
  }
  return <section className="vc-panel vc-post-section">
    <h2>Appearance</h2>
    <label className="vc-post-form">Theme
      <select className="vc-input" aria-label="Theme" disabled={saving} value={settings.preferences.theme} onChange={changeTheme}>
        <option value="light">Light</option><option value="dark">Dark</option><option value="system">Use device setting</option>
      </select>
    </label>
    <h2>Language and region</h2>
    <p>Dates and prices use Indian formats. The storefront is currently displayed in English.</p>
  </section>;
}

function Security({ data }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '', confirm: '' });
  const [inputError, setInputError] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [otp, setOtp] = useState('');
  const [disableSecret, setDisableSecret] = useState('');
  const [disablePrompt, setDisablePrompt] = useState(false);
  const locked = useRef(false);
  const { profile, sessions, saving, twoFASetup } = data;

  async function signInAgain() {
    await logout();
    navigate('/login', { replace: true });
  }

  async function updatePassword(event) {
    event.preventDefault();
    if (locked.current) return;
    const error = validatePasswordLength(passwords.newPassword) || (passwords.confirm !== passwords.newPassword ? 'Passwords do not match.' : '');
    setInputError(error);
    if (error) return;
    locked.current = true;
    try {
      await data.changePassword(passwords);
      setPasswords({ oldPassword: '', newPassword: '', confirm: '' });
      await signInAgain();
    } catch { /* The hook reports the submission error. */ }
    finally { locked.current = false; }
  }

  async function endSession() {
    if (locked.current) return;
    locked.current = true;
    try {
      const success = confirm === 'all' ? await data.logoutAllDevices() : await data.revokeSession(confirm);
      if (success) {
        setConfirm(null);
        await signInAgain();
      }
    } finally { locked.current = false; }
  }

  return <div className="vc-post-stack">
    <form className="vc-panel vc-post-section vc-account-fields" onSubmit={updatePassword}>
      <h2>Change password</h2><p>{getPasswordRequirementsText()} Changing it signs you out on every device.</p>
      {[['oldPassword', 'Current password'], ['newPassword', 'New password'], ['confirm', 'Confirm password']].map(([key, label]) => <div className="vc-auth-field" key={key}>
        <label htmlFor={'vendor-' + key}>{label}</label>
        <PasswordInput className="vc-input" id={'vendor-' + key} visibilityLabel={label.toLowerCase()}
          autoComplete={key === 'oldPassword' ? 'current-password' : 'new-password'} required value={passwords[key]}
          onChange={event => setPasswords(previous => ({ ...previous, [key]: event.target.value }))} />
      </div>)}
      {inputError && <p className="vc-cart-alert" role="alert">{inputError}</p>}
      <div className="vc-post-actions"><button className="vc-button" disabled={saving}>Update password</button><Link className="vc-link" to="/forgot-password">Forgot password?</Link></div>
    </form>
    <section className="vc-panel vc-post-section">
      <h2>Active sessions</h2>
      <p>DailyDropp allows one active sign-in. A new sign-in replaces the previous session.</p>
      {sessions.length ? <ul className="vc-post-lines">{sessions.map(session => <li key={session.id}>
        <div><strong>{session.deviceName}</strong><p>{[session.browser, session.os, purchaseDate(session.lastActive)].filter(Boolean).join(' · ')}</p></div>
        <button className="vc-outline" type="button" onClick={() => setConfirm(session.id)} disabled={saving}>End session</button>
      </li>)}</ul> : <p>No active sessions were returned.</p>}
      <div className="vc-post-actions"><button className="vc-outline" type="button" onClick={() => setConfirm('all')} disabled={saving}>Sign out everywhere</button></div>
    </section>
    <section className="vc-panel vc-post-section">
      <h2>Two-factor authentication</h2>
      <p>{profile.twoFactorEnabled ? 'Your account uses an authenticator code at sign-in.' : 'Add an authenticator code to your sign-in.'}</p>
      {!profile.twoFactorEnabled && !twoFASetup && <div><button className="vc-outline" type="button" disabled={saving}
        onClick={() => data.start2FASetup().catch(() => {})}>Set up authenticator</button></div>}
      {twoFASetup && <form className="vc-post-form" onSubmit={event => {
        event.preventDefault();
        data.confirm2FASetup(otp).then(() => setOtp('')).catch(() => {});
      }}>
        {twoFASetup.qrCode && <img src={twoFASetup.qrCode} width={160} height={160} alt="Authenticator setup QR code" />}
        {twoFASetup.secret && <p>Manual key <code>{twoFASetup.secret}</code></p>}
        {!!twoFASetup.backupCodes?.length && <><p>Store these backup codes somewhere private.</p>
          <ul className="vc-post-actions">{twoFASetup.backupCodes.map(code => <li key={code}><code>{code}</code></li>)}</ul></>}
        <label>Authenticator code <input className="vc-input" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" value={otp} onChange={event => setOtp(event.target.value)} required /></label>
        <div><button className="vc-button" disabled={saving}>Verify and enable</button></div>
      </form>}
      {profile.twoFactorEnabled && (disablePrompt ? <form className="vc-post-form" onSubmit={event => {
        event.preventDefault();
        data.disable2FA(disableSecret).then(() => { setDisablePrompt(false); setDisableSecret(''); }).catch(() => {});
      }}>
        <div className="vc-auth-field"><label htmlFor="disable-2fa-password">Confirm your password</label>
          <PasswordInput id="disable-2fa-password" autoComplete="current-password" className="vc-input" value={disableSecret} required onChange={event => setDisableSecret(event.target.value)} /></div>
        <div className="vc-post-actions"><button className="vc-button" disabled={saving}>Disable authenticator</button>
          <button className="vc-outline" type="button" onClick={() => { setDisablePrompt(false); setDisableSecret(''); }}>Cancel</button></div>
      </form> : <div><button className="vc-outline" type="button" onClick={() => setDisablePrompt(true)}>Turn off authenticator</button></div>)}
    </section>
    {confirm && <CommerceDialog title={confirm === 'all' ? 'Sign out everywhere?' : 'End this session?'} onClose={() => { if (!locked.current) setConfirm(null); }}>
      <p>You will need to sign in again on this device.</p>
      {data.error && <p role="alert" className="vc-cart-alert">{data.error}</p>}
      <div className="vc-post-actions"><button className="vc-button" disabled={saving} onClick={endSession}>Confirm sign out</button>
        <button className="vc-outline" disabled={saving} onClick={() => setConfirm(null)}>Keep session</button></div>
    </CommerceDialog>}
  </div>;
}

export default function VendorSettings() {
  const [params, setParams] = useSearchParams();
  const data = useSettings();
  const current = params.get('tab');
  const tab = current === 'profile' ? 'profile' : tabs.some(([key]) => key === current) ? current : 'preferences';
  const ready = data.profile && data.settings;
  return <div className="vc-purchase vc-post">
    <header className="vc-heading vc-post-head"><h1>Settings</h1><p>Manage your preferences, security, and account access.</p></header>
    <AccountSections />
    <div className="vc-account-layout">
      <nav className="vc-panel vc-post-section vc-account-sections" aria-label="Settings sections">
        {tabs.map(([key, label]) => <button key={key} type="button" aria-current={tab === key ? 'page' : undefined}
          onClick={() => { data.clearMessages(); setParams({ tab: key }); }}>{label}</button>)}
      </nav>
      <div className="vc-post-stack">
        {data.error && <p className="vc-cart-alert" role="alert">{data.error}</p>}
        {data.success && <p role="status">{data.success}</p>}
        {data.loading ? <p role="status">Loading settings…</p>
          : !ready ? <div className="vc-panel vc-status"><button className="vc-outline" onClick={data.loadAll}>Try again</button></div>
          : tab === 'security' ? <Security data={data} />
          : tab === 'notifications' ? <section className="vc-panel vc-post-section">
            <h2>Notification preferences</h2>
            <label className="vc-account-check"><input type="checkbox" checked={data.settings.notifications.orders} disabled={data.saving}
              onChange={event => data.saveSettings({ notifications: { orders: event.target.checked } }).catch(() => {})} /> Optional order updates</label>
            <p>Important order, payment, and account messages remain in your notification inbox.</p>
            <Link className="vc-link" to="/vendor/notifications">Open notifications</Link>
          </section> : tab === 'account' ? <section className="vc-panel vc-post-section">
            <h2>Account requests</h2>
            <p>Contact support to request account closure. Outstanding orders, returns, and payments must be reviewed, and financial records may need to be retained.</p>
            <Link className="vc-outline" to="/vendor/support?topic=closure">Request account closure</Link>
          </section> : tab === 'profile' ? <section className="vc-panel vc-post-section">
            <h2>Business details</h2><p>Your registered business address and contact details are managed in your profile.</p>
            <div className="vc-post-actions"><Link className="vc-button" to="/vendor/profile">Open business profile</Link>
              <button className="vc-link" type="button" onClick={() => setParams({ tab: 'preferences' })}>View preferences</button></div>
          </section> : <Preferences settings={data.settings} saving={data.saving} saveSettings={data.saveSettings} />}
      </div>
    </div>
  </div>;
}
