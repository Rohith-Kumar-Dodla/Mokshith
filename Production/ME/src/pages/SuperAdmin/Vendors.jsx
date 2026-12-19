import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../../components/superadmin/Modal';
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
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await adminService.getUsers({ role: 'VENDOR' });
      const payload = response?.data ?? response;
      setVendors((Array.isArray(payload) ? payload : payload?.users || []).map(mapVendorUser));
    } catch (err) {
      setVendors([]);
      setError(getUserFacingErrorMessage(err, 'Unable to load vendors.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function changeStatus(vendor, status) {
    const suspending = status === 'SUSPENDED';
    if (inFlight.current || !window.confirm(`${suspending ? 'Suspend' : 'Reactivate'} ${vendor.shopName}?`)) return;
    inFlight.current = true;
    setBusy(true);
    setSuccess('');
    setError('');
    try {
      await adminService.updateUserStatus(vendor.id, status);
      setSuccess(suspending ? 'Vendor account suspended.' : 'Vendor account reactivated.');
      await load();
    } catch (err) {
      setError(getUserFacingErrorMessage(err, 'Unable to change Vendor account status.'));
    } finally {
      setBusy(false);
      inFlight.current = false;
    }
  }

  const needle = search.trim().toLowerCase();
  const rows = vendors.filter((vendor) =>
    (status === 'all' || vendor.raw.status === status)
    && [vendor.shopName, vendor.ownerName, vendor.id, vendor.email, vendor.phone, vendor.area]
      .some((value) => String(value || '').toLowerCase().includes(needle)));
  const columns = [
    { key: 'shopName', label: 'Business Name' }, { key: 'ownerName', label: 'Owner' }, contactColumn,
    { key: 'area', label: 'Area' }, { key: 'orders', label: 'Orders' },
    { ...statusColumn, render: (_, row) => statusColumn.render(row.raw.status) },
    { key: 'actions', label: 'Actions', render: (_, row) => <RowActions primary={
      <button type="button" className="sa-action" onClick={() => setDetails(row)}>View<span className="sr-only"> {row.shopName}</span></button>
    }>{row.raw.status === 'PENDING' ? <Link className="sa-action" to={approvalsUrl(row.email)}>Review Request<span className="sr-only"> for {row.shopName}</span></Link>
      : row.raw.status === 'ACTIVE' ? <button type="button" className="sa-action" data-danger="true" disabled={busy} onClick={() => changeStatus(row, 'SUSPENDED')}>Suspend<span className="sr-only"> {row.shopName}</span></button>
      : ['SUSPENDED', 'INACTIVE'].includes(row.raw.status) ? <button type="button" className="sa-action" disabled={busy} onClick={() => changeStatus(row, 'ACTIVE')}>Reactivate<span className="sr-only"> {row.shopName}</span></button>
      : null}</RowActions> },
  ];

  return (
    <>
      <ManagementView title="Vendor Management" description="View registered businesses, their account status and order counts."
        primary={<Link className="sa-button" to={approvalsUrl()}>Review Vendor Approvals</Link>}
        search={search} onSearch={setSearch} searchLabel="Search vendors" filter={status} onFilter={setStatus}
        options={['ACTIVE', 'PENDING', 'INACTIVE', 'SUSPENDED', 'REJECTED']} onRefresh={load}
        data={rows} columns={columns} loading={loading} error={error} success={success}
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
    </>
  );
}
