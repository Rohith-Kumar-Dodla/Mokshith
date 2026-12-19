import { useCallback, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiArrowRight, FiShield } from 'react-icons/fi';
import PasswordInput from '../../components/common/PasswordInput';
import { getDashboardRoute } from '../../utils/roleMap';
import { purchaseDate } from '../../utils/postPurchase';
import AccountFrame from './AccountFrame';
import ApplicationContact from './ApplicationContact';

const applicationStates = {
  PENDING: ['Awaiting review', 'You can sign in and place orders once the Super Admin approves your business.'],
  REJECTED: ['Application declined', 'Contact support with your application reference if you need help with this decision.'],
  SUSPENDED: ['Account suspended', 'Contact support for help restoring account access.'],
  INACTIVE: ['Account inactive', 'Contact support for help with your account.'],
};

export default function Login() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { login, verify2FALogin } = useAuth();
  const [method, setMethod] = useState('mobile');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [challenge, setChallenge] = useState(null);
  const [application, setApplication] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const focusDecision = useCallback(heading => { heading?.focus(); }, []);
  const email = method === 'email';

  async function submit(event) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      const result = challenge ? await verify2FALogin(challenge.userId, otpCode, challenge.challengeToken)
        : await login(identifier.trim(), password);
      setPassword('');
      if (result.requires2FA) { setChallenge(result); return; }
      navigate(getDashboardRoute(result.role), { replace: state?.fromStorefront === true });
    } catch (failure) {
      if (failure.application) {
        setPassword('');
        setApplication(failure.application);
      } else setError(failure.message || 'We could not sign you in. Try again.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  if (application) {
    const [status, description] = applicationStates[application.status] || applicationStates.INACTIVE;
    return <AccountFrame title="Application status" alternate="/" alternateLabel="Storefront">
      <h2 ref={focusDecision} tabIndex={-1}>{status}</h2>
      <p>{description}</p>
      <dl className="vc-auth-review">
        {application.businessName && <div><dt>Business</dt><dd>{application.businessName}</dd></div>}
        <div><dt>Application reference</dt><dd>{application.reference}</dd></div>
        {application.submittedAt && <div><dt>Submitted on</dt><dd>{purchaseDate(application.submittedAt)}</dd></div>}
        {application.reason && <div><dt>Reason</dt><dd>{application.reason}</dd></div>}
      </dl>
      <ApplicationContact />
      <div className="vc-auth-actions">
        <button className="vc-button" type="button" onClick={() => setApplication(null)}>Back to sign in</button>
        <Link to="/" className="vc-link">Return to storefront</Link>
      </div>
    </AccountFrame>;
  }

  return <AccountFrame title={challenge ? 'Two-factor authentication' : 'Welcome back'}
    description={challenge ? 'Enter a code from your authenticator app or use a backup code.' : 'Sign in to your DailyDropp account.'}
    alternate="/register" alternateLabel="Apply for an account"
    aside={<><h2><FiShield aria-hidden="true" /> DailyDropp business accounts</h2><p>Apply for wholesale ordering or sign in to check the status of an existing application.</p><ApplicationContact /></>}>
    {error && <p role="alert" className="vc-cart-alert">{error}</p>}
    <form className="vc-auth-form" onSubmit={submit}>
      {challenge ? <div className="vc-auth-field">
        <label htmlFor="login-verification">Verification Code</label>
        <input id="login-verification" className="vc-input" autoComplete="one-time-code" value={otpCode}
          onChange={event => setOtpCode(event.target.value)} maxLength={8} required autoFocus />
      </div> : <>
        <div className="vc-auth-field">
          <label htmlFor="login-mobile">{email ? 'Email address' : 'Mobile Number'}</label>
          <input id="login-mobile" className="vc-input" type={email ? 'email' : 'tel'} autoComplete="username"
            value={identifier} onChange={event => { setIdentifier(event.target.value); setError(''); }}
            placeholder={email ? 'Enter your email address' : 'Enter your 10-digit mobile number'}
            pattern={email ? undefined : '[0-9]{10}'} maxLength={email ? 254 : 10} required />
        </div>
        <div className="vc-auth-field">
          <label htmlFor="login-password">Password</label>
          <PasswordInput id="login-password" className="vc-input" autoComplete="current-password" value={password}
            onChange={event => { setPassword(event.target.value); setError(''); }} placeholder="Enter your password" required />
        </div>
        <div className="vc-auth-actions">
          <Link to="/forgot-password" className="vc-link">Forgot password?</Link>
          <button className="vc-link" type="button" disabled={busy} onClick={() => {
            setMethod(email ? 'mobile' : 'email'); setIdentifier(''); setError('');
          }}>{email ? 'Use mobile number' : 'Use email address'}</button>
        </div>
      </>}
      <div className="vc-auth-actions">
        <button className="vc-button" type="submit" disabled={busy}>
          {busy ? (challenge ? 'Verifying…' : 'Signing in…') : challenge ? 'Verify & Sign In' : 'Sign In'}
          <FiArrowRight aria-hidden="true" />
        </button>
        {challenge && <button className="vc-outline" type="button" disabled={busy} onClick={() => {
          setChallenge(null); setOtpCode(''); setError('');
        }}>Back to login</button>}
      </div>
    </form>
    {!challenge && <p className="vc-auth-meta">New business customer? <Link className="vc-link" to="/register">Register here</Link></p>}
  </AccountFrame>;
}
