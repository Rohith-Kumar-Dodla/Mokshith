import { randomUUID } from 'node:crypto';
import Order from './order.model.js';
import AppError from '../../errors/AppError.js';

// Coordinate state and stock changes through Mongo so Redis availability cannot split the lock.
export async function withPaymentOperation(orderId, operation) {
  const id = randomUUID();
  const order = await Order.findOneAndUpdate(
    { _id: orderId, paymentOperation: null },
    { $set: { paymentOperation: { id, startedAt: new Date() } } },
    { returnDocument: 'after' }
  );
  if (!order) {
    if (!await Order.exists({ _id: orderId })) throw new AppError('Order not found', 404);
    throw new AppError('An order payment operation is already in progress', 409, 'PAYMENT_OPERATION_BUSY');
  }

  let keepForReconciliation = false;
  const protectSideEffects = () => { keepForReconciliation = true; };
  try {
    const result = await operation(order, protectSideEffects);
    keepForReconciliation = false;
    return result;
  } finally {
    // A failed operation after an irreversible step is reviewed before it can be retried.
    if (!keepForReconciliation) {
      await Order.updateOne({ _id: orderId, 'paymentOperation.id': id }, { $unset: { paymentOperation: 1 } });
    }
  }
}
