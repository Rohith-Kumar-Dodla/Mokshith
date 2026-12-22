import { useCallback, useEffect, useRef, useState } from 'react';
import Modal from '../../components/superadmin/Modal';
import { ManagementView, RecordDetails, contactColumn, formatDate, readable, statusColumn } from '../../components/superadmin/ManagementView';
import adminApprovalService from '../../services/adminApprovalService';
import { formatShippingAddress } from '../../utils/orderMapper';
import { formatVendorAddressFull } from '../../utils/vendorAddress';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const defaultRoles = ['VENDOR', 'ADMIN', 'DELIVERY_PARTNER'];
const roleOf = (role) => role === 'B2B_CUSTOMER' ? 'VENDOR' : role;
const isVendor = (user) => roleOf(user.role) === 'VENDOR';

export default function AdminApprovals({ initialRole, initialSearch = '' }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [request, setRequest] = useState(null);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const [search, setSearch] = useState(initialSearch);
  const [role, setRole] = useState(roleOf(initialRole) || 'all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const load = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const response = await adminApprovalService.getPending({ page, limit: 10, role, search: search.trim() || undefined }, signal);
      if (signal?.aborted) return;
      const payload = response?.data ?? response;
      const last = Math.max(1, payload?.pagination?.totalPages || 1);
      if (page > last) return setPage(last);
      setPagination(payload?.pagination);
      setUsers(Array.isArray(payload) ? payload : payload?.users || []);
    } catch (err) {
      if (signal?.aborted) return;
      setError(getUserFacingErrorMessage(err, 'Unable to load pending registrations.'));
      setUsers([]);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [page, role, search]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => load(controller.signal), search.trim() ? 180 : 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [load, search]);

  async function decide(decision) {
    if (inFlight.current || !request) return;
    const approve = decision === 'approve';
    if (!approve && request.role === 'VENDOR' && rejectionReason.trim().length < 3) {
      setFormError('Enter a customer-facing rejection reason.');
      return;
    }
    const confirmed = window.confirm(approve
      ? `Approve ${request.name}? They will be able to sign in.`
      : `Reject ${request.name}? They will be unable to sign in.`);
    if (!confirmed) return;
    inFlight.current = true;
    setBusy(true);
    setFormError('');
    setSuccess('');
    try {
      if (approve) await adminApprovalService.approve(request.id || request._id);
      else await adminApprovalService.reject(request.id || request._id, rejectionReason.trim());
      setRequest(null);
      setSuccess(approve ? 'Request approved.' : 'Request rejected.');
      await load();
    } catch (err) {
      setFormError(getUserFacingErrorMessage(err, approve ? 'Unable to approve request.' : 'Unable to reject request.'));
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  const roles = [...new Set([...defaultRoles, ...users.map((user) => roleOf(user.role)), role])].filter((value) => value && value !== 'all');
  const needle = search.trim().toLowerCase();
  const rows = users.filter((user) => (
    (role === 'all' || roleOf(user.role) === role)
    && [user.name, user.businessName, user.email, user.mobile, user.applicationReference, user.id, user._id].some((value) => String(value || '').toLowerCase().includes(needle))
  )).sort((a, b) => Number(isVendor(b)) - Number(isVendor(a)));
  const columns = [
    { key: 'name', label: 'Applicant / Business', render: (name, row) => <span className="sa-contact"><span>{row.businessName || name || '—'}</span>
      {row.businessName && row.businessName !== name && <small>{name}</small>}</span> },
    { key: 'role', label: 'Requested Role', render: (value) => readable(roleOf(value)) },
    contactColumn,
    { key: 'createdAt', label: 'Submitted Date', render: formatDate },
    { ...statusColumn, label: 'Status', render: (value) => statusColumn.render(value || 'PENDING') },
    { key: 'actions', label: 'Actions', render: (_, row) => <button type="button" className="sa-action" onClick={() => {
      setRequest(row);
      setFormError('');
      setRejectionReason('');
    }}>Review Request<span className="sr-only"> for {row.name}</span></button> },
  ];

  return (
    <>
      <ManagementView title="User Approvals" description="Review pending registrations and verify applicant information."
        search={search} onSearch={value => { setPage(1); setSearch(value); }} searchLabel="Search pending requests"
        filter={role} onFilter={value => { setPage(1); setRole(value); }} page={page}
        pages={Math.max(1, pagination?.totalPages || 1)} total={pagination?.totalItems} onPage={setPage}
        filterLabel="Role" options={roles} data={rows} columns={columns} loading={loading} error={error}
        success={success} onRefresh={() => load()} empty={users.length ? 'No requests match your search or filters.' : 'No pending approval requests.'} />
      <Modal variant="management" isOpen={Boolean(request)} onClose={() => { if (!inFlight.current) setRequest(null); }} title="Review Request">
        {request && <>
          {formError && <p role="alert" className="sa-error mb-3">{formError}</p>}
          <RecordDetails fields={[
            ['Applicant', request.name], ['Business', request.businessName], ['Requested role', readable(roleOf(request.role))],
            ['Email', request.email], ['Phone', request.mobile], ['Submitted', formatDate(request.createdAt)],
            ['Status', readable(request.status || 'PENDING')], ['Application reference', request.applicationReference || request.id || request._id],
            ...(request.vendorAddress?.line1 ? [['Registered business address', formatVendorAddressFull(request.vendorAddress)]] : []),
            ...(request.gstNumber ? [['GSTIN', request.gstNumber]] : []),
            ...((request.addresses || []).map((address, index) => [`Address ${index + 1}`, formatShippingAddress(address)])),
          ]} />
          {request.role === 'VENDOR' && <label className="sa-query mt-4">
            Customer-facing rejection reason
            <textarea className="sa-input" rows={3} maxLength={500} value={rejectionReason} onChange={event => setRejectionReason(event.target.value)} />
          </label>}
          <div className="sa-form-footer mt-4">
            <button type="button" className="sa-action" disabled={busy} onClick={() => decide('reject')}>Reject</button>
            <button type="button" className="sa-button" disabled={busy} onClick={() => decide('approve')}>Approve</button>
          </div>
        </>}
      </Modal>
    </>
  );
}
