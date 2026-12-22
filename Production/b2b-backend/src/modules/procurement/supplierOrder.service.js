import mongoose from 'mongoose';
import SupplierOrder from './supplierOrder.model.js';
import SupplierReceiptEvidence from './supplierReceiptEvidence.model.js';
import Order from '../order/order.model.js';
import Product from '../product/product.model.js';
import Supplier from '../supplier/supplier.model.js';
import SupplierProduct from '../supplier/supplierProduct.model.js';
import Audit from '../audit/audit.model.js';
import AppError from '../../errors/AppError.js';
import { withOrderReference } from '../../utils/orderReference.js';
import { compareSuppliersForProduct } from '../supplier/supplierProduct.service.js';
import { SUPPLIER_STATUS } from '../../constants/supplierStatus.js';
import { SUPPLIER_PRODUCT_STATUS } from '../../constants/supplierProductStatus.js';
import { SUPPLIER_ORDER_STATUS, SUPPLIER_ORDER_TRANSITIONS } from '../../constants/supplierOrderStatus.js';
import { orderCanBeProcured, receivedQuantity, receivingForOrders, supplierPayable, summarizeReceiving } from './orderReceiving.js';
import { createHash, randomUUID } from 'node:crypto';
import SupplierAllocation from './supplierAllocation.model.js';
import { allocate, createRequests, requireDispatchableOrder } from './supplierAllocation.service.js';
import Warehouse from '../warehouse/warehouse.model.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { emitToSocketAudience } from '../../config/realtime.js';
import { addStock, withInventoryTransaction } from '../inventory/inventory.service.js';
import { sendEmail } from '../../services/email.service.js';
import { sendNotification } from '../notification/notification.service.js';

async function notifyRequest(event, request, actorId, businessKey, message) {
  const supplier = await Supplier.findOne({ _id: request.supplierId, archivedAt: null, status: 'ACTIVE' }).select('userId').lean();
  emitToSocketAudience('order:operationsUpdated', { orderId: String(request.customerOrderId) }, [supplier?.userId], { operators: true });
  await publishSuperAdminEvent(event, {
    entityType: 'SUPPLIER_ORDER', entityId: request._id, orderId: request.customerOrderId,
    actorId, businessKey, message, status: request.status,
  });
  if (request.status === 'SENT' && supplier?.userId) {
    await sendNotification({ userId: supplier.userId, type: 'SYSTEM', category: 'SYSTEM', title: 'New procurement request',
      message: `Review supplier request ${request.supplierOrderNumber}.`, actionUrl: '/supplier-dashboard/my?section=requests',
      eventKey: `supplier-request:${request._id}:sent` }).catch(() => {});
  }
}

async function supplierProfile(userId) {
  const links = await Supplier.find({ userId, archivedAt: null, status: 'ACTIVE' }).select('_id').limit(2).lean();
  if (links.length !== 1) throw new AppError('An active linked supplier profile is required.', 403);
  return links[0]._id;
}

export async function supplierRequests(userId, { page = 1, limit = 10 }) {
  const supplierId = await supplierProfile(userId);
  const filter = { supplierId, status: { $nin: ['PENDING', 'ASSIGNED'] } };
  const [requests, total] = await Promise.all([
    SupplierOrder.find(filter).select('supplierOrderNumber status items createdAt warehouseDestination rejectionReason statusHistory.at statusHistory.status')
      .sort({ createdAt: -1, _id: -1 }).skip((Number(page) - 1) * Number(limit)).limit(Number(limit)).lean(),
    SupplierOrder.countDocuments(filter),
  ]);
  return { requests, total, pages: Math.max(1, Math.ceil(total / Number(limit))) };
}

export async function initiateSupplierPayment(id, actorId, method) {
  validId(id, 'supplier request');
  if (method !== 'BANK_TRANSFER') throw new AppError('Select an available settlement method.', 400);
  return withInventoryTransaction(async (session) => {
    const request = await SupplierOrder.findById(id).session(session);
    if (!request) throw new AppError('Supplier request not found.', 404);
    if (request.payment) return request.payment;
    const payable = supplierPayable(request);
    if (!payable.eligible) throw new AppError('Confirm all warehouse receipts before initiating supplier payment.', 409);
    const supplier = await Supplier.exists({ _id: request.supplierId, isDeleted: { $ne: true }, archivedAt: null, status: SUPPLIER_STATUS.ACTIVE }).session(session);
    if (!supplier) throw new AppError('An active supplier is required for settlement.', 409);
    request.payment = { reference: 'SP-' + randomUUID(), status: 'PENDING_EXTERNAL', method, amountMinor: payable.amountMinor,
      initiatedAt: new Date(), initiatedBy: actorId };
    await request.save({ session });
    await Audit.create([{ userId: actorId, action: 'SUPPLIER_PAYMENT_INITIATED', entity: 'SUPPLIER_ORDER',
      entityId: request._id, details: 'Supplier payment intent recorded for external settlement.', severity: 'INFO' }], { session });
    return request.payment;
  });
}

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

const buildMessage = (order, destination, orderReference) => [
  'DailyDropp', 'Supplier Order Request', `Reference: ${order.supplierOrderNumber}`,
  `Customer order: ${orderReference}`,
  ...order.items.map((item) => `${item.productNameSnapshot} · ${item.quantity} ${item.unitSnapshot || 'units'} · INR ${item.unitSupplierPrice.toFixed(2)} each`),
  `Total: INR ${order.totalSupplierCost.toFixed(2)}`, `Delivery: ${destination}`, 'Please confirm when ready.',
].join('\n');

async function prepareCommunication(id, actorId, channel) {
  validId(id, 'supplier order');
  return withInventoryTransaction(async (session) => {
    const order = await SupplierOrder.findById(id).session(session);
    if (!order) throw new AppError('Supplier order not found.', 404);
    if (!['ASSIGNED', 'SENT'].includes(order.status)) throw new AppError('This supplier request is no longer awaiting dispatch or a response.', 409);
    const customerOrder = await requireDispatchableOrder(order.customerOrderId, session);
    const supplier = await Supplier.findOne({ _id: order.supplierId, status: SUPPLIER_STATUS.ACTIVE, archivedAt: null })
      .select('phone email').session(session).lean();
    if (!supplier) throw new AppError('The supplier is no longer active.', 409);
    const warehouse = await Warehouse.findOne({
      ...(order.receivingWarehouseId ? { _id: order.receivingWarehouseId } : { isDeliveryOrigin: true }),
      isActive: true,
    }).select('name location.address').session(session).lean();
    const destination = warehouse?.location?.address || warehouse?.name || 'DailyDropp Warehouse';
    if (warehouse) order.receivingWarehouseId = warehouse._id;
    order.warehouseDestination = destination;
    const message = buildMessage(order, destination, withOrderReference(customerOrder).orderNumber);
    let url;
    if (channel === 'WHATSAPP') {
      const phone = String(supplier.phone || '').trim();
      const digits = phone.replace(/\D/g, '');
      const number = digits.length === 10 && !phone.startsWith('+') ? `91${digits}` : digits;
      if (!/^[1-9]\d{7,14}$/.test(number)) throw new AppError('Supplier phone number is unavailable.', 400);
      url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
      order.whatsappStatus = 'MESSAGE_GENERATED';
      order.whatsappMessage = message;
      order.whatsappGeneratedAt = new Date();
    } else {
      const email = String(supplier.email || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AppError('Supplier email address is unavailable.', 400);
      const subject = `DailyDropp procurement request ${order.supplierOrderNumber}`;
      url = `mailto:${email.split('@').map(encodeURIComponent).join('@')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    }
    order.communicationHistory.push({ channel, action: 'DRAFT_PREPARED', actorId, at: new Date() });
    await order.save({ session });
    return channel === 'WHATSAPP' ? { supplierOrder: serialize(order), whatsappUrl: url } : { emailUrl: url };
  });
}

export const generateWhatsApp = (id, actorId) => prepareCommunication(id, actorId, 'WHATSAPP');
export const composeEmail = (id, actorId) => prepareCommunication(id, actorId, 'EMAIL');

export async function dispatchEmail(id, actorId) {
  const existing = await requireOrder(id);
  if (existing.communicationHistory.some((entry) => entry.channel === 'EMAIL' && entry.action === 'DISPATCHED')) {
    return existing.status === 'ASSIGNED' ? transition(id, 'SENT', actorId, 'Email provider confirmed dispatch.', { channel: 'EMAIL' }) : serialize(existing);
  }
  const { emailUrl } = await composeEmail(id, actorId);
  const draft = new URL(emailUrl);
  try {
    await sendEmail({
      to: decodeURIComponent(draft.pathname),
      subject: draft.searchParams.get('subject'),
      message: draft.searchParams.get('body'),
      idempotencyKey: 'procurement-' + id,
    });
  } catch {
    await recordCommunicationFailure(id, actorId, { channel: 'EMAIL', note: 'Email provider did not confirm dispatch.' });
    throw new AppError('Email dispatch could not be confirmed. Retry when email delivery is available.', 502);
  }
  await SupplierOrder.updateOne({ _id: id, communicationHistory: { $not: { $elemMatch: { channel: 'EMAIL', action: 'DISPATCHED' } } } }, {
    $push: { communicationHistory: { channel: 'EMAIL', action: 'DISPATCHED', actorId, at: new Date() } },
  });
  return transition(id, 'SENT', actorId, 'Email provider confirmed dispatch.', { channel: 'EMAIL' });
}
export async function recordCommunicationFailure(id, actorId, { channel, note }) {
  const order = await requireOrder(id);
  const updated = await SupplierOrder.findOneAndUpdate({ _id: id, status: { $in: ['ASSIGNED', 'SENT'] },
    'deliveryFailure.note': { $ne: note } }, {
    $set: { deliveryFailure: { channel, note, at: new Date() } },
    $push: { communicationHistory: { channel, action: 'DELIVERY_FAILED', actorId, note, at: new Date() } },
  }, { new: true });
  if (!updated && order.deliveryFailure?.note === note) return serialize(order);
  if (!updated) throw new AppError('A communication failure can only be recorded while a request is ready to send or awaiting a response.', 409);
  emitToSocketAudience('order:operationsUpdated', { orderId: String(updated.customerOrderId) }, [], { operators: true });
  return serialize(updated);
}

export async function markWhatsAppOpened(id, actorId) {
  const order = await requireOrder(id);
  if (!order.whatsappGeneratedAt) throw new AppError('Prepare a WhatsApp draft first.', 409);
  const updated = await SupplierOrder.findOneAndUpdate({ _id: id, status: order.status }, {
    $set: { whatsappStatus: 'WHATSAPP_OPENED', whatsappOpenedAt: new Date() },
    $push: { communicationHistory: { channel: 'WHATSAPP', action: 'LINK_OPENED', actorId, at: new Date() } },
  }, { new: true });
  if (!updated) throw new AppError('The supplier request changed. Refresh and retry.', 409);
  return serialize(updated);
}

function receiptAttachment(file) {
  if (!file) return null;
  const data = file.buffer;
  const png = data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const jpeg = data.subarray(0, 3).equals(Buffer.from([255, 216, 255]));
  const pdf = data.subarray(0, 5).toString('ascii') === '%PDF-';
  const contentType = png ? 'image/png' : jpeg ? 'image/jpeg' : pdf ? 'application/pdf' : null;
  if (!contentType || file.mimetype !== contentType) throw new AppError('Choose a JPEG, PNG or PDF attachment.', 400);
  const extension = png ? 'png' : jpeg ? 'jpg' : 'pdf';
  const name = file.originalname.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9 _-]/g, '_').trim().slice(0, 100) || 'receipt';
  return { data, contentType, name: `${name}.${extension}`, digest: createHash('sha256').update(data).digest('hex') };
}

export async function getReceiptEvidence(id, evidenceId) {
  const file = await SupplierReceiptEvidence.findOne({ _id: evidenceId, supplierRequestId: id }).select('+data');
  if (!file) throw new AppError('Receipt attachment not found.', 404);
  return file;
}

export const recordReceipt = async (id, actorId, { operationId = 'receive-all', items, note = '', deliveryReference = '', receivedAt } = {}, file) => {
  validId(id, 'supplier order');
  const attachment = receiptAttachment(file);
  const quantities = (row) => [Number(row.quantity || 0), Number(row.damaged || 0), Number(row.rejected || 0), Number(row.shortage || 0)];
  const signature = (rows) => rows.map((row) => [String(row.itemId), ...quantities(row)].join(':')).sort().join(',');
  if (items?.some((row) => row.delivered != null && row.delivered !== quantities(row).slice(0, 3).reduce((total, quantity) => total + quantity, 0))) {
    throw new AppError('Delivered quantity must match the accepted, damaged and rejected quantities.', 400);
  }
  const date = receivedAt ? new Date(receivedAt) : new Date();
  if (!Number.isFinite(date.valueOf()) || date > new Date()) throw new AppError('Enter a valid receiving date in the past or today.', 400);
  const { request, order, replay } = await withInventoryTransaction(async (session) => {
    const request = await SupplierOrder.findById(id).session(session);
    if (!request) throw new AppError('Supplier order not found.', 404);
    const previous = request.receiptHistory.find((receipt) => receipt.operationId === operationId);
    if (previous) {
      if (items && (signature(previous.items) !== signature(items) || (previous.note || '') !== note
        || (previous.deliveryReference || '') !== deliveryReference || (receivedAt && +previous.receivedAt !== +date)
        || Boolean(previous.evidence?.id) !== Boolean(attachment)
        || (attachment && previous.evidence?.digest !== attachment.digest))) {
        throw new AppError('This receipt key is already in use for different receipt information.', 409);
      }
      return { request, replay: true };
    }
    if (request.status !== SUPPLIER_ORDER_STATUS.COLLECTED) throw new AppError('Receipt can only be recorded after supplier dispatch.', 409);
    const order = await Order.findOneAndUpdate({ _id: request.customerOrderId, supplierAllocationLock: { $ne: true } },
      { $inc: { __v: 1 } }, { session, timestamps: false }).lean();
    if (!order || !orderCanBeProcured(order)) throw new AppError('The customer order cannot receive stock.', 409);
    const requests = await SupplierOrder.find({ customerOrderId: order._id }).session(session).lean();
    const orderRemaining = new Map(summarizeReceiving(order, requests).lines.map((row) => [row.productId, row.required - row.received]));
    const inputs = items || request.items.map((item) => ({
      itemId: item._id, quantity: item.quantity - receivedQuantity(item, request),
    })).filter((item) => item.quantity > 0);
    if (!inputs.length && !note) throw new AppError('Enter receipt quantities or a receiving note.', 400);
    const submitted = new Set();
    const entries = [];
    for (const input of inputs) {
      const { itemId } = input;
      const [quantity, damaged, rejected, shortage] = quantities(input);
      const item = request.items.id(itemId);
      const total = quantity + damaged + rejected + shortage;
      if (!item || submitted.has(String(itemId)) || !quantities(input).every((value) => Number.isInteger(value) && value >= 0)
        || total > item.quantity - receivedQuantity(item, request) || (!total && !note)) {
        throw new AppError('Accepted and discrepancy quantities must fit within the outstanding amount.', 400);
      }
      submitted.add(String(itemId));
      const productId = String(item.productId);
      if (quantity > (orderRemaining.get(productId) ?? 0)) throw new AppError('Receipt exceeds the outstanding order quantity.', 400);
      orderRemaining.set(productId, (orderRemaining.get(productId) ?? 0) - quantity);
      item.receivedQuantity = receivedQuantity(item, request) + quantity;
      entries.push({ itemId, allocationId: item.allocationId, productId, quantity, delivered: quantity + damaged + rejected, damaged, rejected, shortage });
    }
    const warehouseFilter = request.receivingWarehouseId ? { _id: request.receivingWarehouseId } : { isDeliveryOrigin: true };
    const warehouse = await Warehouse.findOne({ ...warehouseFilter, isActive: true }).select('_id').session(session).lean();
    if (!warehouse && entries.some((entry) => entry.quantity > 0)) throw new AppError('An active receiving warehouse is required.', 409);
    for (const entry of entries) {
      if (!entry.quantity) continue;
      const inventory = await addStock({ productId: entry.productId, warehouseId: warehouse._id, stock: entry.quantity }, { session });
      entry.inventoryId = inventory._id;
    }
    let evidence;
    if (attachment) {
      const [created] = await SupplierReceiptEvidence.create([{ supplierRequestId: id, name: attachment.name,
        contentType: attachment.contentType, data: attachment.data }], { session });
      evidence = { id: created._id, name: attachment.name, digest: attachment.digest };
    }
    request.receiptHistory.push({ operationId, receivedAt: date, receivedBy: actorId, items: entries, note, evidence,
      deliveryReference, warehouseId: warehouse?._id });
    if (request.items.every((item) => receivedQuantity(item, request) === item.quantity)) {
      request.status = SUPPLIER_ORDER_STATUS.RECEIVED_AT_WAREHOUSE;
      request.receivedAtWarehouseAt = date;
      request.statusHistory.push({ status: request.status, at: new Date(), actorId });
    }
    await request.save({ session });
    await Audit.create([{ userId: actorId, action: 'SUPPLIER_ORDER_RECEIPT_RECORDED', entity: 'SUPPLIER_ORDER',
      entityId: request._id, details: `Recorded warehouse receipt for ${request.supplierOrderNumber}`, severity: 'INFO' }], { session });
    return { request, order };
  });
  if (!replay) {
    await notifyRequest('SUPPLIER_WAREHOUSE_RECEIPT', request, actorId, operationId, `Warehouse receipt recorded for ${request.supplierOrderNumber}.`);
    const receiving = (await receivingForOrders([order])).get(String(order._id));
    if (receiving?.fullyReceived && receiving.eligible) {
      await publishSuperAdminEvent('ORDER_DELIVERY_ELIGIBLE', { entityId: order._id, entityType: 'ORDER', actorId,
        message: 'All ordered quantities were received for an order eligible for warehouse delivery assignment.' });
    }
  }
  return serialize(request);
};

export const transition = async (id, status, actorId, reason = '', { supplierOnly = false, adminOnly = false, channel } = {}) => {
  const supplierId = supplierOnly ? await supplierProfile(actorId) : null;
  if (adminOnly && status === 'RECEIVED_AT_WAREHOUSE') throw new AppError('Record explicit warehouse quantities through the receipt endpoint.', 403);
  if (adminOnly && status === 'SENT' && !['WHATSAPP', 'EMAIL'].includes(channel)) throw new AppError('Choose a communication channel.', 403);
  if (supplierOnly && !['CONFIRMED', 'REJECTED'].includes(status)) throw new AppError('Suppliers can only accept or reject a request.', 403);
  if (status === SUPPLIER_ORDER_STATUS.RECEIVED_AT_WAREHOUSE) return recordReceipt(id, actorId);
  const order = await requireOrder(id);
  if (status === 'SENT' && order.status === 'SENT' && !order.deliveryFailure?.at) return serialize(order);
  if (status === 'SENT' && ['WHATSAPP', 'EMAIL'].includes(channel)
    && !order.communicationHistory.some((entry) => entry.channel === channel && entry.action === 'DRAFT_PREPARED')) {
    throw new AppError('Prepare the selected communication draft first.', 409);
  }
  if (supplierOnly && String(order.supplierId) !== String(supplierId)) throw new AppError('Supplier request not found.', 404);
  if (supplierOnly && !['SENT', 'ACKNOWLEDGED'].includes(order.status)) throw new AppError('This request is no longer awaiting a response.', 409);
  if (!Object.values(SUPPLIER_ORDER_STATUS).includes(status)) throw new AppError('Invalid supplier order status.', 400);
  if (!(supplierOnly && status === 'CONFIRMED' && order.status === 'SENT')
    && !(status === 'SENT' && order.status === 'SENT' && order.deliveryFailure?.at)
    && !(SUPPLIER_ORDER_TRANSITIONS[order.status] || []).includes(status)) throw new AppError(`Cannot move supplier order from ${order.status} to ${status}.`, 400);
  const updates = { status };
  const note = String(reason || '').trim();
  if ([SUPPLIER_ORDER_STATUS.REJECTED, SUPPLIER_ORDER_STATUS.CANCELLED].includes(status)) updates.rejectionReason = note;
  if (status === SUPPLIER_ORDER_STATUS.ACKNOWLEDGED) updates.acknowledgedAt = new Date();
  if (status === SUPPLIER_ORDER_STATUS.COLLECTED) updates.collectedAt = new Date();
  const releasesAllocation = [SUPPLIER_ORDER_STATUS.CANCELLED, SUPPLIER_ORDER_STATUS.REJECTED].includes(status);
  const change = async (session) => {
    if (status === 'SENT') await requireDispatchableOrder(order.customerOrderId, session);
    if (releasesAllocation) await Order.updateOne({ _id: order.customerOrderId }, { $inc: { __v: 1 } }, { session, timestamps: false });
    const updated = await SupplierOrder.findOneAndUpdate({ _id: id, status: order.status, ...(supplierId && { supplierId }) }, {
      $set: updates,
      ...(['SENT', 'ACKNOWLEDGED', 'CONFIRMED', 'REJECTED', 'CANCELLED'].includes(status) && { $unset: { deliveryFailure: 1 } }),
      $push: { statusHistory: { status, at: new Date(), actorId, note, ...(status === 'SENT' && { channel: channel || 'PORTAL' }) } },
    }, { new: true, session });
    if (!updated) throw new AppError('The supplier request changed. Refresh and retry.', 409);
    if (releasesAllocation) await SupplierAllocation.updateMany({ supplierRequestId: id, status: 'ACTIVE' },
      { $set: { status: 'CANCELLED', updatedBy: actorId } }, { session });
    return updated;
  };
  const updated = releasesAllocation || status === 'SENT' ? await withInventoryTransaction(change) : await change(null);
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
