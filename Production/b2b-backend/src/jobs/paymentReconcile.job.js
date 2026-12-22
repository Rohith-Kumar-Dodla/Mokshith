import Payment from '../modules/payment/payment.model.js';
import Refund from '../modules/payment/refund.model.js';
import { withPaymentOperation } from '../modules/order/paymentOperation.js';
import Order from '../modules/order/order.model.js';
import { reconcileGatewayPayment, reconcileOrderRefund } from '../modules/payment/payment.service.js';
import { logger } from '../config/logger.js';

export async function reconcilePayments() {
  const stale = await Payment.find({
    status: { $in: ['PENDING', 'INITIATED'] },
    createdAt: { $lt: new Date(Date.now() - 60 * 1000) },
  }).sort({ updatedAt: 1 }).limit(100);
  let processed = 0;
  let failed = 0;
  for (const payment of stale) {
    try {
      const order = await Order.findById(payment.orderId).lean();
      if (!order) continue;
      if (order.paymentMethod === 'BANK_TRANSFER' && !payment.transactionId) {
        await withPaymentOperation(payment.orderId, async currentOrder => {
          if (currentOrder.paymentMethod !== 'BANK_TRANSFER') return;
          await Payment.updateOne({ _id: payment._id, status: { $in: ['PENDING', 'INITIATED'] } },
            { $set: { status: 'FAILED', 'metadata.failureReason': 'Online attempt superseded by bank transfer' } });
        });
        processed++;
      } else if (order.paymentStatus === 'PENDING' && payment.transactionId) {
        const result = await reconcileGatewayPayment(payment);
        if (result.status === 'SUCCESS') processed++;
      }
    } catch (error) {
      if (error.code === 'PAYMENT_OPERATION_BUSY') continue;
      failed++;
      logger.error('Payment reconciliation failed', { orderId: payment.orderId, message: error.message });
    } finally {
      await Payment.updateOne({ _id: payment._id, status: { $in: ['PENDING', 'INITIATED'] } },
        { $set: { 'metadata.lastReconciliationAt': new Date() } }).catch(() => {});
    }
  }
  const refunds = await Refund.find({ returnRequestId: null, status: 'PROCESSING', razorpayPaymentId: { $type: 'string' },
    updatedAt: { $lt: new Date(Date.now() - 60 * 1000) } }).sort({ updatedAt: 1 }).limit(25);
  for (const refund of refunds) {
    try {
      const result = await reconcileOrderRefund(refund);
      if (result.status !== 'PROCESSING') processed++;
    } catch (error) {
      if (error.code === 'PAYMENT_OPERATION_BUSY') continue;
      failed++;
      logger.warn('Refund reconciliation needs attention', { refundId: refund._id });
      await Refund.updateOne({ _id: refund._id, status: 'PROCESSING' }, { $set: { 'metadata.lastReconciliationAt': new Date() } }).catch(() => {});
    }
  }
  return { processed, failed };
}
