import mongoose from 'mongoose';
import supertest from 'supertest';
import app from '../../src/app.js';
import Support from '../../src/modules/support/support.model.js';
import Order from '../../src/modules/order/order.model.js';
import Invoice from '../../src/modules/invoice/invoice.model.js';
import DeleteRequest from '../../src/modules/deleteRequest/deleteRequest.model.js';
import { clearDatabase } from '../helpers/testUtils.js';
import { seedActiveUser } from '../helpers/integrationFixtures.js';
import { withAuth } from '../helpers/httpTestHelpers.js';

const request = supertest(app);
const id = () => new mongoose.Types.ObjectId();
const read = (url, actor) => request.get(url).set('Authorization', `Bearer ${actor.accessToken}`);
beforeEach(clearDatabase);

it('routes assignees on both mounts and preserves ticket detail, assignment and reassignment', async () => {
  const [buyer, outsider, admin, superAdmin] = await Promise.all([
    seedActiveUser({ role: 'VENDOR' }), seedActiveUser({ role: 'VENDOR' }),
    seedActiveUser({ role: 'ADMIN' }), seedActiveUser({ role: 'SUPER_ADMIN' }),
  ]);
  const ticket = await Support.create({ ticketId: 'P1-FIXTURE', userId: buyer.user._id, subject: 'Fixture order' });
  for (const prefix of ['/api/v1', '/api']) {
    const response = await read(`${prefix}/support/assignees`, admin).expect(200);
    expect(response.body.data.map(row => row._id).sort()).toEqual([String(admin.user._id), String(superAdmin.user._id)].sort());
    await read(`${prefix}/support/assignees`, buyer).expect(403);
    await request.get(`${prefix}/support/assignees`).expect(401);
    await read(`${prefix}/support/${ticket._id}`, buyer).expect(200);
    await read(`${prefix}/support/${ticket._id}`, outsider).expect(403);
    await read(`${prefix}/support/invalid`, admin).expect(400);
    await read(`${prefix}/support/${id()}`, admin).expect(404);
  }
  const assign = (actor, assigneeId) => withAuth(request.patch(`/api/v1/support/${ticket._id}/assign`), actor).send({ assigneeId });
  await assign(buyer, admin.user._id).expect(403);
  const first = await assign(admin, admin.user._id).expect(200);
  expect(first.body.data.assignedAdmin._id).toBe(String(admin.user._id));
  const second = await assign(admin, superAdmin.user._id).expect(200);
  expect(second.body.data.assignedAdmin._id).toBe(String(superAdmin.user._id));
});

it('returns persisted invoice amounts and the linked order payment state for the authorized order ID', async () => {
  const [buyer, outsider] = await Promise.all([
    seedActiveUser({ role: 'VENDOR' }), seedActiveUser({ role: 'VENDOR' }),
  ]);
  const order = await Order.create({
    userId: buyer.user._id, items: [{ productId: id(), name: 'Fixture item', price: 100, quantity: 1 }],
    totalAmount: 118, paymentMethod: 'BANK_TRANSFER', paymentStatus: 'REFUNDED', status: 'CONFIRMED',
    address: { name: 'Fixture', phone: '9999999999', addressLine: 'Fixture Road', city: 'City', state: 'State', pincode: '500001' },
  });
  const url = `/api/v1/invoices/${order._id}`;
  await read(url, buyer).expect(404);
  const invoice = await Invoice.create({
    orderId: order._id, userId: buyer.user._id, amount: 100, gst: 18, taxAmount: 18,
    totalAmount: 118, invoiceNumber: 'P1-INVOICE-FIXTURE',
  });
  for (const status of ['PENDING', 'PAID', 'FAILED', 'REJECTED', 'REFUNDED']) {
    await Order.updateOne({ _id: order._id }, { $set: { paymentStatus: status } });
    const result = await read(url, buyer).expect(200);
    expect(result.body.data).toMatchObject({
      orderId: String(order._id), invoiceNumber: 'P1-INVOICE-FIXTURE',
      paymentStatus: status, amount: 100, gst: 18, taxAmount: 18, totalAmount: 118,
    });
  }
  await request.get(url).expect(401);
  await read(url, outsider).expect(403);
  await read(`/api/v1/orders/${order._id}/invoice`, outsider).expect(403);
  await read(`/api/v1/invoices/${invoice._id}`, buyer).expect(404);
  await read(`/api/invoices/${order._id}`, buyer).expect(200);
});

it('paginates tied deletion timestamps without duplicate entries and preserves Super Admin scope', async () => {
  const [admin, superAdmin] = await Promise.all([
    seedActiveUser({ role: 'ADMIN' }), seedActiveUser({ role: 'SUPER_ADMIN' }),
  ]);
  const now = new Date();
  const rows = Array.from({ length: 21 }, (_, index) => ({
    _id: id(), entityId: id(), entityType: 'PRODUCT', entityDisplay: `Fixture ${index}`,
    requester: admin.user._id, requesterRole: 'ADMIN', createdAt: now,
  }));
  await DeleteRequest.insertMany(rows);
  const url = '/api/v1/delete-requests';
  const first = await read(`${url}?status=PENDING&page=1&limit=20`, superAdmin).expect(200);
  const second = await read(`${url}?status=PENDING&page=2&limit=20`, superAdmin).expect(200);
  const ordered = [...first.body.data.requests, ...second.body.data.requests].map(row => row._id);
  expect(ordered).toEqual(rows.map(row => String(row._id)).reverse());
  expect(second.body.data.pagination).toMatchObject({ page: 2, pages: 2, total: 21 });
  const empty = await read(`${url}?page=3&limit=20`, superAdmin).expect(200);
  expect(empty.body.data.requests).toEqual([]);
  await read(`${url}?page=0&limit=20`, superAdmin).expect(400);
  await read(`${url}?page=1&limit=101`, superAdmin).expect(400);
  await read(url, admin).expect(403);
  await request.get(url).expect(401);
});
