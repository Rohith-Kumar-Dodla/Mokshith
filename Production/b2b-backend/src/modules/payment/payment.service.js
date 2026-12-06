import { createHash } from 'node:crypto';
import { withPaymentOperation } from '../order/paymentOperation.js';
import { finalizeReservation, releaseReservation } from '../inventory/inventory.service.js';
import * as repo from './payment.repository.js';
import * as gateway from './payment.gateway.js';
import AppError from '../../errors/AppError.js';
import mongoose from 'mongoose';
import { getTransactionSupport } from '../../config/db.js';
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

export const createRazorpayOrder = async (amount, userId, orderId = null) => {
  if (orderId) {
    return withPaymentOperation(orderId, async (order, protectSideEffects) => {
      assertPaymentOwner(order, userId);
      assertAwaitingGatewayPayment(order);
      const pending = await findOpenGatewayPayment(order._id);
      if (pending) return gatewayFromPayment(pending);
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
  if (!mongoose.Types.ObjectId.isValid(orderId)) throw new AppError('Invalid order ID format', 400);
  return withPaymentOperation(orderId, (order, protectSideEffects) => {
    assertPaymentOwner(order, user);
    return hybridPaymentLocked(orderId, user, useCredit, totalAmount, paymentMethod, protectSideEffects);
  });
};

async function hybridPaymentLocked(orderId, user, useCredit, totalAmount, paymentMethod, protectSideEffects) {
  const supportsTransactions = getTransactionSupport();
  let session = null;
  let isTransactionStarted = false;

  // 🔒 Distributed lock to prevent race conditions
  const { redisClient } = await import('../../config/redis.js');
  const { logger } = await import('../../config/logger.js');
  const userId = typeof user === 'string' ? user : (user?.id || user?._id);
  const lockKey = `payment:lock:${orderId}`;
  const lockValue = `${userId}-${Date.now()}`;
  
  // 🔒 PHASE 2 FIX: Detect and clean stale locks before acquisition
  const staleDetected = await redisClient.detectStaleLock(lockKey);
  if (staleDetected) {
    logger.warn('Removed stale payment lock before acquisition', { orderId, userId });
  }
  
  // 🔒 CRITICAL FIX: Retry lock acquisition with exponential backoff
  let lockAcquired = false;
  let attempts = 0;
  const maxAttempts = 3;
  
  while (!lockAcquired && attempts < maxAttempts) {
    lockAcquired = await redisClient.acquireLock(lockKey, lockValue, 60);
    
    if (!lockAcquired) {
      attempts++;
      if (attempts < maxAttempts) {
        // Exponential backoff: 100ms, 200ms, 400ms
        const delay = Math.pow(2, attempts - 1) * 100;
        logger.warn('Payment lock busy, retrying', { orderId, userId, attempt: attempts, delayMs: delay });
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  if (!lockAcquired) {
    logger.error('Payment lock acquisition failed after retries', { orderId, userId, attempts });
    throw new AppError('Payment already in progress for this order. Please wait.', 409);
  }

  // 🔒 PHASE 2 FIX: Ensure lock is ALWAYS released using finally block
  try {
    if (supportsTransactions) {
      session = await mongoose.startSession();
      session.startTransaction({
        readPreference: 'primary',
        readConcern: { level: 'snapshot' },
        writeConcern: { w: 'majority' }
      });
      isTransactionStarted = true;
    }

    const query = Order.findById(orderId);
    if (isTransactionStarted) query.session(session);
    const order = await query;

    if (!order) throw new AppError('Order not found', 404);

    if (order.paymentStatus === 'PAID') {
      throw new AppError('Order is already paid', 400);
    }
    if (['FAILED', 'CANCELLED'].includes(order.status)) throw new AppError('Order is no longer awaiting payment', 409);
    const existing = await repo.findByOrderId(orderId);
    if (existing?.paymentMethod === 'HYBRID' && ['PENDING', 'INITIATED'].includes(existing.status)) {
      if (paymentMethod !== 'HYBRID') throw new AppError('A hybrid payment is already pending', 409);
      return {
        success: true,
        paidFullyByCredit: false,
        remainingAmount: existing.amount,
        creditUsed: existing.metadata?.creditUsed || 0,
        gateway: { gatewayOrderId: existing.transactionId, amount: Math.round(existing.amount * 100) },
      };
    }

    // 🔥 HANDLE COD
    if (paymentMethod === 'COD') {
      if (order.paymentMethod !== 'COD' && order.paymentMethod !== 'CREDIT') {
        protectSideEffects();
        await finalizeReservation(String(order._id));
      }
      protectSideEffects();
      order.paymentMethod = 'COD';
      order.status = 'CONFIRMED';
      order.paymentStatus = 'PENDING';
      await order.save({ session: isTransactionStarted ? session : null });
      
      if (isTransactionStarted) {
        await session.commitTransaction();
        session.endSession();
      }
      
      // Lock will be released in finally block
      return { success: true, paymentMethod: 'COD' };
    }

    // 🔒 CRITICAL: Enforce amount validation to prevent payment fraud
    if (totalAmount && Math.round(order.totalAmount * 100) !== Math.round(totalAmount * 100)) {
      logger.error('Payment amount mismatch detected - potential fraud', {
        orderId,
        expectedAmount: order.totalAmount,
        receivedAmount: totalAmount,
        userId
      });
      throw new AppError('Payment amount mismatch. Please refresh and try again.', 400);
    }

    let remainingAmount = order.totalAmount;
    let creditUsed = 0;

    // 2. Handle Credit deduction
    if (useCredit) {
      const credit = await creditRepo.findByUser(userId);
      if (credit && credit.availableCredit > 0 && credit.status !== 'BLOCKED') {
        creditUsed = Math.min(credit.availableCredit, remainingAmount);
        
        credit.availableCredit -= creditUsed;
        credit.usedCredit += creditUsed;
        protectSideEffects();
        await credit.save({ session: isTransactionStarted ? session : null });

        await creditRepo.addLedger({
          userId,
          amount: creditUsed,
          type: 'DEBIT',
          description: `Hybrid payment for Order #${orderId}`,
        }, { session: isTransactionStarted ? session : null });

        remainingAmount -= creditUsed;
      }
    }

    // 3. Check if fully paid
    if (remainingAmount <= 0) {
      protectSideEffects();
      await finalizeReservation(String(order._id));
      order.paymentStatus = 'PAID';
      order.status = 'CONFIRMED';
      order.paymentMethod = 'HYBRID';
      order.metadata = { ...order.metadata, creditUsed };
      await order.save({ session: isTransactionStarted ? session : null });

      if (isTransactionStarted) {
        await session.commitTransaction();
        session.endSession();
      }

      emitToSocketAudience('payment:success', {
        orderId: order._id,
        userId: order.userId,
        amount: order.totalAmount,
        method: 'HYBRID',
      }, [order.userId]);

      // 🔒 PHASE 4: Queue-based post-payment processing (replaces setImmediate)
      const { queuePostPaymentJobs } = await import('../../services/queueManager.service.js');
      await queuePostPaymentJobs({
        orderId: order._id.toString(),
        userId: order.userId.toString(),
        amount: order.totalAmount,
        paymentMethod: 'HYBRID',
      });

      // Lock will be released in finally block
      return { success: true, paidFullyByCredit: true, creditUsed };
    }

    // 4. Create Razorpay order for remaining amount
    let rzpOrder;
    try {
      protectSideEffects();
      rzpOrder = await createRazorpayOrder(remainingAmount, userId);
    } catch (err) {
      logger.error('Razorpay order creation failed during hybrid payment', { 
        orderId, 
        userId, 
        remainingAmount, 
        error: err.message,
        stack: err.stack 
      });
      
      // 🔒 Protected credit reversal - revert credit deduction if Razorpay order fails
      if (useCredit && creditUsed > 0) {
        try {
          // 🔒 PHASE 3 FIX: Credit reversal idempotency protection
          const reversalKey = `credit:reversal:${orderId}:${userId}`;
          const alreadyReversed = await redisClient.get(reversalKey);
          
          if (alreadyReversed) {
            logger.warn('Credit reversal already processed, skipping duplicate', { 
              orderId, 
              userId, 
              creditUsed 
            });
          } else {
            // Mark reversal as in-progress to prevent concurrent attempts
            await redisClient.setex(reversalKey, 3600, Date.now().toString()); // 1 hour TTL
            
            const credit = await creditRepo.findByUser(userId);
            if (credit) {
              credit.availableCredit += creditUsed;
              credit.usedCredit -= creditUsed;
              await credit.save({ session: isTransactionStarted ? session : null });
              
              await creditRepo.addLedger({
                userId,
                amount: creditUsed,
                type: 'CREDIT',
                description: `Reversal: Razorpay order creation failed for Order #${orderId}`,
              }, { session: isTransactionStarted ? session : null });
              
              logger.info('Credit reversal completed with idempotency', { 
                orderId, 
                creditUsed, 
                reversalKey 
              });
            }
          }
        } catch (reversalErr) {
          logger.error('Credit reversal failed', { 
            orderId, 
            userId, 
            creditUsed, 
            error: reversalErr.message,
            stack: reversalErr.stack 
          });
          // Don't throw - main error is more important
        }
      }
      throw err;
    }

    // Track this payment intent
    const paymentData = {
      orderId,
      userId,
      amount: remainingAmount,
      transactionId: rzpOrder.gatewayOrderId || rzpOrder.id,
      paymentMethod: 'HYBRID',
      status: 'PENDING',
      metadata: { creditUsed }
    };

    try {
      await repo.createPayment(paymentData, { session: isTransactionStarted ? session : null });
    } catch (err) {
      logger.error('Failed to record payment record', { orderId, userId, error: err.message, stack: err.stack });
      // Even if recording fails, we have the rzpOrder, but it's better to fail here
      throw new AppError('Failed to initialize payment tracking', 500);
    }

    // Update order with partial credit use info
    order.metadata = { ...order.metadata, creditUsed };
    await order.save({ session: isTransactionStarted ? session : null });

    if (isTransactionStarted) {
      await session.commitTransaction();
      session.endSession();
    }

    // Lock will be released in finally block
    
    return { 
      success: true,
      paidFullyByCredit: false, 
      remainingAmount,
      creditUsed,
      gateway: {
        gatewayOrderId: rzpOrder.gatewayOrderId,
        amount: rzpOrder.amount
      } 
    };
  } catch (error) {
    if (isTransactionStarted && session) {
      try {
        await session.abortTransaction();
      } catch (txErr) {
        logger.error('Transaction abort failed', { error: txErr.message });
      }
    }
    throw error;
  } finally {
    if (session) await session.endSession();
    // 🔓 Always release lock in finally block
    try {
      const released = await redisClient.releaseLock(lockKey, lockValue);
      if (!released) {
        logger.warn('Lock release returned false', { orderId });
      }
    } catch (unlockError) {
      logger.error('Failed to release lock', { orderId, error: unlockError.message });
    }
  }
}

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
  const pending = await findOpenGatewayPayment(order._id);
  if (pending) return { payment: pending, gateway: gatewayFromPayment(pending) };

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

function findOpenGatewayPayment(orderId) {
  return mongoose.model('Payment').findOne({
    orderId, status: { $in: ['PENDING', 'INITIATED'] }, transactionId: { $type: 'string' },
  }).sort({ createdAt: -1 });
}

function gatewayFromPayment(payment) {
  const gatewayOrderId = payment.transactionId;
  return {
    id: gatewayOrderId, order_id: gatewayOrderId, gatewayOrderId, razorpayOrderId: gatewayOrderId,
    amount: Math.round(payment.amount * 100), currency: 'INR', status: 'created',
  };
}

async function settleGatewayPayment(payment, gatewayPaymentId, { user, orderId, amountMinor } = {}) {
  const targetId = String(payment.orderId);
  if (orderId && String(orderId) !== targetId) throw new AppError('Payment and order do not match', 400);

  return withPaymentOperation(targetId, async (order, protectSideEffects) => {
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

    // Checkout-created orders require a usable reservation. Legacy orders can lack the marker.
    try {
      await finalizeReservation(targetId);
      protectSideEffects();
    } catch (error) {
      if (error.code === 'INVENTORY_COMPENSATION_FAILED') protectSideEffects();
      if (order.metadata?.inventoryReservationRequired || error.code !== 'RESERVATION_UNAVAILABLE') throw error;
      order.metadata = { ...order.metadata, inventoryNeedsReview: true };
    }

    protectSideEffects();
    current.status = 'SUCCESS';
    current.razorpayPaymentId = gatewayPaymentId;
    await current.save();
    order.paymentStatus = PAYMENT_STATUS.PAID;
    if (!order.metadata?.inventoryNeedsReview) order.status = ORDER_STATUS.CONFIRMED;
    await order.save();

    if (!order.metadata?.inventoryNeedsReview && process.env.PAYMENT_DISABLE_REDIS !== 'true') {
      try {
        const { queuePostPaymentJobs } = await import('../../services/queueManager.service.js');
        await queuePostPaymentJobs({ orderId: targetId, userId: String(order.userId), amount: order.totalAmount, paymentMethod: current.paymentMethod });
      } catch (error) {
        logger.error('Post-payment queue job failed', { orderId: targetId, error: error.message });
      }
    }
    try {
      await Cart.updateOne({ userId: order.userId }, { $set: { items: [] } });
      emitToSocketAudience('payment:success', {
        orderId: targetId, userId: order.userId, amount: order.totalAmount, method: current.paymentMethod,
      }, [order.userId]);
      await sendNotification({ userId: order.userId, ...TEMPLATES.PAYMENT_SUCCESS(order.totalAmount) });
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
  return settleGatewayPayment(payment, razorpay_payment_id, { user, orderId, amountMinor: capture.amount });
};

export const failPayment = (orderId, reason, user = null) => withPaymentOperation(orderId, async (order) => {
  if (user) assertPaymentOwner(order, user);
  if (order.paymentStatus === PAYMENT_STATUS.FAILED) return { status: 'FAILED', orderId };
  if (order.paymentStatus !== PAYMENT_STATUS.PENDING || ['COD', 'CREDIT', 'BANK_TRANSFER'].includes(order.paymentMethod)) {
    throw new AppError('Only unpaid online payment attempts can be marked failed', 409);
  }
  if (await mongoose.model('Payment').exists({ orderId, status: 'SUCCESS' })) {
    throw new AppError('Order already has a successful payment', 409);
  }
  order.paymentStatus = PAYMENT_STATUS.FAILED;
  order.status = ORDER_STATUS.FAILED;
  order.metadata = { ...order.metadata, failureReason: reason };
  await order.save();
  await releaseReservation(orderId);
  await publishSuperAdminEvent('PAYMENT_FAILED', { entityType: 'ORDER', entityId: order._id, actorId: order.userId, businessKey: 'failed', status: 'FAILED' }).catch(() => {});
  return { status: 'FAILED', orderId };
});

export const handleWebhook = async (rawBody, signature) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) throw new AppError('Webhook verification is not configured', 503);
  if (!gateway.verifyWebhookSignature(rawBody, signature, secret)) throw new AppError('Invalid webhook signature', 400);

  const event = JSON.parse(rawBody);
  if (event.event !== 'payment.captured') return { status: 'ok' };
  const captured = event.payload?.payment?.entity;
  if (!captured?.id || !captured?.order_id || !Number.isSafeInteger(captured.amount)
      || captured.currency !== 'INR' || captured.status !== 'captured' || captured.captured !== true) {
    throw new AppError('Incomplete payment capture event', 400);
  }
  const payment = await repo.findByTransactionId(captured.order_id);
  if (!payment) return { status: 'ok' };
  await settleGatewayPayment(payment, captured.id, { amountMinor: captured.amount });

  // The database is authoritative. This cache is only for operational visibility.
  const { redisClient } = await import('../../config/redis.js');
  const key = event.id || createHash('sha256').update(rawBody).digest('hex');
  await redisClient.setex(`webhook:processed:${key}`, 86400, Date.now().toString());
  return { status: 'ok' };
};

export const createRefund = (orderId, userId, refundAmount, reason, initiatedBy) =>
  withPaymentOperation(orderId, (order, protectSideEffects) =>
    createRefundLocked(order, userId, refundAmount, reason, initiatedBy, protectSideEffects));

async function createRefundLocked(order, userId, refundAmount, reason, initiatedBy, protectSideEffects) {
  const { redisClient } = await import('../../config/redis.js');
  const { logger } = await import('../../config/logger.js');
  const Refund = (await import('./refund.model.js')).default;
  const { restoreStock } = await import('../inventory/inventory.service.js');
  const { createRefund: gatewayCreateRefund } = await import('./payment.gateway.js');

  const orderId = order._id;

  // 2. Verify user authorization (admin or order owner)
  const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(initiatedBy.role);
  if (!isAdmin && order.userId.toString() !== userId.toString()) {
    throw new AppError('Unauthorized to refund this order', 403);
  }

  // 3. 🔒 Idempotency check - return existing refund before status validation
  const refundKey = `refund:${orderId}:${userId}`;
  const existingRefundCheck = await redisClient.get(refundKey);
  if (existingRefundCheck) {
    logger.warn('Duplicate refund attempt detected', { orderId, userId });
    const existingRefund = await Refund.findById(existingRefundCheck);
    if (existingRefund) {
      return existingRefund;
    }
  }

  const existingRefunds = await Refund.find({ orderId, status: { $in: ['INITIATED', 'SUCCESS', 'PROCESSING'] } });
  if (existingRefunds.length > 0) {
    return existingRefunds[0];
  }

  // 4. Validate order is paid
  if (order.paymentStatus !== PAYMENT_STATUS.PAID) {
    throw new AppError('Cannot refund unpaid order', 400);
  }

  // 5. Find payment record
  const payment = await mongoose.model('Payment').findOne({ orderId, status: 'SUCCESS', razorpayPaymentId: { $type: 'string' } });
  if (!payment || !payment.razorpayPaymentId) {
    throw new AppError('Payment record not found or incomplete', 404);
  }

  // 6. Check for existing refunds (amount cap)
  const priorRefunds = await Refund.find({ orderId, status: { $in: ['SUCCESS', 'PROCESSING'] } });
  const totalRefunded = priorRefunds.reduce((sum, r) => sum + r.amount, 0);

  // 7. Validate refund amount
  const maxRefundable = Math.round((payment.amount - totalRefunded) * 100) / 100;
  const finalRefundAmount = refundAmount ?? maxRefundable;

  if (finalRefundAmount > maxRefundable) {
    throw new AppError(`Cannot refund ${finalRefundAmount}. Maximum refundable: ${maxRefundable}`, 400);
  }

  if (!Number.isFinite(finalRefundAmount) || finalRefundAmount <= 0) {
    throw new AppError('Refund amount must be greater than 0', 400);
  }

  // 8. Determine refund type
  const refundType = finalRefundAmount === order.totalAmount ? 'FULL' : 'PARTIAL';

  // 9. Create refund record
  const refund = await Refund.create({
    orderId,
    paymentId: payment._id,
    userId: order.userId,
    amount: finalRefundAmount,
    refundType,
    status: 'INITIATED',
    razorpayPaymentId: payment.razorpayPaymentId,
    reason: reason || 'Customer request',
    initiatedBy: initiatedBy._id,
  });

  await publishSuperAdminEvent('REFUND_INITIATED', { entityType: 'REFUND', entityId: refund._id, actorId: initiatedBy._id, businessKey: 'initiated', reference: String(orderId), message: `Refund of ${finalRefundAmount.toLocaleString('en-IN')} was initiated for order #${orderId}.` });

  // 10. 🔒 Mark refund as in-progress for idempotency (24h TTL)
  await redisClient.setex(refundKey, 86400, refund._id.toString());

  let gatewayRequested = false;
  try {
    // 11. Update refund status to processing
    refund.status = 'PROCESSING';
    await refund.save();

    // 12. Create Razorpay refund
    protectSideEffects();
    gatewayRequested = true;
    const gatewayRefund = await gatewayCreateRefund({
      paymentId: payment.razorpayPaymentId,
      amount: refundType === 'PARTIAL' ? finalRefundAmount : undefined,
      notes: {
        order_id: orderId.toString(),
        reason: reason || 'Customer request',
        refund_type: refundType,
      },
      receipt: `refund_${orderId}_${Date.now()}`,
    });

    // 13. Mark refund as success
    await refund.markSuccess(gatewayRefund.refund_id, gatewayRefund);

    // 14. 🔒 Restore inventory for full refunds or cancellations
    if (refundType === 'FULL' && !order.metadata?.inventoryNeedsReview && order.items && order.items.length > 0) {
      try {
        const restoredItems = [];

        for (const item of order.items) {
          await restoreStock(item.productId, item.quantity);
          restoredItems.push({
            productId: item.productId,
            quantity: item.quantity,
          });
        }

        await refund.markInventoryRestored(restoredItems);
        logger.info('Inventory restored after full refund', {
          orderId,
          refundId: refund._id,
          itemCount: restoredItems.length,
        });
      } catch (inventoryErr) {
        logger.error('Failed to restore inventory after refund', {
          orderId,
          refundId: refund._id,
          error: inventoryErr.message,
        });
        order.metadata = { ...order.metadata, refundInventoryNeedsReview: true };
      }
    }

    // 15. Update order status for full refunds
    if (refundType === 'FULL') {
      order.paymentStatus = PAYMENT_STATUS.REFUNDED;
      order.status = ORDER_STATUS.CANCELLED;
      await order.save();
    }

    logger.info('Refund completed successfully', {
      orderId,
      refundId: refund._id,
      amount: finalRefundAmount,
      refundType,
      razorpayRefundId: gatewayRefund.refund_id,
    });

    await publishSuperAdminEvent('REFUND_COMPLETED', { entityType: 'REFUND', entityId: refund._id, actorId: initiatedBy._id, businessKey: String(gatewayRefund.refund_id), status: 'SUCCESS', reference: String(orderId), message: `Refund of ${finalRefundAmount.toLocaleString('en-IN')} completed for order #${orderId}.` });

    return refund;
  } catch (error) {
    if (gatewayRequested) {
      logger.error('Gateway refund requires reconciliation', { orderId, refundId: refund._id });
      throw new AppError('Refund outcome requires reconciliation', 409, 'REFUND_REVIEW_REQUIRED');
    }
    await refund.markFailed({
      message: 'Refund could not be submitted',
      code: error.code || 'REFUND_FAILED',
    });

    logger.error('Refund processing failed', {
      orderId,
      refundId: refund._id,
      error: error.message,
      stack: error.stack,
    });

    await publishSuperAdminEvent('REFUND_FAILED', { entityType: 'REFUND', entityId: refund._id, actorId: initiatedBy._id, businessKey: `failed:${refund.updatedAt?.getTime?.() || Date.now()}`, status: 'FAILED', reference: String(orderId), message: `Refund failed for order #${orderId}.` });

    throw new AppError('Refund could not be submitted', 500);
  }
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
