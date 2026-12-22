import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AccountSections from '../../components/vendor/AccountSections';
import VendorAddressFields from '../../components/vendor/VendorAddressFields';
import { useAuth } from '../../context/AuthContext';
import useProfile from '../../hooks/useProfile';
import useVendorAnalytics from '../../hooks/useVendorAnalytics';
import authService from '../../services/authService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import { mapUserVendorAddress, buildVendorAddressPayload, formatVendorAddressFull } from '../../utils/vendorAddress';
import { orderMoney, purchaseDate, purchaseLabel } from '../../utils/postPurchase';
import { resolveUploadUrl } from '../../utils/bankTransferUtils';

function PurchaseActivity() {
  const { analytics, loading, error } = useVendorAnalytics();
  const { summary, topCategories, frequentlyOrderedProducts, monthlySpending } = analytics;
  if (loading) return <p role="status">Loading purchase activity…</p>;
  if (error) return <p role="alert">{error}</p>;
  return <section className="vc-panel vc-post-section">
    <h2>Purchase activity</h2>
    <p>{summary.totalOrders} orders</p>
    <h3>Monthly spending</h3>
    {monthlySpending.length ? <ul className="vc-post-lines">{monthlySpending.map(item => <li key={item.month}><div>{item.month}</div><strong>{orderMoney(item.amount)}</strong></li>)}</ul> : <p>No monthly spending data.</p>}
    <h3>Top categories</h3>
    {topCategories.length ? <ul className="vc-post-lines">{topCategories.map(item => <li key={item.category}><div>{item.category}</div><strong>{orderMoney(item.amount)}</strong></li>)}</ul> : <p>No category data.</p>}
    <h3>Frequently ordered products</h3>
    {frequentlyOrderedProducts.length ? <ul className="vc-post-lines">{frequentlyOrderedProducts.map(item => <li key={item.productName}><div>{item.productName}</div><span>{item.orderCount} orders · {item.totalQuantity} units</span></li>)}</ul> : <p>No product order history.</p>}
  </section>;
}

function ProfileDetails({ record, reload }) {
  const { refreshCurrentUser } = useAuth();
  const [section, setSection] = useState('');
  const [draft, setDraft] = useState({});
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [photoProgress, setPhotoProgress] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const busy = useRef(false);
  const address = mapUserVendorAddress(record);
  const displayAddress = address.line1 ? formatVendorAddressFull(address) : record.businessAddress || (typeof record.address === 'string' ? record.address : '');

  const edit = key => {
    setError(''); setMessage(''); setSection(key);
    if (key === 'personal') setDraft({ name: record.name || '' });
    if (key === 'business') setDraft({ businessName: record.businessName || record.companyName || '', ownerName: record.ownerName || record.name || '', gstNumber: record.gstNumber || '' });
    if (key === 'address') setDraft(address);
  };

  async function save(event) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true; setSaving(true); setError('');
    try {
      const values = section === 'address' ? { vendorAddress: buildVendorAddressPayload(draft) } : draft;
      await authService.updateProfile(values);
      setSection('');
      setMessage('Profile updated.');
      await Promise.allSettled([reload(), refreshCurrentUser()]);
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to save profile changes.'));
    } finally { setSaving(false); busy.current = false; }
  }

  async function uploadPhoto(event) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file || busy.current) return;
    setPhotoError('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setPhotoError('Choose a JPEG, PNG, or WebP image up to 10 MB.');
      return;
    }
    busy.current = true;
    setSaving(true);
    setPhotoProgress(0);
    try {
      await authService.uploadProfileImage(file, setPhotoProgress);
      await Promise.allSettled([reload(), refreshCurrentUser()]);
      setMessage('Profile photo updated.');
    } catch (failure) {
      setPhotoError(getUserFacingErrorMessage(failure, 'Unable to upload your profile photo.'));
    } finally {
      setSaving(false); busy.current = false; setPhotoProgress(null);
    }
  }

  const field = (name, label, required = true, maxLength = 100) => <label key={name}>{label}
    <input className="vc-input" value={draft[name] || ''} onChange={event => setDraft(previous => ({
      ...previous, [name]: name === 'gstNumber' ? event.target.value.toUpperCase() : event.target.value,
    }))} required={required} maxLength={maxLength} />
  </label>;
  function editable(key, title, values, inputs) {
    return <section className="vc-panel vc-post-section">
      <div className="vc-post-row"><h2>{title}</h2>{section !== key && <button type="button" className="vc-outline" disabled={saving} onClick={() => edit(key)}>Edit {title.toLowerCase()}</button>}</div>
      {section === key ? <form className="vc-post-form vc-account-fields" onSubmit={save}>
        {inputs}
        {error && <p className="vc-cart-alert" role="alert">{error}</p>}
        <div className="vc-post-actions"><button type="submit" className="vc-button" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
          <button type="button" className="vc-outline" disabled={saving} onClick={() => edit('')}>Cancel</button></div>
      </form> : <dl className="vc-account-details">{values.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || 'Unavailable'}</dd></div>)}</dl>}
      {key === 'personal' && <Link className="vc-link" to="/vendor/support?topic=contact">Request an email or mobile change</Link>}
    </section>;
  }

  return <div className="vc-post-stack">
    {message && <p role="status">{message}</p>}
    <section className="vc-panel vc-post-section">
      <h2>Profile photo</h2>
      <label className="vc-post-form">Upload a JPEG, PNG, or WebP photo
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={saving} onChange={uploadPhoto} />
      </label>
      {photoProgress !== null && <progress max={100} value={photoProgress} aria-label="Uploading profile photo" />}
      {photoError && <p className="vc-cart-alert" role="alert">{photoError}</p>}
    </section>
    {editable('business', 'Business information', [
      ['Business name', record.businessName || record.companyName], ['Business owner', record.ownerName],
      ['GSTIN', record.gstNumber], ['Registered on', purchaseDate(record.createdAt)],
    ], [field('businessName', 'Business name', true, 200), field('ownerName', 'Business owner'), field('gstNumber', 'GSTIN (optional)', false, 15)])}
    {editable('personal', 'Account contact', [
      ['Full name', record.name], ['Registered email', record.email], ['Registered mobile', record.mobile || record.phone],
    ], field('name', 'Full name'))}
    {editable('address', 'Registered business address', [
      ['Address used at checkout', displayAddress],
    ], <VendorAddressFields value={draft} onChange={setDraft} />)}
    <section className="vc-panel vc-post-section">
      <h2>Business documents</h2>
      <p>Contact support if your application reviewer requests a business document or a correction.</p>
      <Link className="vc-link" to="/vendor/support?topic=documents">Contact support about documents</Link>
    </section>
  </div>;
}

export default function Profile() {
  const { profile, loading, error, refreshProfile } = useProfile();
  const [params, setParams] = useSearchParams();
  const activity = params.get('view') === 'activity';
  const record = profile?.raw;
  const name = record?.businessName || record?.companyName || record?.name;
  const initials = name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  return <div className="vc-purchase vc-post">
    <header className="vc-heading vc-post-head"><div className="vc-post-row">
      <div className="vc-post-actions">
        {initials && <div className="vc-account-avatar" aria-hidden="true">{record.profileImage
          ? <img src={resolveUploadUrl(record.profileImage)} alt="" width={54} height={54} /> : initials}</div>}
        <div><h1>Business profile</h1>{name && <p>{name}{record.vendorReference && ` · ${record.vendorReference}`}</p>}</div>
      </div>
      {record?.status && <span className="vc-purchase-tag">{purchaseLabel(record.status)}</span>}
    </div></header>
    <AccountSections />
    <div className="vc-post-actions" role="group" aria-label="Profile view">
      <button className="vc-outline" type="button" aria-pressed={!activity} onClick={() => setParams({})}>Profile details</button>
      <button className="vc-outline" type="button" aria-pressed={activity} onClick={() => setParams({ view: 'activity' })}>Purchase activity</button>
    </div>
    {activity ? <PurchaseActivity /> : loading && !record ? <p role="status">Loading profile…</p>
      : error && !record ? <section className="vc-panel vc-post-section"><p role="alert">{error}</p><button className="vc-outline" onClick={refreshProfile}>Try again</button></section>
      : record && <ProfileDetails record={record} reload={refreshProfile} />}
  </div>;
}
