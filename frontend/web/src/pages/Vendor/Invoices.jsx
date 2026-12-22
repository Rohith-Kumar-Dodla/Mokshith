import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiDownload, FiFileText } from 'react-icons/fi';
import invoiceService from '../../services/invoiceService';
import orderService from '../../services/orderService';
import { getUserFacingErrorMessage, unwrapApiData } from '../../utils/apiResponse';
import { invoicePaymentStatus, invoiceStatusLabel } from '../../utils/invoiceDisplay';
import { orderMoney, purchaseDate } from '../../utils/postPurchase';

const statuses = [['all', 'All invoices'], ['paid', 'Paid'], ['pending', 'Pending'], ['failed', 'Failed'], ['refunded', 'Refunded']];

export default function Invoices({ embedded = false }) {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [downloading, setDownloading] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const result = unwrapApiData(await invoiceService.getInvoices());
      setInvoices(Array.isArray(result) ? result : []);
    } catch (failure) {
      setLoadError(getUserFacingErrorMessage(failure, 'Unable to load invoices.'));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function download(orderId, reference) {
    if (downloading) return;
    setDownloading(reference);
    setDownloadError('');
    try {
      const { data } = await orderService.downloadInvoice(orderId);
      const url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'invoice-' + reference + '.pdf';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (failure) {
      setDownloadError(getUserFacingErrorMessage(failure, 'Unable to download this invoice.'));
    } finally {
      setDownloading('');
    }
  }

  const term = search.trim().toLowerCase();
  const visible = invoices.filter(invoice => (status === 'all' || status === invoicePaymentStatus(invoice))
    && (!term || [invoice.invoiceNumber, invoice.orderId?.orderNumber, invoice.orderId?._id ?? invoice.orderId]
      .some(value => value && String(value).toLowerCase().includes(term))));

  return <div className="vc-purchase vc-post">
    {!embedded && <header className="vc-heading vc-post-head">
      <Link className="vc-link" to="/vendor/orders"><FiArrowLeft aria-hidden="true" /> My orders</Link>
      <h1>Invoices &amp; billing</h1><p>Find and download invoices for your purchases.</p>
    </header>}
    <div className="vc-panel vc-post-tools">
      <input type="search" className="vc-input" aria-label="Search invoices" placeholder="Invoice number or order reference" value={search} onChange={event => setSearch(event.target.value)} />
      <div className="vc-post-actions" role="group" aria-label="Invoice payment status">{statuses.map(([key, label]) =>
        <button type="button" className="vc-outline" key={key} aria-pressed={status === key} onClick={() => setStatus(key)}>{label}</button>)}</div>
    </div>
    {downloadError && <p className="vc-cart-alert" role="alert">{downloadError}</p>}
    {loading ? <div className="vc-skeleton" aria-label="Loading invoices" aria-busy="true" />
      : loadError ? <section className="vc-panel vc-status"><p role="alert">{loadError}</p><button className="vc-outline" onClick={load}>Try again</button></section>
      : visible.length ? <div className="vc-post-grid">{visible.map(invoice => {
        const id = invoice.orderId?._id ?? invoice.orderId?.id ?? (typeof invoice.orderId === 'string' ? invoice.orderId : null);
        const reference = invoice.invoiceNumber || invoice._id;
        return <article className="vc-panel vc-purchase-card" key={reference}>
          <div className="vc-post-row"><div><p>{purchaseDate(invoice.createdAt)}</p><h2>{reference}</h2></div><span className="vc-purchase-tag">{invoiceStatusLabel(invoice)}</span></div>
          <div className="vc-post-row">{id && <Link className="vc-link" to={'/vendor/orders/' + id}>{invoice.orderId?.orderNumber || id}</Link>}
            <strong>{orderMoney(invoice.totalAmount ?? invoice.amount)}</strong></div>
          {invoice.taxAmount != null && <p>Taxable value {orderMoney(invoice.amount)} · GST {orderMoney(invoice.taxAmount)}</p>}
          {id && <div className="vc-post-actions"><Link className="vc-outline" to={'/vendor/invoices/' + id}>View invoice</Link>
            <button type="button" className="vc-link" disabled={Boolean(downloading)} onClick={() => download(id, reference)}><FiDownload aria-hidden="true" /> {downloading === reference ? 'Downloading…' : 'Download PDF'}</button></div>}
        </article>;
      })}</div> : <section className="vc-panel vc-status"><FiFileText size={28} aria-hidden="true" /><h2>No matching invoices</h2>
        {(search || status !== 'all') && <button className="vc-link" onClick={() => { setSearch(''); setStatus('all'); }}>Clear filters</button>}</section>}
  </div>;
}
