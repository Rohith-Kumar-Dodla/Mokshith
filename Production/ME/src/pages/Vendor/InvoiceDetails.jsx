import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import invoiceService from '../../services/invoiceService';
import orderService from '../../services/orderService';
import { getUserFacingErrorMessage, unwrapApiData } from '../../utils/apiResponse';
import { invoiceStatusLabel } from '../../utils/invoiceDisplay';
import { purchaseDate } from '../../utils/postPurchase';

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

  return <div className="vc-purchase vc-post">
    <header className="vc-heading vc-post-head">
      <Link to="/vendor/invoices" className="vc-link">Back to invoices</Link>
      <h1>{invoice?.invoiceNumber ? `Invoice ${invoice.invoiceNumber}` : 'Invoice details'}</h1>
    </header>
    {loading && <p role="status">Loading invoice…</p>}
    {!loading && !invoice && <p role="alert" className="text-red-700">{error || 'Invoice not found.'}</p>}
    {invoice && (
      <section className="vc-panel vc-post-section">
        <dl className="vc-cart-totals">
          <div><dt>Order</dt><dd><Link to={`/vendor/orders/${orderId}`} className="vc-link">{invoice.orderNumber || orderId}</Link></dd></div>
          <div><dt>Invoice date</dt><dd>{purchaseDate(invoice.createdAt) || 'Unavailable'}</dd></div>
          <div><dt>Payment status</dt><dd><span className="vc-purchase-tag">{invoiceStatusLabel(invoice)}</span></dd></div>
          <div><dt>Subtotal</dt><dd>{amount(invoice.amount)}</dd></div>
          <div><dt>GST{invoice.gst != null ? ` (${invoice.gst}%)` : ''}</dt><dd>{amount(invoice.taxAmount)}</dd></div>
          <div className="vc-cart-payable"><dt>Total</dt><dd>{amount(invoice.totalAmount)}</dd></div>
        </dl>
        {pdfError && <p role="alert" className="text-red-700">{pdfError}</p>}
        <div className="vc-post-actions">
          {pdfUrl ? <>
            <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="vc-outline">Preview PDF</a>
            <a href={pdfUrl} download={`invoice-${invoice.invoiceNumber || orderId}.pdf`} className="vc-button">Download PDF</a>
          </> : <button type="button" disabled={pdfLoading} onClick={loadPdf} className="vc-button">{pdfLoading ? 'Loading PDF…' : 'Get invoice PDF'}</button>}
        </div>
      </section>
    )}
  </div>;
}
