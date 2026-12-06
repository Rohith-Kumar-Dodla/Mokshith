import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../components/vendor/PageHeader';
import StatusBadge from '../../components/vendor/StatusBadge';
import invoiceService from '../../services/invoiceService';
import orderService from '../../services/orderService';
import { getUserFacingErrorMessage, unwrapApiData } from '../../utils/apiResponse';
import { invoicePaymentStatus } from '../../utils/invoiceDisplay';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const amount = value => value == null ? 'Unavailable' : rupees.format(value);

export default function InvoiceDetails() {
  const { orderId } = useParams();
  return <InvoiceForOrder key={orderId} orderId={orderId} />;
}

function InvoiceForOrder({ orderId }) {
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pdf, setPdf] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');

  useEffect(() => {
    let active = true;
    invoiceService.getInvoiceByOrderId(orderId)
      .then(payload => { if (active) setInvoice(unwrapApiData(payload)); })
      .catch(err => { if (active) setError(getUserFacingErrorMessage(err, 'Unable to load invoice')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [orderId]);

  useEffect(() => {
    if (!pdf) return;
    const url = URL.createObjectURL(pdf);
    setPdfUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [pdf]);

  async function loadPdf() {
    setPdfError('');
    setPdfLoading(true);
    try {
      const response = await orderService.downloadInvoice(orderId);
      setPdf(new Blob([response.data], { type: 'application/pdf' }));
    } catch (err) {
      setPdfError(getUserFacingErrorMessage(err, 'Unable to load the invoice PDF'));
    } finally {
      setPdfLoading(false);
    }
  }

  return <div className="space-y-4">
    <Link to="/vendor/invoices" className="inline-flex min-h-[44px] items-center text-blue-700">Back to invoices</Link>
    <PageHeader title={invoice?.invoiceNumber ? `Invoice ${invoice.invoiceNumber}` : 'Invoice details'} />
    {loading && <p role="status">Loading invoice…</p>}
    {!loading && !invoice && <p role="alert" className="text-red-700">{error || 'Invoice not found.'}</p>}
    {invoice && (
      <section className="space-y-4 rounded-lg border bg-white p-4 sm:p-6">
        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div><dt className="text-gray-600">Order</dt><dd className="break-all"><Link to={`/vendor/orders/${orderId}`} className="text-blue-700">{orderId}</Link></dd></div>
          <div><dt className="text-gray-600">Invoice date</dt><dd>{invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString('en-IN') : 'Unavailable'}</dd></div>
          <div><dt className="text-gray-600">Payment status</dt><dd><StatusBadge status={invoicePaymentStatus(invoice)} /></dd></div>
          <div><dt className="text-gray-600">Subtotal</dt><dd>{amount(invoice.amount)}</dd></div>
          <div><dt className="text-gray-600">GST{invoice.gst != null ? ` (${invoice.gst}%)` : ''}</dt><dd>{amount(invoice.taxAmount)}</dd></div>
          <div><dt className="text-gray-600">Total</dt><dd className="font-semibold">{amount(invoice.totalAmount)}</dd></div>
        </dl>
        {pdfError && <p role="alert" className="text-red-700">{pdfError}</p>}
        <div className="flex flex-wrap gap-3">
          {pdfUrl ? <>
            <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="rounded border px-4 py-3 text-blue-700">Preview PDF</a>
            <a href={pdfUrl} download={`invoice-${invoice.invoiceNumber || orderId}.pdf`} className="rounded bg-blue-600 px-4 py-3 text-white">Download PDF</a>
          </> : <button type="button" disabled={pdfLoading} onClick={loadPdf} className="rounded bg-blue-600 px-4 py-3 text-white">{pdfLoading ? 'Loading PDF…' : 'Get invoice PDF'}</button>}
        </div>
      </section>
    )}
  </div>;
}
