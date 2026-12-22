import { withPaymentOperation } from '../order/paymentOperation.js';
import Payment from '../payment/payment.model.js';
import { finalizeReservation } from '../inventory/inventory.service.js';
import mongoose from 'mongoose';
import PaymentProof from './paymentProof.model.js';
import Order from '../order/order.model.js';
import AppError from '../../errors/AppError.js';
import { PAYMENT_PROOF_STATUS } from '../../constants/paymentProofStatus.js';
import { PAYMENT_STATUS } from '../../constants/paymentStatus.js';
import { ORDER_STATUS } from '../../constants/orderStatus.js';
import { getBankTransferDetails } from '../../config/payment.config.js';
import { sendNotification } from '../notification/notification.service.js';
import { logger } from '../../config/logger.js';
import { emitToSocketAudience } from '../../config/realtime.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';

function resolveScreenshotUrl(file) {
  if (!file) return null;
  if (file.url) return file.url;
  if (file.cloudinary?.url) return file.cloudinary.url;
  if (file.s3?.url) return file.s3.url;
  if (file.filename) return `/uploads/payment-proofs/${file.filename}`;
  if (file.path) {
    const normalized = file.path.replace(/\\/g, '/');
    const idx = normalized.indexOf('/uploads/');
    if (idx >= 0) return normalized.slice(idx);
  }
  return null;
}

function isAwaitingPayment(order) {
  return (
    order.status === ORDER_STATUS.PENDING_PAYMENT &&
    order.paymentStatus !== PAYMENT_STATUS.PAID
  );
}

async function ensureBankTransferOrder(order) {
  const method = String(order.paymentMethod || '').toUpperCase();
  if (method === 'BANK_TRANSFER') {
    return order;
  }

  if (!isAwaitingPayment(order) || !['ONLINE', 'RAZORPAY', 'UPI', 'CARD'].includes(method)) {
    throw new AppError('This order is not a bank transfer order', 400);
  }

  order.paymentMethod = 'BANK_TRANSFER';
  await order.save();
  logger.info('Order payment method switched to BANK_TRANSFER for proof upload', {
    orderId: order._id,
    previousMethod: method,
  });
  return order;
}

function normalizeProofStatus(status) {
  return String(status || '').trim().toUpperCase();
}

function isPendingProof(proof) {
  return normalizeProofStatus(proof?.status) === PAYMENT_PROOF_STATUS.PENDING;
}

function resolveProofAmount(order, transferredAmount) {
  const parsed =
    transferredAmount != null && transferredAmount !== ''
      ? Number(transferredAmount)
      : null;

  if (parsed != null && !Number.isNaN(parsed)) {
    if (parsed <= 0) {
      throw new AppError('Transfer amount must be greater than zero', 400);
    }
    return parsed;
  }

  return order.totalAmount;
}

export function getBankDetails() {
  return getBankTransferDetails();
}

export async function uploadPaymentProof(userId, { orderId, utrNumber, file, transferredAmount }) {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError('Invalid order ID', 400);
  }

  const screenshot = resolveScreenshotUrl(file);
  if (!screenshot) {
    throw new AppError('Payment screenshot is required', 400);
  }

  return withPaymentOperation(orderId, (order) => submitProof(order, { userId, orderId, utrNumber, screenshot, transferredAmount }));
}

async function submitProof(order, { userId, orderId, utrNumber, screenshot, transferredAmount }) {
  if (order.userId.toString() !== userId.toString()) {
    throw new AppError('You can only submit payment proof for your own orders', 403);
  }

  await ensureBankTransferOrder(order);

  if (order.status !== ORDER_STATUS.PENDING_PAYMENT) {
    throw new AppError('Payment proof can only be submitted for orders awaiting payment', 400);
  }
  if (order.paymentStatus === PAYMENT_STATUS.PAID) {
    throw new AppError('This order is already paid', 400);
  }

  const existingProof = await PaymentProof.findOne({ orderId }).sort({ createdAt: -1 });

  if (existingProof?.status === PAYMENT_PROOF_STATUS.APPROVED) {
    throw new AppError('Payment for this order has already been approved', 400);
  }

  if (existingProof?.status === PAYMENT_PROOF_STATUS.PENDING) {
    throw new AppError('A payment proof is already pending verification', 400);
  }

  const proofAmount = resolveProofAmount(order, transferredAmount);
  const submittedAmount = transferredAmount == null || transferredAmount === '' ? null : proofAmount;

  let proof;

  if (existingProof?.status === PAYMENT_PROOF_STATUS.REJECTED) {
    existingProof.utrNumber = utrNumber.trim();
    existingProof.screenshot = screenshot;
    existingProof.status = PAYMENT_PROOF_STATUS.PENDING;
    existingProof.rejectionReason = null;
    existingProof.verifiedBy = null;
    existingProof.verifiedAt = null;
    existingProof.amount = proofAmount;
    existingProof.submittedAmount = submittedAmount;
    proof = await existingProof.save();
  } else {
    proof = await PaymentProof.create({
      orderId,
      userId,
      amount: proofAmount,
      submittedAmount,
      paymentMethod: 'BANK_TRANSFER',
      utrNumber: utrNumber.trim(),
      screenshot,
      status: PAYMENT_PROOF_STATUS.PENDING,
    });
  }

  if (order.paymentStatus === PAYMENT_STATUS.REJECTED) {
    order.paymentStatus = PAYMENT_STATUS.PENDING;
    await order.save();
  }

  await publishSuperAdminEvent('BANK_TRANSFER_PROOF_SUBMITTED', { entityType: 'PAYMENT_PROOF', entityId: proof._id, actorId: userId, businessKey: `submitted:${proof.updatedAt?.getTime?.() || Date.now()}`, reference: String(orderId), message: `Bank transfer proof was submitted for order #${orderId}.` });

  return proof;
}

export async function getPendingPaymentProofs() {
  return PaymentProof.find({ status: PAYMENT_PROOF_STATUS.PENDING })
    .populate('orderId', '_id totalAmount status paymentStatus paymentMethod')
    .populate('userId', 'name email mobile companyName')
    .sort({ createdAt: -1 })
    .lean();
}

export async function getPaymentProofByOrderId(orderId, userId, userRole) {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError('Invalid order ID', 400);
  }

  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found', 404);

  const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';
  if (!isAdmin && (!userId || String(order.userId) !== String(userId))) {
    throw new AppError('Forbidden', 403);
  }

  const proof = await PaymentProof.findOne({ orderId })
    .populate('verifiedBy', 'name email')
    .sort({ updatedAt: -1 })
    .lean();

  return {
    proof,
    bankDetails: getBankTransferDetails(),
    order: {
      id: order._id,
      amount: order.totalAmount,
      paymentStatus: order.paymentStatus,
      status: order.status,
      paymentMethod: order.paymentMethod,
    },
  };
}

export async function approvePaymentProof(proofId, adminUserId, verifiedAmount) {
  if (!mongoose.Types.ObjectId.isValid(proofId)) throw new AppError('Invalid payment proof ID', 400);
  const target = await PaymentProof.findById(proofId);
  if (!target) throw new AppError('Payment proof not found', 404);

  return withPaymentOperation(target.orderId, async (order, protectSideEffects) => {
    const proof = await PaymentProof.findById(proofId);
    if (proof.status === PAYMENT_PROOF_STATUS.APPROVED && order.paymentStatus === PAYMENT_STATUS.PAID) return proof;
    if (!isPendingProof(proof) || order.paymentMethod !== 'BANK_TRANSFER' || !isAwaitingPayment(order)) {
      throw new AppError('Payment proof is not eligible for approval', 409);
    }
    const payableMinor = Math.round(order.totalAmount * 100);
    const verifiedMinor = Math.round(Number(verifiedAmount) * 100);
    if (verifiedMinor !== payableMinor || (proof.submittedAmount != null && Math.round(proof.submittedAmount * 100) !== payableMinor)) {
      throw new AppError('Settlement amounts differ and require accounting review', 409, 'BANK_AMOUNT_REVIEW_REQUIRED');
    }
    if (await Payment.exists({ orderId: order._id, status: 'SUCCESS' })) {
      throw new AppError('A successful payment already exists for this order', 409);
    }

    try {
      await finalizeReservation(String(order._id));
      protectSideEffects();
    } catch (error) {
      if (error.code === 'INVENTORY_COMPENSATION_FAILED') protectSideEffects();
      if (order.metadata?.inventoryReservationRequired || error.code !== 'RESERVATION_UNAVAILABLE') throw error;
      order.metadata = { ...order.metadata, inventoryNeedsReview: true };
    }
    protectSideEffects();
    const payment = await Payment.create({
      _id: proof._id,
      orderId: order._id,
      userId: order.userId,
      amount: payableMinor / 100,
      paymentMethod: 'BANK_TRANSFER',
      status: 'SUCCESS',
    });
    order.paymentStatus = PAYMENT_STATUS.PAID;
    if (!order.metadata?.inventoryNeedsReview) order.status = ORDER_STATUS.PROCESSING;
    await order.save();
    proof.status = PAYMENT_PROOF_STATUS.APPROVED;
    proof.verifiedBy = adminUserId;
    proof.verifiedAt = new Date();
    proof.rejectionReason = null;
    proof.settledAmount = payment.amount;
    proof.paymentId = payment._id;
    await proof.save();
    await notifyBankApproval(order, proof, adminUserId);
    return proof;
  });
}

async function notifyBankApproval(order, proof, adminUserId) {
  try {
    const { queuePostPaymentJobs } = await import('../../services/queueManager.service.js');
    if (!order.metadata?.inventoryNeedsReview) await queuePostPaymentJobs({
      orderId: order._id.toString(),
      userId: order.userId.toString(),
      amount: order.totalAmount,
      paymentMethod: 'BANK_TRANSFER',
    });
  } catch (err) {
    logger.error('Failed to queue post-payment jobs after bank transfer approval', {
      orderId: order._id,
      error: err.message,
    });
  }

  try {
    const CartModel = mongoose.model('Cart');
    await CartModel.findOneAndUpdate({ userId: order.userId }, { $set: { items: [] } });
  } catch (err) {
    logger.error('Failed to clear cart after bank transfer approval', {
      orderId: order._id,
      error: err.message,
    });
  }

  try {
    await sendNotification({
      userId: order.userId,
      title: 'Payment Approved',
      message: `Your bank transfer payment for order #${order._id} has been verified. Your order is now being processed.`,
    });
  } catch (err) {
    logger.error('Failed to send payment approval notification', {
      orderId: order._id,
      proofId: proof._id,
      error: err.message,
    });
  }

  emitToSocketAudience('payment:bank-transfer:approved', {
    orderId: order._id,
    userId: order.userId,
    proofId: proof._id,
  }, [order.userId], { superAdmins: true });

  await publishSuperAdminEvent('BANK_TRANSFER_APPROVED', { entityType: 'PAYMENT_PROOF', entityId: proof._id, actorId: adminUserId, businessKey: `approved:${proof.verifiedAt?.getTime?.() || Date.now()}`, status: 'APPROVED', reference: String(order._id), message: `Bank transfer was approved for order #${order._id}.` }).catch(() => {});
}

export async function rejectPaymentProof(proofId, adminUserId, reason) {
  if (!mongoose.Types.ObjectId.isValid(proofId)) {
    throw new AppError('Invalid payment proof ID', 400);
  }

  const target = await PaymentProof.findById(proofId);
  if (!target) throw new AppError('Payment proof not found', 404);
  return withPaymentOperation(target.orderId, (order) => rejectLocked(order, proofId, adminUserId, reason));
}

async function rejectLocked(order, proofId, adminUserId, reason) {
  const proof = await PaymentProof.findById(proofId);
  if (!isPendingProof(proof) || order.paymentStatus === PAYMENT_STATUS.PAID) {
    throw new AppError(
      `Only pending payment proofs can be rejected (current status: ${proof.status || 'unknown'})`,
      400
    );
  }

  proof.status = PAYMENT_PROOF_STATUS.REJECTED;
  proof.rejectionReason = reason.trim();
  proof.verifiedBy = adminUserId;
  proof.verifiedAt = new Date();
  await proof.save();

  order.paymentStatus = PAYMENT_STATUS.REJECTED;
  await order.save();

  try {
    await sendNotification({
      userId: order.userId,
      title: 'Payment Rejected',
      message: `Your bank transfer payment for order #${order._id} was rejected. Reason: ${reason.trim()}. Please resubmit payment proof.`,
    });
  } catch (err) {
    logger.error('Failed to send payment rejection notification', {
      orderId: order._id,
      proofId: proof._id,
      error: err.message,
    });
  }

  emitToSocketAudience('payment:bank-transfer:rejected', {
    orderId: order._id,
    userId: order.userId,
    proofId: proof._id,
    reason: reason.trim(),
  }, [order.userId], { superAdmins: true });

  await publishSuperAdminEvent('BANK_TRANSFER_REJECTED', { entityType: 'PAYMENT_PROOF', entityId: proof._id, actorId: adminUserId, businessKey: `rejected:${proof.verifiedAt?.getTime?.() || Date.now()}`, status: 'REJECTED', reference: String(order._id), message: `Bank transfer was rejected for order #${order._id}.` });

  return proof;
}
