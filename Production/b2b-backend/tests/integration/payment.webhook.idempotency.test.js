import mongoose from 'mongoose';
import * as paymentRepo from '../../src/modules/payment/payment.repository.js';
import Order from '../../src/modules/order/order.model.js';
let paymentService;
import crypto from 'crypto';
import { clearDatabase, setupRedis, teardownRedis } from '../helpers/testUtils.js';
import { redisClient } from '../../src/config/redis.js';
import Inventory from '../../src/modules/inventory/inventory.model.js';
import { reserveInventory } from '../../src/modules/inventory/inventory.service.js';
import { applyOrderStatusUpdate } from '../../src/modules/order/orderStatusSync.js';

describe('Payment Webhook — idempotency and signature handling', () => {
  beforeAll(async () => {
    process.env.RAZORPAY_WEBHOOK_SECRET = 'test_secret_123';
    setupRedis();
    paymentService = await import('../../src/modules/payment/payment.service.js');
  });

  afterAll(async () => {
    await teardownRedis();
  });

  beforeEach(async () => {
    await clearDatabase();
  });

  it('processes webhook once and ignores replay (idempotent)', async () => {
    // Arrange - create order and payment records
    const userId = new mongoose.Types.ObjectId();
    const order = await Order.create({
      userId,
      items: [{ productId: new mongoose.Types.ObjectId(), name: 'P', price: 100, quantity: 1 }],
      totalAmount: 100,
      paymentMethod: 'ONLINE',
      paymentStatus: 'PENDING',
      status: 'PENDING',
      address: {
        name: 'Test',
        phone: '9999999999',
        addressLine: '1 Test St',
        city: 'TestCity',
        state: 'TS',
        pincode: '500001'
      },
    });

    const transactionId = 'rzp_order_test_1';
    await paymentRepo.createPayment({
      orderId: order._id,
      userId,
      amount: 100,
      transactionId,
      paymentMethod: 'ONLINE',
      status: 'PENDING',
    });

    const webhookId = 'wh_test_1';
    const payload = {
      id: webhookId,
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_test_1',
            order_id: transactionId,
            amount: 100 * 100, // paise
            currency: 'INR',
            status: 'captured',
            captured: true,
          }
        }
      }
    };

    const rawBody = JSON.stringify(payload);
    const signature = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest('hex');

    // Act - first processing
    const first = await paymentService.handleWebhook(rawBody, signature);
    expect(first).toBeDefined();
    expect(first.status).toBe('ok');

    // Verify DB changes
    const processedPayment = await paymentRepo.findByTransactionId(transactionId);
    expect(processedPayment).toBeDefined();
    expect(processedPayment.status).toBe('SUCCESS');

    const updatedOrder = await Order.findById(order._id);
    expect(updatedOrder.paymentStatus).toBe('PAID');

    // Redis should have webhook processed key set
    const redisKey = `webhook:processed:${webhookId}`;
    const redisVal = await redisClient.get(redisKey);
    expect(redisVal).toBeDefined();

    // Act - replay the same webhook
    const second = await paymentService.handleWebhook(rawBody, signature);
    expect(second).toBeDefined();
    // Should be idempotent
    expect(second.status).toBe('ok');
    if (second.message) {
      expect(second.message.toLowerCase()).toContain('already');
    }
  }, 20000);

  it('records a verified late capture for review without confirming fulfilment', async () => {
    const userId = new mongoose.Types.ObjectId();
    const productId = new mongoose.Types.ObjectId();
    const inventory = await Inventory.create({ productId, warehouseId: new mongoose.Types.ObjectId(), stock: 1 });
    const order = await Order.create({
      userId, items: [{ productId, name: 'Late capture', price: 100, quantity: 1 }],
      totalAmount: 100, paymentMethod: 'ONLINE', paymentStatus: 'PENDING', status: 'PENDING_PAYMENT',
      metadata: { inventoryReservationRequired: true },
      address: { name: 'Buyer', phone: '9999999999', addressLine: '12 Market Street', city: 'Hyderabad', state: 'Telangana', pincode: '500001' },
    });
    await reserveInventory(order.id, [{ productId, quantity: 1 }]);
    const expiredAt = new Date(Date.now() - 1000);
    await Order.updateOne({ _id: order.id }, { 'inventoryReservation.expiresAt': expiredAt });
    await Inventory.updateOne({ _id: inventory.id }, { 'checkoutHolds.$[].expiresAt': expiredAt });
    const competitor = await Order.create({
      ...order.toObject(), _id: new mongoose.Types.ObjectId(), userId: new mongoose.Types.ObjectId(), orderNumber: undefined,
    });
    await reserveInventory(competitor.id, [{ productId, quantity: 1 }]);
    const transactionId = 'order_expired_reservation';
    await paymentRepo.createPayment({ orderId: order._id, userId, amount: 100, transactionId, paymentMethod: 'ONLINE', status: 'PENDING' });
    const raw = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: {
      id: 'pay_late_capture', order_id: transactionId, amount: 10000, currency: 'INR', status: 'captured', captured: true,
    } } } });
    const signature = crypto.createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET).update(raw).digest('hex');
    await expect(paymentService.handleWebhook(raw, signature)).resolves.toMatchObject({ status: 'ok' });
    await expect(paymentService.handleWebhook(raw, signature)).resolves.toMatchObject({ status: 'ok' });
    const pending = await Order.findById(order._id);
    expect(pending.metadata.capturedPaymentNeedsReview).toBe(true);
    expect(pending.status).toBe('PENDING_PAYMENT');
    expect(pending.paymentStatus).toBe('PAID');
    expect(await paymentRepo.findByTransactionId(transactionId)).toMatchObject({ status: 'SUCCESS', razorpayPaymentId: 'pay_late_capture' });
    expect((await Inventory.findById(inventory.id).select('+checkoutHolds')).checkoutHolds[0].orderId).toEqual(competitor._id);
    await expect(paymentService.initiatePayment(order.id, String(userId))).rejects.toMatchObject({ statusCode: 400 });
    await expect(applyOrderStatusUpdate(order.id, 'CONFIRMED')).rejects.toMatchObject({ code: 'INVENTORY_REVIEW_REQUIRED' });
  });
});

