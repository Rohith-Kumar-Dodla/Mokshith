import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PaymentProofDownload from '../../components/common/PaymentProofDownload';
import BankProofReview from '../../components/superadmin/BankProofReview';
import Modal from '../../components/superadmin/Modal';
import { RecordDetails, readable } from '../../components/superadmin/ManagementView';
import { dateLabel, FilterSelect, idOf, inr, OperationsHeading, OperationsTable, OpsStatus, Paginator, reference, Summary, useOperationsResource } from '../../components/superadmin/OperationsView';
import orderService from '../../services/orderService';
import superAdminService from '../../services/superAdminService';
import useDebouncedValue from '../../hooks/useDebouncedValue';

const paymentMethods = ['ONLINE', 'UPI', 'CARD', 'NETBANKING', 'WALLET', 'COD', 'CREDIT', 'HYBRID', 'BANK_TRANSFER'];
const supplierStatuses = ['PENDING', 'ASSIGNED', 'SENT', 'ACKNOWLEDGED', 'CONFIRMED', 'PROCESSING', 'READY', 'COLLECTED', 'RECEIVED_AT_WAREHOUSE', 'REJECTED', 'CANCELLED'];
const emptyFilters = { method: '', status: '', search: '', supplier: '', order: '' };
const person = (user) => user?.businessName || user?.companyName || user?.name || '—';
const customerRef = (row) => reference(row.order?.orderNumber, idOf(row.order));
const received = (item, row) => row.status === 'RECEIVED_AT_WAREHOUSE' ? item.quantity : item.receivedQuantity || 0;
const receivingLabel = (row) => row.status === 'RECEIVED_AT_WAREHOUSE' ? 'Fully received'
  : row.items?.some((item) => item.receivedQuantity > 0) ? 'Partially received'
  : ['CANCELLED', 'REJECTED'].includes(row.status) ? readable(row.status) : 'Awaiting products';

export default function Payments() {
  const [params, setParams] = useSearchParams();
  const type = (params.get('tab') || params.get('type')) === 'supplier' ? 'supplier' : 'customer';
  const supplierTab = type === 'supplier';
  const [date, setDate] = useState(params.get('startDate') || '');
  const [endDate, setEndDate] = useState(params.get('endDate') || '');
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [proofCount, setProofCount] = useState(null);
  const [invoiceError, setInvoiceError] = useState('');
  const search = useDebouncedValue(filters.search, 250);
  const order = useDebouncedValue(filters.order, 250);
  const supplier = useDebouncedValue(filters.supplier, 250);
  const validId = (value) => !value || /^[a-f\d]{24}$/i.test(value);
  const invalid = supplierTab && (!validId(order) || !validId(supplier));
  const invalidDates = Boolean(date && endDate && endDate < date);
  const { method, status } = filters;
  const load = useCallback(async () => {
    if (invalid || invalidDates) return null;
    const response = await superAdminService.getTransactions({
      type, scope: date || endDate ? undefined : 'all', startDate: date || endDate || undefined, endDate: endDate || date || undefined, page, limit: 10, status: status || undefined,
      ...(type === 'supplier' ? { supplier: supplier || undefined, order: order || undefined, includeSupplierReceiving: true }
        : { method: method || undefined, customer: search || undefined, includeCodCollections: true, combineCodCollections: true }),
    });
    return response?.data ?? response;
  }, [type, date, endDate, page, status, method, search, supplier, order, invalid, invalidDates]);
  const resource = useOperationsResource(load, 'Unable to load transactions.');
  const stats = resource.data?.summary || {};

  function changeTab(tab) {
    const next = new URLSearchParams(params);
    next.set('tab', tab);
    if (next.has('type')) next.set('type', tab);
    setParams(next);
    setFilters(emptyFilters); setPage(1); setSelected(null);
  }

  function update(key, value) {
    setPage(1);
    setFilters((current) => ({ ...current, [key]: value }));
  }

  async function downloadInvoice() {
    setInvoiceError('');
    try {
      const response = await orderService.downloadInvoice(idOf(selected.order));
      const url = URL.createObjectURL(response.data);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `invoice-${idOf(selected.order)}.pdf`;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setInvoiceError('Unable to download this invoice.');
    }
  }

  const common = [
    { key: 'order', label: 'Customer Order', render: (_, row) => customerRef(row) },
  ];
  const actions = { key: 'actions', label: 'Actions', render: (_, row) => <button type="button" className="sa-action" onClick={() => {
    setInvoiceError(''); setSelected(row);
  }}>View details</button> };
  const columns = supplierTab ? [
    { key: 'supplierOrderNumber', label: 'Procurement Request' }, { key: 'supplier', label: 'Supplier', render: (record) => record?.supplierName || record?.companyName || '—' },
    ...common, { key: 'createdAt', label: 'Request Date', render: dateLabel }, { key: 'items', label: 'Product Lines', render: (items) => items?.length },
    { key: 'receiving', label: 'Receiving', render: (_, row) => receivingLabel(row) },
    { key: 'amount', label: 'Procurement Amount', render: inr },
    { key: 'paymentStatus', label: 'Payment Status', render: (_, row) => row.payment ? readable(row.payment.status)
      : row.payable?.eligible ? 'Awaiting payment' : 'Awaiting verification' }, actions,
  ] : [
    { key: 'transactionId', label: 'Transaction', render: (value, row) => reference(value || row.razorpayPaymentId || row.paymentProof?.utrNumber, row._id) },
    ...common, { key: 'userId', label: 'Vendor', render: person }, { key: 'amount', label: 'Amount', render: inr },
    { key: 'paymentMethod', label: 'Method', render: (value, row) => readable(row.metadata?.gatewayMethod || value) },
    { key: 'status', label: 'Status', render: (value, row) => <OpsStatus value={row.displayStatus || value} /> },
    { key: 'createdAt', label: 'Transaction Date', render: dateLabel }, actions,
  ];

  return <div className="sa-page">
    <OperationsHeading title="Payments" description="Review customer collections and supplier procurement obligations." refresh={resource.refresh} loading={resource.loading} />
    <nav className="sa-tabs" aria-label="Payments views">
      {['customer', 'supplier'].map((tab) => <button type="button" key={tab} aria-current={type === tab ? 'page' : undefined}
        className="sa-payment-tab" onClick={() => changeTab(tab)}>{tab === 'customer' ? 'Customer Payments' : 'Supplier Payments'}</button>)}
    </nav>
    <Summary label={supplierTab ? 'Supplier procurement summary' : 'Customer payments summary'} items={supplierTab ? [
      ['Procurement commitments', inr(stats.totalAmount == null ? null : stats.totalAmount - (stats.rejectedAmount || 0)), 'Request snapshots, excluding cancelled and rejected requests'],
      ['Awaiting collection or receipt', inr(stats.pendingAmount), 'Procurement status'],
      ['Verified receipt value', inr(stats.verifiedReceiptValue), 'Recorded quantities × agreed procurement prices'],
      ['Pending external settlement', inr(stats.initiatedAmount)], ['Recorded supplier payments', inr(stats.paidAmount)],
    ] : [
      ['Total Transactions', stats.totalTransactions], ['Successful Payments', stats.successfulCount],
      ['Failed Payments', stats.failedCount], ['Pending Payments', stats.pendingCount],
      ['Total Amount Collected', inr(stats.totalCollections ?? stats.paidAmount)],
      ['Total Refunded Amount', inr(stats.refundedAmount)],
    ]} />
    {!supplierTab && <><p className="sa-ops-muted">{proofCount == null ? 'Bank transfer verification' : `${proofCount} bank transfers awaiting verification`}</p>
      <BankProofReview onDecision={resource.refresh} onCount={setProofCount} /></>}
    <OperationsTable label={supplierTab ? 'Supplier procurement transactions' : 'Customer payment transactions'} rows={resource.data?.transactions} columns={columns} resource={resource}
      pagination={<Paginator page={page} pages={resource.data?.pagination?.pages} total={resource.data?.pagination?.total} loading={resource.loading} onPage={setPage} />}
      empty={invalidDates ? 'The end date must be on or after the start date.' : invalid ? 'Enter a full supplier or customer order ID.' : 'No records match these filters.'}
      toolbar={<div className="sa-ops-toolbar">
        <label>From (IST)<input type="date" value={date} max={endDate || undefined} onChange={(event) => {
          setPage(1); setDate(event.target.value);
        }} /></label>
        <label>To (IST)<input type="date" value={endDate} min={date || undefined} onChange={(event) => { setPage(1); setEndDate(event.target.value); }} /></label>
        {(date || endDate) && <button type="button" className="sa-action" onClick={() => {
          setPage(1); setDate(''); setEndDate('');
          const next = new URLSearchParams(params); next.delete('startDate'); next.delete('endDate'); setParams(next, { replace: true });
        }}>Clear date</button>}
        {supplierTab ? <>
          <label>Supplier ID<input value={filters.supplier} onChange={(event) => update('supplier', event.target.value.trim())} /></label>
          <label>Customer order ID<input value={filters.order} onChange={(event) => update('order', event.target.value.trim())} /></label>
        </> : <>
          <label className="sa-query">Search payments<input value={filters.search} onChange={(event) => update('search', event.target.value)} placeholder="Vendor, order ID or transaction reference" /></label>
          <FilterSelect label="Payment method" value={method} onChange={(value) => update('method', value)} options={paymentMethods} all="All methods" />
        </>}
        <FilterSelect label={supplierTab ? 'Request status' : 'Payment status'} value={status} onChange={(value) => update('status', value)}
          options={supplierTab ? supplierStatuses : ['INITIATED', 'PENDING', 'SUCCESS', 'FAILED', 'REFUNDED']} />
        {Object.values(filters).some(Boolean) && <button type="button" className="sa-action" onClick={() => { setPage(1); setFilters(emptyFilters); }}>Clear filters</button>}
        <p className="sa-ops-muted w-full">{date ? `Date scope: ${date} (IST)` : 'Date scope: All time'}{!supplierTab && method === 'COD' && !['PENDING', 'FAILED', 'INITIATED'].includes(status) ? ' · COD uses the collection date.' : ''}</p>
      </div>}
    />
    <Modal variant="management" size="lg" isOpen={Boolean(selected)} onClose={() => setSelected(null)} title={supplierTab ? 'Supplier procurement details' : 'Customer payment details'}>
      {selected && (supplierTab ? <>
        <RecordDetails fields={[
          ['Procurement request', selected.supplierOrderNumber], ['Request date', dateLabel(selected.createdAt)],
          ['Supplier', selected.supplier?.supplierName], ['Company', selected.supplier?.companyName],
          ['Contact', selected.supplier?.contactPerson], ['Email', selected.supplier?.email], ['Phone', selected.supplier?.phone],
          ['Customer order ID', idOf(selected.order)], ['Requested by', selected.requestedBy?.name], ['Request status', readable(selected.status)],
          ['Receiving', receivingLabel(selected)], ['Procurement amount', inr(selected.amount)], ['Verified receipt value', inr(selected.verifiedReceiptValue)],
          ['Payment status', selected.payment ? readable(selected.payment.status) : selected.payable?.eligible ? 'Awaiting payment' : 'Awaiting verification'],
          ['Payment reference', selected.payment?.reference],
        ]} />
        <section className="sa-ops-section"><h3>Procurement items</h3>
          <ul className="grid gap-2 mt-2 text-sm">{selected.items?.map((item) => <li key={item._id}>
            {item.productNameSnapshot} · {received(item, selected)} of {item.quantity} received · {inr(item.unitSupplierPrice)} per unit · {inr(item.subtotal)}
          </li>)}</ul>
        </section>
        {selected.order && <Link className="sa-link" to={`/super-admin/supplier-allocation?orderId=${idOf(selected.order)}`}>Open allocation</Link>}
        {selected.payable?.eligible && <Link className="sa-link ml-3" to={`/supplier-dashboard/payments?requestId=${selected._id}`}>Open supplier settlement</Link>}
      </> : <>
        <RecordDetails fields={[
          ['Customer', selected.userId?.name], ['Business', person(selected.userId)], ['Email', selected.userId?.email], ['Phone', selected.userId?.mobile],
          ['Order ID', customerRef(selected)], ['Invoice', selected.invoice?.invoiceNumber],
          ['Amount', inr(selected.amount)], ['Order amount', inr(selected.order?.totalAmount)], ['Method', readable(selected.paymentMethod)],
          ['Status', readable(selected.displayStatus || selected.status)], ['Date', dateLabel(selected.createdAt)], ['Transaction reference', selected.transactionId || selected._id],
          ['Gateway', selected.razorpayPaymentId || ['ONLINE', 'HYBRID'].includes(selected.paymentMethod) ? 'Razorpay' : null],
          ['Gateway method', selected.metadata?.gatewayMethod && readable(selected.metadata.gatewayMethod)],
          ['Gateway response status', selected.metadata?.gatewayStatus && readable(selected.metadata.gatewayStatus)],
          ['Failure reason', selected.metadata?.failureReason || selected.order?.metadata?.failureReason],
          ['Provider reference', selected.razorpayPaymentId], ['Bank UTR', selected.paymentProof?.utrNumber], ['Bank proof status', selected.paymentProof?.status && readable(selected.paymentProof.status)],
          ['COD collected', selected.cod?.collectedAt && dateLabel(selected.cod.collectedAt)], ['Delivery partner', selected.logistics?.deliveryPartnerId?.name],
        ]} />
        <section className="sa-ops-section"><h3>Order pricing</h3><RecordDetails fields={[
          ['Product subtotal after discounts', inr(selected.order?.subtotal)], ['Discounts included', inr(selected.order?.discountAmount)],
          ['GST', inr(selected.order?.taxAmount)], ['Delivery charges', inr(selected.order?.deliveryCharge)],
          ['Final order amount', inr(selected.order?.totalAmount)],
        ]} /></section>
        {!!selected.refunds?.length && <section className="sa-ops-section"><h3>Refunds</h3>
          {selected.refunds.map((row) => <p key={row._id} className="sa-ops-muted mt-1">{inr(row.amount)} · {readable(row.status)}</p>)}
        </section>}
        <div className="sa-row-actions mt-3">
          {selected.invoice && <button type="button" className="sa-action" onClick={downloadInvoice}>Download invoice</button>}
          {selected.paymentProof?.screenshot && <PaymentProofDownload className="sa-action" orderId={idOf(selected.order)} />}
          {selected.cod?.proof && <PaymentProofDownload className="sa-action" orderId={idOf(selected.order)} cod />}
        </div>
        {invoiceError && <p role="alert" className="sa-error mt-2">{invoiceError}</p>}
      </>)}
    </Modal>
  </div>;
}
