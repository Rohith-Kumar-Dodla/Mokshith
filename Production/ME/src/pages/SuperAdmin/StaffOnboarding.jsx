import { useCallback, useEffect, useRef, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import Modal from '../../components/superadmin/Modal';
import PasswordInput from '../../components/common/PasswordInput';
import { ManagementView, RecordDetails, RowActions, contactColumn, formatDate, statusColumn, statusOptions } from '../../components/superadmin/ManagementView';
import superAdminService from '../../services/superAdminService';
import { getPasswordRequirementsText } from '../../utils/authValidationPolicy';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const vehicles = {
  TWO_WHEELER: 'Two-wheeler', THREE_WHEELER: 'Three-wheeler',
  FOUR_WHEELER: 'Four-wheeler', HEAVY_VEHICLE: 'Heavy vehicle',
};
const supplierStatuses = ['PENDING', 'APPROVED', 'ACTIVE', 'INACTIVE'];
const supplierTransitions = {
  PENDING: ['APPROVED', 'Approve supplier record'], APPROVED: ['ACTIVE', 'Activate'],
  ACTIVE: ['INACTIVE', 'Deactivate'], INACTIVE: ['ACTIVE', 'Activate'],
};
const roles = {
  admins: {
    name: 'Admin', title: 'Admin Management', description: 'Create and maintain admin accounts.',
    fields: [['employeeId', 'Employee ID', false]],
    load: superAdminService.getAdmins, create: superAdminService.createAdmin, update: superAdminService.updateAdmin,
  },
  delivery: {
    name: 'Delivery Partner', title: 'Delivery Partner Management', description: 'Manage delivery accounts, vehicles and service areas.',
    fields: [['vehicleType', 'Vehicle type'], ['vehicleNumber', 'Vehicle number'], ['serviceArea', 'Service area']],
    load: superAdminService.getDeliveryAgents, create: superAdminService.createDeliveryAgent, update: superAdminService.updateDeliveryAgent,
  },
  suppliers: {
    name: 'Supplier', title: 'Supplier Management', description: 'Onboard supplier accounts and manage their linked supplier records.',
    fields: [
      ['supplierName', 'Supplier name'], ['companyName', 'Company name'], ['contactPerson', 'Contact person', false],
      ['businessAddress', 'Business address', false], ['gstNumber', 'GSTIN', false],
    ],
    load: superAdminService.getSuppliers, create: superAdminService.createSupplierAccount,
  },
};

const dateColumn = (key, label) => ({ key, label, render: formatDate });
const valueOrDash = (value) => value || '—';

export default function StaffOnboarding({ tab = 'admins' }) {
  const role = roles[tab];
  const supplier = tab === 'suppliers';
  const delivery = tab === 'delivery';
  const fields = [['name', supplier ? 'Account holder name' : 'Name'], ['email', 'Email'], ['mobile', 'Phone (10 digits)'], ...role.fields];
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const [formError, setFormError] = useState('');

  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  const query = JSON.stringify([page, search.trim(), status, revision]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const response = await role.load({ page, limit: 10, search: search.trim() || undefined, status });
        const payload = response?.data ?? response;
        if (!active) return;
        const pages = payload?.pages || 1;
        if (page > pages) {
          setPage(pages);
          return;
        }
        setResult({ query, pages, rows: Array.isArray(payload) ? payload : (supplier ? payload?.suppliers : payload?.users) || [] });
      } catch (err) {
        if (active) setResult({ query, error: getUserFacingErrorMessage(err, 'Unable to load accounts.') });
      }
    }, search.trim() ? 200 : 0);
    return () => { active = false; clearTimeout(timer); };
  }, [page, query, role, search, status, supplier]);

  const loading = result?.query !== query;
  const rows = result?.rows || [];
  const close = () => { if (!inFlight.current) setModal(null); };

  function open(mode, row) {
    setFormError('');
    setForm({
      ...Object.fromEntries(fields.map(([key]) => [key, row?.[key] || ''])),
      status: row?.status || 'ACTIVE', password: '', confirmPassword: '',
    });
    setModal({ mode, row });
  }

  async function mutate(action, message, reportError) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setActionError('');
    setSuccess('');
    try {
      await action();
      setSuccess(message);
      setModal(null);
      refresh();
    } catch (err) {
      reportError(getUserFacingErrorMessage(err, 'Unable to save the account.'));
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    setFormError('');
    const payload = Object.fromEntries(fields.map(([key]) => [key, form[key].trim()]));
    payload.mobile = payload.mobile.replace(/\D/g, '');
    if (!/^\d{10}$/.test(payload.mobile)) {
      setFormError('Phone must be 10 digits.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }
    if (form.password) payload.password = form.password;
    if (!supplier) payload.status = form.status;
    if (!delivery && !supplier && !payload.employeeId) delete payload.employeeId;
    const creating = modal.mode === 'create';
    const id = modal.row?._id || modal.row?.id;
    return mutate(
      () => creating ? role.create(payload) : role.update(id, payload),
      creating ? `${role.name} added.` : `${role.name} updated.`, setFormError,
    );
  }

  function changeStatus(row, next, label) {
    if (!window.confirm(`${label} ${row.supplierName || row.name}?`)) return;
    const id = row._id || row.id;
    return mutate(
      () => supplier ? superAdminService.updateSupplierStatus(id, next) : role.update(id, { status: next }),
      'Status updated.', setActionError,
    );
  }

  const columns = [
    supplier ? { key: 'supplierName', label: 'Supplier / Company', render: (name, row) => (
      <span className="sa-contact"><span>{valueOrDash(name)}</span>{row.companyName !== name && <small>{row.companyName}</small>}</span>
    ) } : { key: 'name', label: delivery ? 'Partner Name' : 'Admin Name' },
    ...(supplier ? [{ key: 'contactPerson', label: 'Contact Person', render: valueOrDash }] : []),
    { ...contactColumn, label: supplier ? 'Contact Details' : 'Contact' },
    ...(delivery ? [
      { key: 'vehicleType', label: 'Vehicle', render: (type, row) => (
        <span className="sa-contact"><span>{vehicles[type] || type || '—'}</span>{row.vehicleNumber && <small>{row.vehicleNumber}</small>}</span>
      ) },
      { key: 'serviceArea', label: 'Assigned Area', render: (area, row) => area || row.assignedArea || row.addresses?.[0]?.city || '—' },
      { key: 'completedDeliveries', label: 'Completed Deliveries' },
    ] : []),
    { ...statusColumn, label: delivery || supplier ? 'Status' : 'Account Status' },
    ...(tab === 'admins' ? [dateColumn('createdAt', 'Joined Date'), dateColumn('lastLoginAt', 'Last Login')] : []),
    { key: 'actions', label: 'Actions', render: (_, row) => {
      const [next, label] = supplier ? supplierTransitions[row.status] || []
        : row.status === 'ACTIVE' ? ['INACTIVE', 'Deactivate']
        : row.status === 'INACTIVE' || row.status === 'SUSPENDED' ? ['ACTIVE', 'Activate'] : [];
      return <RowActions primary={
        <button type="button" className="sa-action" onClick={() => open('view', row)}>View<span className="sr-only"> {row.supplierName || row.name}</span></button>
      }>{(role.update || next) ? <>
        {role.update && <button type="button" className="sa-action" onClick={() => open('edit', row)}>Edit<span className="sr-only"> {row.name}</span></button>}
        {next && <button type="button" className="sa-action" data-danger={next === 'INACTIVE'} disabled={busy} onClick={() => changeStatus(row, next, label)}>{label}<span className="sr-only"> {row.supplierName || row.name}</span></button>}
      </> : null}</RowActions>;
    } },
  ];

  const record = modal?.row;
  const detailFields = record ? [
    ['Record ID', record._id || record.id],
    ...fields.filter(([key]) => !supplier || key !== 'name').map(([key, label]) => [
      key === 'mobile' ? 'Phone' : label,
      key === 'vehicleType' ? (vehicles[record[key]] || record[key]) : valueOrDash(record[key] || (key === 'mobile' ? record.phone : null)),
    ]),
    ['Status', <span className="capitalize">{String(record.status || 'unknown').toLowerCase()}</span>],
    ['Created', formatDate(record.createdAt)],
    ...(supplier ? [['Linked account ID', record.userId?._id || record.userId || '—']] : []),
    ...(delivery ? [['Completed deliveries', record.completedDeliveries], ['Rating', record.rating]] : []),
    ...(tab === 'admins' ? [['Last login', formatDate(record.lastLoginAt)]] : []),
  ] : [];

  return (
    <>
      <ManagementView title={role.title} description={role.description} searchLabel={`Search ${role.name.toLowerCase()} accounts`}
        primary={<button type="button" className="sa-button" onClick={() => open('create')}><FiPlus aria-hidden="true" /> Add {role.name}</button>}
        search={search} onSearch={(value) => { setPage(1); setSearch(value); }}
        filter={status} onFilter={(value) => { setPage(1); setStatus(value); }} options={supplier ? supplierStatuses : [...statusOptions, 'REJECTED']}
        onRefresh={refresh} page={page} pages={result?.pages || 1} onPage={setPage}
        data={rows} columns={columns} loading={loading} error={actionError || (!loading && result?.error)} success={success}
        empty={search || status !== 'all' ? 'No accounts match your search or filters.' : `No ${role.name.toLowerCase()} accounts found.`} />

      <Modal variant="management" isOpen={Boolean(modal)} onClose={close} size="lg"
        title={modal?.mode === 'view' ? `${role.name} Details` : `${modal?.mode === 'edit' ? 'Edit' : 'Add'} ${role.name}`}>
        {modal?.mode === 'view' ? <RecordDetails fields={detailFields} /> : modal && (
          <form className="sa-form" onSubmit={submit}>
            {formError && <p className="sa-error" role="alert">{formError}</p>}
            {supplier && <p>Use this form for a new supplier and its linked sign-in account. Manage existing supplier records from the Supplier Dashboard.</p>}
            <div className="sa-form-fields">
              {fields.map(([name, label, required = true]) => {
                const input = { name, required, value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) };
                return <label key={name}>{label}{!required && ' (optional)'}
                  {name === 'vehicleType' ? <select {...input}><option value="">Select vehicle type</option>
                    {Object.entries(vehicles).map(([type, text]) => <option key={type} value={type}>{text}</option>)}
                  </select> : <input {...input} type={name === 'email' ? 'email' : name === 'mobile' ? 'tel' : 'text'} maxLength={name === 'businessAddress' ? 500 : 200} />}
                </label>;
              })}
              {!supplier && <label>Account status
                <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                  {[...statusOptions, ...(modal.mode === 'edit' ? ['REJECTED'] : [])].map((option) => (
                    <option key={option} value={option}>{option[0] + option.slice(1).toLowerCase()}</option>
                  ))}
                </select>
              </label>}
              {['password', 'confirmPassword'].map((name) => {
                const label = name === 'confirmPassword' ? 'Confirm password' : modal.mode === 'edit' ? 'New password (optional)' : 'Password';
                return <label key={name}>{label}
                  <PasswordInput name={name} aria-label={label} autoComplete="new-password" value={form[name]}
                    onChange={(event) => setForm({ ...form, [name]: event.target.value })}
                    required={name === 'password' ? modal.mode === 'create' : Boolean(form.password)} />
                </label>;
              })}
            </div>
            <p>{getPasswordRequirementsText()}</p>
            <div className="sa-form-footer">
              <button type="button" className="sa-action" disabled={busy} onClick={close}>Cancel</button>
              <button type="submit" className="sa-button" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
