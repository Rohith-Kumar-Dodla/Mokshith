import { useEffect, useRef, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import Modal from '../../components/superadmin/Modal';
import { ManagementView, RecordDetails, RowActions, contactColumn, formatDate, readable, statusColumn } from '../../components/superadmin/ManagementView';
import superAdminService from '../../services/superAdminService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const roles = ['EXECUTIVE', 'SWEEPER', 'CLEANING_STAFF', 'ACCOUNTANT', 'STORE_STAFF', 'WAREHOUSE_STAFF', 'SECURITY', 'OTHER'];
const empty = { name: '', email: '', mobile: '', internalRole: 'EXECUTIVE', department: '', joiningDate: '', notes: '', status: 'ACTIVE' };
const fields = [
  ['name', 'Name', 'text', true], ['email', 'Email', 'email', true], ['mobile', 'Mobile', 'tel', true],
  ['department', 'Department (optional)', 'text'], ['joiningDate', 'Joining date', 'date'],
];

export default function OtherRoles() {
  const [result, setResult] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [modal, setModal] = useState(null);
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
        setResult({ query, rows: payload?.users || [], pages });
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
    return save(() => superAdminService.createInternalStaff({ ...form, mobile, joiningDate: form.joiningDate || undefined }), 'Staff member added.', setFormError);
  }

  const columns = [
    { key: 'name', label: 'Staff Name' },
    { key: 'internalRole', label: 'Assigned Role', render: readable },
    contactColumn,
    { key: 'joiningDate', label: 'Joined Date', render: formatDate },
    { ...statusColumn, label: 'Status' },
    { key: 'actions', label: 'Actions', render: (_, row) => {
      const next = row.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      const label = next === 'ACTIVE' ? 'Activate' : 'Deactivate';
      return <RowActions primary={
        <button type="button" className="sa-action" onClick={() => setModal({ row })}>View<span className="sr-only"> {row.name}</span></button>
      }>
        <button type="button" className="sa-action" data-danger={next === 'INACTIVE'} disabled={saving} onClick={() => {
          if (window.confirm(`${label} ${row.name}?`)) {
            save(() => superAdminService.updateInternalStaff(row._id || row.id, { status: next }), 'Staff status updated.', setActionError);
          }
        }}>{label}<span className="sr-only"> {row.name}</span></button>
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
        primary={<button type="button" className="sa-button" onClick={() => {
          setForm(empty);
          setFormError('');
          setModal({ create: true });
        }}><FiPlus aria-hidden="true" /> Add Staff</button>}
        search={search} onSearch={(value) => { setPage(1); setSearch(value); }} searchLabel="Search internal staff"
        filter={status} onFilter={(value) => { setPage(1); setStatus(value); }} options={['ACTIVE', 'INACTIVE']}
        onRefresh={refresh} page={page} pages={result?.pages || 1} onPage={setPage}
        data={result?.rows || []} columns={columns} loading={loading} error={actionError || (!loading && result?.error)} success={success}
        empty={search || status !== 'all' ? 'No staff match your search or filters.' : 'No internal staff found.'} />
      <Modal variant="management" isOpen={Boolean(modal)} onClose={close} title={row ? 'Staff Details' : 'Add Staff'}>
        {row ? <RecordDetails fields={[
          ['Staff ID', row._id || row.id], ['Name', row.name], ['Role', readable(row.internalRole)],
          ['Department', row.department || '—'], ['Email', row.email], ['Mobile', row.mobile],
          ['Joined', formatDate(row.joiningDate)], ['Status', readable(row.status)],
          ['Access', 'Internal staff, no platform portal access'], ['Notes', row.staffNotes || '—'],
        ]} /> : modal?.create && <form className="sa-form" onSubmit={submit}>
          {formError && <p className="sa-error" role="alert">{formError}</p>}
          <div className="sa-form-fields">
            {fields.map(([name, label, type, required]) => <label key={name}>{label}<input {...bind(name)} type={type} required={required} /></label>)}
            <label>Assigned role<select {...bind('internalRole')}>{roles.map((role) => <option key={role} value={role}>{readable(role)}</option>)}</select></label>
            <label>Status<select {...bind('status')}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></label>
          </div>
          <label>Notes (optional)<textarea {...bind('notes')} rows={3} /></label>
          <div className="sa-form-footer">
            <button type="button" className="sa-action" disabled={saving} onClick={close}>Cancel</button>
            <button type="submit" className="sa-button" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          </div>
        </form>}
      </Modal>
    </>
  );
}
