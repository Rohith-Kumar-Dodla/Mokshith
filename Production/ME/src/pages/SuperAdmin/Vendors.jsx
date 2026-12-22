import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../../components/superadmin/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { ManagementView, RecordDetails, RowActions, contactColumn, statusColumn, formatDate, readable } from '../../components/superadmin/ManagementView';
import adminService from '../../services/adminService';
import { mapVendorUser } from '../../utils/vendorMapper';
import { formatShippingAddress } from '../../utils/orderMapper';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

function approvalsUrl(term) {
  const query = new URLSearchParams({ tab: 'approvals', role: 'VENDOR' });
  if (term && term !== '—') query.set('search', term);
  return `/super-admin/user-management?${query}`;
}

export default function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [details, setDetails] = useState(null);
  const [editor, setEditor] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  const load = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const response = await adminService.getUsers({ role: 'VENDOR', page, limit: 10, status,
        search: search.trim() || undefined }, signal);
      if (signal?.aborted) return;
      const payload = response?.data ?? response;
      const last = Math.max(1, payload?.pagination?.totalPages || 1);
      if (page > last) return setPage(last);
      setPagination(payload?.pagination);
      setVendors((Array.isArray(payload) ? payload : payload?.users || []).map(mapVendorUser));
    } catch (err) {
      if (signal?.aborted) return;
      setVendors([]);
      setError(getUserFacingErrorMessage(err, 'Unable to load vendors.'));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => load(controller.signal), search.trim() ? 180 : 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [load, search]);

  async function mutate(action, message) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setSuccess('');
    setError('');
    try {
      await action();
      setEditor(null);
      setConfirmation(null);
      setSuccess(message);
      await load();
    } catch (err) {
      setConfirmation(null);
      setError(getUserFacingErrorMessage(err, 'Unable to update the vendor account.'));
    } finally {
      setBusy(false);
      inFlight.current = false;
    }
  }

  function edit(vendor) {
    setError('');
    setEditor({ id: vendor.id, businessName: vendor.raw.businessName || vendor.shopName,
      ownerName: vendor.raw.ownerName || vendor.ownerName, email: vendor.raw.email || '', mobile: vendor.raw.mobile || vendor.raw.phone || '' });
  }
  const columns = [
    { key: 'shopName', label: 'Business Name' }, { key: 'ownerName', label: 'Owner' }, contactColumn,
    { key: 'area', label: 'Area' }, { key: 'orders', label: 'Orders' },
    { ...statusColumn, render: (_, row) => statusColumn.render(row.raw.status) },
    { key: 'actions', label: 'Actions', render: (_, row) => <RowActions primary={
      <button type="button" className="sa-action" onClick={() => setDetails(row)}>View<span className="sr-only"> {row.shopName}</span></button>
    }>
      <button type="button" className="sa-action" onClick={() => edit(row)}>Edit<span className="sr-only"> {row.shopName}</span></button>
      {row.raw.status === 'PENDING' && <Link className="sa-action" to={approvalsUrl(row.email)}>Review Request</Link>}
      {row.raw.status === 'ACTIVE' && <button type="button" className="sa-action" data-danger="true" disabled={busy}
        onClick={() => setConfirmation({ row, next: 'SUSPENDED', label: 'Deactivate' })}>Deactivate<span className="sr-only"> {row.shopName}</span></button>}
      {['SUSPENDED', 'INACTIVE'].includes(row.raw.status) && <button type="button" className="sa-action" disabled={busy}
        onClick={() => setConfirmation({ row, next: 'ACTIVE', label: 'Reactivate' })}>Reactivate<span className="sr-only"> {row.shopName}</span></button>}
      <button type="button" className="sa-action" data-danger="true" disabled={busy}
        onClick={() => setConfirmation({ row, label: 'Delete' })}>Delete<span className="sr-only"> {row.shopName}</span></button>
    </RowActions> },
  ];

  return (
    <>
      <ManagementView title="Vendor Management" description="View registered businesses, their account status and order counts."
        primary={<Link className="sa-button" to={approvalsUrl()}>Review Vendor Approvals</Link>}
        search={search} onSearch={value => { setPage(1); setSearch(value); }} searchLabel="Search vendors" filter={status}
        onFilter={value => { setPage(1); setStatus(value); }} page={page} pages={Math.max(1, pagination?.totalPages || 1)}
        total={pagination?.totalItems} onPage={setPage}
        options={['ACTIVE', 'PENDING', 'INACTIVE', 'SUSPENDED', 'REJECTED']} onRefresh={() => load()}
        data={vendors} columns={columns} loading={loading} error={error} success={success}
        empty={search || status !== 'all' ? 'No vendors match your search or filters.' : 'No vendors found.'} />
      <Modal variant="management" isOpen={Boolean(details)} onClose={() => setDetails(null)} title="Vendor Details">
        {details && <RecordDetails fields={[
          ['Vendor ID', details.id], ['Business', details.shopName], ['Owner', details.ownerName], ['Email', details.email],
          ['Phone', details.phone], ['Area', details.area], ['Orders', details.orders],
          ['Account status', readable(details.raw.status)], ['Registered', formatDate(details.raw.createdAt)],
          ...(details.raw.approvalStatus ? [['Approval status', readable(details.raw.approvalStatus)]] : []),
          ...(typeof details.raw.isVerified === 'boolean' ? [['Verified', details.raw.isVerified ? 'Yes' : 'No']] : []),
          ...((details.raw.addresses || []).map((address, index) => [`Address ${index + 1}`, formatShippingAddress(address)])),
        ]} />}
      </Modal>
      <Modal variant="management" isOpen={Boolean(editor)} onClose={() => !busy && setEditor(null)} title="Edit Vendor">
        {editor && <form className="sa-form" onSubmit={event => {
          event.preventDefault();
          const { id, ...payload } = editor;
          mutate(() => adminService.updateVendorContact(id, payload), 'Vendor updated.');
        }}>
          {error && <p role="alert" className="sa-error">{error}</p>}
          <div className="sa-form-fields">
            {[['businessName', 'Business name', 'text'], ['ownerName', 'Owner name', 'text'], ['email', 'Email', 'email'], ['mobile', 'Mobile', 'tel']].map(([key, label, type]) =>
              <label key={key}>{label}<input required type={type} value={editor[key]} pattern={key === 'mobile' ? '[0-9]{10}' : undefined}
                onChange={event => setEditor(current => ({ ...current, [key]: event.target.value }))} /></label>)}
          </div>
          <div className="sa-form-footer">
            <button type="button" className="sa-action" disabled={busy} onClick={() => setEditor(null)}>Cancel</button>
            <button className="sa-button" disabled={busy}>Save changes</button>
          </div>
        </form>}
      </Modal>
      {confirmation && <ConfirmDialog isOpen loading={busy} title={`${confirmation.label} ${confirmation.row.shopName}?`}
        message={confirmation.next === 'SUSPENDED' ? 'The vendor will lose access to the buyer portal.' : confirmation.next
          ? 'The vendor will regain access to the buyer portal.' : 'This removes the account from active management and preserves its transaction history.'}
        confirmLabel={confirmation.next ? 'Confirm' : 'Delete account'} onClose={() => setConfirmation(null)}
        onConfirm={() => mutate(confirmation.next ? () => adminService.updateUserStatus(confirmation.row.id, confirmation.next)
          : () => adminService.deleteUser(confirmation.row.id), confirmation.next ? 'Vendor status updated.' : 'Vendor account deleted.')} />}
    </>
  );
}
