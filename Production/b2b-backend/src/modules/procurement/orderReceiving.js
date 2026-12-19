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

export async function receivingForOrders(orders) {
  if (!orders.length) return new Map();
  const ids = orders.map((order) => order._id);
  const [requests, allocatedIds] = await Promise.all([
    SupplierOrder.find({ customerOrderId: { $in: ids } }).select('customerOrderId status items').lean(),
    SupplierAllocation.distinct('customerOrderId', { customerOrderId: { $in: ids }, status: 'ACTIVE' }),
  ]);
  const byOrder = new Map();
  const allocated = new Set(allocatedIds.map(String));
  for (const request of requests) {
    const key = idOf(request.customerOrderId);
    if (!byOrder.has(key)) byOrder.set(key, []);
    byOrder.get(key).push(request);
  }
  return new Map(orders.map((order) => {
    const key = idOf(order);
    return [key, summarizeReceiving(order, byOrder.get(key), allocated.has(key))];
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
