import mongoose from 'mongoose';
import { createHash } from 'node:crypto';
import ReturnRequest, { RETURN_STATUS } from './return.model.js';
import Order from '../order/order.model.js';
import Refund from '../payment/refund.model.js';
import Payment from '../payment/payment.model.js';
import Logistics from '../logistics/logistics.model.js';
import Warehouse from '../warehouse/warehouse.model.js';
import AppError from '../../errors/AppError.js';
import { ORDER_STATUS } from '../../constants/orderStatus.js';
import { PAYMENT_STATUS } from '../../constants/paymentStatus.js';
import { ROLES } from '../../constants/roles.js';
import { restoreStock, reduceStock, withInventoryTransaction } from '../inventory/inventory.service.js';
import { createShipment } from '../logistics/logistics.service.js';
import { createRefund as gatewayCreateRefund, fetchRefund as gatewayFetchRefund } from '../payment/payment.gateway.js';
import { withPaymentOperation } from '../order/paymentOperation.js';
import { logAction } from '../audit/audit.service.js';
import { sendNotification } from '../notification/notification.service.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { redisClient } from '../../config/redis.js';
import { idFromOrderReference, withOrderReference } from '../../utils/orderReference.js';

const ADMIN_ROLES = [ROLES.ADMIN, ROLES.SUPER_ADMIN];
const ELIGIBLE_ORDER_STATUSES = [ORDER_STATUS.DELIVERED, ORDER_STATUS.COMPLETED];

const assertAdmin = user => { if (!ADMIN_ROLES.includes(user?.role)) throw new AppError('Forbidden', 403); };
const addHistory = (request, status, actor, note = '') => request.history.push({ status, actorId: actor?._id, actorRole: actor?.role, note });
const money = value => Math.round((Number(value) + Number.EPSILON) * 100) / 100;
const unitRefundValue = (order, item) => {
  const netUnit = Number(item.finalPrice ?? item.price ?? 0);
  if (item.gstAmount != null && Number(item.quantity || 0) > 0) return money(netUnit + Number(item.gstAmount) / Number(item.quantity));
  const itemSubtotal = Number(order.subtotal || 0);
  const lineBase = netUnit * Number(item.quantity || 0);
  const allocatedTax = itemSubtotal > 0 ? Number(order.taxAmount || 0) * (lineBase / itemSubtotal) : 0;
  return money(netUnit + (Number(item.quantity) ? allocatedTax / Number(item.quantity) : 0));
};

async function notifyCustomer(request, title, message) {
  await sendNotification({ force: true, userId: request.customerId, category: 'ORDER', type: 'ORDER', eventType: `RETURN_${request.status}`, title, message, entityType: 'RETURN_REQUEST', entityId: request._id, actionUrl: `/vendor/returns/${request._id}`, eventKey: `return:${request._id}:${request.status}`, severity: ['REJECTED', 'FAILED'].includes(request.status) ? 'WARNING' : 'INFO' }).catch(() => {});
}
async function audit(action, request, actor, note = '') {
  await logAction({ userId: actor?._id, role: actor?.role, action, entity: 'RETURN_REQUEST', entityId: request._id, details: note || action, data: { orderId: request.orderId, status: request.status } }).catch(() => {});
}

async function remainingItems(order) {
  const requests = await ReturnRequest.find({
    orderId: order._id,
    status: { $nin: [RETURN_STATUS.REJECTED, RETURN_STATUS.CANCELLED, RETURN_STATUS.FAILED] },
  }).select('items').lean();
  const used = new Map();
  for (const request of requests) for (const item of request.items) {
    const id = String(item.orderItemId);
    used.set(id, (used.get(id) ?? 0) + Number(item.requestedQuantity));
  }
  return order.items.map(item => ({
    orderItemId: item._id,
    name: item.name,
    orderedQuantity: item.quantity,
    remainingQuantity: Math.max(0, Number(item.quantity) - (used.get(String(item._id)) ?? 0)),
  }));
}

export async function getReturnEligibility(orderId, user) {
  if (!mongoose.isValidObjectId(orderId)) throw new AppError('Order not found', 404);
  const order = await Order.findOne({ _id: orderId, userId: user._id });
  if (!order) throw new AppError('Order not found', 404);
  if (!ELIGIBLE_ORDER_STATUSES.includes(order.status) || order.paymentStatus !== PAYMENT_STATUS.PAID) {
    throw new AppError('Only paid, delivered orders are eligible for return', 409);
  }
  return { orderNumber: withOrderReference(order).orderNumber, items: await remainingItems(order) };
}

export async function createReturn(data, user) {
  const lockKey = `lock:return:create:${data.orderId}`;
  const lockValue = `${user._id}:${Date.now()}`;
  if (!(await redisClient.acquireLock(lockKey, lockValue, 20))) throw new AppError('A return request for this order is already being processed', 409);
  try {
    const order = await Order.findOne({ _id: data.orderId, userId: user._id });
    if (!order) throw new AppError('Order not found', 404);
    const existingKey = await ReturnRequest.findOne({ orderId: order._id, idempotencyKey: data.idempotencyKey });
    if (existingKey) return existingKey;
    if (!ELIGIBLE_ORDER_STATUSES.includes(order.status)) throw new AppError('Only delivered or completed orders are eligible for return', 409);
    if (order.paymentStatus !== PAYMENT_STATUS.PAID) throw new AppError('Only paid orders are eligible for return', 409);

    const remainingById = new Map((await remainingItems(order)).map(item => [String(item.orderItemId), item.remainingQuantity]));
    const requestedIds = new Set();
    const items = data.items.map(input => {
      if (requestedIds.has(String(input.orderItemId))) throw new AppError('Duplicate return item', 400);
      requestedIds.add(String(input.orderItemId));
      const orderItem = order.items.id(input.orderItemId);
      if (!orderItem) throw new AppError('Order item not found', 400);
      const remaining = remainingById.get(String(orderItem._id)) ?? 0;
      if (input.requestedQuantity > remaining) throw new AppError(`Requested quantity exceeds remaining returnable quantity (${remaining})`, 409);
      return { orderItemId: orderItem._id, productId: orderItem.productId, name: orderItem.name, orderedQuantity: orderItem.quantity, requestedQuantity: input.requestedQuantity, unitRefundAmount: unitRefundValue(order, orderItem) };
    });

    const request = await ReturnRequest.create({ orderId: order._id, customerId: user._id, requestedBy: user._id, reason: data.reason, reasonDetails: data.reasonDetails, requestedResolution: data.requestedResolution, items, idempotencyKey: data.idempotencyKey, history: [{ status: RETURN_STATUS.REQUESTED, actorId: user._id, actorRole: user.role, note: 'Return requested' }] });
    await audit('RETURN_REQUESTED', request, user);
    await notifyCustomer(request, 'Return requested', `Your return request for order ${withOrderReference(order).orderNumber} was submitted.`);
    await publishSuperAdminEvent('RETURN_REQUESTED', { entityType: 'RETURN_REQUEST', entityId: request._id, actorId: user._id, businessKey: 'requested', reference: String(order._id), message: `A return was requested for order #${order._id}.` });
    return request;
  } finally { await redisClient.releaseLock(lockKey, lockValue).catch(() => {}); }
}

export async function listReturns(query, user) {
  const page = Number(query.page || 1); const limit = Math.min(Number(query.limit || 20), 100);
  const filter = ADMIN_ROLES.includes(user.role) ? {} : { customerId: user._id };
  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.search) {
    const reference = idFromOrderReference(query.search);
    if (reference) filter.orderId = reference;
    else if (mongoose.isValidObjectId(query.search)) filter.$or = [{ _id: query.search }, { orderId: query.search }];
    else return { returns: [], pagination: { page, limit, total: 0, pages: 1 } };
  }
  const [items, total] = await Promise.all([
    ReturnRequest.find(filter).select('-idempotencyKey').populate('customerId', 'name email mobile').populate('orderId', 'status totalAmount paymentMethod createdAt').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    ReturnRequest.countDocuments(filter),
  ]);
  return { returns: items.map(item => ({ ...item, orderId: withOrderReference(item.orderId) })), pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } };
}

export async function getReturn(id, user) {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Return request not found', 404);
  const admin = ADMIN_ROLES.includes(user.role);
  const request = await ReturnRequest.findById(id).populate('customerId', 'name email mobile')
    .populate('orderId', admin ? undefined : 'status createdAt')
    .populate('pickupLogisticsId', admin ? undefined : 'status trackingNumber estimatedDelivery')
    .populate('refundId', admin ? undefined : 'amount status refundMethod razorpayRefundId updatedAt')
    .populate('replacementOrderId', admin ? undefined : 'status createdAt').lean();
  if (!request) throw new AppError('Return request not found', 404);
  if (!admin && String(request.customerId?._id || request.customerId) !== String(user._id)) throw new AppError('Forbidden', 403);
  if (!admin) {
    delete request.idempotencyKey;
    request.history = request.history.map(({ _id, status, at, note }) => ({ _id, status, at, ...(status === RETURN_STATUS.REJECTED && { note }) }));
  }
  return { ...request, orderId: withOrderReference(request.orderId), replacementOrderId: withOrderReference(request.replacementOrderId) };
}

export async function addEvidence(id, user, file) {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid return reference', 400);
  const bytes = file?.buffer;
  const png = bytes?.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const jpeg = bytes?.subarray(0, 3).equals(Buffer.from([255, 216, 255]));
  const contentType = png ? 'image/png' : jpeg ? 'image/jpeg' : null;
  if (!contentType || file.mimetype !== contentType) throw new AppError('Choose a JPEG or PNG image.', 400);
  const digest = createHash('sha256').update(bytes).digest('hex');
  const name = file.originalname.replace(/[^a-zA-Z0-9 ._-]/g, '_').slice(0, 120);
  const owned = { _id: id, customerId: user._id };
  const updated = await ReturnRequest.findOneAndUpdate({
    ...owned, status: RETURN_STATUS.REQUESTED, 'evidence.2': { $exists: false }, 'evidence.digest': { $ne: digest },
  }, { $push: { evidence: { name, contentType, digest, data: bytes } } }, { new: true }).select('evidence._id evidence.name evidence.contentType');
  if (updated) return updated.evidence;
  const existing = await ReturnRequest.findOne(owned).select('status evidence._id evidence.name evidence.contentType +evidence.digest');
  if (!existing) throw new AppError('Return request not found', 404);
  if (existing.evidence.some((entry) => entry.digest === digest)) {
    return existing.evidence.map(({ _id, name, contentType }) => ({ _id, name, contentType }));
  }
  throw new AppError('Evidence can be added while awaiting review, up to three images per return.', 409);
}

export async function getEvidence(id, attachmentId, user) {
  if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(attachmentId)) throw new AppError('Invalid evidence reference', 400);
  const filter = { _id: id, 'evidence._id': attachmentId };
  if (!ADMIN_ROLES.includes(user.role)) filter.customerId = user._id;
  const request = await ReturnRequest.findOne(filter).select('evidence._id evidence.contentType evidence.data');
  const evidence = request?.evidence.id(attachmentId);
  if (!evidence?.data) throw new AppError('Evidence not found', 404);
  return evidence;
}

async function loadForAdmin(id, user) { assertAdmin(user); const request = await ReturnRequest.findById(id); if (!request) throw new AppError('Return request not found', 404); return request; }
const requireStatus = (request, allowed) => { if (!allowed.includes(request.status)) throw new AppError(`Return cannot be processed from status ${request.status}`, 409); };

export async function cancelReturn(id, user) {
  const request = await ReturnRequest.findOne({ _id: id, customerId: user._id });
  if (!request) throw new AppError('Return request not found', 404);
  requireStatus(request, [RETURN_STATUS.REQUESTED]);
  const cancelled = await ReturnRequest.findOneAndUpdate({ _id: id, customerId: user._id, status: RETURN_STATUS.REQUESTED }, {
    $set: { status: RETURN_STATUS.CANCELLED },
    $push: { history: { status: RETURN_STATUS.CANCELLED, actorId: user._id, actorRole: user.role, note: 'Cancelled by customer' } },
  }, { new: true });
  if (!cancelled) throw new AppError('This return decision has already changed.', 409);
  await audit('RETURN_CANCELLED', cancelled, user);
  return cancelled;
}

export async function approveReturn(id, user) {
  const pending = await loadForAdmin(id, user); requireStatus(pending, [RETURN_STATUS.REQUESTED]);
  const at = new Date();
  const request = await ReturnRequest.findOneAndUpdate({ _id: id, status: RETURN_STATUS.REQUESTED }, {
    $set: { status: RETURN_STATUS.APPROVED, approvedAt: at, approvedBy: user._id,
      items: pending.items.map((item) => ({ ...item.toObject(), approvedQuantity: item.requestedQuantity })) },
    $push: { history: { status: RETURN_STATUS.APPROVED, actorId: user._id, actorRole: user.role, note: 'Return approved', at } },
  }, { new: true });
  if (!request) throw new AppError('This return decision has already changed.', 409);
  const [order, warehouse] = await Promise.all([Order.findById(request.orderId).populate('userId'), Warehouse.findOne({ isActive: true })]);
  if (order && warehouse) {
    const customerAddress = order.address || order.shippingAddress || {};
    const pickup = await Logistics.findOneAndUpdate(
      { returnRequestId: request._id },
      { $setOnInsert: { orderId: order._id, returnRequestId: request._id, contextType: 'RETURN_PICKUP', warehouseId: warehouse._id, pickupWarehouseId: warehouse._id, pickupWarehouseName: warehouse.name || '', pickupAddress: customerAddress.addressLine || 'Customer address', address: warehouse.location?.address || warehouse.name || 'Return warehouse', customerName: order.userId?.name || customerAddress.name || 'Customer', phone: customerAddress.phone || order.userId?.mobile || 'N/A', trackingNumber: `RET-${request._id}`, status: 'PENDING' } },
      { upsert: true, new: true }
    );
    request.pickupLogisticsId = pickup._id;
  }
  if (request.pickupLogisticsId) await request.save();
  await audit('RETURN_APPROVED', request, user); await notifyCustomer(request, 'Return approved', 'Your return request was approved.'); await publishSuperAdminEvent('RETURN_APPROVED', { entityType: 'RETURN_REQUEST', entityId: request._id, actorId: user._id, businessKey: 'approved', reference: String(request.orderId), message: `Return ${request._id} was approved.` }); return request;
}

export async function rejectReturn(id, note, user) {
  assertAdmin(user);
  const at = new Date();
  const request = await ReturnRequest.findOneAndUpdate({ _id: id, status: RETURN_STATUS.REQUESTED }, {
    $set: { status: RETURN_STATUS.REJECTED, rejectedAt: at, rejectedBy: user._id },
    $push: { history: { status: RETURN_STATUS.REJECTED, actorId: user._id, actorRole: user.role, note, at } },
  }, { new: true });
  if (!request) {
    await loadForAdmin(id, user);
    throw new AppError('This return decision has already changed.', 409);
  }
  await audit('RETURN_REJECTED', request, user, note);
  await notifyCustomer(request, 'Return rejected', note);
  await publishSuperAdminEvent('RETURN_REJECTED', { entityType: 'RETURN_REQUEST', entityId: request._id, actorId: user._id,
    message: 'A return request was rejected.' });
  return request;
}

export async function receiveReturn(id, data, user) {
  const request = await loadForAdmin(id, user); requireStatus(request, [RETURN_STATUS.APPROVED, RETURN_STATUS.PICKUP_ASSIGNED, RETURN_STATUS.PICKED_UP]);
  for (const input of data.items) { const item = request.items.id(input.itemId); if (!item) throw new AppError('Return item not found', 400); if (input.receivedQuantity > item.approvedQuantity) throw new AppError('Received quantity exceeds approved quantity', 400); item.receivedQuantity = input.receivedQuantity; }
  request.status = RETURN_STATUS.RECEIVED; addHistory(request, request.status, user, data.note || 'Return received'); await request.save(); await audit('RETURN_RECEIVED', request, user); await notifyCustomer(request, 'Return received', 'Your returned items were received for inspection.'); return request;
}

export async function inspectReturn(id, data, user) {
  const target = await loadForAdmin(id, user);
  return withPaymentOperation(target.orderId, () => inspectLocked(id, data, user));
}

async function inspectLocked(id, data, user) {
  const request = await loadForAdmin(id, user); requireStatus(request, [RETURN_STATUS.RECEIVED]);
  for (const input of data.items) { const item = request.items.id(input.itemId); if (!item) throw new AppError('Return item not found', 400); if (input.acceptedQuantity > item.receivedQuantity) throw new AppError('Accepted quantity exceeds received quantity', 400); item.acceptedQuantity = input.acceptedQuantity; item.rejectedQuantity = item.receivedQuantity - input.acceptedQuantity; item.condition = input.condition; item.inspectionNotes = input.notes || ''; }
  if (!request.items.some(item => item.acceptedQuantity > 0)) throw new AppError('At least one received item must be accepted before resolution', 409);
  if (!request.inventoryRestored) { for (const item of request.items) if (item.acceptedQuantity > 0 && item.condition === 'SELLABLE') await restoreStock(item.productId, item.acceptedQuantity); request.inventoryRestored = true; }
  request.finalResolution = data.resolution; request.status = RETURN_STATUS.RESOLUTION_PENDING; request.inspectedAt = new Date(); request.inspectedBy = user._id; addHistory(request, request.status, user, data.note || 'Inspection completed'); await request.save(); await audit('RETURN_INSPECTED', request, user); await notifyCustomer(request, 'Return inspected', `Inspection completed. Resolution: ${data.resolution}.`); await publishSuperAdminEvent('RETURN_INSPECTION_REQUIRED', { entityType: 'RETURN_REQUEST', entityId: request._id, actorId: user._id, businessKey: 'inspected', reference: String(request.orderId), message: `Return ${request._id} was inspected and awaits resolution.` }); return request;
}

async function recordGatewayResult(refund, result) {
  if (!result?.id || result.payment_id !== refund.razorpayPaymentId || result.currency !== 'INR'
    || money(result.amount) !== refund.amount || (refund.razorpayRefundId && refund.razorpayRefundId !== result.id)) return;
  refund.razorpayRefundId = result.id;
  if (result.status === 'processed') await refund.markSuccess(result.id, result);
  else if (result.status === 'failed') await refund.markFailed({ message: 'Provider confirmed refund failure', code: 'GATEWAY_REFUND_FAILED' });
  else await refund.save();
}

async function finishRefund(request, refund, user) {
  if (!['SUCCESS', 'FAILED'].includes(refund.status) || request.status !== RETURN_STATUS.REFUND_PENDING) return;
  const completed = refund.status === 'SUCCESS';
  request.status = completed ? RETURN_STATUS.REFUNDED : RETURN_STATUS.FAILED;
  addHistory(request, request.status, user, completed ? 'Refund completed' : 'Provider confirmed refund failure');
  await request.save();
  await audit(completed ? 'RETURN_REFUNDED' : 'RETURN_REFUND_FAILED', request, user ?? { _id: refund.initiatedBy });
  await notifyCustomer(request, completed ? 'Refund completed' : 'Refund needs attention',
    completed ? 'Your approved refund was processed.' : 'Contact support with your order reference.');
  await publishSuperAdminEvent(completed ? 'RETURN_RESOLVED' : 'RETURN_RESOLUTION_FAILED', {
    entityType: 'RETURN_REQUEST', entityId: request._id, actorId: user?._id ?? refund.initiatedBy, businessKey: String(refund._id),
    message: completed ? 'The provider confirmed a return refund.' : 'The provider reported that a return refund failed.',
  }).catch(() => {});
}

export async function recordReturnRefundWebhook(event) {
  const entity = event.payload?.refund?.entity;
  if (!entity?.id || !entity.payment_id || !Number.isSafeInteger(entity.amount) || entity.amount <= 0
    || entity.currency !== 'INR' || event.payload?.payment?.entity?.captured === false) return;
  const associations = [{ razorpayRefundId: entity.id }];
  const requestId = /^return_([0-9a-f]{24})$/.exec(entity.receipt ?? '')?.[1];
  if (requestId) associations.push({ returnRequestId: requestId });
  const listed = await Refund.findOne({
    returnRequestId: { $exists: true }, refundMethod: 'GATEWAY', razorpayPaymentId: entity.payment_id, $or: associations,
  }).select('orderId').lean();
  if (!listed) return;
  await withPaymentOperation(listed.orderId, async () => {
    const refund = await Refund.findById(listed._id);
    const request = await ReturnRequest.findById(refund.returnRequestId);
    if (!request || String(request.refundId) !== String(refund._id) || request.finalResolution !== 'REFUND') return;
    if (refund.status === 'PROCESSING') {
      const status = event.event === 'refund.processed' ? 'processed' : event.event === 'refund.failed' ? 'failed' : 'pending';
      await recordGatewayResult(refund, { id: entity.id, payment_id: entity.payment_id, currency: entity.currency, amount: entity.amount / 100, status });
    }
    await finishRefund(request, refund);
  });
}

export async function refundReturn(id, user) {
  const target = await loadForAdmin(id, user);
  return withPaymentOperation(target.orderId, async order => {
    const request = await loadForAdmin(id, user);
    if (request.finalResolution !== 'REFUND' || request.replacementOrderId) throw new AppError('Return is not approved for refund', 409);
    if ([RETURN_STATUS.REFUNDED, RETURN_STATUS.FAILED].includes(request.status) && request.refundId) return request;
    requireStatus(request, [RETURN_STATUS.RESOLUTION_PENDING, RETURN_STATUS.REFUND_PENDING]);

    let refund = await Refund.findOne({ returnRequestId: request._id });
    let created = false;
    if (!refund) {
      const amount = money(request.items.reduce((sum, item) => sum + item.unitRefundAmount * item.acceptedQuantity, 0));
      if (amount <= 0) throw new AppError('No refundable quantity', 409);
      const prior = await Refund.find({ orderId: order._id, status: { $ne: 'FAILED' } }).select('amount razorpayPaymentId').lean();
      const total = money(prior.reduce((sum, item) => sum + item.amount, 0));
      if (money(total + amount) > money(order.totalAmount)) throw new AppError('Refund exceeds the remaining order value', 409);

      const payment = await Payment.findOne({ orderId: order._id, status: 'SUCCESS', razorpayPaymentId: { $type: 'string' } }).sort({ createdAt: -1 });
      const previouslyAllocated = prior.filter(item => item.razorpayPaymentId === payment?.razorpayPaymentId)
        .reduce((sum, item) => sum + item.amount, 0);
      const online = ['ONLINE', 'RAZORPAY', 'UPI', 'CARD', 'HYBRID'].includes(order.paymentMethod)
        && payment?.razorpayPaymentId && money(previouslyAllocated + amount) <= money(payment.amount);
      refund = await Refund.create({
        orderId: order._id, paymentId: payment?._id, userId: order.userId, amount,
        refundType: amount === order.totalAmount ? 'FULL' : 'PARTIAL',
        status: online ? 'PROCESSING' : 'MANUAL_REFUND_REQUIRED',
        razorpayPaymentId: online ? payment.razorpayPaymentId : undefined,
        reason: `Return ${request._id}`, initiatedBy: user._id, returnRequestId: request._id,
        refundMethod: online ? 'GATEWAY' : order.paymentMethod === 'CREDIT' ? 'CREDIT' : 'MANUAL',
        inventoryRestored: request.inventoryRestored,
      });
      created = true;
    }
    if (!request.refundId) {
      request.refundId = refund._id;
      request.refundAmount = refund.amount;
      request.status = RETURN_STATUS.REFUND_PENDING;
      addHistory(request, request.status, user, refund.refundMethod === 'GATEWAY' ? 'Refund submitted for processing' : 'Manual refund required');
      await request.save();
      await audit('RETURN_REFUND_INITIATED', request, user);
      await notifyCustomer(request, 'Refund pending', 'Your approved refund is awaiting processing.');
      if (refund.status === 'MANUAL_REFUND_REQUIRED') {
        await publishSuperAdminEvent('RETURN_REFUND_ACTION', {
          entityType: 'RETURN_REQUEST', entityId: request._id, actorId: user._id, businessKey: String(refund._id),
          reference: String(order._id), message: 'An approved return refund requires manual processing.',
        }).catch(() => {});
      }
    }
    if (refund.status === 'PROCESSING') {
      let result;
      try {
        if (created) result = await gatewayCreateRefund({
          paymentId: refund.razorpayPaymentId, amount: refund.amount,
          notes: { order_id: String(order._id), return_request_id: String(request._id) },
          receipt: `return_${request._id}`,
        });
        else if (refund.razorpayRefundId) result = await gatewayFetchRefund(refund.razorpayRefundId);
      } catch {
        // A timeout or connection failure may arrive after the provider accepted the refund.
      }
      await recordGatewayResult(refund, result);
      if (refund.status === 'PROCESSING' && !refund.razorpayRefundId) {
        await publishSuperAdminEvent('RETURN_REFUND_ACTION', {
          entityType: 'RETURN_REQUEST', entityId: request._id, actorId: user._id,
          businessKey: String(refund._id), reference: String(order._id),
          message: 'Verify the return refund in the provider dashboard before retrying any transfer.',
        }).catch(() => {});
      }
    }
    await finishRefund(request, refund, user);
    return request;
  });
}

export async function replaceReturn(id, user) {
  const target = await loadForAdmin(id, user);
  return withPaymentOperation(target.orderId, async original => {
    const request = await loadForAdmin(id, user);
    if (request.replacementOrderId) return request;
    requireStatus(request, [RETURN_STATUS.RESOLUTION_PENDING, RETURN_STATUS.REPLACEMENT_PENDING]);
    if (request.finalResolution !== 'REPLACEMENT' || request.refundId) throw new AppError('Return is not approved for replacement', 409);
    let replacement = await Order.findOne({ returnRequestId: request._id });
    if (!replacement) {
      const items = request.items.filter(item => item.acceptedQuantity > 0).map(item => ({
        productId: item.productId, name: item.name, price: 0, finalPrice: 0, quantity: item.acceptedQuantity,
      }));
      replacement = await withInventoryTransaction(async session => {
        for (const item of items) {
          await reduceStock(item.productId, item.quantity, { session });
        }
        const [created] = await Order.create([{
          userId: original.userId, items, totalAmount: 0, subtotal: 0, taxAmount: 0, paymentMethod: original.paymentMethod,
          paymentStatus: PAYMENT_STATUS.PAID, status: ORDER_STATUS.CONFIRMED, address: original.address,
          shippingAddress: original.shippingAddress, returnRequestId: request._id,
          replacementForOrderId: original._id, metadata: { replacement: true },
        }], { session });
        return created;
      });
    }
    await createShipment(replacement, await Warehouse.find({ isActive: true }));
    request.replacementOrderId = replacement._id;
    request.items.forEach(item => { item.replacementQuantity = item.acceptedQuantity; });
    request.status = RETURN_STATUS.REPLACEMENT_CREATED;
    addHistory(request, request.status, user, 'Replacement order created');
    await request.save();
    await audit('RETURN_REPLACEMENT_CREATED', request, user);
    const reference = withOrderReference(replacement).orderNumber;
    await notifyCustomer(request, 'Replacement created', `Replacement order ${reference} was created.`);
    await publishSuperAdminEvent('RETURN_REPLACEMENT_CREATED', {
      entityType: 'RETURN_REQUEST', entityId: request._id, actorId: user._id, businessKey: String(replacement._id),
      reference: String(original._id), message: `Replacement order ${reference} was created.`,
    }).catch(() => {});
    return request;
  });
}
