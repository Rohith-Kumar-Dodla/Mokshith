import { useCallback, useEffect, useRef, useState } from 'react';
import paymentService from '../../services/paymentService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import PaymentProofDownload from '../common/PaymentProofDownload';
import Modal from './Modal';
import { RecordDetails } from './ManagementView';
import { dateLabel, inr, reference } from './OperationsView';

export default function BankProofReview({ onDecision, onCount }) {
  const [proofs, setProofs] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const decisionInFlight = useRef(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const response = await paymentService.getPendingBankTransfers();
      const rows = response?.data ?? response;
      setProofs(Array.isArray(rows) ? rows : []);
      onCount?.(Array.isArray(rows) ? rows.length : null);
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Could not load bank transfer proofs.'));
      onCount?.(null);
    }
  }, [onCount]);

  useEffect(() => { load(); }, [load]);

  async function decide(event) {
    event.preventDefault();
    if (decisionInFlight.current) return;
    const fields = new FormData(event.currentTarget);
    const action = event.nativeEvent.submitter?.value;
    const reason = String(fields.get('reason') || '').trim();
    const verifiedAmount = Number(fields.get('verifiedAmount'));
    if (action === 'reject' && reason.length < 3) {
      setError('Enter a rejection reason of at least three characters.');
      return;
    }
    if (action === 'approve' && !(verifiedAmount > 0)) {
      setError('Enter the amount confirmed in the bank statement.');
      return;
    }
    if (!action || !window.confirm(action === 'approve' ? `Approve this transfer for ${inr(verifiedAmount)}?` : 'Reject this bank-transfer proof?')) return;
    decisionInFlight.current = true;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (action === 'reject') await paymentService.rejectBankTransfer(selected._id, reason);
      else await paymentService.approveBankTransfer(selected._id, verifiedAmount);
      setMessage(action === 'reject' ? 'Bank proof rejected.' : 'Bank transfer approved.');
      setSelected(null);
      await Promise.all([load(), onDecision()]);
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Could not record the bank proof decision.'));
    } finally {
      decisionInFlight.current = false;
      setBusy(false);
    }
  }

  return <section className="sa-panel sa-panel-pad">
    <div className="sa-section-heading"><h2>Bank transfers awaiting verification</h2>
      <button className="sa-action" onClick={load} type="button">Refresh proofs</button>
    </div>
    {!selected && error && <p role="alert" className="sa-error">{error}</p>}
    {message && <p role="status" className="sa-success">{message}</p>}
    {proofs === null && !error && <p className="sa-ops-muted">Loading bank proofs…</p>}
    {proofs?.length === 0 && <p className="sa-ops-muted">No pending bank proofs.</p>}
    {!!proofs?.length && <ul className="sa-attention">{proofs.filter((proof) => proof.orderId?._id).map((proof) =>
      <li className="flex flex-wrap items-center justify-between gap-3 py-2 text-sm" key={proof._id}>
        <span>{proof.userId?.companyName || proof.userId?.name || 'Customer'} · Order {reference(proof.orderId.orderNumber, proof.orderId._id)} · {inr(proof.orderId.totalAmount)}</span>
        <button type="button" className="sa-action" onClick={() => { setError(''); setSelected(proof); }}>Review proof</button>
      </li>)}</ul>}
    <Modal variant="management" title="Review bank transfer" isOpen={Boolean(selected)} onClose={() => { if (!busy) setSelected(null); }}>
      {selected && <form className="sa-form" onSubmit={decide}>
        {error && <p role="alert" className="sa-error">{error}</p>}
        <RecordDetails fields={[
          ['Customer', selected.userId?.name], ['Order ID', selected.orderId?._id],
          ['Expected amount', inr(selected.orderId?.totalAmount)], ['Submitted amount', inr(selected.submittedAmount)],
          ['UTR', selected.utrNumber], ['Submitted', dateLabel(selected.createdAt)],
        ]} />
        <div><PaymentProofDownload orderId={selected.orderId?._id} className="sa-action" /></div>
        <label>Amount confirmed in bank statement<input name="verifiedAmount" type="number" min=".01" step=".01" /></label>
        <label>Rejection reason<textarea name="reason" maxLength={500} rows={2} /></label>
        <div className="sa-form-footer">
          <button type="submit" className="sa-action" value="reject" disabled={busy} data-danger="true" formNoValidate>Reject proof</button>
          <button type="submit" className="sa-button" value="approve" disabled={busy}>Approve transfer</button>
        </div>
      </form>}
    </Modal>
  </section>;
}
