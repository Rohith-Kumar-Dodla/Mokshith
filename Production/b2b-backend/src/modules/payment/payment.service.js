import { createHash } from 'node:crypto';
import { withPaymentOperation } from '../order/paymentOperation.js';
import { assertActiveInventoryReservation, finalizeReservation, releaseReservation, withInventoryTransaction } from '../inventory/inventory.service.js';
import * as repo from './payment.repository.js';
import * as gateway from './payment.gateway.js';
import AppError from '../../errors/AppError.js';
import Refund from './refund.model.js';
import { restoreConsumedReservation } from '../inventory/inventory.service.js';
import mongoose from 'mongoose';
import { logger } from '../../config/logger.js';
import { emitToSocketAudience } from '../../config/realtime.js';

import Order from '../order/order.model.js';
import Cart from '../cart/cart.model.js';
import * as creditRepo from '../credit/credit.repository.js';

import { sendNotification } from '../notification/notification.service.js';
import { TEMPLATES } from '../notification/notification.templates.js';
import { ORDER_STATUS } from '../../constants/orderStatus.js';
import { PAYMENT_STATUS } from '../../constants/paymentStatus.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { env } from '../../config/env.js';

export const createRazorpayOrder = async (amount, userId, orderId = null) => {
  if (orderId) {
    return withPaymentOperation(orderId, async (order, protectSideEffects) => {
      assertPaymentOwner(order, userId);
      assertAwaitingGatewayPayment(order);
      assertCheckoutWindow(order);
      if (order.metadata?.inventoryReservationRequired) await assertActiveInventoryReservation(order._id);
      const pending = await findOpenGatewayPayment(order._id);
      if (pending) return await reusableGateway(pending);
      if (order.paymentMethod === 'HYBRID') throw new AppError('Initialize the credit portion of this order first', 409);
      return createGatewayOrder(order.totalAmount, userId, order, protectSideEffects);
    });
  }
  return createGatewayOrder(amount, userId);
};

async function createGatewayOrder(amount, userId, existingOrder, protectSideEffects) {
  // Razorpay minimum amount is 100 paise (₹1)
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount < 1) {
    throw new AppError('Minimum payment amount is ₹1', 400);
  }

  try {
    const start = Date.now();
    logger.debug('START createRazorpayOrder', { amount: numericAmount, userId });
    const order = await gateway.createPaymentOrder({ 
      amount: numericAmount,
      receipt: `rcpt_${userId.toString().slice(-6)}_${Date.now()}` // Shortened to fit Razorpay's 40-char limit
    });
    const duration = Date.now() - start;
    logger.debug('END createRazorpayOrder', { amount, userId, durationMs: duration });
    if (duration > 1000) {
      logger.warn('Slow operation: createRazorpayOrder took >1s', { amount, userId, durationMs: duration });
    }
    // Backwards-compatibility: include common property names expected by callers/tests
    order.razorpayOrderId = order.gatewayOrderId || order.id || order.order_id;

    if (existingOrder) {
      protectSideEffects();
      // Increment paymentAttempts safely
      existingOrder.paymentAttempts = (existingOrder.paymentAttempts || 0) + 1;
      await existingOrder.save();

      // Create a payment tracking record
      await repo.createPayment({
        orderId: existingOrder._id,
        userId,
        amount: numericAmount,
        transactionId: order.gatewayOrderId || order.id || order.order_id,
        status: 'PENDING',
        metadata: {},
      });
    }

    return order;
  } catch (error) {
    logger.error('Razorpay order creation failed', {
      error: error.message,
      userId,
      amount,
      stack: error.stack
    });
    throw new AppError(error.message || 'Razorpay order creation failed', 500);
  }
}

export const hybridPayment = async (orderId, user, useCredit, totalAmount, paymentMethod = 'HYBRID') => {
  if (!mongoose.isValidObjectId(orderId)) throw new AppError('Invalid order ID format', 400);
  return withPaymentOperation(orderId, async (order, protectSideEffects) => {
    assertPaymentOwner(order, user);
    assertAwaitingGatewayPayment(order);
    assertCheckoutWindow(order);
    if (order.metadata?.inventoryReservationRequired) await assertActiveInventoryReservation(order._id);

    const existing = await findOpenGatewayPayment(orderId);
    if (existing) {
      if (existing.paymentMethod !== 'HYBRID' || paymentMethod !== 'HYBRID') {
        throw new AppError('An online payment is already pending', 409);
      }
      return {
        success: true, paidFullyByCredit: false, remainingAmount: existing.amount,
        creditUsed: existing.metadata?.creditUsed || 0, gateway: await reusableGateway(existing),
      };
    }
    if (paymentMethod === 'COD') {
      await withInventoryTransaction(async session => {
        await finalizeReservation(order.id, { session });
        await Order.updateOne({ _id: order.id }, {
          $set: { paymentMethod: 'COD', status: ORDER_STATUS.CONFIRMED, paymentStatus: PAYMENT_STATUS.PENDING },
        }, { session });
      });
      return { success: true, paymentMethod: 'COD' };
    }

    const userId = order.userId;
    const payableMinor = Math.round(order.totalAmount * 100);
    if (totalAmount != null && Math.round(totalAmount * 100) !== payableMinor) {
      throw new AppError('Payment amount mismatch. Please refresh and try again.', 400);
    }
    const credit = useCredit ? await creditRepo.findByUser(userId) : null;
    const availableMinor = credit?.status !== 'BLOCKED' ? Math.round((credit?.availableCredit || 0) * 100) : 0;
    const creditUsed = Math.max(0, Math.min(availableMinor, payableMinor)) / 100;
    const remainingMinor = payableMinor - Math.round(creditUsed * 100);
    let providerOrder;
    if (remainingMinor > 0) {
      providerOrder = await createRazorpayOrder(remainingMinor / 100, userId);
      protectSideEffects();
    }

    await withInventoryTransaction(async session => {
      if (order.metadata?.inventoryReservationRequired) await assertActiveInventoryReservation(order._id, { session });
      if (creditUsed > 0) {
        const balance = await creditRepo.findByUser(userId).session(session);
        if (!balance || balance.status === 'BLOCKED' || Math.round(balance.availableCredit * 100) < Math.round(creditUsed * 100)) {
          throw new AppError('Available credit changed before payment initialization.', 409, 'CREDIT_BALANCE_CHANGED');
        }
        balance.availableCredit = (Math.round(balance.availableCredit * 100) - Math.round(creditUsed * 100)) / 100;
        balance.usedCredit = (Math.round(balance.usedCredit * 100) + Math.round(creditUsed * 100)) / 100;
        await balance.save({ session });
        await creditRepo.addLedger({
          userId, amount: creditUsed, type: 'DEBIT', description: 'Hybrid payment for Order #' + orderId,
        }, { session });
      }

      const state = { paymentMethod: 'HYBRID', 'metadata.creditUsed': creditUsed };
      if (providerOrder) {
        await repo.createPayment({
          orderId, userId, amount: remainingMinor / 100, transactionId: providerOrder.razorpayOrderId,
          paymentMethod: 'HYBRID', status: 'PENDING', metadata: { creditUsed },
        }, { session });
      } else {
        await finalizeReservation(order.id, { session });
        state.paymentStatus = PAYMENT_STATUS.PAID;
        state.status = ORDER_STATUS.CONFIRMED;
      }
      await Order.updateOne({ _id: order.id }, { $set: state }, { session });
    });

    if (providerOrder) {
      return {
        success: true, paidFullyByCredit: false, remainingAmount: remainingMinor / 100, creditUsed,
        gateway: { gatewayOrderId: providerOrder.razorpayOrderId, amount: providerOrder.amount, publicKeyId: providerOrder.publicKeyId },
      };
    }

    emitToSocketAudience('payment:success', {
      orderId: order._id, userId, amount: order.totalAmount, method: 'HYBRID',
    }, [userId]);
    try {
      const { queuePostPaymentJobs } = await import('../../services/queueManager.service.js');
      await queuePostPaymentJobs({ orderId, userId: String(userId), amount: order.totalAmount, paymentMethod: 'HYBRID' });
    } catch (error) {
      logger.error('Post-payment queue job failed', { orderId, error: error.message });
    }
    return { success: true, paidFullyByCredit: true, creditUsed };
  });
};
export const initiatePayment = (orderId, user) => withPaymentOperation(orderId, (order, protectSideEffects) =>
  initiatePaymentLocked(order, user, protectSideEffects));

async function initiatePaymentLocked(order, user, protectSideEffects) {
  const orderId = order._id;
  const userId = order.userId;
  assertPaymentOwner(order, user);

  if (order.paymentStatus === 'PAID') {
    throw new AppError('Order already paid', 400);
  }

  if (order.paymentMethod === 'CREDIT') {
    return {
      message: 'Payment handled via credit',
    };
  }

  if (order.paymentMethod === 'BANK_TRANSFER') {
    return {
      message: 'Payment handled via bank transfer',
      paymentMethod: 'BANK_TRANSFER',
    };
  }

  assertAwaitingGatewayPayment(order);
  assertCheckoutWindow(order);
  if (order.metadata?.inventoryReservationRequired) await assertActiveInventoryReservation(order._id);
  const pending = await findOpenGatewayPayment(order._id);
  if (pending) return { payment: pending, gateway: await reusableGateway(pending) };
  if (order.paymentMethod === 'HYBRID') throw new AppError('Initialize the credit portion of this order first', 409, 'HYBRID_NOT_INITIALIZED');

  const paymentOrder = await gateway.createPaymentOrder({
    amount: order.totalAmount,
  });

  protectSideEffects();
  const payment = await repo.createPayment({
    orderId,
    userId,
    amount: order.totalAmount,
    transactionId: paymentOrder.gatewayOrderId,
    paymentMethod: order.paymentMethod || 'ONLINE',
  });

  await publishSuperAdminEvent('PAYMENT_INITIATED', { entityType: 'PAYMENT', entityId: payment._id, actorId: userId, businessKey: String(payment.createdAt?.getTime?.() || payment._id), reference: String(orderId), message: `Payment was initiated for order #${orderId}.` });

  return {
    payment,
    gateway: paymentOrder,
  };
}

function assertPaymentOwner(order, user) {
  const userId = typeof user === 'string' ? user : user?.id || user?._id;
  if (['ADMIN', 'SUPER_ADMIN'].includes(user?.role)) return;
  if (!userId || String(order.userId) !== String(userId)) throw new AppError('Access denied', 403);
}

function assertAwaitingGatewayPayment(order) {
  if (order.paymentStatus !== PAYMENT_STATUS.PENDING || ['CANCELLED', 'FAILED'].includes(order.status)
    || ['COD', 'CREDIT', 'BANK_TRANSFER'].includes(order.paymentMethod)) {
    throw new AppError('Order is not awaiting an online payment', 409);
  }
}

function assertCheckoutWindow(order) {
  if (order.metadata?.inventoryReservationRequired && Date.now() - new Date(order.createdAt).getTime() >= 15 * 60 * 1000) {
    throw new AppError('The payment window has expired. Check payment status or contact support before trying again.', 409, 'CHECKOUT_RESERVATION_EXPIRED');
  }
}

function findOpenGatewayPayment(orderId) {
  return mongoose.model('Payment').findOne({
    orderId, status: { $in: ['PENDING', 'INITIATED'] }, transactionId: { $type: 'string' },
  }).sort({ createdAt: -1 });
}

function gatewayFromPayment(payment) {
  const gatewayOrderId = payment.transactionId;
  return {
    id: gatewayOrderId, order_id: gatewayOrderId, gatewayOrderId, razorpayOrderId: gatewayOrderId,
    amount: Math.round(payment.amount * 100), currency: 'INR', status: 'created', publicKeyId: env.RAZORPAY_KEY_ID,
  };
}

async function reusableGateway(payment) {
  const attempts = await gateway.fetchOrderPayments(payment.transactionId);
  if (attempts.some(attempt => ['authorized', 'captured'].includes(attempt.status))) {
    throw new AppError('This payment is already being processed. Check the order status.', 409, 'PAYMENT_CAPTURE_PENDING');
  }
  return gatewayFromPayment(payment);
}

async function settleGatewayPayment(payment, gatewayPaymentId, { user, orderId, amountMinor, method } = {}) {
  const targetId = String(payment.orderId);
  if (orderId && String(orderId) !== targetId) throw new AppError('Payment and order do not match', 400);

  return withPaymentOperation(targetId, async order => {
    if (user) assertPaymentOwner(order, user);
    const current = await repo.findByTransactionId(payment.transactionId);
    if (amountMinor !== undefined && (!Number.isSafeInteger(amountMinor) || amountMinor !== Math.round(current.amount * 100))) {
      throw new AppError('Captured payment amount does not match the recorded payable amount', 400);
    }
    if (current.status === 'SUCCESS' && current.razorpayPaymentId === gatewayPaymentId
      && order.paymentStatus === PAYMENT_STATUS.PAID) return current;
    if (!['PENDING', 'INITIATED'].includes(current.status)
      || order.paymentStatus !== PAYMENT_STATUS.PENDING
      || order.paymentMethod === 'BANK_TRANSFER'
      || [ORDER_STATUS.FAILED, ORDER_STATUS.CANCELLED].includes(order.status)) {
      throw new AppError('Payment is not eligible for automatic settlement', 409);
    }

    let inventoryNeedsReview = false;
    const writeCapture = async (session, needsReview) => {
      await repo.updatePayment(current._id, {
        $set: { status: 'SUCCESS', razorpayPaymentId: gatewayPaymentId, 'metadata.gatewayStatus': 'captured',
          ...(['upi', 'card', 'netbanking', 'wallet'].includes(method) && { 'metadata.gatewayMethod': method }) },
      }, { session });
      const state = { paymentStatus: PAYMENT_STATUS.PAID };
      if (needsReview) {
        state['metadata.inventoryNeedsReview'] = true;
        state['metadata.capturedPaymentNeedsReview'] = true;
      } else {
        state.status = ORDER_STATUS.CONFIRMED;
        state['metadata.capturedPaymentNeedsReview'] = false;
      }
      await Order.updateOne({ _id: order._id }, { $set: state, ...(!needsReview && {
        $push: { statusHistory: { status: ORDER_STATUS.CONFIRMED, changedAt: new Date(), note: 'Online payment captured' } },
      }) }, { session });
    };
    try {
      await withInventoryTransaction(async session => {
        await finalizeReservation(targetId, { session });
        await writeCapture(session, false);
      });
    } catch (error) {
      if (!['RESERVATION_UNAVAILABLE', 'INVENTORY_COMPENSATION_FAILED'].includes(error.code)) throw error;
      // The failed stock transaction has rolled back. Preserve the verified capture for reconciliation.
      await withInventoryTransaction(session => writeCapture(session, true));
      inventoryNeedsReview = true;
    }

    current.status = 'SUCCESS';
    current.razorpayPaymentId = gatewayPaymentId;

    if (!inventoryNeedsReview && process.env.PAYMENT_DISABLE_REDIS !== 'true') {
      try {
        const { queuePostPaymentJobs } = await import('../../services/queueManager.service.js');
        await queuePostPaymentJobs({ orderId: targetId, userId: String(order.userId), amount: order.totalAmount, paymentMethod: current.paymentMethod });
      } catch (error) {
        logger.error('Post-payment queue job failed', { orderId: targetId, error: error.message });
      }
    }
    try {
      const revision = order.metadata?.cartRevision;
      if (!inventoryNeedsReview && revision?.updatedAt) await Cart.updateOne({ _id: revision.id, userId: order.userId, updatedAt: revision.updatedAt }, { $set: { items: [] } });
      emitToSocketAudience('payment:success', {
        orderId: targetId, userId: order.userId, amount: order.totalAmount, method: current.paymentMethod,
      }, [order.userId]);
      await sendNotification({ userId: order.userId, ...TEMPLATES.PAYMENT_SUCCESS(current.amount), type: 'PAYMENT', category: 'PAYMENT',
        eventType: 'PAYMENT_SUCCESS', entityType: 'ORDER', entityId: order._id, actionUrl: '/vendor/orders/' + targetId, eventKey: 'payment:' + current._id + ':success' });
      await publishSuperAdminEvent('PAYMENT_SUCCESS', { entityType: 'PAYMENT', entityId: current._id, actorId: order.userId, businessKey: gatewayPaymentId, status: 'SUCCESS', reference: targetId });
    } catch (error) {
      logger.error('Post-payment notification or cart update failed', { orderId: targetId, error: error.message });
    }
    return current;
  });
}

export const verifyPayment = async (payload, user = null) => {
  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = payload;
  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found', 404);
  if (user) assertPaymentOwner(order, user);
  const payment = await repo.findByTransactionId(razorpay_order_id);
  if (!payment || String(payment.orderId) !== String(order._id)) {
    throw new AppError('Payment record not found for order', 404);
  }
  if (!await gateway.verifyPayment({ razorpay_order_id, razorpay_payment_id, razorpay_signature })) {
    throw new AppError('Payment verification failed', 400);
  }
  const capture = await gateway.fetchCapture(razorpay_payment_id);
  if (capture?.id !== razorpay_payment_id || capture.order_id !== razorpay_order_id ||
      capture.currency !== 'INR' || !Number.isSafeInteger(capture.amount)) {
    throw new AppError('Payment capture does not match the recorded transaction', 409, 'PAYMENT_CAPTURE_MISMATCH');
  }
  if (capture.status !== 'captured' || capture.captured !== true) {
    throw new AppError('Payment is awaiting capture', 409, 'PAYMENT_CAPTURE_PENDING');
  }
  return settleGatewayPayment(payment, razorpay_payment_id, { user, orderId, amountMinor: capture.amount, method: capture.method });
};

export async function reconcileGatewayPayment(payment) {
  const attempts = await gateway.fetchOrderPayments(payment.transactionId);
  const capture = attempts.find(attempt => attempt.status === 'captured' && attempt.captured === true);
  if (!capture) return { status: 'PENDING' };
  if (!capture.id || capture.order_id !== payment.transactionId || capture.currency !== 'INR' || !Number.isSafeInteger(capture.amount)) {
    throw new AppError('Payment capture does not match the recorded transaction', 409, 'PAYMENT_CAPTURE_MISMATCH');
  }
  await settleGatewayPayment(payment, capture.id, { amountMinor: capture.amount, method: capture.method });
  return { status: 'SUCCESS' };
}

export async function reconcileOrderPayment(orderId, user) {
  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found', 404);
  assertPaymentOwner(order, user);
  if (order.paymentStatus === PAYMENT_STATUS.PAID) return { status: 'SUCCESS' };
  assertAwaitingGatewayPayment(order);
  const payment = await findOpenGatewayPayment(orderId);
  return payment ? reconcileGatewayPayment(payment) : { status: 'PENDING' };
}

export const failPayment = (orderId, reason, user = null) => withPaymentOperation(orderId, async (order) => {
  if (user) assertPaymentOwner(order, user);
  if (order.paymentStatus === PAYMENT_STATUS.FAILED) return { status: 'FAILED', orderId };
  if (order.paymentStatus !== PAYMENT_STATUS.PENDING || ['COD', 'CREDIT', 'BANK_TRANSFER'].includes(order.paymentMethod)) {
    throw new AppError('Only unpaid online payment attempts can be marked failed', 409);
  }
  if (await mongoose.model('Payment').exists({ orderId, status: 'SUCCESS' })) {
    throw new AppError('Order already has a successful payment', 409);
  }
  const pending = await findOpenGatewayPayment(orderId);
  if (pending) {
    await reusableGateway(pending);
    throw new AppError('The online payment can still be retried. Check the order to continue.', 409, 'PAYMENT_RETRY_AVAILABLE');
  }
  await withInventoryTransaction(async session => {
    const changed = await Order.updateOne({ _id: orderId, paymentStatus: PAYMENT_STATUS.PENDING }, {
      $set: { paymentStatus: PAYMENT_STATUS.FAILED, status: ORDER_STATUS.FAILED, 'metadata.failureReason': reason },
      $push: { statusHistory: { status: ORDER_STATUS.FAILED, changedAt: new Date(), note: 'Payment failed' } },
    }, { session });
    if (!changed.matchedCount) throw new AppError('The payment status has changed.', 409);
    await releaseReservation(orderId, { session });
  });
  await sendNotification({ userId: order.userId, type: 'PAYMENT', category: 'PAYMENT', eventType: 'PAYMENT_FAILED', title: 'Payment failed',
    message: 'This order’s online payment was not completed.', entityType: 'ORDER', entityId: order._id,
    actionUrl: '/vendor/orders/' + order._id, eventKey: 'payment:' + order._id + ':failed' }).catch(() => {});
  await publishSuperAdminEvent('PAYMENT_FAILED', { entityType: 'ORDER', entityId: order._id, actorId: order.userId, businessKey: 'failed', status: 'FAILED' }).catch(() => {});
  return { status: 'FAILED', orderId };
});

export const handleWebhook = async (rawBody, signature, eventId) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) throw new AppError('Webhook verification is not configured', 503);
  if (!gateway.verifyWebhookSignature(rawBody, signature, secret)) throw new AppError('Invalid webhook signature', 400);

  const event = JSON.parse(rawBody);
  if (['refund.created', 'refund.processed', 'refund.failed'].includes(event.event)) {
    const { recordReturnRefundWebhook } = await import('../return/return.service.js');
    await recordReturnRefundWebhook(event);
    await recordOrderRefundWebhook(event);
    return { status: 'ok' };
  }
  if (event.event !== 'payment.captured') return { status: 'ok' };
  const captured = event.payload?.payment?.entity;
  if (!captured?.id || !captured?.order_id || !Number.isSafeInteger(captured.amount)
      || captured.currency !== 'INR' || captured.status !== 'captured' || captured.captured !== true) {
    throw new AppError('Incomplete payment capture event', 400);
  }
  const payment = await repo.findByTransactionId(captured.order_id);
  if (!payment) throw new AppError('Payment association is not available yet', 503, 'PAYMENT_ASSOCIATION_PENDING');
  await settleGatewayPayment(payment, captured.id, { amountMinor: captured.amount, method: captured.method });

  // The database is authoritative. This cache is only for operational visibility.
  const { redisClient } = await import('../../config/redis.js');
  const key = eventId || event.id || createHash('sha256').update(rawBody).digest('hex');
  await redisClient.setex(`webhook:processed:${key}`, 86400, Date.now().toString()).catch(() => {});
  return { status: 'ok' };
};

export const createRefund = (orderId, refundAmount, reason, initiatedBy) =>
  withPaymentOperation(orderId, order => createRefundLocked(order, refundAmount, reason, initiatedBy));

async function createRefundLocked(order, refundAmount, reason, initiatedBy) {
  const orderId = order._id;

  if (!['ADMIN', 'SUPER_ADMIN'].includes(initiatedBy?.role)) {
    throw new AppError('Unauthorized to refund this order', 403);
  }

  const existing = await Refund.findOne({ orderId, returnRequestId: null, status: { $in: ['INITIATED', 'SUCCESS', 'PROCESSING'] } });
  if (existing?.status === 'PROCESSING' && existing.razorpayRefundId) {
    return applyOrderRefundResult(order, existing, await gateway.fetchRefund(existing.razorpayRefundId));
  }
  if (existing) return existing;

  if (order.paymentStatus !== PAYMENT_STATUS.PAID) {
    throw new AppError('Cannot refund unpaid order', 400);
  }

  const payment = await mongoose.model('Payment').findOne({ orderId, status: 'SUCCESS', razorpayPaymentId: { $type: 'string' } });
  if (!payment || !payment.razorpayPaymentId) {
    throw new AppError('Payment record not found or incomplete', 404);
  }

  const priorRefunds = await Refund.find({ orderId, status: { $ne: 'FAILED' } });
  const totalRefunded = priorRefunds.reduce((sum, r) => sum + r.amount, 0);

  const maxRefundable = Math.round((payment.amount - totalRefunded) * 100) / 100;
  const finalRefundAmount = refundAmount ?? maxRefundable;

  if (finalRefundAmount > maxRefundable) {
    throw new AppError(`Cannot refund ${finalRefundAmount}. Maximum refundable: ${maxRefundable}`, 400);
  }

  if (!Number.isFinite(finalRefundAmount) || finalRefundAmount <= 0) {
    throw new AppError('Refund amount must be greater than 0', 400);
  }

  const refundType = finalRefundAmount === order.totalAmount ? 'FULL' : 'PARTIAL';

  const refund = await Refund.create({
    orderId,
    paymentId: payment._id,
    userId: order.userId,
    amount: finalRefundAmount,
    refundType,
    status: 'PROCESSING',
    razorpayPaymentId: payment.razorpayPaymentId,
    reason: reason || 'Customer request',
    initiatedBy: initiatedBy.id || initiatedBy._id,
  });

  await Promise.allSettled([
    publishSuperAdminEvent('REFUND_INITIATED', { entityType: 'REFUND', entityId: refund._id, actorId: refund.initiatedBy, businessKey: 'initiated', reference: String(orderId) }),
    sendNotification({ userId: order.userId, type: 'PAYMENT', category: 'PAYMENT', eventType: 'REFUND_INITIATED',
      title: 'Refund initiated', message: 'A refund has been initiated for your order.', entityType: 'ORDER', entityId: orderId,
      actionUrl: '/vendor/orders/' + orderId, eventKey: 'refund:' + refund._id + ':initiated' }),
  ]);
  let gatewayRefund;
  try {
    gatewayRefund = await gateway.createRefund({
      paymentId: payment.razorpayPaymentId,
      amount: finalRefundAmount,
      notes: { order_id: String(orderId), refund_type: refundType },
      receipt: 'refund_' + refund._id,
    });
  } catch {
    throw new AppError('Refund outcome requires reconciliation', 409, 'REFUND_REVIEW_REQUIRED');
  }
  return applyOrderRefundResult(order, refund, gatewayRefund);
}

async function applyOrderRefundResult(order, refund, result) {
  if (!result?.id || result.payment_id !== refund.razorpayPaymentId || result.currency !== 'INR'
    || Math.round(result.amount * 100) !== Math.round(refund.amount * 100)
    || (refund.razorpayRefundId && refund.razorpayRefundId !== result.id)) {
    throw new AppError('Refund outcome requires reconciliation', 409, 'REFUND_REVIEW_REQUIRED');
  }
  if (refund.status !== 'PROCESSING') return refund;
  await withInventoryTransaction(async session => {
    const current = await Refund.findById(refund._id).session(session);
    if (current.status !== 'PROCESSING') return;
    current.razorpayRefundId = result.id;
    if (result.status === 'processed') {
      current.status = 'SUCCESS';
      if (current.refundType === 'FULL') {
        const currentOrder = await Order.findById(order._id).session(session);
        const restorable = ['CONFIRMED', 'PROCESSING', 'PACKED', 'READY_TO_DISPATCH'].includes(currentOrder.status)
          && !currentOrder.metadata?.inventoryNeedsReview;
        const restored = restorable ? await restoreConsumedReservation(order._id, { session }) : [];
        current.restoredItems = restored;
        current.inventoryRestored = restored.length > 0;
        const status = restorable ? ORDER_STATUS.CANCELLED : currentOrder.status;
        await Order.updateOne({ _id: order._id }, {
          $set: { paymentStatus: PAYMENT_STATUS.REFUNDED, status, ...(!current.inventoryRestored && { 'metadata.refundInventoryNeedsReview': true }) },
          ...(status !== currentOrder.status && { $push: { statusHistory: { status, changedAt: new Date(), note: 'Full refund processed' } } }),
        }, { session });
      }
    } else if (result.status === 'failed') {
      current.status = 'FAILED';
      current.errorDetails = { message: 'Provider confirmed refund failure', code: 'GATEWAY_REFUND_FAILED', timestamp: new Date() };
    }
    await current.save({ session });
  });
  const updated = await Refund.findById(refund._id);
  if (updated.status === 'SUCCESS' || updated.status === 'FAILED') {
    const success = updated.status === 'SUCCESS';
    await sendNotification({ userId: order.userId, type: 'PAYMENT', category: 'PAYMENT', eventType: success ? 'REFUND_COMPLETED' : 'REFUND_FAILED',
      title: success ? 'Refund processed' : 'Refund needs attention', message: success ? 'Your refund has been processed.' : 'Contact support about this refund.',
      entityType: 'ORDER', entityId: order._id, actionUrl: '/vendor/orders/' + order._id, eventKey: 'refund:' + updated._id + ':' + updated.status }).catch(() => {});
  }
  return updated;
}

async function recordOrderRefundWebhook(event) {
  const entity = event.payload?.refund?.entity;
  if (!entity?.id || !entity.payment_id || entity.currency !== 'INR' || !Number.isSafeInteger(entity.amount)) return;
  const receiptId = /^refund_([a-f0-9]{24})$/i.exec(entity.receipt || '')?.[1];
  const associations = [{ razorpayRefundId: entity.id }, ...(receiptId ? [{ _id: receiptId }] : [])];
  const refund = await Refund.findOne({ returnRequestId: null, razorpayPaymentId: entity.payment_id, $or: associations });
  if (!refund) return;
  await withPaymentOperation(refund.orderId, order => applyOrderRefundResult(order, refund, {
    id: entity.id, payment_id: entity.payment_id, currency: entity.currency, amount: entity.amount / 100,
    status: event.event === 'refund.processed' ? 'processed' : event.event === 'refund.failed' ? 'failed' : 'pending',
  }));
}

export async function reconcileOrderRefund(refund) {
  const result = refund.razorpayRefundId ? await gateway.fetchRefund(refund.razorpayRefundId)
    : await gateway.findRefundByReceipt(refund.razorpayPaymentId, 'refund_' + refund._id, refund.createdAt);
  if (!result) {
    await Refund.updateOne({ _id: refund._id, status: 'PROCESSING' }, { $set: { 'metadata.lastReconciliationAt': new Date() } });
    return refund;
  }
  return withPaymentOperation(refund.orderId, order => applyOrderRefundResult(order, refund, result));
}

/**
 * Get refund history for an order (owner or admin only)
 */
export const getRefundHistory = async (orderId, user = null) => {
  const Refund = (await import('./refund.model.js')).default;

  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (user) {
    const userId = user.id || user._id;
    const role = user.role || null;
    const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN';
    if (!isAdmin && userId && order.userId.toString() !== userId.toString()) {
      throw new AppError('Unauthorized to view refund history', 403);
    }
  }

  const refunds = await Refund.find({ orderId }).sort({ createdAt: -1 }).populate('initiatedBy', 'name email');

  return refunds;
};

/**
 * Get refund by ID (owner or admin only)
 */
export const getRefundById = async (refundId, user = null) => {
  const Refund = (await import('./refund.model.js')).default;

  const refund = await Refund.findById(refundId)
    .populate('orderId')
    .populate('paymentId')
    .populate('initiatedBy', 'name email');

  if (!refund) {
    throw new AppError('Refund not found', 404);
  }

  if (user) {
    const userId = user.id || user._id;
    const role = user.role || null;
    const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN';
    const order = refund.orderId;
    const orderUserId = order?.userId?.toString?.() || order?.userId;
    if (!isAdmin && userId && orderUserId && orderUserId.toString() !== userId.toString()) {
      throw new AppError('Unauthorized to view this refund', 403);
    }
  }

  return refund;
};
