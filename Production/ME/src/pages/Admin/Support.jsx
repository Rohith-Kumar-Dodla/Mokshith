import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Paginator, Summary, dateLabel } from '../../components/superadmin/OperationsView';
import { useRealtimeRefresh } from '../../hooks/useOrderStatusSync';
import '../../layouts/superAdmin.css';
import { FiSearch, FiSend } from 'react-icons/fi';
import supportService from '../../services/supportService';
import Card from '../../components/admin/Card';
import StatusBadge from '../../components/admin/StatusBadge';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status' },
  { value: 'OPEN', label: 'Open' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'WAITING_FOR_VENDOR', label: 'Waiting For Vendor' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'CLOSED', label: 'Closed' },
];

const PRIORITY_OPTIONS = [
  { value: 'all', label: 'All Priority' },
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'URGENT', label: 'Urgent' },
];

const events = ['support:created', 'support:updated', 'support:message'];

const AdminSupport = () => {
  const [params, setParams] = useSearchParams();
  const ticketId = params.get('ticketId');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [summary, setSummary] = useState({});
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [resolutionNote, setResolutionNote] = useState('');
  const [nextStatus, setNextStatus] = useState('');
  const [nextPriority, setNextPriority] = useState('');
  const actionLock = useRef(false);
  const messageKey = useRef(null);
  const listRevision = useRef(0);
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [assignees, setAssignees] = useState([]);
  const [assigneesLoading, setAssigneesLoading] = useState(true);
  const [assigneesError, setAssigneesError] = useState('');
  const [assigning, setAssigning] = useState(false);

  const loadTickets = useCallback(async () => {
    const revision = ++listRevision.current;
    setLoading(true);
    setError('');
    try {
      const data = await supportService.getAllTickets({
        search: debouncedSearch || undefined,
        status,
        priority,
        page, limit: 10, assignee: assigneeFilter || undefined,
      });
      if (revision !== listRevision.current) return;
      setTickets(data?.tickets || []);
      setPages(data?.pagination?.pages || 1);
      setSummary(data?.summary || {});
    } catch (loadError) {
      if (revision !== listRevision.current) return;
      setError(loadError?.response?.data?.message || loadError.message || 'Failed to load tickets');
    } finally {
      if (revision === listRevision.current) setLoading(false);
    }
  }, [debouncedSearch, status, priority, page, assigneeFilter]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  useEffect(() => {
    let current = true;
    supportService.getAssignableAdmins()
      .then(data => { if (current) setAssignees(data); })
      .catch(error => { if (current) setAssigneesError(getUserFacingErrorMessage(error, 'Failed to load assignees')); })
      .finally(() => { if (current) setAssigneesLoading(false); });
    return () => { current = false; };
  }, []);

  const [detailRevision, setDetailRevision] = useState(0);
  useEffect(() => {
    if (!ticketId) return;
    let current = true;
    supportService.getTicketById(ticketId).then(async (ticket) => {
      if (!current) return;
      setSelectedTicket(ticket);
      if (ticket.lastCustomerMessageAt) {
        await supportService.markTicketRead(ticketId, ticket.lastCustomerMessageAt);
        if (current) setTickets((rows) => rows.map((row) => row._id === ticketId ? { ...row, isUnread: false } : row));
      }
    }).catch((error) => { if (current) setError(getUserFacingErrorMessage(error, 'Failed to open ticket')); });
    return () => { current = false; };
  }, [ticketId, detailRevision]);

  function openTicket(id) {
    setSelectedTicket(null);
    setReply('');
    setNextStatus('');
    setNextPriority('');
    setResolutionNote('');
    messageKey.current = null;
    setParams(id ? { ticketId: id } : {});
  }

  useRealtimeRefresh(events, () => {
    loadTickets();
    if (ticketId) setDetailRevision((revision) => revision + 1);
  });
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return;
      loadTickets();
      if (ticketId) setDetailRevision((revision) => revision + 1);
    }, 60000);
    return () => clearInterval(timer);
  }, [loadTickets, ticketId]);

  const handleReply = async (event) => {
    event.preventDefault();
    if (!selectedTicket?._id || !reply.trim() || actionLock.current) return;
    actionLock.current = true;
    messageKey.current ||= crypto.randomUUID();
    setSending(true);
    setError('');
    try {
      const updated = await supportService.replyToTicket(selectedTicket._id, { message: reply.trim(), messageKey: messageKey.current });
      setSelectedTicket(updated);
      setReply('');
      messageKey.current = null;
      await loadTickets();
    } catch (replyError) {
      setError(replyError?.response?.data?.message || replyError.message || 'Failed to send reply');
    } finally {
      actionLock.current = false;
      setSending(false);
    }
  };

  const handleStatusChange = async (event) => {
    event.preventDefault();
    if (!selectedTicket?._id || actionLock.current) return;
    actionLock.current = true;
    setSending(true);
    try {
      const updated = await supportService.updateTicketStatus(selectedTicket._id, {
        status: nextStatus || selectedTicket.status, priority: nextPriority || selectedTicket.priority,
        resolutionNote: resolutionNote.trim() || undefined,
      });
      setSelectedTicket(updated);
      setNextStatus('');
      setNextPriority('');
      setResolutionNote('');
      await loadTickets();
    } catch (statusError) {
      setError(getUserFacingErrorMessage(statusError, 'Failed to update ticket.'));
    } finally {
      actionLock.current = false;
      setSending(false);
    }
  };

  const handleAssign = async (assigneeId) => {
    if (!selectedTicket?._id || !assigneeId || actionLock.current) return;
    actionLock.current = true;
    setAssigning(true);
    try {
      const updated = await supportService.assignTicket(selectedTicket._id, assigneeId);
      setSelectedTicket(updated);
      await loadTickets();
    } catch (assignError) {
      setError(assignError?.response?.data?.message || assignError.message || 'Failed to assign ticket');
    } finally {
      actionLock.current = false;
      setAssigning(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="dd-page-heading">
        <div><h1 className="text-xl sm:text-2xl font-bold text-gray-900">Support</h1>
        <p className="text-sm text-gray-500 mt-1">Manage customer support tickets, assignment and resolution</p></div>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      ) : null}

      <Summary label="Ticket overview" items={[
        ['Total tickets', summary.total || 0], ['Open', summary.open || 0], ['In progress', summary.inProgress || 0],
        ['Awaiting customer', summary.waiting || 0], ['Resolved or closed', summary.resolved || 0],
        ['High priority', summary.highPriority || 0], ['Tickets with unread replies', summary.unreadTickets || 0],
      ]} />
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Card className={'dd-support-list lg:col-span-2 p-4 space-y-3 ' + (ticketId ? 'hidden lg:block' : '')}>
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              value={searchInput}
              onChange={(e) => { setPage(1); setSearchInput(e.target.value); }}
              aria-label="Search support tickets" maxLength={100}
              placeholder="Search vendor / ticket"
              className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm min-h-[44px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={status}
              onChange={(e) => { setPage(1); setStatus(e.target.value); }} aria-label="Filter ticket status"
              className="border border-gray-300 rounded-lg px-2 py-2 text-sm min-h-[44px]"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <select
              value={priority}
              onChange={(e) => { setPage(1); setPriority(e.target.value); }} aria-label="Filter ticket priority"
              className="border border-gray-300 rounded-lg px-2 py-2 text-sm min-h-[44px]"
            >
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>

          <label className="grid gap-1 text-sm">Filter by assignee
            <select className="rounded border px-2 py-2" value={assigneeFilter}
              onChange={(event) => { setPage(1); setAssigneeFilter(event.target.value); }}>
              <option value="">All assignees</option><option value="unassigned">Unassigned</option>
              {assignees.map((person) => <option key={person._id} value={person._id}>{person.name}</option>)}
            </select>
          </label>
          {loading ? (
            <p className="text-sm text-gray-500">Loading tickets...</p>
          ) : tickets.length === 0 ? (
            <p className="text-sm text-gray-500">No tickets found.</p>
          ) : (
            <div className="dd-ticket-list space-y-2 max-h-[70vh] overflow-y-auto">
              {tickets.map((ticket) => (
                <button
                  key={ticket._id}
                  type="button"
                  onClick={() => openTicket(ticket._id)}
                  aria-current={ticketId === ticket._id ? 'true' : undefined}
                  className={`dd-ticket-row w-full text-left rounded-lg border px-3 py-3 ${
                    selectedTicket?._id === ticket._id ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="dd-ticket-avatar" aria-hidden="true">{(ticket.userId?.businessName || ticket.userId?.name || 'Vendor').slice(0, 1).toUpperCase()}</span>
                    <div className="min-w-0 flex-1">
                      {ticket.ticketId && <span className="dd-ticket-reference">{ticket.ticketId}</span>}
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {ticket.userId?.businessName || ticket.userId?.name || 'Vendor'}
                      </p>
                      <p className="text-xs text-gray-500 truncate">{ticket.subject}{ticket.isUnread && <strong className="ml-2 text-blue-700">Unread</strong>}</p>
                      {ticket.lastMessage && <p className="truncate text-xs text-slate-600">{ticket.lastMessage}</p>}
                      <p className="text-[11px] text-gray-400 mt-1">
                        {dateLabel(ticket.updatedAt || ticket.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={String(ticket.status || '').toLowerCase()} />
                  </div>
                </button>
              ))}
            </div>
          )}
          <Paginator page={page} pages={pages} loading={loading} onPage={setPage} />
        </Card>

        <Card className={'dd-support-detail lg:col-span-3 p-4 sm:p-6 ' + (!ticketId ? 'hidden lg:block' : '')}>
          {ticketId && <button type="button" className="sa-action mb-3" onClick={() => openTicket(null)}>Back to tickets</button>}
          {!selectedTicket ? (
            <p className="text-sm text-gray-500">Select a ticket to view the conversation.</p>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">{selectedTicket.subject}</h2>
                  <p className="text-xs text-gray-500 mt-1">
                    {selectedTicket.ticketId} · {selectedTicket.userId?.name} · {selectedTicket.userId?.email}
                  </p>
                </div>
                <StatusBadge status={selectedTicket.status.toLowerCase()} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg bg-gray-50 p-3 text-sm">
                <p><span className="font-medium">Category:</span> {selectedTicket.category || 'GENERAL'}</p>
                <p><span className="font-medium">Priority:</span> {selectedTicket.priority || 'MEDIUM'}</p>
                <p><span className="font-medium">Assigned to:</span> {selectedTicket.assignedAdmin?.name || 'Unassigned'}</p>
                {assigneesLoading ? <p role="status">Loading assignees…</p> : assigneesError ? <p role="alert" className="text-red-700">{assigneesError}</p> : !assignees.length ? <p>No eligible assignees.</p> : (
                  <label className="flex items-center gap-2">
                    <span className="font-medium">Assign</span>
                    <select aria-label="Assign support ticket" disabled={assigning} value={selectedTicket.assignedAdmin?._id || ''} onChange={(e) => handleAssign(e.target.value)} className="border border-gray-300 rounded px-2 py-1">
                      <option value="" disabled>Select an assignee</option>
                      {selectedTicket.assignedAdmin && !assignees.some(assignee => assignee._id === selectedTicket.assignedAdmin._id) && (
                        <option value={selectedTicket.assignedAdmin._id} disabled>{selectedTicket.assignedAdmin.name}</option>
                      )}
                      {assignees.map(assignee => <option key={assignee._id} value={assignee._id}>{assignee.name} ({assignee.role})</option>)}
                    </select>
                  </label>
                )}
              </div>

              {selectedTicket.relatedOrder && <Link className="sa-action" to={'/admin/orders?orderId=' + encodeURIComponent(selectedTicket.relatedOrder?._id || selectedTicket.relatedOrder)}>View order</Link>}
              <form className="sa-ops-toolbar" onSubmit={handleStatusChange}>
                <label className="grid gap-1 text-sm">Update status<select className="rounded border p-2" value={nextStatus || selectedTicket.status}
                  onChange={(event) => setNextStatus(event.target.value)}>
                  {STATUS_OPTIONS.filter((option) => option.value !== 'all').map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select></label>
                <label className="grid gap-1 text-sm">Update priority<select className="rounded border p-2" value={nextPriority || selectedTicket.priority || 'MEDIUM'}
                  onChange={(event) => setNextPriority(event.target.value)}>
                  {PRIORITY_OPTIONS.filter((option) => option.value !== 'all').map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select></label>
                {['RESOLVED', 'CLOSED'].includes(nextStatus) && <label className="grid w-full gap-1 text-sm">Resolution note
                  <textarea className="rounded border p-2" required maxLength={1000} value={resolutionNote} onChange={(event) => setResolutionNote(event.target.value)} />
                </label>}
                <button type="submit" disabled={sending || (!nextStatus && !nextPriority)} className="sa-action">Save ticket update</button>
              </form>
              {selectedTicket.resolutionNote && <p className="break-words text-sm">{selectedTicket.resolutionNote}</p>}
              <div aria-label="Conversation" className="dd-support-scroll space-y-3 max-h-96 overflow-y-auto border border-gray-100 rounded-lg p-3 bg-gray-50">
                {(selectedTicket.messages?.length
                  ? selectedTicket.messages
                  : [{ message: selectedTicket.message, senderRole: 'VENDOR', createdAt: selectedTicket.createdAt }]
                ).map((entry, index) => {
                  const isStaff = ['ADMIN', 'SUPER_ADMIN'].includes(entry.senderRole);
                  return (
                    <div
                      key={entry._id || index}
                      className={`dd-support-message rounded-xl px-3 py-2 text-sm max-w-[85%] ${
                        isStaff ? 'ml-auto bg-blue-600 text-white' : 'mr-auto bg-white border border-gray-200'
                      }`}
                    >
                      <p className="text-[10px] mb-1 opacity-80">{entry.sender?.name || entry.senderRole}</p>
                      <p className="whitespace-pre-wrap">{entry.message}</p>
                      <p className="text-[10px] mt-1 opacity-70">
                        {entry.createdAt ? new Date(entry.createdAt).toLocaleString('en-IN') : ''}
                      </p>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleReply} className="dd-support-composer space-y-3">
                <label htmlFor="admin-support-reply">Reply to customer</label>
                <textarea id="admin-support-reply"
                  value={reply}
                  onChange={(e) => { setReply(e.target.value); messageKey.current = null; }}
                  disabled={['CLOSED', 'RESOLVED'].includes(selectedTicket.status)} maxLength={5000}
                  rows={3}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
                  placeholder="Type your reply..."
                />
                <button
                  type="submit"
                  disabled={sending || !reply.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 min-h-[44px]"
                >
                  <FiSend aria-hidden="true" /> {sending ? 'Sending...' : 'Reply'}
                </button>
              </form>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AdminSupport;
