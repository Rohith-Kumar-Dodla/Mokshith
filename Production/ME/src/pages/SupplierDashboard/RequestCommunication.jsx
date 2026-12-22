import { useRef, useState } from 'react';
import { FiMail, FiMessageCircle } from 'react-icons/fi';
import Modal from '../../components/superadmin/Modal';
import supplierAllocationService from '../../services/supplierAllocationService';
import supplierOrderService from '../../services/supplierOrderService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

export function customerOrderReference(request) {
  return request.order?.orderNumber || request.order?._id || request.customerOrderId?._id || request.customerOrderId;
}

export default function RequestCommunication({ request, onClose, onChange }) {
  const [whatsapp, setWhatsApp] = useState('');
  const [email, setEmail] = useState('');
  const [opened, setOpened] = useState('');
  const [sent, setSent] = useState(request.status === 'SENT');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const id = request._id;

  async function update(action, fallback) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      await action();
      onChange();
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, fallback));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  const prepareWhatsApp = () => update(async () => {
    const result = await supplierAllocationService.sendWhatsApp(id, { draftOnly: true });
    const url = new URL(result.whatsappUrl);
    if (url.origin !== 'https://wa.me' || !/^\/\d+$/.test(url.pathname)) throw new Error('Invalid WhatsApp destination.');
    setWhatsApp(url.href);
    setMessage('WhatsApp draft prepared.');
  }, 'Unable to prepare the WhatsApp draft.');

  const prepareEmail = () => update(async () => {
    const result = await supplierAllocationService.composeEmail(id);
    const url = new URL(result.emailUrl);
    if (url.protocol !== 'mailto:') throw new Error('Invalid email destination.');
    setEmail(url.href);
    setMessage('Email draft prepared.');
  }, 'Unable to prepare the email draft.');

  async function openWhatsApp() {
    setOpened('WHATSAPP');
    setMessage('WhatsApp link opened. Review and send the draft in WhatsApp.');
    setError('');
    try {
      await supplierAllocationService.markWhatsAppOpened(id);
      onChange();
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to record that the WhatsApp link was opened.'));
    }
  }

  return <Modal variant="management" title="Send Order Request" isOpen onClose={() => { if (!pending.current) onClose(); }}>
    <div className="space-y-4">
      <div>
        <p className="font-semibold">{request.supplier?.supplierName || 'Supplier'}</p>
        <p className="text-sm text-slate-600">{request.supplierOrderNumber}</p>
      </div>
      <div className="rounded-lg border border-slate-200 p-4">
        <h3 className="flex items-center gap-2 font-semibold"><FiMessageCircle aria-hidden="true" /> WhatsApp</h3>
        <p className="my-2 text-sm text-slate-600">{request.supplier?.phone || 'No registered phone number'}</p>
        {whatsapp ? <a href={whatsapp} target="_blank" rel="noreferrer" className="sa-button" onClick={openWhatsApp}>Open WhatsApp draft</a>
          : <button type="button" className="sa-action" disabled={busy || !request.supplier?.phone} onClick={prepareWhatsApp}>
            {busy ? 'Preparing…' : 'Prepare WhatsApp draft'}
          </button>}
      </div>
      <div className="rounded-lg border border-slate-200 p-4">
        <h3 className="flex items-center gap-2 font-semibold"><FiMail aria-hidden="true" /> Email</h3>
        <p className="my-2 break-all text-sm text-slate-600">{request.supplier?.email || 'No registered email address'}</p>
        {email ? <a href={email} className="sa-action" onClick={() => {
          setOpened('EMAIL');
          setMessage('Send the draft from your email app.');
        }}>Compose email</a> : <button type="button" className="sa-action" disabled={busy || !request.supplier?.email}
          onClick={prepareEmail}>Prepare email draft</button>}
      </div>
      {opened && !sent && <button type="button" className="sa-button" disabled={busy} onClick={() => update(async () => {
        await supplierOrderService.transition(id, 'SENT', 'Staff confirmed sending the message.', opened);
        setSent(true);
        setMessage('Supplier request marked as sent.');
      }, 'Unable to confirm that the supplier request was sent.')}>Confirm I sent this request</button>}
      {message && <p role="status" className="text-sm text-slate-700">{message}</p>}
      {error && <p role="alert" className="sa-error">{error}</p>}
    </div>
  </Modal>;
}
