import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AccountFrame from './AccountFrame';
import PasswordInput from '../../components/common/PasswordInput';
import authService from '../../services/authService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import { getPasswordRequirementsText, validatePasswordLength } from '../../utils/authValidationPolicy';

export default function ResetPassword() {
  const [params, setParams] = useSearchParams();
  const [token] = useState(() => params.get('token') || '');
  const [values, setValues] = useState({ password: '', confirmation: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const inFlight = useRef(false);
  useEffect(() => {
    if (params.has('token')) setParams(previous => {
      const next = new URLSearchParams(previous); next.delete('token'); return next;
    }, { replace: true });
  }, [params, setParams]);

  async function submit(event) {
    event.preventDefault();
    if (inFlight.current) return;
    const issue = validatePasswordLength(values.password) || (values.password !== values.confirmation ? 'Passwords do not match.' : '');
    setError(issue);
    if (issue) return;
    inFlight.current = true;
    setBusy(true);
    try {
      await authService.resetPassword(token, values.password);
      setValues({ password: '', confirmation: '' });
      setDone(true);
    } catch (failure) { setError(getUserFacingErrorMessage(failure, 'Unable to reset your password.')); }
    finally { setBusy(false); inFlight.current = false; }
  }

  return <AccountFrame title="Reset Password" description="Choose a new password for your DailyDropp account.">
    {done ? <>
      <p role="status">Password changed. Sign in again on each device you use.</p>
      <div><Link className="vc-button" to="/login">Sign in</Link></div>
    </> : !token ? <>
      <p role="alert">Open the reset link sent to your registered email or request another link.</p>
      <Link className="vc-link" to="/forgot-password">Request a new reset link</Link>
    </> : <form className="vc-auth-form" onSubmit={submit}>
      <p className="vc-auth-meta">{getPasswordRequirementsText()}</p>
      {[['password', 'New Password'], ['confirmation', 'Confirm Password']].map(([key, label]) => <div className="vc-auth-field" key={key}>
        <label htmlFor={'reset-' + key}>{label}</label>
        <PasswordInput id={'reset-' + key} className="vc-input" autoComplete="new-password" value={values[key]}
          visibilityLabel={label.toLowerCase()} required onChange={event => setValues(previous => ({ ...previous, [key]: event.target.value }))} />
      </div>)}
      {error && <p className="vc-cart-alert" role="alert">{error}</p>}
      <div className="vc-auth-actions"><button className="vc-button" disabled={busy}>{busy ? 'Resetting…' : 'Reset Password'}</button>
        <Link className="vc-link" to="/forgot-password">Request a new reset link</Link></div>
    </form>}
  </AccountFrame>;
}
