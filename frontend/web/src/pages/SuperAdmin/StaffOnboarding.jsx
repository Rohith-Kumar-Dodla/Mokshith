import { useCallback, useEffect, useRef, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import Modal from '../../components/superadmin/Modal';
import PasswordInput from '../../components/common/PasswordInput';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { ManagementView, RecordDetails, RowActions, contactColumn, formatDate, statusColumn, statusOptions } from '../../components/superadmin/ManagementView';
import superAdminService from '../../services/superAdminService';
import { getPasswordRequirementsText } from '../../utils/authValidationPolicy';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const vehicles = {
  TWO_WHEELER: 'Two-wheeler', THREE_WHEELER: 'Three-wheeler',
  FOUR_WHEELER: 'Four-wheeler', HEAVY_VEHICLE: 'Heavy vehicle',
};
const supplierStatuses = ['PENDING', 'APPROVED', 'ACTIVE', 'INACTIVE', 'ARCHIVED'];
const supplierTransitions = {
  PENDING: ['APPROVED', 'Approve supplier record'], APPROVED: ['ACTIVE', 'Activate'],
  ACTIVE: ['INACTIVE', 'Deactivate'], INACTIVE: ['ACTIVE', 'Activate'],
};
const roles = {
  admins: {
    name: 'Admin', title: 'Admin Management', description: 'Create and maintain admin accounts.',
    fields: [['employeeId', 'Employee ID', false]],
    load: superAdminService.getAdmins, create: superAdminService.createAdmin, update: superAdminService.updateAdmin, remove: superAdminService.deleteAdmin,
  },
  delivery: {
    name: 'Delivery Partner', title: 'Delivery Partner Management', description: 'Manage delivery accounts, vehicles and service areas.',
    fields: [['vehicleType', 'Vehicle type'], ['vehicleNumber', 'Vehicle number'], ['serviceArea', 'Service area']],
    load: superAdminService.getDeliveryAgents, create: superAdminService.createDeliveryAgent, update: superAdminService.updateDeliveryAgent, remove: superAdminService.deleteDeliveryAgent,
  },
  suppliers: {
    name: 'Supplier', title: 'Supplier Management', description: 'Register and manage supplier businesses.',
    fields: [
      ['supplierName', 'Supplier name'], ['companyName', 'Company name'], ['contactPerson', 'Contact person', false],
      ['businessAddress', 'Business address', false], ['gstNumber', 'GSTIN', false],
    ],
    load: superAdminService.getSuppliers, create: superAdminService.createSupplier, update: superAdminService.updateSupplier,
    remove: superAdminService.deleteSupplier,
  },
};

const dateColumn = (key, label) => ({ key, label, render: formatDate });
const valueOrDash = (value) => value || '—';

export default function StaffOnboarding({ tab = 'admins', initialCreate = false }) {
  const role = roles[tab];
  const supplier = tab === 'suppliers';
  const delivery = tab === 'delivery';
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState('');
  const [modal, setModal] = useState(initialCreate ? { mode: 'create' } : null);
  const [confirmation, setConfirmation] = useState(null);
  const [form, setForm] = useState(() => Object.fromEntries(formFields().map(([key]) => [key, ''])));
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const [formError, setFormError] = useState('');
  function formFields() {
    return [...(supplier ? [] : [['name', 'Name']]),
      ['email', 'Email'], ['mobile', 'Phone (10 digits)'], ...role.fields];
  }
  const fields = formFields();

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
        setResult({ query, pages, total: payload?.total, rows: Array.isArray(payload) ? payload : (supplier ? payload?.suppliers : payload?.users) || [] });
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
      ...Object.fromEntries(fields.map(([key]) => [key, row?.[key] || (key === 'mobile' ? row?.phone : '') || ''])),
      status: row?.status || 'ACTIVE', ...(!supplier && { password: '', confirmPassword: '' }),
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
      const response = await action();
      setSuccess(typeof message === 'function' ? message(response) : message);
      setModal(null);
      setConfirmation(null);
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
    if (!supplier && form.password !== form.confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }
    if (!supplier && form.password) payload.password = form.password;
    if (!supplier) payload.status = form.status;
    if (!delivery && !supplier && !payload.employeeId) delete payload.employeeId;
    const creating = modal.mode === 'create';
    const id = modal.row?._id || modal.row?.id;
    if (supplier) {
      payload.phone = payload.mobile;
      delete payload.mobile;
    }
    return mutate(
      () => creating ? role.create(payload) : role.update(id, payload),
      creating ? `${role.name} added.` : `${role.name} updated.`, setFormError,
    );
  }

  function applyConfirmation() {
    const { row, next } = confirmation;
    const id = row._id || row.id;
    return mutate(
      () => next ? (supplier ? superAdminService.updateSupplierStatus(id, next) : role.update(id, { status: next })) : role.remove(id),
      next ? 'Status updated.' : supplier ? response => response?.message || 'Supplier archived.' : 'Account deleted.',
      message => { setConfirmation(null); setActionError(message); },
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
    { ...statusColumn, label: delivery || supplier ? 'Status' : 'Account Status',
      render: (value, row) => statusColumn.render(row.archivedAt ? 'ARCHIVED' : value) },
    ...(tab === 'admins' ? [dateColumn('createdAt', 'Joined Date'), dateColumn('lastLoginAt', 'Last Login')] : []),
    { key: 'actions', label: 'Actions', render: (_, row) => {
      const [next, label] = supplier ? supplierTransitions[row.status] || []
        : row.status === 'ACTIVE' ? ['INACTIVE', 'Deactivate']
        : row.status === 'INACTIVE' || row.status === 'SUSPENDED' ? ['ACTIVE', 'Activate'] : [];
      return <RowActions primary={
        <button type="button" className="sa-action" onClick={() => open('view', row)}>View<span className="sr-only"> {row.supplierName || row.name}</span></button>
      }>{!row.archivedAt && (role.update || next) ? <>
        {role.update && <button type="button" className="sa-action" onClick={() => open('edit', row)}>Edit<span className="sr-only"> {row.name}</span></button>}
        {next && <button type="button" className="sa-action" data-danger={next === 'INACTIVE'} disabled={busy}
          onClick={() => setConfirmation({ row, next, label })}>{label}<span className="sr-only"> {row.supplierName || row.name}</span></button>}
        {role.remove && <button type="button" className="sa-action" data-danger="true" disabled={busy}
          onClick={() => setConfirmation({ row, label: 'Delete' })}>Delete<span className="sr-only"> {row.supplierName || row.name}</span></button>}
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
    ['Status', statusColumn.render(record.archivedAt ? 'ARCHIVED' : record.status)],
    ...(record.archivedAt ? [['Archived', formatDate(record.archivedAt)]] : []),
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
        onRefresh={refresh} page={page} pages={result?.pages || 1} total={result?.total} onPage={setPage}
        data={rows} columns={columns} loading={loading} error={actionError || (!loading && result?.error)} success={success}
        empty={search || status !== 'all' ? 'No accounts match your search or filters.' : `No ${role.name.toLowerCase()} accounts found.`} />

      <Modal variant="management" isOpen={Boolean(modal)} onClose={close} size="lg"
        title={modal?.mode === 'view' ? `${role.name} Details` : `${modal?.mode === 'edit' ? 'Edit' : 'Add'} ${role.name}`}>
        {modal?.mode === 'view' ? <RecordDetails fields={detailFields} /> : modal && (
          <form className="sa-form" onSubmit={submit}>
            {formError && <p className="sa-error" role="alert">{formError}</p>}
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
              {!supplier && ['password', 'confirmPassword'].map((name) => {
                const label = name === 'confirmPassword' ? 'Confirm password' : modal.mode === 'edit' ? 'New password (optional)' : 'Password';
                return <label key={name}>{label}
                  <PasswordInput name={name} aria-label={label} autoComplete="new-password" value={form[name]}
                    onChange={(event) => setForm({ ...form, [name]: event.target.value })}
                    required={name === 'password' ? modal.mode === 'create' : Boolean(form.password)} />
                </label>;
              })}
            </div>
            {!supplier && <p>{getPasswordRequirementsText()}</p>}
            <div className="sa-form-footer">
              <button type="button" className="sa-action" disabled={busy} onClick={close}>Cancel</button>
              <button type="submit" className="sa-button" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
            </div>
          </form>
        )}
      </Modal>
      {confirmation && <ConfirmDialog isOpen loading={busy} title={`${confirmation.label} ${confirmation.row.supplierName || confirmation.row.name}?`}
        message={confirmation.next === 'INACTIVE' ? 'This preserves the account and deactivates its access.' : confirmation.next
          ? 'This updates the current account status.' : supplier
            ? 'This archives the supplier, removes it from operational listings and allocation, and revokes sign-in access. Related records are retained.'
            : 'This removes the account from active management and preserves related history.'}
        confirmLabel={confirmation.next ? 'Confirm' : 'Delete account'} onConfirm={applyConfirmation} onClose={() => setConfirmation(null)} />}
    </>
  );
}
