import Payment from '../modules/payment/payment.model.js';
import { withPaymentOperation } from '../modules/order/paymentOperation.js';
import { releaseReservation } from '../modules/inventory/inventory.service.js';
import { logger } from '../config/logger.js';

export async function reconcilePayments() {
  const stale = await Payment.find({
    status: { $in: ['PENDING', 'INITIATED'] },
    createdAt: { $lt: new Date(Date.now() - 15 * 60 * 1000) },
  }).limit(100);
  let processed = 0;
  let failed = 0;
  for (const payment of stale) {
    try {
      await withPaymentOperation(payment.orderId, async (order) => {
        const current = await Payment.findById(payment._id);
        if (!current || !['PENDING', 'INITIATED'].includes(current.status)) return;
        if (order.paymentMethod === 'BANK_TRANSFER') {
          current.status = 'FAILED';
          current.metadata = { ...current.metadata, failureReason: 'Online attempt superseded by bank transfer' };
          await current.save();
          processed++;
          return;
        }
        if (order.paymentStatus !== 'PENDING' || ['COD', 'CREDIT'].includes(order.paymentMethod)) return;
        if (await Payment.exists({ orderId: order._id, status: 'SUCCESS' })) return;
        // One stale attempt cannot fail an order with a newer pending attempt.
        const newer = await Payment.exists({
          orderId: order._id,
          status: { $in: ['PENDING', 'INITIATED'] },
          createdAt: { $gt: current.createdAt },
        });
        if (!newer) {
          order.paymentStatus = 'FAILED';
          order.status = 'FAILED';
          await order.save();
          await releaseReservation(String(order._id));
        }
        current.status = 'FAILED';
        current.metadata = { ...current.metadata, failureReason: 'Payment timeout', autoFailedAt: new Date() };
        await current.save();
        processed++;
      });
    } catch (error) {
      if (error.code === 'PAYMENT_OPERATION_BUSY') continue;
      failed++;
      logger.error('Payment reconciliation failed', { orderId: payment.orderId, message: error.message });
    }
  }
  return { processed, failed };
}
