import { describe, it, expect, beforeAll, afterAll, beforeEach, jest } from '@jest/globals';
import supertest from 'supertest';
import crypto from 'crypto';

import {
  clearDatabase,
  setupRedis,
  teardownRedis,
  generateTestUser,
  generateTestOrder,
} from '../helpers/testUtils.js';
import { hashPassword } from '../../src/utils/hashPassword.js';

import User from '../../src/modules/user/user.model.js';
import Order from '../../src/modules/order/order.model.js';
import Payment from '../../src/modules/payment/payment.model.js';
import Inventory from '../../src/modules/inventory/inventory.model.js';
import { reserveInventory } from '../../src/modules/inventory/inventory.service.js';
import Credit from '../../src/modules/credit/credit.model.js';
import CreditLedger from '../../src/modules/credit/credit.ledger.js';
import { generateAccessToken } from '../../src/modules/auth/auth.token.js';
import { generateCsrfToken } from '../../src/middlewares/csrf.middleware.js';
import { ensureRazorpayMock } from '../helpers/razorpayMock.js';
import { seedSuperAdminUser, seedVendorUser } from '../helpers/integrationFixtures.js';
import { withAuth } from '../helpers/httpTestHelpers.js';

let app;
let request;

process.env.RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'test_secret';
process.env.RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || 'test_secret';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret';

describe('Payment module - stable integration tests', () => {
  beforeAll(async () => {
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

  const computeSignature = (orderId, paymentId) => {
    const sign = `${orderId}|${paymentId}`;
    const secret = process.env.RAZORPAY_KEY_SECRET || 'test_secret';
    return crypto.createHmac('sha256', secret).update(sign).digest('hex');
  };

  it('counts successful online payments and recorded COD, excluding failures and unpaid COD', async () => {
    const operator = await seedSuperAdminUser({ email: 'collections-admin@example.invalid' });
    const buyer = await seedVendorUser({ email: 'collections-buyer@example.invalid' });
    const day = '2026-11-30';
    const at = new Date(day + 'T09:00:00Z');
    const fixture = (totalAmount) => generateTestOrder({ userId: buyer.user._id, totalAmount });
    const online = await Order.create({ ...fixture(600), paymentMethod: 'ONLINE' });
    const unpaid = await Order.create({ ...fixture(800), paymentMethod: 'COD', paymentStatus: 'PENDING' });
    const collected = await Order.create({ ...fixture(400), paymentMethod: 'COD', paymentStatus: 'PAID', paymentCollectedAt: at });
    await Payment.create([
      { orderId: online._id, userId: buyer.user._id, amount: 600, status: 'SUCCESS', paymentMethod: 'ONLINE', createdAt: at },
      { orderId: online._id, userId: buyer.user._id, amount: 300, status: 'FAILED', paymentMethod: 'ONLINE', createdAt: at },
      { orderId: unpaid._id, userId: buyer.user._id, amount: 800, status: 'PENDING', paymentMethod: 'COD', createdAt: at },
      { orderId: collected._id, userId: buyer.user._id, amount: 400, status: 'SUCCESS', paymentMethod: 'COD', createdAt: at },
    ]);
    const list = '/api/v1/super-admin/transactions?startDate=' + day + '&includeCodCollections=true';
    await withAuth(request.get(list), buyer).expect(403);
    const { body } = await withAuth(request.get(list + '&limit=1'), operator).expect(200);
    expect(body.data.summary).toMatchObject({ totalCollections: 1000, pendingAmount: 800, failedAmount: 300 });
    const result = await withAuth(request.get(list + '&method=COD'), operator).expect(200);
    expect(result.body.data.transactions).toHaveLength(1);
    expect(result.body.data.transactions[0]).toMatchObject({ _id: String(collected._id), amount: 400, status: 'SUCCESS' });
  });

  it('creates a Razorpay order and payment record', async () => {
    const password = 'Test@1234';
    const hashed = await hashPassword(password);
    const user = await User.create({ ...generateTestUser({ email: 'pay1@test.com' }), password: hashed, status: 'ACTIVE' });

    const accessToken = generateAccessToken(user);
    expect(accessToken).toBeDefined();
    const csrfToken = generateCsrfToken();

    const orderData = generateTestOrder({ userId: user._id, totalAmount: 1500 });
    const order = await Order.create({ ...orderData, userId: user._id, status: 'CONFIRMED' });

    const res = await request
      .post('/api/v1/payments/create-order')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Cookie', `csrf-token=${csrfToken}`)
      .set('x-csrf-token', csrfToken)
      .send({ orderId: order._id.toString(), amount: 1, currency: 'INR' })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('razorpayOrderId');

    const payment = await Payment.findOne({ transactionId: res.body.data.razorpayOrderId });
    expect(payment).toBeDefined();
    expect(payment.amount).toBe(1500);
  });

  it('verifies payment and updates order/payment status', async () => {
    const password = 'Test@1234';
    const hashed = await hashPassword(password);
    const user = await User.create({ ...generateTestUser({ email: 'pay2@test.com' }), password: hashed, status: 'ACTIVE' });

    const accessToken = generateAccessToken(user);
    const csrfToken = generateCsrfToken();

    const order = await Order.create({ ...generateTestOrder({ userId: user._id, totalAmount: 2000 }), userId: user._id, status: 'CONFIRMED' });
    const payment = await Payment.create({
      orderId: order._id,
      userId: user._id,
      amount: 2000,
      status: 'PENDING',
      transactionId: 'order_test_verify',
    });

    // Compute a valid signature using env secret
    const signature = computeSignature('order_test_verify', 'pay_test_verify');
    const capture = {
      id: 'pay_test_verify', order_id: 'order_test_verify', amount: 200000,
      currency: 'INR', status: 'captured', captured: true,
    };
    const fetchCapture = jest.spyOn(ensureRazorpayMock().payments, 'fetch');
    fetchCapture.mockResolvedValueOnce({ ...capture, status: 'authorized', captured: false });
    fetchCapture.mockResolvedValueOnce({ ...capture, currency: 'USD' });
    fetchCapture.mockResolvedValueOnce({ ...capture, amount: capture.amount - 1 });
    fetchCapture.mockResolvedValueOnce(capture);
    const submit = () => request.post('/api/v1/payments/verify')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Cookie', `csrf-token=${csrfToken}`)
      .set('x-csrf-token', csrfToken)
      .send({
        orderId: order._id.toString(), razorpay_order_id: 'order_test_verify',
        razorpay_payment_id: 'pay_test_verify', razorpay_signature: signature,
      });
    await submit().expect(409);
    await submit().expect(409);
    await submit().expect(400);
    expect((await Payment.findById(payment._id)).status).toBe('PENDING');

    const verifyRes = await request
      .post('/api/v1/payments/verify')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Cookie', `csrf-token=${csrfToken}`)
      .set('x-csrf-token', csrfToken)
      .send({
        orderId: order._id.toString(),
        razorpay_order_id: 'order_test_verify',
        razorpay_payment_id: 'pay_test_verify',
        razorpay_signature: signature,
      })
      .expect(200);

    expect(verifyRes.body.success).toBe(true);
    const updatedPayment = await Payment.findById(payment._id);
    expect(updatedPayment.status).toBe('SUCCESS');
    const updatedOrder = await Order.findById(order._id);
    expect(['PAID', 'SUCCESS']).toContain(updatedOrder.paymentStatus);
  });

  it('rejects verify with invalid signature', async () => {
    const password = 'Test@1234';
    const hashed = await hashPassword(password);
    const user = await User.create({ ...generateTestUser({ email: 'pay_invalid_sig@test.com' }), password: hashed, status: 'ACTIVE' });

    const accessToken = generateAccessToken(user);
    const csrfToken = generateCsrfToken();

    const order = await Order.create({ ...generateTestOrder({ userId: user._id, totalAmount: 2000 }), userId: user._id, status: 'CONFIRMED' });
    await Payment.create({
      orderId: order._id,
      userId: user._id,
      amount: 2000,
      status: 'PENDING',
      transactionId: 'order_test_invalid_sig',
    });

    await request
      .post('/api/v1/payments/verify')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Cookie', `csrf-token=${csrfToken}`)
      .set('x-csrf-token', csrfToken)
      .send({
        orderId: order._id.toString(),
        razorpay_order_id: 'order_test_invalid_sig',
        razorpay_payment_id: 'pay_test_invalid_sig',
        razorpay_signature: 'definitely_invalid',
      })
      .expect(400);
  });

  it('initializes a server-priced hybrid payment and debits credit once on replay', async () => {
    const buyer = await seedVendorUser();
    const order = await Order.create({
      ...generateTestOrder({ userId: buyer.user._id, totalAmount: 10.03 }),
      status: 'PENDING_PAYMENT', paymentStatus: 'PENDING', paymentMethod: 'HYBRID', metadata: { inventoryReservationRequired: true },
    });
    const [{ productId, quantity }] = order.items;
    await Inventory.create({ productId, warehouseId: buyer.user._id, stock: quantity });
    await reserveInventory(order.id, [{ productId, quantity }]);
    await Credit.create({ userId: buyer.user._id, creditLimit: 3.01 });
    const start = () => withAuth(request.post('/api/v1/payments/hybrid'), buyer).send({ orderId: order.id, useCredit: true });
    const first = (await start().expect(200)).body.data;
    const replay = (await start().expect(200)).body.data;
    expect(first).toMatchObject({ remainingAmount: 7.02, creditUsed: 3.01, gateway: { amount: 702 } });
    expect(replay.gateway.gatewayOrderId).toBe(first.gateway.gatewayOrderId);
    expect(await CreditLedger.countDocuments({ userId: buyer.user._id, type: 'DEBIT' })).toBe(1);
    expect((await Credit.findOne({ userId: buyer.user._id })).usedCredit).toBe(3.01);
    expect(await Payment.countDocuments({ orderId: order.id, amount: 7.02 })).toBe(1);
    const operator = await seedSuperAdminUser();
    const detail = await withAuth(request.get('/api/v1/orders/' + order.id), operator).expect(200);
    expect(detail.body.data.paymentDetails).toMatchObject({ amountPaid: 3.01, amountPending: 7.02, paidAt: null });
  });

  it('settles concurrent browser callbacks and signed webhook deliveries once', async () => {
    const password = 'Test@1234';
    const hashed = await hashPassword(password);
    const user = await User.create({ ...generateTestUser({ email: 'pay3@test.com' }), password: hashed, status: 'ACTIVE' });

    const buyer = await seedVendorUser();
    const order = await Order.create({
      ...generateTestOrder({ userId: buyer.user._id, totalAmount: 1200 }),
      status: 'PENDING_PAYMENT', paymentStatus: 'PENDING', paymentMethod: 'ONLINE', metadata: { inventoryReservationRequired: true },
    });
    const [{ productId, quantity }] = order.items;
    const inventory = await Inventory.create({ productId, warehouseId: user._id, stock: quantity });
    await reserveInventory(order.id, [{ productId, quantity }]);
    const payment = await Payment.create({
      orderId: order._id,
      userId: buyer.user._id,
      amount: 1200,
      transactionId: 'order_webhook_1',
      razorpayPaymentId: 'pay_webhook_1',
      status: 'PENDING',
    });

    // Build payload and signature matching gateway expectations
    const payload = {
      entity: 'event',
      event: 'payment.captured',
      payload: { payment: { entity: {
        id: 'pay_webhook_1', order_id: 'order_webhook_1', amount: 1200 * 100,
        currency: 'INR', status: 'captured', captured: true,
      } } },
    };
    const raw = JSON.stringify(payload);
    const signature = crypto.createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET || 'test_secret').update(raw).digest('hex');

    const fetchCapture = jest.spyOn(ensureRazorpayMock().payments, 'fetch').mockResolvedValue(payload.payload.payment.entity);
    const webhook = () => request.post('/api/v1/payments/webhook').set('X-Razorpay-Signature', signature)
      .set('X-Razorpay-Event-Id', 'fixture-concurrent-event').send(payload);
    const callback = () => withAuth(request.post('/api/v1/payments/verify'), buyer).send({
      orderId: order.id, razorpay_order_id: 'order_webhook_1', razorpay_payment_id: 'pay_webhook_1',
      razorpay_signature: computeSignature('order_webhook_1', 'pay_webhook_1'),
    });
    try {
      const results = await Promise.all([webhook(), callback(), webhook(), callback()]);
      expect(results.some(result => result.status === 200)).toBe(true);
      for (const result of results) expect([200, 409]).toContain(result.status);
      await callback().expect(200);
      await webhook().expect(200);
    } finally {
      fetchCapture.mockRestore();
    }

    const updatedPayment = await Payment.findById(payment._id);
    expect(updatedPayment.status).toBe('SUCCESS');
    expect(await Payment.countDocuments({ orderId: order.id, status: 'SUCCESS' })).toBe(1);
    expect(await Order.countDocuments({ userId: buyer.user._id })).toBe(1);
    expect((await Inventory.findById(inventory.id)).stock).toBe(0);
    expect((await Order.findById(order.id).select('+inventoryReservation')).inventoryReservation.state).toBe('CONSUMED');
  });
});

