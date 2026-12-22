import { useCallback, useEffect, useRef, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import Modal from '../../components/superadmin/Modal';
import { RowActions } from '../../components/superadmin/ManagementView';
import { OperationsTable, Paginator, useOperationsResource } from '../../components/superadmin/OperationsView';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import superAdminService from '../../services/superAdminService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const fileTypes = '.pdf,.doc,.docx';
const empty = { name: '', description: '', file: null };

export default function CompanyDocuments() {
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput, 250);
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState(null);
  const [form, setForm] = useState(empty);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  const action = useRef(false);
  const load = useCallback(async () => {
    const result = await superAdminService.getCompanyDocuments({ search: search.trim() || undefined, page, limit: 10 });
    return result?.data ?? result;
  }, [search, page]);
  const resource = useOperationsResource(load, 'Unable to load company documents.');

  useEffect(() => {
    if (resource.data && page > Math.max(1, resource.data.pagination?.pages || 1)) setPage(Math.max(1, resource.data.pagination?.pages || 1));
  }, [resource.data, page]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview]);

  function edit(row) {
    setError('');
    setEditor(row || { create: true });
    setForm(row ? { name: row.name, description: row.description || '', file: null } : empty);
  }

  async function run(work, fallback) {
    if (action.current) return;
    action.current = true;
    setBusy(true);
    setError('');
    setSuccess('');
    try { await work(); }
    catch (failure) { setError(getUserFacingErrorMessage(failure, fallback)); }
    finally { setBusy(false); action.current = false; }
  }

  function submit(event) {
    event.preventDefault();
    if (!form.name.trim()) { setError('Enter the document name.'); return; }
    if (form.file?.size > 20 * 1024 * 1024) { setError('Choose a document no larger than 20 MB.'); return; }
    const body = new FormData();
    body.append('name', form.name.trim());
    body.append('description', form.description.trim());
    if (form.file) body.append('file', form.file);
    run(async () => {
      if (editor.create) await superAdminService.uploadCompanyDocument(body);
      else await superAdminService.updateCompanyDocument(editor._id, body);
      if (editor.create) setPage(1);
      setSuccess(editor.create ? 'Document saved.' : 'Document updated.');
      setEditor(null);
      resource.refresh();
    }, 'Unable to save the document.');
  }

  function openFile(row, download) {
    run(async () => {
      const response = await superAdminService.downloadCompanyDocument(row._id);
      const url = URL.createObjectURL(response.data);
      const filename = row.originalName || row.name;
      if (!download) {
        setPreview({ url, filename, name: row.name, mime: response.data.type });
        return;
      }
      const anchor = document.createElement('a');
      anchor.href = url; anchor.download = filename; anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'Unable to open this document.');
  }

  function archive(row) {
    if (!window.confirm(`Archive “${row.name}” and remove it from the document cabinet?`)) return;
    run(async () => {
      await superAdminService.archiveCompanyDocument(row._id);
      setSuccess('Document archived.');
      resource.refresh();
    }, 'Unable to archive this document.');
  }

  const columns = [
    { key: 'name', label: 'Document name' },
    { key: 'description', label: 'Description', render: (description) => description || '—' },
    { key: 'mimeType', label: 'File', render: (_, row) => `${row.originalName?.split('.').at(-1)?.toUpperCase() || 'Document'}${row.fileSize ? ` · ${Math.ceil(row.fileSize / 1024).toLocaleString('en-IN')} KB` : ''}` },
    { key: 'actions', label: 'Actions', render: (_, row) => <RowActions primary={<>
      <button type="button" className="sa-action" disabled={busy} onClick={() => openFile(row, false)}>View<span className="sr-only"> {row.name}</span></button>
      <button type="button" className="sa-action" disabled={busy} onClick={() => openFile(row, true)}>Download<span className="sr-only"> {row.name}</span></button>
    </>}>
      <button type="button" className="sa-action" onClick={() => edit(row)}>Edit<span className="sr-only"> {row.name}</span></button>
      <button type="button" className="sa-action" data-danger="true" disabled={busy} onClick={() => archive(row)}>Archive<span className="sr-only"> {row.name}</span></button>
    </RowActions> },
  ];

  return <div className="sa-page">
    <header className="sa-page-heading"><div><h1>Company Documents</h1><p>Store and access your company documents.</p></div>
      <button type="button" className="sa-button" onClick={() => edit()}><FiPlus aria-hidden="true" /> Add Document</button>
    </header>
    {!editor && error && <p role="alert" className="sa-error">{error}</p>}
    {success && <p role="status" className="sa-success">{success}</p>}
    <OperationsTable label="Company documents" rows={resource.data?.documents} columns={columns} resource={resource} empty="No company documents match your search."
      toolbar={<div className="sa-ops-toolbar"><label className="sa-query">Search documents<input placeholder="Document name or description"
        value={searchInput} onChange={(event) => { setPage(1); setSearchInput(event.target.value); }} /></label></div>}
      pagination={<Paginator page={page} pages={resource.data?.pagination?.pages} total={resource.data?.pagination?.total} loading={resource.loading} onPage={setPage} />} />
    <Modal variant="management" title={editor?.create ? 'Add Document' : 'Edit Document'} isOpen={Boolean(editor)} onClose={() => { if (!busy) setEditor(null); }}>
      {editor && <form className="sa-form" onSubmit={submit}>
        {error && <p role="alert" className="sa-error">{error}</p>}
        <label>Document Name<input required value={form.name} maxLength={160} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
        <label>{editor.create ? 'Upload Document' : 'Replace Document (optional)'}<input type="file" accept={fileTypes} required={editor.create}
          onChange={(event) => setForm({ ...form, file: event.target.files?.[0] || null })} /></label>
        <label>Description (optional)<textarea rows={3} maxLength={1000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
        <div className="sa-form-footer"><button className="sa-action" type="button" disabled={busy} onClick={() => setEditor(null)}>Cancel</button>
          <button className="sa-button" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save Document'}</button></div>
      </form>}
    </Modal>
    <Modal variant="management" size="xl" title={preview?.name || 'Document preview'} isOpen={Boolean(preview)} onClose={() => setPreview(null)}>
      {preview && <>
        {preview.mime === 'application/pdf' ? <iframe className="h-[57dvh] w-full" src={preview.url} title={preview.name} />
          : <p className="text-sm">Download this document to open it in a compatible application.</p>}
        <a className="sa-link mt-2" href={preview.url} download={preview.filename}>Download document</a>
      </>}
    </Modal>
  </div>;
}
