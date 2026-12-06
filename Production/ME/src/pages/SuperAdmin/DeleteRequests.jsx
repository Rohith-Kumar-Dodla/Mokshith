import { useCallback, useEffect, useRef, useState } from 'react';
import PageHeader from '../../components/superadmin/PageHeader';
import DataTable from '../../components/superadmin/DataTable';
import StatusBadge from '../../components/superadmin/StatusBadge';
import superAdminService from '../../services/superAdminService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const input = 'min-h-[44px] rounded-lg border border-gray-300 px-3 py-2 text-sm';
const pageSize = 20;

export default function DeleteRequests() {
 const [status, setStatus] = useState('PENDING');
 const [entityType, setEntityType] = useState('');
 const [rows, setRows] = useState([]);
 const [page, setPage] = useState(1);
 const [pages, setPages] = useState(1);
 const [loading, setLoading] = useState(true);
 const [listError, setListError] = useState('');
 const [error, setError] = useState('');
 const requestId = useRef(0);
 const load = useCallback(async () => {
   const request = ++requestId.current;
   setLoading(true);
   setListError('');
   try {
     const response = await superAdminService.getDeleteRequests({
       status: status || undefined, entityType: entityType || undefined, page, limit: pageSize,
     });
     if (request !== requestId.current) return;
     const data = response?.data ?? response;
     const lastPage = Math.max(1, data.pagination.pages);
     setPages(lastPage);
     if (page > lastPage) {
       setPage(lastPage);
       return;
     }
     setRows(data.requests);
   } catch (error) {
     if (request === requestId.current) {
       setRows([]);
       setListError(getUserFacingErrorMessage(error, 'Failed to load delete requests'));
     }
   } finally {
     if (request === requestId.current) setLoading(false);
   }
 }, [status, entityType, page]);
 useEffect(() => {
   load();
   return () => { requestId.current++; };
 }, [load]);
 const inFlight = useRef(false);
 const [reviewing, setReviewing] = useState(false);
 const decide = async (submit, fallback) => {
   if (inFlight.current) return;
   inFlight.current = true;
   setReviewing(true);
   setError('');
   try { await submit(); await load(); }
   catch (error) { await load(); setError(getUserFacingErrorMessage(error, fallback)); }
   finally { inFlight.current = false; setReviewing(false); }
 };
 const approve = row => {
   if (window.confirm(`Approve deletion of “${row.entityDisplay}”? Existing safety checks will still run.`)) {
     return decide(() => superAdminService.approveDeleteRequest(row._id), 'Delete approval failed');
   }
 };
 const reject = row => {
   const reason = window.prompt('Rejection reason (required)');
   if (reason?.trim()) return decide(() => superAdminService.rejectDeleteRequest(row._id, reason.trim()), 'Rejection failed');
 };
 const columns=[{key:'createdAt',label:'Created',render:v=>new Date(v).toLocaleString('en-IN')},{key:'requester',label:'Requester',render:v=>`${v?.name||'—'} (${v?.role||'—'})`},{key:'entityType',label:'Entity'},{key:'entityDisplay',label:'Target'},{key:'reason',label:'Reason',render:v=>v||'—'},{key:'status',label:'Status',render:v=><StatusBadge status={String(v).toLowerCase()}/>},{key:'actions',label:'Review',render:(_,row)=>{
   if (row.status !== 'PENDING') return <span className="text-sm text-gray-500">Reviewed</span>;
   if (row.decisionClaimedAt) return <span className="text-sm text-gray-500">{row.executionResult?.reconciliationRequired ? 'Needs reconciliation' : 'Decision claimed'}</span>;
   return <div className="flex gap-2"><button type="button" disabled={reviewing} onClick={()=>approve(row)} className="min-h-[44px] rounded-lg bg-red-600 px-3 text-white disabled:opacity-50">Approve</button><button type="button" disabled={reviewing} onClick={()=>reject(row)} className="min-h-[44px] rounded-lg border px-3 disabled:opacity-50">Reject</button></div>;
 }}];
 return (
   <div className="space-y-6">
     <PageHeader title="Delete Requests" subtitle="Review destructive requests. Approval executes the existing protected deletion or deactivation service." />
     {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
     <div className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">
       <select className={input} aria-label="Request status" value={status} disabled={reviewing}
         onChange={event => { setStatus(event.target.value); setPage(1); setError(''); }}>
         <option value="">All statuses</option>
         {['PENDING', 'APPROVED', 'REJECTED', 'FAILED', 'STALE'].map(value => <option key={value}>{value}</option>)}
       </select>
       <select className={input} aria-label="Entity type" value={entityType} disabled={reviewing}
         onChange={event => { setEntityType(event.target.value); setPage(1); setError(''); }}>
         <option value="">All entity types</option>
         {['PRODUCT', 'CATEGORY', 'WAREHOUSE', 'USER'].map(value => <option key={value}>{value}</option>)}
       </select>
     </div>
     <div className="overflow-x-auto rounded-xl border bg-white p-4">
       {loading ? <p role="status">Loading requests…</p> : listError ? (
         <p role="alert" className="text-red-700">{listError} <button type="button" className="underline" onClick={load}>Retry</button></p>
       ) : rows.length ? <DataTable columns={columns} data={rows} /> : (
         <p className="py-10 text-center text-sm text-gray-500">No delete requests found.</p>
       )}
     </div>
     {!listError && <nav aria-label="Delete request pages" className="flex flex-wrap items-center justify-between gap-2">
       <button type="button" className={input} disabled={loading || reviewing || page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
       <span aria-live="polite">Page {page} of {pages}</span>
       <button type="button" className={input} disabled={loading || reviewing || page >= pages} onClick={() => setPage(page + 1)}>Next</button>
     </nav>}
   </div>
 );
}
