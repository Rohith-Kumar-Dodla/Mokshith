import { useCallback, useEffect, useRef, useState } from 'react';
import paymentService from '../../services/paymentService';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';
import PaymentProofDownload from '../common/PaymentProofDownload';

export default function BankProofReview({ onDecision }) {
  const [proofs, setProofs] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const decisionInFlight = useRef(false);

  const load = useCallback(async () => {
    setProofs(null);
    setError('');
    try {
      const response = await paymentService.getPendingBankTransfers();
      setProofs(response?.data ?? response ?? []);
    } catch (error) {
      setError(getUserFacingErrorMessage(error, 'Could not load bank transfer proofs'));
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function decide(event, proofId) {
    event.preventDefault();
    if (decisionInFlight.current) return;
    const fields = new FormData(event.currentTarget);
    const action = event.nativeEvent.submitter?.value || 'approve';
    const reason = String(fields.get('reason') || '').trim();
    const verifiedAmount = Number(fields.get('verifiedAmount'));
    if (action === 'reject' && reason.length < 3) return setError('Enter a rejection reason of at least three characters.');
    if (action === 'approve' && !(verifiedAmount > 0)) return setError('Enter the amount confirmed in the bank statement.');

    decisionInFlight.current = true;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (action === 'reject') await paymentService.rejectBankTransfer(proofId, reason);
      else await paymentService.approveBankTransfer(proofId, verifiedAmount);
      setMessage(action === 'reject' ? 'Bank proof rejected.' : 'Bank transfer approved.');
      await Promise.all([load(), onDecision()]);
    } catch (error) {
      setError(getUserFacingErrorMessage(error, 'Could not record the bank proof decision'));
    } finally {
      decisionInFlight.current = false;
      setBusy(false);
    }
  }

  return <section className="space-y-3 rounded-xl border bg-white p-4">
    <h2 className="font-semibold">Bank transfers awaiting review</h2>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {message && <p role="status" className="text-sm">{message}</p>}
    {proofs === null && !error && <p className="text-sm">Loading bank proofs…</p>}
    {proofs?.length === 0 && <p className="text-sm">No pending bank proofs.</p>}
    {proofs?.filter(proof => proof.orderId?._id).map(proof => <form key={proof._id} onSubmit={event => decide(event, proof._id)} className="space-y-2 border-t pt-3 text-sm">
      <p>Order {String(proof.orderId._id).slice(-8)} · Payable ₹{proof.orderId.totalAmount} · Reported {proof.submittedAmount == null ? 'unavailable' : `₹${proof.submittedAmount}`} · UTR {proof.utrNumber}</p>
      <PaymentProofDownload orderId={proof.orderId._id} className="min-h-[44px] text-blue-600" />
      <div className="flex flex-wrap gap-2">
        <input className="rounded border px-2" aria-label="Amount confirmed in bank statement" name="verifiedAmount" type="number" min="0.01" step="0.01" placeholder="Verified amount (₹)" />
        <button className="min-h-[44px] rounded border px-3" type="submit" value="approve" disabled={busy}>Approve</button>
        <input className="rounded border px-2" aria-label="Rejection reason" name="reason" maxLength={500} placeholder="Rejection reason" />
        <button className="min-h-[44px] rounded border px-3" type="submit" value="reject" formNoValidate disabled={busy}>Reject</button>
      </div>
    </form>)}
  </section>;
}
