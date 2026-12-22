import { useEffect, useRef, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import Modal from '../../components/superadmin/Modal';
import { ManagementView, RecordDetails, RowActions, contactColumn, readable, statusColumn } from '../../components/superadmin/ManagementView';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import adminService from '../../services/adminService';
import superAdminService from '../../services/superAdminService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const roles = ['EXECUTIVE', 'SWEEPER', 'CLEANING_STAFF', 'ACCOUNTANT', 'STORE_STAFF', 'WAREHOUSE_STAFF', 'SECURITY', 'OTHER'];
const empty = { name: '', email: '', mobile: '', internalRole: 'EXECUTIVE', customInternalRole: '', department: '', notes: '', status: 'ACTIVE' };
const fields = [
  ['name', 'Name', 'text', true], ['email', 'Email', 'email', true], ['mobile', 'Mobile', 'tel', true],
  ['department', 'Department (optional)', 'text'],
];
const displayRole = row => row.internalRole === 'OTHER' && row.customInternalRole ? row.customInternalRole : readable(row.internalRole);

export default function OtherRoles() {
  const [result, setResult] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [modal, setModal] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(empty);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState('');
  const inFlight = useRef(false);
  const refresh = () => setRevision((value) => value + 1);
  const query = JSON.stringify([page, search.trim(), status, revision]);
  const loading = result?.query !== query;

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const response = await superAdminService.getInternalStaff({ search: search.trim() || undefined, status, page, limit: 10 });
        const payload = response?.data ?? response;
        if (!active) return;
        const pages = payload?.pagination?.pages || 1;
        if (page > pages) {
          setPage(pages);
          return;
        }
        setResult({ query, rows: payload?.users || [], pages, total: payload?.pagination?.total });
      } catch (err) {
        if (active) setResult({ query, error: getUserFacingErrorMessage(err, 'Unable to load internal staff.') });
      }
    }, search.trim() ? 200 : 0);
    return () => { active = false; clearTimeout(timer); };
  }, [query, page, search, status]);

  async function save(action, message, onError) {
    if (inFlight.current) return;
    inFlight.current = true;
    setSaving(true);
    setSuccess('');
    setActionError('');
    try {
      await action();
      setModal(null);
      setConfirmation(null);
      setSuccess(message);
      refresh();
    } catch (err) {
      onError(getUserFacingErrorMessage(err, 'Unable to save the staff record.'));
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    setFormError('');
    const mobile = form.mobile.replace(/\D/g, '');
    if (!/^\d{10}$/.test(mobile)) {
      setFormError('Phone must be 10 digits.');
      return;
    }
    const { customInternalRole, ...values } = form;
    if (form.internalRole === 'OTHER' && !customInternalRole.trim()) {
      setFormError('Specify the staff role.');
      return;
    }
    const payload = { ...values, mobile, ...(form.internalRole === 'OTHER' && { customInternalRole: customInternalRole.trim() }) };
    const edit = modal?.mode === 'edit';
    return save(() => edit ? superAdminService.updateInternalStaff(modal.row._id || modal.row.id, payload)
      : superAdminService.createInternalStaff(payload), edit ? 'Staff member updated.' : 'Staff member added.', setFormError);
  }

  function openEditor(row) {
    setForm({ ...empty, ...Object.fromEntries(Object.entries(empty).map(([key, value]) => [key, row?.[key] ?? value])),
      notes: row?.staffNotes || '' });
    setFormError('');
    setModal({ mode: row ? 'edit' : 'create', row });
  }

  const columns = [
    { key: 'name', label: 'Staff Name' },
    { key: 'internalRole', label: 'Assigned Role', render: (_, row) => displayRole(row) },
    contactColumn,
    { ...statusColumn, label: 'Status' },
    { key: 'actions', label: 'Actions', render: (_, row) => {
      const next = row.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      const label = next === 'ACTIVE' ? 'Activate' : 'Deactivate';
      return <RowActions primary={
        <button type="button" className="sa-action" onClick={() => setModal({ mode: 'view', row })}>View<span className="sr-only"> {row.name}</span></button>
      }>
        <button type="button" className="sa-action" onClick={() => openEditor(row)}>Edit<span className="sr-only"> {row.name}</span></button>
        <button type="button" className="sa-action" data-danger={next === 'INACTIVE'} disabled={saving}
          onClick={() => setConfirmation({ row, next, label })}>{label}<span className="sr-only"> {row.name}</span></button>
        <button type="button" className="sa-action" data-danger="true" disabled={saving}
          onClick={() => setConfirmation({ row, label: 'Delete' })}>Delete<span className="sr-only"> {row.name}</span></button>
      </RowActions>;
    } },
  ];

  const row = modal?.row;
  const close = () => { if (!inFlight.current) setModal(null); };
  const bind = (name) => ({
    name, value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }),
  });

  return (
    <>
      <ManagementView title="Other Roles" description="Onboard and manage internal staff without platform portal access."
        primary={<button type="button" className="sa-button" onClick={() => openEditor()}><FiPlus aria-hidden="true" /> Add Staff</button>}
        search={search} onSearch={(value) => { setPage(1); setSearch(value); }} searchLabel="Search internal staff"
        filter={status} onFilter={(value) => { setPage(1); setStatus(value); }} options={['ACTIVE', 'INACTIVE']}
        onRefresh={refresh} page={page} pages={result?.pages || 1} total={result?.total} onPage={setPage}
        data={result?.rows || []} columns={columns} loading={loading} error={actionError || (!loading && result?.error)} success={success}
        empty={search || status !== 'all' ? 'No staff match your search or filters.' : 'No internal staff found.'} />
      <Modal variant="management" isOpen={Boolean(modal)} onClose={close} title={modal?.mode === 'view' ? 'Staff Details' : row ? 'Edit Staff' : 'Add Staff'}>
        {modal?.mode === 'view' ? <RecordDetails fields={[
          ['Staff ID', row._id || row.id], ['Name', row.name], ['Role', displayRole(row)],
          ['Department', row.department || '—'], ['Email', row.email], ['Mobile', row.mobile],
          ['Status', readable(row.status)],
          ['Access', 'Internal staff, no platform portal access'], ['Notes', row.staffNotes || '—'],
        ]} /> : modal && <form className="sa-form" onSubmit={submit}>
          {formError && <p className="sa-error" role="alert">{formError}</p>}
          <div className="sa-form-fields">
            {fields.map(([name, label, type, required]) => <label key={name}>{label}<input {...bind(name)} type={type} required={required} /></label>)}
            <label>Assigned role<select {...bind('internalRole')}>{roles.map((role) => <option key={role} value={role}>{readable(role)}</option>)}</select></label>
            {form.internalRole === 'OTHER' && <label>Specify Role<input {...bind('customInternalRole')} required maxLength={100} /></label>}
            <label>Status<select {...bind('status')}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></label>
          </div>
          <label>Notes (optional)<textarea {...bind('notes')} rows={3} /></label>
          <div className="sa-form-footer">
            <button type="button" className="sa-action" disabled={saving} onClick={close}>Cancel</button>
            <button type="submit" className="sa-button" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          </div>
        </form>}
      </Modal>
      {confirmation && <ConfirmDialog isOpen loading={saving} title={`${confirmation.label} ${confirmation.row.name}?`}
        message={confirmation.next ? 'This changes the status of the staff record.' : 'This removes the account from active management and leaves its history in the database.'}
        onClose={() => setConfirmation(null)} confirmLabel={confirmation.next ? 'Confirm' : 'Delete account'}
        onConfirm={() => {
          const id = confirmation.row._id || confirmation.row.id;
          const action = confirmation.next ? () => superAdminService.updateInternalStaff(id, { status: confirmation.next }) : () => adminService.deleteUser(id);
          save(action, confirmation.next ? 'Staff status updated.' : 'Staff account deleted.', message => {
            setConfirmation(null);
            setActionError(message);
          });
        }} />}
    </>
  );
}
