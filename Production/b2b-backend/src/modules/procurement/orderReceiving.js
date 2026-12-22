import AppError from '../../errors/AppError.js';
import SupplierAllocation from './supplierAllocation.model.js';
import SupplierOrder from './supplierOrder.model.js';
import Order from '../order/order.model.js';
import { SUPPLIER_ORDER_STATUS } from '../../constants/supplierOrderStatus.js';
import { assertInventoryClearedForFulfilment, needsInventoryReview } from '../order/order.workflow.js';

export const closedOrderStatuses = ['DELIVERED', 'COMPLETED', 'CANCELLED', 'RETURNED', 'REFUNDED', 'FAILED', 'REJECTED'];
export const orderCanBeProcured = (order) => !closedOrderStatuses.includes(order.status)
  && !needsInventoryReview(order)
  && !['FAILED', 'REFUNDED', 'REJECTED'].includes(order.paymentStatus)
  && (order.paymentMethod === 'COD' || order.paymentStatus === 'PAID');
const idOf = (value) => String(value?._id || value || '');

export function receivedQuantity(item, request) {
  if (request.status === SUPPLIER_ORDER_STATUS.RECEIVED_AT_WAREHOUSE) return Number(item.quantity);
  return Number(item.receivedQuantity || 0);
}

export function supplierPayable(request) {
  if (['CANCELLED', 'REJECTED'].includes(request.status)) return { items: [], amountMinor: 0, eligible: false };
  const verified = new Map();
  for (const receipt of request.receiptHistory || []) {
    if (!receipt.receivedBy || !receipt.receivedAt || !receipt.warehouseId) continue;
    for (const line of receipt.items || []) {
      if (!line.inventoryId || !Number.isSafeInteger(line.quantity) || line.quantity <= 0) continue;
      const key = String(line.itemId);
      verified.set(key, (verified.get(key) || 0) + line.quantity);
    }
  }
  const items = (request.items || []).flatMap((item) => {
    const acceptedQuantity = Math.min(item.quantity, verified.get(String(item._id)) || 0);
    return acceptedQuantity ? [{ itemId: item._id, acceptedQuantity, unitPrice: item.unitSupplierPrice,
      amountMinor: acceptedQuantity * Math.round(item.unitSupplierPrice * 100) }] : [];
  });
  const amountMinor = items.reduce((total, item) => total + item.amountMinor, 0);
  const eligible = request.status === 'RECEIVED_AT_WAREHOUSE' && Number.isSafeInteger(amountMinor) && amountMinor > 0
    && items.length === request.items.length && request.items.every((item) => verified.get(String(item._id)) === item.quantity);
  return { items, amountMinor, eligible };
}

export function summarizeReceiving(order, requests = [], hasAllocations = false) {
  const required = new Map();
  const received = new Map();
  for (const item of order.items || []) {
    const id = idOf(item.productId);
    required.set(id, (required.get(id) || 0) + Number(item.quantity));
  }
  for (const request of requests) {
    if (['REJECTED', 'CANCELLED'].includes(request.status)) continue;
    for (const item of request.items || []) {
      const id = idOf(item.productId);
      received.set(id, (received.get(id) || 0) + receivedQuantity(item, request));
    }
  }
  const lines = [...required].map(([productId, quantity]) => ({
    productId, required: quantity, received: Math.min(quantity, received.get(productId) || 0),
  }));
  const totalRequired = lines.reduce((sum, line) => sum + line.required, 0);
  const totalReceived = lines.reduce((sum, line) => sum + line.received, 0);
  const fullyReceived = totalRequired > 0 && lines.every((line) => line.received >= line.required);
  const managed = Boolean(order.warehouseReceiptRequired || hasAllocations || requests.length);
  return {
    managed, fullyReceived, totalRequired, totalReceived, lines,
    eligible: !closedOrderStatuses.includes(order.status) && !needsInventoryReview(order)
      && (!managed || (fullyReceived && orderCanBeProcured(order))),
  };
}

export async function receivingForOrders(orders, { details = false } = {}) {
  if (!orders.length) return new Map();
  const ids = orders.map((order) => order._id);
  const requestQuery = SupplierOrder.find({ customerOrderId: { $in: ids } })
    .select('customerOrderId status items.productId items.quantity items.receivedQuantity');
  if (details) requestQuery.select('supplierOrderNumber supplierId receivedAtWarehouseAt receiptHistory.receivedAt receiptHistory.note receiptHistory.items.quantity')
    .populate('supplierId', 'supplierName companyName');
  const [requests, allocations] = await Promise.all([
    requestQuery.lean(),
    SupplierAllocation.find({ customerOrderId: { $in: ids }, status: 'ACTIVE' }).select('customerOrderId productId quantity').lean(),
  ]);
  const byOrder = new Map();
  const allocated = new Map();
  for (const row of allocations) {
    const key = idOf(row.customerOrderId);
    if (!allocated.has(key)) allocated.set(key, new Map());
    const products = allocated.get(key);
    const product = idOf(row.productId);
    products.set(product, (products.get(product) || 0) + row.quantity);
  }
  for (const request of requests) {
    const key = idOf(request.customerOrderId);
    if (!byOrder.has(key)) byOrder.set(key, []);
    byOrder.get(key).push(request);
  }
  return new Map(orders.map((order) => {
    const key = idOf(order);
    const requestsForOrder = byOrder.get(key) || [];
    const summary = summarizeReceiving(order, requestsForOrder, allocated.has(key));
    const lines = summary.lines.map((line) => ({ ...line, allocated: Math.min(line.required, allocated.get(key)?.get(line.productId) || 0) }));
    return [key, { ...summary, lines, ...(details && { requests: requestsForOrder }) }];
  }));
}

export async function ensureWarehouseAssignment(orderId, contextType) {
  if (contextType === 'RETURN_PICKUP') return;
  const order = await Order.findById(orderId).select('items status paymentMethod paymentStatus warehouseReceiptRequired metadata').lean();
  if (!order) throw new AppError('Linked order not found', 404);
  assertInventoryClearedForFulfilment(order);
  const receiving = (await receivingForOrders([order])).get(idOf(order));
  if (receiving.managed && !receiving.eligible) {
    throw new AppError(
      receiving.fullyReceived ? 'The order payment or status does not allow delivery assignment.' : 'Record warehouse receipt for every required order quantity before assigning delivery.',
      409,
    );
  }
  return receiving;
}
