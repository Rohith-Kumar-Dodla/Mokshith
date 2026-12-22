import { describe, it, expect, beforeAll, beforeEach, afterAll } from '@jest/globals';
import supertest from 'supertest';
import { createHmac } from 'node:crypto';
import Refund from '../../src/modules/payment/refund.model.js';
import Order from '../../src/modules/order/order.model.js';
import Inventory from '../../src/modules/inventory/inventory.model.js';
import { clearDatabase, setupRedis, teardownRedis } from '../helpers/testUtils.js';
import { withAuth } from '../helpers/httpTestHelpers.js';
import { seedCategory, seedInventory, seedPaidOrderWithPayment, seedProduct, seedSuperAdminUser, seedWarehouse } from '../helpers/integrationFixtures.js';
import { ensureRazorpayMock } from '../helpers/razorpayMock.js';

let app;
let request;

describe('Refund API - lean integration', () => {
  beforeAll(async () => {
    process.env.RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'test_key_id';
    process.env.RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'test_key_secret';
    process.env.RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || 'test_webhook_secret';
    ensureRazorpayMock();
    setupRedis();
    const mod = await import('../../src/app.js');
    app = mod.default || mod;
    request = supertest(app);
  });

  afterAll(async () => {
    await teardownRedis();
  });

  beforeEach(async () => {
    ensureRazorpayMock();
    await clearDatabase();
  });

  it('creates a full refund (idempotent on repeat)', async () => {
    const { order } = await seedPaidOrderWithPayment({
      user: { email: 'refund_owner@test.com', mobile: '9876599999' },
      order: { totalAmount: 5000 },
    });

    const operator = await seedSuperAdminUser();
    const res1 = await withAuth(
      request.post('/api/v1/payments/refund').send({
        orderId: order._id.toString(),
        amount: 5000,
        reason: 'Customer request',
      }),
      operator
    ).expect(200);

    expect(res1.body.success).toBe(true);

    const created = await Refund.findOne({ orderId: order._id });
    expect(created.status).toBe('SUCCESS');

    const res2 = await withAuth(
      request.post('/api/v1/payments/refund').send({
        orderId: order._id.toString(),
        amount: 5000,
        reason: 'Retry',
      }),
      operator
    ).expect(200);

    expect(res2.body.success).toBe(true);
    const refunds = await Refund.find({ orderId: order._id });
    expect(refunds).toHaveLength(1);
  });

  it('rejects refund exceeding order amount', async () => {
    const { order } = await seedPaidOrderWithPayment({
      user: { email: 'refund_cap@test.com', mobile: '9876599998' },
      order: { totalAmount: 5000 },
    });

    await withAuth(
      request.post('/api/v1/payments/refund').send({
        orderId: order._id.toString(),
        amount: 99999,
        reason: 'Too much',
      }),
      await seedSuperAdminUser()
    ).expect(400);
  });

  it('rejects refund for unpaid order', async () => {
    const { seedActiveUser, seedPendingOrder } = await import('../helpers/integrationFixtures.js');
    const session = await seedActiveUser({ email: 'refund_unpaid@test.com', mobile: '9876599997' });
    const order = await seedPendingOrder(session.user._id, { totalAmount: 3000 });

    await withAuth(
      request.post('/api/v1/payments/refund').send({
        orderId: order._id.toString(),
        amount: 3000,
        reason: 'Should fail',
      }),
      await seedSuperAdminUser()
    ).expect(400);
  });

  it('requires authentication', async () => {
    await request
      .post('/api/v1/payments/refund')
      .send({ orderId: '507f1f77bcf86cd799439011', amount: 100 })
      .expect(401);
  });

  it('requires a payments operator even when the caller owns the order', async () => {
    const { accessToken, csrfToken, order } = await seedPaidOrderWithPayment();
    await withAuth(request.post('/api/v1/payments/refund').send({ orderId: order.id, amount: 100 }),
      { accessToken, csrfToken }).expect(403);
    expect(await Refund.countDocuments({ orderId: order.id })).toBe(0);
  });

  it('keeps pending gateway refunds open until an authenticated processed event arrives', async () => {
    const { order } = await seedPaidOrderWithPayment({ order: { totalAmount: 5000 } });
    const product = await seedProduct((await seedCategory()).id);
    const first = await seedInventory({ productId: product.id, warehouseId: (await seedWarehouse()).id, stock: 12 });
    const source = await seedInventory({ productId: product.id, warehouseId: (await seedWarehouse({ name: 'Source warehouse' })).id, stock: 5 });
    await Order.updateOne({ _id: order.id }, { $set: {
      inventoryReservation: { state: 'CONSUMED', allocations: [{ inventoryId: source.id, productId: product.id, quantity: 2 }] },
    } });
    const provider = ensureRazorpayMock().payments;
    const original = provider.refund;
    provider.refund = async (...args) => ({ ...await original(...args), status: 'pending' });
    try {
      const operator = await seedSuperAdminUser();
      await withAuth(request.post('/api/v1/payments/refund').send({ orderId: order.id, amount: 5000 }), operator).expect(200);
    } finally {
      provider.refund = original;
    }
    const refund = await Refund.findOne({ orderId: order.id });
    expect(refund.status).toBe('PROCESSING');
    expect((await Order.findById(order.id)).paymentStatus).toBe('PAID');
    expect((await Inventory.findById(source.id)).stock).toBe(5);
    const { handleWebhook } = await import('../../src/modules/payment/payment.service.js');
    const body = JSON.stringify({ event: 'refund.processed', payload: { refund: { entity: {
      id: refund.razorpayRefundId, payment_id: refund.razorpayPaymentId, amount: 500000, currency: 'INR',
    } } } });
    const signature = createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET).update(body).digest('hex');
    await handleWebhook(body, signature, 'refund-processed-test');
    await handleWebhook(body, signature, 'refund-processed-test');
    expect((await Refund.findById(refund.id)).status).toBe('SUCCESS');
    expect((await Order.findById(order.id)).paymentStatus).toBe('REFUNDED');
    expect((await Inventory.findById(first.id)).stock).toBe(12);
    expect((await Inventory.findById(source.id)).stock).toBe(7);
  });
});
