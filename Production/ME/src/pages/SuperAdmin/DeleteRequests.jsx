import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Modal from '../../components/superadmin/Modal';
import { readable } from '../../components/superadmin/ManagementView';
import { dateLabel, FilterSelect, ListState, OperationsHeading, OperationsTable, OpsStatus, Paginator, Summary, useOperationsResource } from '../../components/superadmin/OperationsView';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import superAdminService from '../../services/superAdminService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const statuses = ['PENDING', 'APPROVED', 'REJECTED', 'FAILED', 'STALE'];
const entities = ['PRODUCT', 'CATEGORY', 'WAREHOUSE', 'USER'];
const unwrap = (response) => response?.data ?? response;

export default function DeleteRequests() {
  const [params, setParams] = useSearchParams();
  const reviewId = params.get('requestId');
  const [status, setStatus] = useState('PENDING');
  const [entityType, setEntityType] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput, 250);
  const [page, setPage] = useState(1);
  const [decision, setDecision] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const writing = useRef(false);
  const load = useCallback(async () => unwrap(await superAdminService.getDeleteRequests({
    status: status || undefined, entityType: entityType || undefined, page, limit: 10, ...(search.trim() && { search: search.trim() }),
  })), [status, entityType, page, search]);
  const loadReview = useCallback(async () => unwrap(await superAdminService.getDeleteRequest(reviewId)), [reviewId]);
  const queue = useOperationsResource(load, 'Unable to load deletion requests.');
  const review = useOperationsResource(loadReview, 'This deletion request could not be opened.', Boolean(reviewId));
  const pages = queue.data?.pagination?.pages;
  const row = review.data;

  useEffect(() => {
    if (pages != null && page > Math.max(1, pages)) setPage(Math.max(1, pages));
  }, [page, pages]);

  function open(id) {
    setMessage(null);
    setDecision('');
    setReason('');
    setParams(id ? { requestId: id } : {});
  }

  async function submit(event) {
    event.preventDefault();
    if (writing.current || (decision === 'reject' && !reason.trim())) return;
    writing.current = true;
    setBusy(true);
    setMessage(null);
    try {
      const result = unwrap(decision === 'approve'
        ? await superAdminService.approveDeleteRequest(reviewId)
        : await superAdminService.rejectDeleteRequest(reviewId, reason.trim()));
      setDecision('');
      setMessage(result.status === 'FAILED'
        ? { error: true, text: result.executionResult?.message || 'Deletion could not be executed.' }
        : { text: result.status === 'APPROVED' ? 'Deletion approved and executed.' : 'Deletion request rejected.' });
    } catch (failure) {
      setMessage({ error: true, text: getUserFacingErrorMessage(failure, 'Unable to record the decision.') });
    } finally {
      review.refresh();
      queue.refresh();
      writing.current = false;
      setBusy(false);
    }
  }

  function filter(value) {
    setPage(1);
    setStatus(value);
  }

  const columns = [
    { key: 'entityDisplay', label: 'Target', render: (name, item) => <><strong>{name}</strong><p className="text-xs">{readable(item.entityType)}</p></> },
    { key: 'requester', label: 'Requested by', render: (value) => value?.name || 'Account unavailable' },
    { key: 'createdAt', label: 'Requested', render: dateLabel },
    { key: 'status', label: 'Status', render: (value, item) => <>
      <OpsStatus value={value} />
      {item.executionResult?.reconciliationRequired && <p className="text-xs">Needs reconciliation</p>}
      {value === 'PENDING' && item.decisionClaimedAt && !item.executionResult?.reconciliationRequired && <p className="text-xs">Decision claimed</p>}
    </> },
    { key: 'actions', label: 'Actions', render: (_, item) => <button className="sa-action" type="button" onClick={() => open(item._id)}>
      Review<span className="sr-only"> {item.entityDisplay}</span>
    </button> },
  ];
  const statusCounts = queue.data?.counts;

  return <div className="sa-page">
    <OperationsHeading title="Delete Requests" description="Review Admin requests and see the outcome of each decision." refresh={queue.refresh} loading={queue.loading} />
    <Summary label="Request summary" items={statuses.slice(0, 3).map((value) => [readable(value), statusCounts?.[value], undefined, () => filter(value)])} />
    <OperationsTable rows={queue.data?.requests} columns={columns} label="Deletion requests" resource={queue} empty="No delete requests found."
      toolbar={<div className="sa-ops-toolbar">
        <label className="sa-query">Search requests<input value={searchInput} placeholder="Target, requester or reason"
          onChange={(event) => { setPage(1); setSearchInput(event.target.value); }} /></label>
        <FilterSelect label="Request status" value={status} onChange={filter} options={statuses} />
        <FilterSelect label="Entity type" value={entityType} onChange={(value) => { setPage(1); setEntityType(value); }} all="All entity types" options={entities} />
      </div>} pagination={<Paginator page={page} pages={pages} loading={queue.loading} onPage={setPage} />} />
    <Modal variant="management" isOpen={Boolean(reviewId)} title="Review deletion request" onClose={() => { if (!busy) open(null); }}>
      {message && <p role={message.error ? 'alert' : 'status'} className={message.error ? 'sa-error' : 'sa-success'}>{message.text}</p>}
      {!row ? <ListState resource={review} empty="This deletion request is unavailable." /> : <div className="sa-form">
        <dl className="grid gap-3 break-words text-sm sm:grid-cols-2">
          <div><dt className="font-semibold">Target</dt><dd>{row.entityDisplay} · {readable(row.entityType)}</dd></div>
          <div><dt className="font-semibold">Status</dt><dd><OpsStatus value={row.status} /></dd></div>
          <div><dt className="font-semibold">Requester</dt><dd>{row.requester?.name || 'Account unavailable'}</dd></div>
          <div><dt className="font-semibold">Requested</dt><dd>{dateLabel(row.createdAt)}</dd></div>
          <div className="sm:col-span-2"><dt className="font-semibold">Reason</dt><dd>{row.reason || 'No reason provided.'}</dd></div>
          {row.reviewedAt && <div><dt className="font-semibold">Reviewed</dt><dd>{row.reviewedBy?.name || 'Reviewer unavailable'} · {dateLabel(row.reviewedAt)}</dd></div>}
          {(row.executionResult?.message || row.rejectionReason) && <div className="sm:col-span-2"><dt className="font-semibold">Outcome</dt>
            <dd>{row.executionResult?.message || row.rejectionReason}</dd></div>}
        </dl>
        {row.status === 'PENDING' && row.dependency && <p className="sa-error">{row.dependency}</p>}
        {row.executionResult?.reconciliationRequired && <p className="sa-error">Needs reconciliation. Check the audit history before attempting further changes.</p>}
        {row.status === 'PENDING' && row.decisionClaimedAt && <p>Decision claimed. Check the audit history if processing does not complete.</p>}
        {row.status === 'PENDING' && !row.decisionClaimedAt && (decision
          ? <form className="sa-form" onSubmit={submit}>
            {decision === 'reject' ? <label>Rejection reason<textarea required maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} /></label>
              : <p>Confirm approval to execute deletion of <strong>{row.entityDisplay}</strong>. Product records are deactivated to preserve order history.</p>}
            <div className="sa-form-footer"><button type="button" className="sa-action" disabled={busy} onClick={() => setDecision('')}>Back</button>
              <button className="sa-button" type="submit" disabled={busy || (decision === 'reject' && !reason.trim())}>
                {decision === 'reject' ? 'Confirm rejection' : 'Confirm approval'}
              </button></div>
          </form>
          : <div className="sa-form-footer"><button className="sa-action" type="button" onClick={() => setDecision('reject')}>Reject</button>
            <button className="sa-action" data-danger="true" type="button" disabled={Boolean(row.dependency)} onClick={() => setDecision('approve')}>Approve</button></div>)}
      </div>}
    </Modal>
  </div>;
}
