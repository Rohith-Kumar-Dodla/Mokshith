import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiMail, FiMessageCircle, FiPhone } from 'react-icons/fi';
import AccountSections from '../../components/vendor/AccountSections';
import supportService from '../../services/supportService';
import { useRealtimeRefresh } from '../../hooks/useOrderStatusSync';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import { purchaseDate, purchaseLabel } from '../../utils/postPurchase';
import { Paginator } from '../../components/superadmin/OperationsView';

const topics = {
  closure: 'Account closure request',
  contact: 'Registered contact change',
  documents: 'Business document enquiry',
};
const events = ['support:created', 'support:updated', 'support:message'];

export default function Support() {
  const [params, setParams] = useSearchParams();
  const ticketId = params.get('ticketId');
  const topic = topics[params.get('topic')];
  const reference = params.get('reference')?.trim().slice(0, 100);
  const [data, setData] = useState({ loading: true, tickets: [], contact: {} });
  const [record, setRecord] = useState(null);
  const [page, setPage] = useState(1);
  const currentList = useRef(0);
  const [ticketError, setTicketError] = useState('');
  const currentTicket = useRef(0);
  const refresh = useCallback(async () => {
    const request = ++currentList.current;
    setData(current => ({ ...current, loading: true, error: '' }));
    try {
      const payload = await supportService.getMyTickets({ page, limit: 10 });
      if (request !== currentList.current) return;
      if (page > (payload?.pagination?.pages || 1)) return setPage(payload.pagination.pages);
      setData(current => ({ ...current, loading: false, tickets: Array.isArray(payload) ? payload : payload?.tickets || [],
        pagination: payload?.pagination }));
    } catch (error) {
      if (request === currentList.current) setData(current => ({ ...current, loading: false,
        error: getUserFacingErrorMessage(error, 'Unable to load your support cases.') }));
    }
  }, [page]);
  const loadTicket = useCallback(async () => {
    if (!ticketId) return;
    const attempt = ++currentTicket.current;
    setTicketError('');
    try {
      const result = await supportService.getTicketById(ticketId);
      if (attempt === currentTicket.current) setRecord(result);
    } catch (failure) {
      if (attempt === currentTicket.current) setTicketError(getUserFacingErrorMessage(failure, 'Unable to open this case.'));
    }
  }, [ticketId]);
  useEffect(() => { refresh(); return () => { currentList.current += 1; }; }, [refresh]);
  useEffect(() => {
    let active = true;
    supportService.getContactInfo().then(contact => {
      if (active) setData(current => ({ ...current, contact: contact || {} }));
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  useEffect(() => { loadTicket(); return () => { currentTicket.current += 1; }; }, [loadTicket]);
  useRealtimeRefresh(events, () => { refresh(); loadTicket(); });

  const select = id => setParams({ ticketId: id });
  const newCase = params.get('new') === '1' || Boolean(topic || reference);
  const selected = ticketId && record?._id === ticketId ? record : null;
  const phone = data.contact.supportPhone?.replace(/[^+0-9]/g, '');

  return <div className="vc-purchase vc-post">
    <header className="vc-heading vc-post-head"><h1>Support</h1><p>Get help with a purchase or your DailyDropp account.</p></header>
    <AccountSections />
    {ticketId ? !selected ? <section className="vc-panel vc-post-section">
      {ticketError ? <><p role="alert">{ticketError}</p><button className="vc-outline" onClick={loadTicket}>Try again</button></> : <p role="status">Loading conversation…</p>}
      <Link className="vc-link" to="/vendor/support">All support cases</Link>
    </section> : <Conversation key={ticketId} ticket={selected} onReply={value => { setRecord(value); refresh(); }} />
      : newCase ? <Conversation key={topic || reference || 'new'} subject={topic || (reference ? 'Help with order ' + reference : '')}
        onCreate={value => { setRecord(value); select(value._id); refresh(); }} />
      : <div className="vc-purchase-layout">
        <section className="vc-panel vc-post-section">
          <div className="vc-post-row"><h2>Your support cases</h2><Link className="vc-button" to="?new=1"><FiMessageCircle aria-hidden="true" /> New support case</Link></div>
          {data.loading ? <p role="status">Loading support cases…</p> : data.error ? <p role="alert">{data.error} <button type="button" className="vc-link" onClick={refresh}>Try again</button></p>
            : !data.tickets.length ? <p>No support cases yet.</p>
            : <ul className="vc-post-lines">{data.tickets.map(ticket => <li key={ticket._id}>
              <div><strong>{ticket.subject}</strong><p>{[ticket.ticketId, purchaseDate(ticket.updatedAt)].filter(Boolean).join(' · ')}</p></div>
              <span className="vc-purchase-tag">{purchaseLabel(ticket.status)}</span>
              <Link className="vc-link" to={'?ticketId=' + ticket._id} aria-label={'Open ' + ticket.subject}>Open case <FiArrowRight aria-hidden="true" /></Link>
            </li>)}</ul>}
          <Paginator page={page} pages={data.pagination?.pages || 1} total={data.pagination?.total} loading={data.loading} onPage={setPage} />
        </section>
        <aside className="vc-panel vc-post-section">
          <h2>Contact support</h2>
          {phone && <a href={'tel:' + phone} className="vc-link"><FiPhone aria-hidden="true" /> Call {data.contact.supportPhone}</a>}
          {data.contact.supportEmail && <a href={'mailto:' + data.contact.supportEmail} className="vc-link"><FiMail aria-hidden="true" /> Email support</a>}
          {!phone && !data.contact.supportEmail && <p>Open a support case to reach the team.</p>}
        </aside>
      </div>}
  </div>;
}

function Conversation({ ticket, subject: initialSubject = '', onCreate, onReply }) {
  const [subject, setSubject] = useState(initialSubject);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  const replyKey = useRef(null);
  const closed = ['CLOSED', 'RESOLVED'].includes(ticket?.status);
  const history = ticket?.messages?.length ? ticket.messages : ticket?.message ? [{ message: ticket.message, senderRole: 'VENDOR', createdAt: ticket.createdAt }] : [];

  async function send(event) {
    event.preventDefault();
    const text = message.trim();
    if (!text || inFlight.current) return;
    inFlight.current = true;
    setSending(true); setError('');
    try {
      if (ticket) {
        replyKey.current ??= globalThis.crypto.randomUUID();
        onReply(await supportService.replyToTicket(ticket._id, { message: text, messageKey: replyKey.current }));
      } else {
        onCreate(await supportService.createTicket({ subject: subject.trim(), message: text }));
      }
      replyKey.current = null;
      setMessage('');
    } catch (failure) { setError(getUserFacingErrorMessage(failure, 'The message could not be sent. Try again.')); }
    finally { inFlight.current = false; setSending(false); }
  }

  return <section className="vc-panel vc-post-section">
    <Link className="vc-link" to="/vendor/support"><FiArrowLeft aria-hidden="true" /> All support cases</Link>
    <div className="vc-post-row"><h2>{ticket?.subject || 'New support case'}</h2>{ticket && <span className="vc-purchase-tag">{purchaseLabel(ticket.status)}</span>}</div>
    {ticket?.ticketId && <p>Case reference {ticket.ticketId}</p>}
    {!!history.length && <ol className="vc-account-inbox" aria-label="Conversation history" aria-live="polite">
      {history.map((entry, index) => <li key={entry._id || index} data-unread={['VENDOR', 'B2B_CUSTOMER', 'B2C_CUSTOMER'].includes(entry.senderRole)}>
        <div className="vc-post-row"><strong>{['ADMIN', 'SUPER_ADMIN'].includes(entry.senderRole) ? 'DailyDropp support' : 'You'}</strong>
          <time dateTime={entry.createdAt}>{purchaseDate(entry.createdAt)}</time></div>
        <p className="whitespace-pre-wrap">{entry.message}</p>
      </li>)}
    </ol>}
    {closed ? <p>This conversation is closed. Open a new support case if you still need help.</p> : <form className="vc-post-form" onSubmit={send}>
      {!ticket && <label>Subject <input className="vc-input" maxLength={200} value={subject} onChange={event => setSubject(event.target.value)} /></label>}
      <label>{ticket ? 'Reply' : 'Message'}
        <textarea className="vc-input" rows={4} required maxLength={5000} value={message} onChange={event => { setMessage(event.target.value); replyKey.current = null; }} />
      </label>
      {error && <p className="vc-cart-alert" role="alert">{error}</p>}
      <div><button className="vc-button" type="submit" disabled={sending || !message.trim()}>{sending ? 'Sending…' : ticket ? 'Send reply' : 'Submit support case'}</button></div>
    </form>}
  </section>;
}
