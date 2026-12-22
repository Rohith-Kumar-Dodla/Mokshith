import { useState } from 'react';
import api from '../../services/api';
import { getUserFacingErrorMessage } from '../../utils/apiResponse';

export default function PaymentProofDownload({ orderId, className, cod = false }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function download() {
    setBusy(true);
    setError('');
    try {
      const id = encodeURIComponent(orderId);
      const endpoint = cod ? `/orders/${id}/cod-proof` : `/payments/bank-transfer/order/${id}/file`;
      const response = await api.get(endpoint, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      const extension = { 'application/pdf': '.pdf', 'image/png': '.png', 'image/jpeg': '.jpg' }[response.data.type] || '';
      link.download = `payment-proof${extension}`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (failure) {
      setError(getUserFacingErrorMessage(failure, 'Unable to download the proof.'));
    } finally {
      setBusy(false);
    }
  }

  if (!orderId) return null;
  return <><button type="button" className={className} onClick={download} disabled={busy}>{busy ? 'Downloading…' : 'Download uploaded proof'}</button>{error && <p role="alert">{error}</p>}</>;
}
