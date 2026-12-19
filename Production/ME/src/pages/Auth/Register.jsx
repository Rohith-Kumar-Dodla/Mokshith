import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiArrowRight, FiCheckCircle, FiMapPin, FiShield } from 'react-icons/fi';
import AccountFrame from './AccountFrame';
import ApplicationContact from './ApplicationContact';
import PasswordInput from '../../components/common/PasswordInput';
import VendorAddressFields from '../../components/vendor/VendorAddressFields';
import { getPasswordRequirementsText, validatePasswordLength } from '../../utils/authValidationPolicy';
import { EMPTY_VENDOR_ADDRESS, buildVendorAddressPayload } from '../../utils/vendorAddress';

const steps = ['Account details', 'Business details', 'Review application'];
const initial = {
  businessName: '', ownerName: '', email: '', phone: '', gstNumber: '', password: '', confirmPassword: '',
  address: { ...EMPTY_VENDOR_ADDRESS },
};

function validate(values, stage) {
  const errors = {};
  if (stage === 0) {
    if (values.ownerName.trim().length < 2) errors.ownerName = 'Enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = 'Enter a valid email address.';
    if (!/^\d{10}$/.test(values.phone)) errors.phone = 'Enter a 10-digit mobile number.';
    const passwordError = validatePasswordLength(values.password);
    if (passwordError) errors.password = passwordError;
    if (!values.confirmPassword || values.password !== values.confirmPassword) errors.confirmPassword = 'Passwords do not match.';
  } else {
    if (values.businessName.trim().length < 2) errors.businessName = 'Enter a business name.';
    if (values.gstNumber && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(values.gstNumber)) errors.gstNumber = 'Enter a valid GSTIN.';
    const addressErrors = {};
    for (const [key, label] of Object.entries({ line1: 'Address line 1', area: 'Area', city: 'City', district: 'District', state: 'State', country: 'Country' })) {
      if (!values.address[key]?.trim()) addressErrors[key] = label + ' is required.';
    }
    if (!/^\d{6}$/.test(values.address.pincode || '')) addressErrors.pincode = 'Enter a six-digit PIN code.';
    if (Object.keys(addressErrors).length) errors.address = addressErrors;
  }
  return errors;
}

function Field({ name, label, error, note, password = false, ...props }) {
  const id = 'application-' + name;
  const Input = password ? PasswordInput : 'input';
  return <div className="vc-auth-field">
    <label htmlFor={id}>{label}</label>
    <Input id={id} name={name} className="vc-input" aria-invalid={error ? 'true' : undefined}
      aria-describedby={error || note ? id + '-hint' : undefined} {...props} />
    {(error || note) && <p id={id + '-hint'} className={error ? 'vc-auth-error' : 'vc-auth-meta'}>{error || note}</p>}
  </div>;
}

export default function Register() {
  const { register } = useAuth();
  const [fields, setFields] = useState(initial);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [application, setApplication] = useState(null);
  const form = useRef(null);
  const heading = useRef(null);
  const inFlight = useRef(false);
  const update = event => {
    const { name, value } = event.target;
    const normalized = name === 'gstNumber' ? value.toUpperCase() : name === 'phone' ? value.replace(/\D/g, '') : value;
    setFields(previous => ({ ...previous, [name]: normalized }));
    setErrors(previous => ({ ...previous, [name]: undefined, submit: undefined }));
  };
  const move = next => {
    setErrors({});
    setStep(next);
    requestAnimationFrame(() => heading.current?.focus());
  };

  async function submit(event) {
    event.preventDefault();
    if (inFlight.current) return;
    if (step < 2) {
      const issues = validate(fields, step);
      if (Object.keys(issues).length) {
        setErrors(issues);
        requestAnimationFrame(() => form.current?.querySelector('[aria-invalid=true]')?.focus());
      } else move(step + 1);
      return;
    }
    inFlight.current = true;
    setSubmitting(true);
    setErrors({});
    try {
      const result = await register({
        ownerName: fields.ownerName.trim(), email: fields.email.trim(), phone: fields.phone,
        businessName: fields.businessName.trim(), gstNumber: fields.gstNumber, password: fields.password,
        address: buildVendorAddressPayload(fields.address),
      });
      setApplication({
        businessName: result.user?.businessName || fields.businessName,
        reference: result.application?.reference || result.user?.applicationReference,
      });
      setFields(initial);
      requestAnimationFrame(() => heading.current?.focus());
    } catch (failure) {
      setErrors({ submit: failure.message || 'We could not submit your application. Try again.' });
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  const aside = <>
    <h2><FiShield aria-hidden="true" /> Business account approval</h2>
    <p>DailyDropp reviews your business details before enabling wholesale ordering. You can check your application by signing in with the details you enter here.</p>
    <h2><FiMapPin aria-hidden="true" /> Registered business address</h2>
    <p>Use the address where your business receives orders. The review does not guarantee delivery coverage.</p>
  </>;

  if (application) return <AccountFrame title="Application submitted" aside={aside}>
    <h2 ref={heading} tabIndex={-1}><FiCheckCircle aria-hidden="true" /> Awaiting review</h2>
    <dl className="vc-auth-review">
      <div><dt>Business</dt><dd>{application.businessName}</dd></div>
      {application.reference && <div><dt>Application reference</dt><dd>{application.reference}</dd></div>}
    </dl>
    <p>The Super Admin will review your application before your account can place orders.</p>
    <div className="vc-auth-actions"><Link className="vc-button" to="/login">Check application status</Link><Link className="vc-link" to="/">Return to storefront</Link></div>
    <ApplicationContact />
  </AccountFrame>;

  const common = name => ({ name, value: fields[name], onChange: update, error: errors[name] });
  return <AccountFrame title="Vendor registration" description="Apply for a wholesale buying account." aside={aside}>
    <ol className="vc-auth-progress" aria-label="Application progress">
      {steps.map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined}>{index + 1}. {label}</li>)}
    </ol>
    <form className="vc-auth-form" ref={form} onSubmit={submit} noValidate>
      <h2 ref={heading} tabIndex={-1}>{steps[step]}</h2>
      {step === 0 && <>
        <Field {...common('ownerName')} label="Full name" autoComplete="name" maxLength={100} required />
        <Field {...common('email')} label="Email address" type="email" autoComplete="email" maxLength={254} required />
        <Field {...common('phone')} label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} required />
        <Field {...common('password')} label="Password" password autoComplete="new-password" note={getPasswordRequirementsText()} required />
        <Field {...common('confirmPassword')} label="Confirm password" password visibilityLabel="password confirmation" autoComplete="new-password" required />
      </>}
      {step === 1 && <>
        <Field {...common('businessName')} label="Business name" autoComplete="organization" maxLength={200} required />
        <Field {...common('gstNumber')} label="GSTIN (optional)" maxLength={15} />
        <fieldset><legend className="vc-auth-meta">Registered business address</legend>
          <VendorAddressFields idPrefix="register-address" value={fields.address} errors={errors.address}
            onChange={address => setFields(previous => ({ ...previous, address }))} />
        </fieldset>
      </>}
      {step === 2 && <>
        <dl className="vc-auth-review">
          <div><dt>Account contact</dt><dd>{fields.ownerName}<br />{fields.email}<br />{fields.phone}</dd></div>
          <div><dt>Business</dt><dd>{fields.businessName}{fields.gstNumber && <><br />{fields.gstNumber}</>}</dd></div>
          <div><dt>Registered business address</dt><dd>{[fields.address.line1, fields.address.line2, fields.address.area, fields.address.city, fields.address.district, fields.address.state, fields.address.pincode, fields.address.country].filter(Boolean).join(', ')}</dd></div>
        </dl>
        <p className="vc-auth-meta">Your business account will be available once the application is approved.</p>
      </>}
      {errors.submit && <p className="vc-cart-alert" role="alert">{errors.submit}</p>}
      <div className="vc-auth-actions">
        {step > 0 && <button type="button" className="vc-outline" disabled={submitting} onClick={() => move(step - 1)}>Back</button>}
        <button type="submit" className="vc-button" disabled={submitting}>{step < 2 ? 'Continue' : submitting ? 'Submitting…' : 'Submit application'} <FiArrowRight aria-hidden="true" /></button>
      </div>
    </form>
  </AccountFrame>;
}
