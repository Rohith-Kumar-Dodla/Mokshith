import mongoose from 'mongoose';
import fs from 'node:fs';
import path from 'node:path';
import jwt from 'jsonwebtoken';
import supertest from 'supertest';
import app from '../../src/app.js';
import User from '../../src/modules/user/user.model.js';
import Order from '../../src/modules/order/order.model.js';
import Category from '../../src/modules/category/category.model.js';
import Payment from '../../src/modules/payment/payment.model.js';
import PaymentProof from '../../src/modules/payment-proof/paymentProof.model.js';
import Audit from '../../src/modules/audit/audit.model.js';
import { withPaymentOperation } from '../../src/modules/order/paymentOperation.js';
import { approvePaymentProof, getPaymentProofByOrderId } from '../../src/modules/payment-proof/paymentProof.service.js';
import { approveDeleteRequest, createDeleteRequest, rejectDeleteRequest } from '../../src/modules/deleteRequest/deleteRequest.service.js';
import { clearDatabase } from '../helpers/testUtils.js';
import { hashPassword } from '../../src/utils/hashPassword.js';
import { reconcilePayments } from '../../src/jobs/paymentReconcile.job.js';
import { reserveInventory } from '../../src/modules/inventory/inventory.service.js';
import Inventory from '../../src/modules/inventory/inventory.model.js';
import { generateInvoice } from '../../src/modules/invoice/invoice.service.js';

const id = () => new mongoose.Types.ObjectId();
const reviewer = () => ({ _id: id(), role: 'SUPER_ADMIN' });
const requester = () => ({ _id: id(), role: 'ADMIN', name: 'Fixture reviewer' });

async function createOrder(method = 'ONLINE', userId = id()) {
  return Order.create({
    userId, items: [{ productId: id(), name: 'Fixture', price: 100, quantity: 1 }],
    totalAmount: 100, paymentMethod: method, paymentStatus: 'PENDING', status: 'PENDING_PAYMENT',
    address: { name: 'Fixture', phone: '9999999999', addressLine: 'Fixture Road', city: 'City', state: 'State', pincode: '500001' },
  });
}

describe('P0 database safeguards', () => {
  beforeEach(clearDatabase);

  it('records one exact bank settlement and enables the associated invoice', async () => {
    const user = await User.create({
      name: 'Bank Fixture', email: 'bank-invoice@example.test', mobile: '9999900115',
      password: await hashPassword('Test@12345'), role: 'B2B_CUSTOMER', status: 'ACTIVE',
    });
    const order = await createOrder('BANK_TRANSFER', user._id);
    const productId = order.items[0].productId;
    await Inventory.create({ productId, warehouseId: id(), stock: 1 });
    await reserveInventory(String(order._id), [{ productId, quantity: 1 }]);
    const proof = await PaymentProof.create({
      orderId: order._id, userId: order.userId, amount: 100, submittedAmount: 100,
      utrNumber: 'INVOICE-FIXTURE', screenshot: '/uploads/payment-proofs/fixture.png',
    });
    await expect(generateInvoice(order._id)).rejects.toMatchObject({ code: 'INVOICE_PENDING_SETTLEMENT' });
    const approvals = await Promise.allSettled([
      approvePaymentProof(proof._id, reviewer()._id, 100),
      approvePaymentProof(proof._id, reviewer()._id, 100),
    ]);
    expect(approvals.filter(result => result.status === 'fulfilled')).toHaveLength(1);
    const repeated = await approvePaymentProof(proof._id, reviewer()._id, 100);
    expect(String(repeated.paymentId)).toBe(String(proof._id));
    expect(await Payment.countDocuments({ orderId: order._id, status: 'SUCCESS' })).toBe(1);
    expect((await Inventory.findOne({ productId })).stock).toBe(0);
    const invoice = await generateInvoice(order._id);
    expect(String(invoice.orderId)).toBe(String(order._id));
    expect(invoice.totalAmount).toBe(100);
  });

  it('excludes a competing settlement and retains an ambiguous operation', async () => {
    const order = await createOrder();
    let started;
    let unblock;
    const claimed = new Promise(resolve => { started = resolve; });
    const gate = new Promise(resolve => { unblock = resolve; });
    const first = withPaymentOperation(order._id, async (_order, protect) => {
      protect();
      started();
      await gate;
      throw new Error('Unknown outcome');
    });
    const failed = expect(first).rejects.toThrow('Unknown outcome');
    await claimed;
    try { await expect(withPaymentOperation(order._id, () => {})).rejects.toMatchObject({ code: 'PAYMENT_OPERATION_BUSY' }); }
    finally { unblock(); }
    await failed;
    await expect(withPaymentOperation(order._id, () => {})).rejects.toMatchObject({ code: 'PAYMENT_OPERATION_BUSY' });
  });

  it('denies another buyer’s proof and leaves a mismatched transfer unpaid', async () => {
    const order = await createOrder('BANK_TRANSFER');
    const proof = await PaymentProof.create({ orderId: order._id, userId: order.userId, amount: 100, submittedAmount: 99, utrNumber: 'FIXTURE-UTR', screenshot: '/uploads/payment-proofs/fixture.png' });
    const owner = await getPaymentProofByOrderId(String(order._id), order.userId, 'VENDOR');
    expect(String(owner.proof._id)).toBe(String(proof._id));
    await expect(getPaymentProofByOrderId(String(order._id), id(), 'VENDOR')).rejects.toMatchObject({ statusCode: 403 });
    await expect(approvePaymentProof(String(proof._id), reviewer()._id, 100)).rejects.toMatchObject({ code: 'BANK_AMOUNT_REVIEW_REQUIRED' });
    expect(await Payment.countDocuments({ orderId: order._id })).toBe(0);
    expect((await Order.findById(order._id)).paymentStatus).toBe('PENDING');
    expect((await PaymentProof.findById(proof._id)).status).toBe('PENDING');
  });

  it('delivers private proof only through the authenticated order route', async () => {
    const password = await hashPassword('Test@12345');
    const createActor = (mobile, role) => User.create({
      name: 'Media Fixture', email: `${mobile}@example.test`, mobile, password, role, status: 'ACTIVE',
    });
    const [owner, buyer, admin, supplier] = await Promise.all([
      createActor('9999900110', 'B2B_CUSTOMER'), createActor('9999900111', 'B2B_CUSTOMER'),
      createActor('9999900112', 'ADMIN'), createActor('9999900113', 'SUPPLIER'),
    ]);
    const order = await createOrder('BANK_TRANSFER', owner._id);
    const filename = `${order._id}-fixture.png`;
    const publicPath = `/uploads/payment-proofs/${filename}`;
    const fixture = path.resolve('uploads', 'payment-proofs', filename);
    fs.mkdirSync(path.dirname(fixture), { recursive: true });
    fs.writeFileSync(fixture, 'synthetic bank proof');
    try {
      await PaymentProof.create({ orderId: order._id, userId: owner._id, amount: 100, utrNumber: 'MEDIA-UTR', screenshot: publicPath });
      const request = supertest(app);
      const download = `/api/v1/payments/bank-transfer/order/${order._id}/file`;
      const token = actor => `Bearer ${jwt.sign({ id: String(actor._id) }, process.env.JWT_SECRET)}`;
      await request.get(publicPath).expect(404);
      await request.get(download).expect(401);
      await request.get(download).set('Authorization', token(buyer)).expect(403);
      await request.get(download).set('Authorization', token(supplier)).expect(403);
      await request.get(download).set('Authorization', token(owner)).expect(200)
        .expect('Cache-Control', 'private, no-store')
        .expect('Content-Disposition', /attachment/);
      await request.get(download).set('Authorization', token(admin)).expect(200);
      fs.unlinkSync(fixture);
      await request.get(download).set('Authorization', token(owner)).expect(404);
    } finally {
      fs.rmSync(fixture, { force: true });
    }
  });

  it('rejects a browser write from an unapproved origin', async () => {
    await supertest(app).post('/api/v1/auth/refresh-token').set('Origin', 'https://unapproved.example.test')
      .send({}).expect(403);
  });

  it('keeps a bank proof under review when an old online attempt expires', async () => {
    const order = await createOrder('BANK_TRANSFER');
    const oldAttempt = await Payment.create({
      orderId: order._id, userId: order.userId, amount: 100, status: 'PENDING',
      paymentMethod: 'ONLINE', createdAt: new Date(Date.now() - 30 * 60 * 1000),
    });
    await reconcilePayments();
    expect((await Payment.findById(oldAttempt._id)).status).toBe('FAILED');
    expect((await Order.findById(order._id)).paymentStatus).toBe('PENDING');
  });

  it('stores new COD proof outside the public upload directory with providers disabled', async () => {
    const actor = await User.create({
      name: 'Delivery Fixture', email: 'delivery-media@example.test', mobile: '9999900114',
      password: await hashPassword('Test@12345'), role: 'DELIVERY_PARTNER', status: 'ACTIVE',
    });
    const token = jwt.sign({ id: String(actor._id) }, process.env.JWT_SECRET);
    const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jJd8AAAAASUVORK5CYII=', 'base64');
    const request = supertest(app);
    const response = await request.post('/api/v1/upload/image').set('Authorization', `Bearer ${token}`)
      .field('folder', 'cod-cash-proof').attach('image', image, { filename: 'fixture.png', contentType: 'image/png' }).expect(200);
    const name = path.basename(response.body.data.url);
    const fixture = path.resolve('private-uploads', 'cod-cash-proof', name);
    try {
      expect(response.body.data.url).toBe(`private://cod-cash-proof/${name}`);
      expect(fs.readFileSync(fixture)).toEqual(image);
      await request.get(`/uploads/${name}`).expect(404);
    } finally {
      fs.rmSync(fixture, { force: true });
    }
  });

  it('allows only one delete reviewer and records the winning action', async () => {
    const category = await Category.create({ name: 'Disposable fixture', slug: 'disposable-fixture' });
    const target = { entityType: 'CATEGORY', entityId: category._id };
    const request = await createDeleteRequest(target, requester());
    await expect(createDeleteRequest(target, requester())).rejects.toMatchObject({ statusCode: 409 });
    const results = await Promise.allSettled([
      approveDeleteRequest(request._id, reviewer()),
      rejectDeleteRequest(request._id, 'Fixture rejection', reviewer()),
    ]);
    expect(results.map(result => result.status).sort()).toEqual(['fulfilled', 'rejected']);
    const accepted = results.find(result => result.status === 'fulfilled').value;
    expect(Boolean(await Category.exists({ _id: category._id }))).toBe(accepted.status === 'REJECTED');
    expect(await Audit.countDocuments({ entityId: request._id, action: { $in: ['DELETE_REQUEST_APPROVED', 'DELETE_REQUEST_REJECTED'] } })).toBe(1);
  });

  it('blocks lower roles from requesting an account deletion', async () => {
    await expect(createDeleteRequest({ entityType: 'USER', entityId: id() }, { ...requester(), role: 'VENDOR' })).rejects.toMatchObject({ statusCode: 403 });
  });
});
