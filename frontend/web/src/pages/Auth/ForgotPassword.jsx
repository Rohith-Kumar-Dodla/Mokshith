import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import AccountFrame from './AccountFrame';
import ApplicationContact from './ApplicationContact';
import authService from '../../services/authService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

export default function ForgotPassword() {
  const [identifier, setIdentifier] = useState('');
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);

  async function submit(event) {
    event.preventDefault();
    if (inFlight.current) return;
    if (!identifier.trim()) { setError('Enter your registered email or mobile number.'); return; }
    inFlight.current = true;
    setSending(true);
    setError('');
    try {
      await authService.forgotPassword(identifier.trim());
      setSubmitted(true);
    } catch (failure) {
      const unavailable = failure?.response?.data?.error?.code === 'RECOVERY_UNAVAILABLE';
      setError(unavailable ? 'Password recovery by email is currently unavailable. Contact support for help.'
        : getUserFacingErrorMessage(failure, 'Unable to send a password reset link.'));
    } finally { setSending(false); inFlight.current = false; }
  }

  return <AccountFrame title="Forgot password?"
    description="Request a reset link using your registered email or mobile number."
    aside={<><h2>Need help signing in?</h2><p>Use the contact details attached to your DailyDropp account.</p><ApplicationContact /></>}>
    {submitted ? <>
      <p role="status">If the details match an account, we’ll send a reset link to the registered email address.</p>
      <div className="vc-auth-actions"><Link className="vc-button" to="/login">Back to sign in</Link>
        <button className="vc-link" type="button" onClick={() => setSubmitted(false)}>Use different details</button></div>
    </> : <form className="vc-auth-form" onSubmit={submit}>
      <div className="vc-auth-field"><label htmlFor="recovery-identifier">Email or mobile number</label>
        <input className="vc-input" id="recovery-identifier" placeholder="Enter your email or mobile number" autoComplete="username"
          value={identifier} onChange={event => setIdentifier(event.target.value)} maxLength={254} required />
      </div>
      {error && <p className="vc-cart-alert" role="alert">{error}</p>}
      <div><button className="vc-button" disabled={sending}>{sending ? 'Sending…' : 'Send Reset Link'}</button></div>
    </form>}
  </AccountFrame>;
}
