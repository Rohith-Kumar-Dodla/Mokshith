import mongoose from 'mongoose';
import SupplierOrder from './supplierOrder.model.js';
import Order from '../order/order.model.js';
import Product from '../product/product.model.js';
import Supplier from '../supplier/supplier.model.js';
import SupplierProduct from '../supplier/supplierProduct.model.js';
import Audit from '../audit/audit.model.js';
import AppError from '../../errors/AppError.js';
import { compareSuppliersForProduct } from '../supplier/supplierProduct.service.js';
import { SUPPLIER_STATUS } from '../../constants/supplierStatus.js';
import { SUPPLIER_PRODUCT_STATUS } from '../../constants/supplierProductStatus.js';
import { SUPPLIER_ORDER_STATUS, SUPPLIER_ORDER_TRANSITIONS } from '../../constants/supplierOrderStatus.js';
import { closedOrderStatuses, orderCanBeProcured, receivedQuantity, receivingForOrders } from './orderReceiving.js';
import { redisClient } from '../../config/redis.js';
import { createHash, randomUUID } from 'node:crypto';
import SupplierAllocation from './supplierAllocation.model.js';
import { allocate, createRequests } from './supplierAllocation.service.js';
import Warehouse from '../warehouse/warehouse.model.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';

const notifyRequest = (event, request, actorId, businessKey, message) => publishSuperAdminEvent(event, {
  entityType: 'SUPPLIER_ORDER', entityId: request._id, orderId: request.customerOrderId,
  actorId, businessKey, message, status: request.status,
});

const validId = (id, label) => {
  if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError(`Invalid ${label} ID`, 400);
};
const money = (value) => Math.round(Number(value) * 100) / 100;
const audit = (actorId, action, entityId, details) => Audit.create({ userId: actorId, action, entity: 'SUPPLIER_ORDER', entityId, details, severity: 'INFO' });

const serialize = (doc) => {
  const row = doc?.toObject ? doc.toObject() : doc;
  return { ...row, customerOrderId: row.customerOrderId, supplierId: row.supplierId, items: row.items || [] };
};

export const getEligibleForOrder = async (orderId) => {
  validId(orderId, 'order');
  const order = await Order.findById(orderId).select('items isActive status').lean();
  if (!order) throw new AppError('Order not found', 404);
  const products = await Product.find({ _id: { $in: order.items.map((item) => item.productId) }, isActive: true }).select('_id name').lean();
  const productMap = new Map(products.map((row) => [String(row._id), row]));
  const rows = [];
  for (const item of order.items) {
    const product = productMap.get(String(item.productId));
    if (!product) continue;
    const comparison = await compareSuppliersForProduct(product._id);
    rows.push({ productId: product._id, productName: product.name, quantity: Number(item.quantity), recommendedSupplierId: comparison.suppliers.find((row) => row.isLowestPrice && Number(row.minimumOrderQuantity) <= Number(item.quantity))?.supplierId || null, recommendationPrice: comparison.suppliers.find((row) => row.isLowestPrice && Number(row.minimumOrderQuantity) <= Number(item.quantity))?.currentSupplierPrice || null, suppliers: comparison.suppliers.filter((row) => Number(row.minimumOrderQuantity) <= Number(item.quantity)) });
  }
  return { orderId, items: rows, existing: (await SupplierOrder.find({ customerOrderId: orderId }).sort({ createdAt: -1 }).lean()).map(serialize) };
};

async function loadSelection(selection, orderItem) {
  validId(selection.productId, 'product'); validId(selection.supplierId, 'supplier'); validId(selection.supplierProductId, 'supplier product');
  if (String(selection.productId) !== String(orderItem.productId)) throw new AppError('Supplier selection does not match the customer order item.', 400);
  const [product, supplier, mapping] = await Promise.all([Product.findById(orderItem.productId).select('name isActive'), Supplier.findById(selection.supplierId), SupplierProduct.findById(selection.supplierProductId)]);
  if (!product || product.isActive === false) throw new AppError('Product is not active.', 400);
  if (!supplier || supplier.isDeleted || supplier.status !== SUPPLIER_STATUS.ACTIVE) throw new AppError('Supplier is not active.', 400);
  if (!mapping || String(mapping.supplierId) !== String(supplier._id) || String(mapping.productId) !== String(product._id) || mapping.availabilityStatus !== SUPPLIER_PRODUCT_STATUS.ACTIVE) throw new AppError('Supplier product mapping is invalid or inactive.', 400);
  const price = Number(mapping.currentSupplierPrice);
  if (!Number.isFinite(price) || price <= 0) throw new AppError('Supplier price is not configured.', 400);
  const quantity = Number(selection.quantity ?? orderItem.quantity);
  if (quantity < Number(mapping.minimumOrderQuantity || 1) || quantity > orderItem.quantity) {
    throw new AppError('Supplier quantity does not match the order or supplier minimum.', 400);
  }
  return { product, supplier, mapping, quantity, price: money(price) };
}

export const createForOrder = async ({ customerOrderId, selections, actorId }) => {
  validId(customerOrderId, 'order');
  const order = await Order.findById(customerOrderId).select('items status paymentStatus paymentMethod').lean();
  if (!order) throw new AppError('Order not found', 404);
  if (!orderCanBeProcured(order)) throw new AppError('The customer order is closed or its payment does not permit procurement.', 409);
  const existing = await SupplierOrder.find({ customerOrderId, allocationRequestKey: { $exists: false } }).lean();
  if (existing.some((row) => !['CANCELLED', 'REJECTED'].includes(row.status))) {
    throw new AppError('This order already has legacy supplier requests. Manage them before opening new requests.', 409);
  }
  const byProduct = new Map();
  for (const item of order.items) {
    const key = String(item.productId);
    byProduct.set(key, { productId: item.productId, quantity: item.quantity + (byProduct.get(key)?.quantity || 0) });
  }
  if (selections.length !== byProduct.size || new Set(selections.map((entry) => entry.productId)).size !== byProduct.size) {
    throw new AppError('Select an eligible supplier for every customer order item.', 400);
  }
  const prepared = [];
  for (const selection of selections) {
    const item = byProduct.get(String(selection.productId));
    if (!item) throw new AppError('Selected product is not part of the customer order.', 400);
    prepared.push({ selection, resolved: await loadSelection(selection, item) });
  }
  for (const { selection, resolved } of prepared) {
    const key = createHash('sha256').update(`${customerOrderId}:${selection.supplierProductId}:${resolved.quantity}`).digest('hex');
    await allocate({ ...selection, customerOrderId, quantity: resolved.quantity, actorId, idempotencyKey: `legacy:${key}` });
  }
  return createRequests({ customerOrderId, actorId });
};

export const listForOrder = async (orderId) => {
  validId(orderId, 'order');
  return (await SupplierOrder.find({ customerOrderId: orderId }).sort({ createdAt: -1 }).lean()).map(serialize);
};

const requireOrder = async (id) => { validId(id, 'supplier order'); const doc = await SupplierOrder.findById(id); if (!doc) throw new AppError('Supplier order not found', 404); return doc; };

const buildMessage = (order, destination) => [
  'DailyDropp', 'Supplier Order Request', `Reference: ${order.supplierOrderNumber}`,
  ...order.items.map((item) => `${item.productNameSnapshot} · ${item.quantity} ${item.unitSnapshot || 'units'} · INR ${item.unitSupplierPrice.toFixed(2)} each`),
  `Total: INR ${order.totalSupplierCost.toFixed(2)}`, `Delivery: ${destination}`, 'Please confirm when ready.',
].join('\n');

export const generateWhatsApp = async (id, actorId, { draftOnly = false } = {}) => {
  const order = await requireOrder(id);
  if (!order.supplierId) throw new AppError('Supplier is missing contact information.', 400);
  if (['RECEIVED_AT_WAREHOUSE', 'CANCELLED', 'REJECTED'].includes(order.status)) throw new AppError('This supplier request is closed.', 409);
  const [supplier, warehouse] = await Promise.all([
    Supplier.findById(order.supplierId).select('phone'),
    Warehouse.findOne({ isActive: true, isDeliveryOrigin: true }).select('name location.address').lean(),
  ]);
  const digits = String(supplier?.phone || '').replace(/\D/g, '');
  if (!digits) throw new AppError('Supplier phone number is unavailable.', 400);
  const destination = warehouse?.location?.address || warehouse?.name || 'DailyDropp Warehouse';
  const message = buildMessage(order, destination);
  const updated = await SupplierOrder.findOneAndUpdate({ _id: id, status: order.status }, { $set: {
    whatsappStatus: 'MESSAGE_GENERATED', whatsappMessage: message, whatsappGeneratedAt: new Date(),
    ...(!draftOnly && order.status === SUPPLIER_ORDER_STATUS.ASSIGNED && { status: SUPPLIER_ORDER_STATUS.SENT }),
  } }, { new: true });
  if (!updated) throw new AppError('The supplier request changed. Refresh and retry.', 409);
  await audit(actorId, 'SUPPLIER_ORDER_WHATSAPP_GENERATED', updated._id, `Generated WhatsApp message for ${updated.supplierOrderNumber}`);
  await notifyRequest('SUPPLIER_WHATSAPP_GENERATED', updated, actorId, 'generated', `WhatsApp draft prepared for ${updated.supplierOrderNumber}.`);
  return { supplierOrder: serialize(updated), whatsappUrl: `https://wa.me/${digits}?text=${encodeURIComponent(message)}` };
};

export const markWhatsAppOpened = async (id, actorId) => { const order = await requireOrder(id); order.whatsappStatus = 'WHATSAPP_OPENED'; order.whatsappOpenedAt = new Date(); await order.save(); await audit(actorId, 'SUPPLIER_ORDER_WHATSAPP_OPENED', order._id, `Opened WhatsApp for ${order.supplierOrderNumber}`); return serialize(order); };

async function applyReceipt(request, actorId, { operationId, items } = {}) {
  const id = request._id;
  const key = operationId || 'receive-all';
  const previous = request.receiptHistory.find((receipt) => receipt.operationId === key);
  if (previous) {
    const lines = (records) => records.map((entry) => `${entry.itemId}:${entry.quantity}`).sort().join(',');
    if (items && lines(previous.items) !== lines(items)) throw new AppError('This receipt key is already in use for different quantities.', 409);
    return serialize(request);
  }
  if (request.status !== SUPPLIER_ORDER_STATUS.COLLECTED) {
    throw new AppError('Receipt can only be recorded after collection.', 409);
  }
  const order = await Order.findById(request.customerOrderId).select('status items paymentStatus paymentMethod warehouseReceiptRequired').lean();
  if (!order || closedOrderStatuses.includes(order.status)) throw new AppError('The customer order is closed.', 409);
  const inputs = items || request.items.map((item) => ({
    itemId: item._id, quantity: item.quantity - receivedQuantity(item, request),
  })).filter((item) => item.quantity > 0);
  const submitted = new Set();
  const increments = new Map();
  for (const { itemId, quantity } of inputs) {
    const item = request.items.id(itemId);
    if (!item || submitted.has(String(itemId)) || !Number.isInteger(quantity) || quantity <= 0
      || receivedQuantity(item, request) + quantity > item.quantity) {
      throw new AppError('Enter valid quantities within the outstanding amounts for this request.', 400);
    }
    submitted.add(String(itemId));
    const productId = String(item.productId);
    increments.set(productId, (increments.get(productId) || 0) + quantity);
    item.receivedQuantity = receivedQuantity(item, request) + quantity;
  }
  if (!inputs.length) throw new AppError('Enter a positive quantity to receive.', 400);
  const receiving = (await receivingForOrders([order])).get(String(order._id));
  for (const [productId, quantity] of increments) {
    const line = receiving.lines.find((entry) => entry.productId === productId);
    if (!line || line.received + quantity > line.required) throw new AppError('Receipt exceeds the outstanding order quantity.', 400);
  }
  const complete = request.items.every((item) => receivedQuantity(item, request) === item.quantity);
  const receivedAt = new Date();
  const updated = await SupplierOrder.findOneAndUpdate({
    _id: id, status: SUPPLIER_ORDER_STATUS.COLLECTED, __v: request.__v,
  }, {
    $set: {
      items: request.items,
      ...(complete && { status: SUPPLIER_ORDER_STATUS.RECEIVED_AT_WAREHOUSE, receivedAtWarehouseAt: receivedAt }),
    },
    $inc: { __v: 1 },
    $push: { receiptHistory: { operationId: key, receivedAt, receivedBy: actorId, items: inputs } },
  }, { new: true });
  if (!updated) {
    const latest = await requireOrder(id);
    if (latest.receiptHistory.some((entry) => entry.operationId === key)) return serialize(latest);
    throw new AppError('Warehouse quantities changed. Refresh this request and review the outstanding quantities.', 409);
  }
  await audit(actorId, 'SUPPLIER_ORDER_RECEIPT_RECORDED', updated._id, `Recorded warehouse receipt for ${updated.supplierOrderNumber}`);
  await notifyRequest('SUPPLIER_WAREHOUSE_RECEIPT', updated, actorId, key, `Warehouse quantities were received for ${updated.supplierOrderNumber}.`);
  const updatedReceiving = (await receivingForOrders([order])).get(String(order._id));
  if (updatedReceiving?.fullyReceived && updatedReceiving.eligible) {
    await publishSuperAdminEvent('ORDER_DELIVERY_ELIGIBLE', { entityId: order._id, entityType: 'ORDER', actorId,
      message: 'All ordered quantities were received for an order eligible for warehouse delivery assignment.' });
  }
  return serialize(updated);
}

export const recordReceipt = async (id, actorId, payload) => {
  const request = await requireOrder(id);
  const lockKey = `lock:warehouse-receipt:${request.customerOrderId}`;
  const token = randomUUID();
  if (!(await redisClient.acquireLock(lockKey, token, 30))) throw new AppError('A warehouse receipt is already being recorded for this order.', 409);
  try {
    return await applyReceipt(await requireOrder(id), actorId, payload);
  } finally {
    await redisClient.releaseLock(lockKey, token).catch(() => {});
  }
};

export const transition = async (id, status, actorId, reason = '') => {
  if (status === SUPPLIER_ORDER_STATUS.RECEIVED_AT_WAREHOUSE) return recordReceipt(id, actorId);
  const order = await requireOrder(id);
  if (!Object.values(SUPPLIER_ORDER_STATUS).includes(status)) throw new AppError('Invalid supplier order status.', 400);
  if (!(SUPPLIER_ORDER_TRANSITIONS[order.status] || []).includes(status)) throw new AppError(`Cannot move supplier order from ${order.status} to ${status}.`, 400);
  const updates = { status };
  const note = String(reason || '').trim();
  if ([SUPPLIER_ORDER_STATUS.REJECTED, SUPPLIER_ORDER_STATUS.CANCELLED].includes(status)) updates.rejectionReason = note;
  if (status === SUPPLIER_ORDER_STATUS.ACKNOWLEDGED) updates.acknowledgedAt = new Date();
  if (status === SUPPLIER_ORDER_STATUS.COLLECTED) updates.collectedAt = new Date();
  const updated = await SupplierOrder.findOneAndUpdate({ _id: id, status: order.status }, {
    $set: updates, $push: { statusHistory: { status, at: new Date(), actorId, note } },
  }, { new: true });
  if (!updated) throw new AppError('The supplier request changed. Refresh and retry.', 409);
  if ([SUPPLIER_ORDER_STATUS.CANCELLED, SUPPLIER_ORDER_STATUS.REJECTED].includes(status)) {
    await SupplierAllocation.updateMany({ supplierRequestId: id, status: 'ACTIVE' }, { $set: { status: 'CANCELLED', updatedBy: actorId } });
  }
  await audit(actorId, `SUPPLIER_ORDER_${status}`, updated._id, `Supplier order ${updated.supplierOrderNumber} moved to ${status}`);
  await notifyRequest('SUPPLIER_REQUEST_STATUS_CHANGED', updated, actorId, status, `Supplier request ${updated.supplierOrderNumber} moved to ${status.toLowerCase().replaceAll('_', ' ')}.`);
  return serialize(updated);
};

export const isOrderWarehouseReady = async (orderId) => {
  const order = await Order.findById(orderId).lean();
  if (!order) return false;
  const receiving = (await receivingForOrders([order])).get(String(orderId));
  return !receiving.managed || receiving.fullyReceived;
};
