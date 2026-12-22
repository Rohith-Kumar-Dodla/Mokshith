import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/admin/PageHeader';
import Card from '../../components/admin/Card';
import allocationService from '../../services/supplierAllocationService';
import { Paginator } from '../../components/superadmin/OperationsView';

const idOf = (value) => value?._id || value?.id || value;
const statusLabel = (value) => String(value || '').replaceAll('_', ' ');

export default function SupplierAllocation() {
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [selected, setSelected] = useState(searchParams.get('orderId') || '');
  const [workspace, setWorkspace] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [filters, setFilters] = useState({ status: '', search: '', startDate: '', endDate: '' });
  const [draftFilters, setDraftFilters] = useState(filters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadQueue = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const result = await allocationService.listQueue({ ...filters, page, limit: 10, status: filters.status || undefined,
        startDate: filters.startDate || undefined, endDate: filters.endDate || undefined });
      const last = Math.max(1, result?.pages || 1);
      if (page > last) return setPage(last);
      setOrders(result?.orders || []);
      setPagination(result);
    } catch (err) { setError(err?.response?.data?.message || 'Unable to load allocation queue.'); }
    finally { setLoading(false); }
  }, [filters, page]);

  const loadWorkspace = useCallback(async (orderId) => {
    setSelected(orderId || ''); setMessage(''); setError('');
    if (!orderId) return setWorkspace(null);
    setWorkspaceLoading(true);
    try { setWorkspace(await allocationService.getForOrder(orderId)); } catch (err) { setError(err?.response?.data?.message || 'Unable to load allocation.'); } finally { setWorkspaceLoading(false); }
  }, []);

  useEffect(() => { loadQueue(); }, [loadQueue]);
  useEffect(() => { if (searchParams.get('orderId')) loadWorkspace(searchParams.get('orderId')); }, [loadWorkspace, searchParams]);

  const allocate = async (item, supplier) => {
    const quantity = Number(quantities[`${item.productId}:${supplier.supplierId}`] || 0);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > item.remainingQuantity) { setError(`Enter a whole number from 1 to ${item.remainingQuantity}.`); return; }
    setSaving(true); setError('');
    try { const operationId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`; await allocationService.allocate({ customerOrderId: selected, productId: item.productId, supplierId: idOf(supplier.supplierId), supplierProductId: idOf(supplier.mappingId), quantity, idempotencyKey: `${selected}:${item.productId}:${idOf(supplier.supplierId)}:${operationId}` }); await loadWorkspace(selected); await loadQueue(); setMessage('Allocation saved.'); } catch (err) { setError(err?.response?.data?.message || 'Allocation could not be completed. Refresh and try again.'); } finally { setSaving(false); }
  };

  const createRequests = async () => { setSaving(true); setError(''); try { const requests = await allocationService.createRequests(selected); setMessage(`${(requests || []).length} consolidated supplier request(s) created.`); await loadWorkspace(selected); await loadQueue(); } catch (err) { setError(err?.response?.data?.message || 'Unable to create supplier requests.'); } finally { setSaving(false); } };
  const send = async (request) => { setSaving(true); setError(''); try { const response = await allocationService.sendWhatsApp(request._id); if (response?.whatsappUrl) window.open(response.whatsappUrl, '_blank', 'noopener,noreferrer'); await allocationService.markWhatsAppOpened(request._id); await loadWorkspace(selected); setMessage(`${request.supplierOrderNumber} marked as sent/opened.`); } catch (err) { setError(err?.response?.data?.message || 'Unable to open WhatsApp.'); } finally { setSaving(false); } };
  const applyFilters = () => { setPage(1); setFilters(draftFilters); setFiltersOpen(false); setSelected(''); setWorkspace(null); };
  const activeFilterCount = Object.values(filters).filter(Boolean).length;
  const selectedOrder = useMemo(() => orders.find((order) => String(order.orderId) === String(selected)), [orders, selected]);

  return <div className="mx-auto w-full max-w-7xl space-y-4 overflow-x-hidden"><PageHeader title="Supplier Allocation" subtitle="Allocate customer-order quantities, review requests, and coordinate supplier fulfilment." />
    {error && <Card className="border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</Card>}{message && <Card className="border-green-200 bg-green-50 p-3 text-sm text-green-700" role="status">{message}</Card>}
    <Card className="p-4"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><label className="sr-only" htmlFor="allocation-search">Search allocation orders</label><input id="allocation-search" value={draftFilters.search} onChange={(event) => setDraftFilters((current) => ({ ...current, search: event.target.value }))} placeholder="Search order or customer" className="min-h-[44px] w-full rounded-lg border px-3 text-sm sm:max-w-sm" /><div className="flex flex-wrap gap-2"><button type="button" onClick={() => setFiltersOpen((open) => !open)} className="min-h-[44px] rounded-lg border px-4 text-sm">Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}</button></div></div>{filtersOpen && <div className="mt-3 grid gap-3 rounded-lg border bg-gray-50 p-3 sm:grid-cols-2 lg:grid-cols-4"><label className="text-sm">Allocation status<select value={draftFilters.status} onChange={(event) => setDraftFilters((current) => ({ ...current, status: event.target.value }))} className="mt-1 min-h-[44px] w-full rounded border bg-white px-2"><option value="">All statuses</option><option value="NOT_ALLOCATED">Not allocated</option><option value="PARTIALLY_ALLOCATED">Partially allocated</option><option value="FULLY_ALLOCATED">Fully allocated</option><option value="REQUESTS_SENT">Requests sent</option><option value="AWAITING_DELIVERY">Awaiting delivery</option></select></label><label className="text-sm">From<input type="date" value={draftFilters.startDate} onChange={(event) => setDraftFilters((current) => ({ ...current, startDate: event.target.value }))} className="mt-1 min-h-[44px] w-full rounded border bg-white px-2" /></label><label className="text-sm">To<input type="date" value={draftFilters.endDate} onChange={(event) => setDraftFilters((current) => ({ ...current, endDate: event.target.value }))} className="mt-1 min-h-[44px] w-full rounded border bg-white px-2" /></label><div className="flex items-end gap-2"><button type="button" onClick={() => { setDraftFilters({ status: '', search: '', startDate: '', endDate: '' }); setFilters({ status: '', search: '', startDate: '', endDate: '' }); setFiltersOpen(false); }} className="min-h-[44px] rounded-lg border px-3 text-sm">Clear</button><button type="button" onClick={applyFilters} className="min-h-[44px] rounded-lg bg-blue-600 px-3 text-sm text-white">Apply</button></div></div>}</Card>
    <Card className="p-4"><label className="mb-2 block text-sm font-medium" htmlFor="allocation-order">Customer order</label><select id="allocation-order" className="min-h-[44px] w-full rounded-lg border px-3" value={selected} onChange={(event) => loadWorkspace(event.target.value)}><option value="">Select an order</option>{orders.map((order) => <option key={order.orderId} value={order.orderId}>#{order.orderNumber} · {order.customer} · ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')} · {statusLabel(order.status)}</option>)}</select></Card>
    {loading ? <Card className="p-6 text-sm text-gray-500">Loading allocation queue...</Card> : orders.length === 0 ? <Card className="p-8 text-center text-sm text-gray-500">No orders require supplier allocation.</Card> : null}
    <Paginator page={page} pages={pagination?.pages || 1} total={pagination?.total} loading={loading} onPage={setPage} />
    {workspaceLoading && <Card className="p-6 text-sm text-gray-500">Loading allocation workspace...</Card>}
    {workspace && !workspaceLoading && <><Card className="p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs uppercase tracking-wide text-gray-500">Order {selectedOrder?.orderNumber || String(selected).slice(-8)}</p><h2 className="text-lg font-semibold text-gray-900">{selectedOrder?.customer || 'Customer'}</h2></div><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">{statusLabel(workspace.status)}</span></div></Card><div className="grid gap-4 lg:grid-cols-2">{workspace.items.map((item) => <Card key={item.productId} className="space-y-3 p-4"><div className="flex flex-wrap justify-between gap-2"><div><h3 className="font-semibold text-gray-900">{item.productName}</h3><p className="text-sm text-gray-600">Ordered {item.orderedQuantity} · Allocated {item.allocatedQuantity} · Remaining {item.remainingQuantity}</p></div><span className="text-xs text-gray-500">{item.remainingQuantity === 0 ? 'Complete' : item.allocatedQuantity ? 'In progress' : 'Not started'}</span></div>{item.allocations.length > 0 && <div className="space-y-2" aria-label={`Existing allocations for ${item.productName}`}>{item.allocations.map((row) => <div key={row._id} className="flex flex-wrap justify-between gap-2 rounded bg-green-50 px-3 py-2 text-sm"><span>{row.supplierId?.supplierName || 'Supplier'} · {row.quantity} units</span><span>₹{Number(row.unitSupplierPriceSnapshot).toLocaleString('en-IN')}/unit</span></div>)}</div>}{item.remainingQuantity > 0 && <div className="space-y-2">{item.suppliers.length === 0 && <p className="rounded bg-amber-50 p-3 text-sm text-amber-800">No active supplier options are available.</p>}{item.suppliers.map((supplier) => { const key = `${item.productId}:${supplier.supplierId}`; return <div key={key} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[1fr_auto_auto] sm:items-center"><div><p className="font-medium">{supplier.supplierName}</p><p className="text-xs text-gray-500">₹{Number(supplier.currentSupplierPrice || 0).toLocaleString('en-IN')}/unit · {supplier.availabilityStatus || 'ACTIVE'}</p></div><input aria-label={`Quantity for ${supplier.supplierName}`} className="min-h-[44px] w-full rounded border px-2 sm:w-28" type="number" min="1" max={item.remainingQuantity} value={quantities[key] || ''} onChange={(event) => setQuantities((current) => ({ ...current, [key]: event.target.value }))} placeholder={`max ${item.remainingQuantity}`} /><button type="button" disabled={saving} onClick={() => allocate(item, supplier)} className="min-h-[44px] rounded bg-blue-600 px-3 text-sm text-white disabled:opacity-50">Allocate</button></div>; })}</div>}</Card>)}</div><div className="flex justify-end"><button type="button" disabled={saving || !workspace.items.some((item) => item.allocations.length)} onClick={createRequests} className="min-h-[44px] rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white disabled:opacity-50">Create supplier requests</button></div><Card className="p-4"><div className="mb-3 flex items-center justify-between gap-2"><h2 className="font-semibold">Supplier requests</h2><span className="text-xs text-gray-500">Sent is not warehouse received</span></div>{workspace.requests.length === 0 ? <p className="text-sm text-gray-500">No supplier requests found.</p> : <div className="space-y-3">{workspace.requests.map((request) => <div key={request._id} className="rounded-lg border p-3 text-sm"><div className="flex flex-wrap justify-between gap-2"><div><p className="font-medium">{request.supplierId?.supplierName || 'Supplier'}</p><p className="text-xs text-gray-500">{request.supplierOrderNumber} · {statusLabel(request.status)}</p></div><span className="text-xs text-gray-500">{request.status === 'RECEIVED_AT_WAREHOUSE' ? 'Warehouse received' : request.status === 'SENT' || request.status === 'ACKNOWLEDGED' ? 'Supplier communication sent' : 'Draft'}</span></div><div className="mt-2 space-y-1 text-xs text-gray-600">{(request.items || []).map((item) => <p key={item._id || item.productId}>{item.productNameSnapshot} × {item.quantity}</p>)}<p>Destination: {request.warehouseDestination || 'Mokshith Enterprises Warehouse'}</p></div><button type="button" disabled={saving || request.status === 'RECEIVED_AT_WAREHOUSE'} onClick={() => send(request)} className="mt-3 min-h-[44px] rounded border border-green-600 px-3 text-green-700 disabled:opacity-50">Send via WhatsApp</button></div>)}</div>}</Card></>}
  </div>;
}
