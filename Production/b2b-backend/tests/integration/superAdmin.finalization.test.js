import mongoose from 'mongoose';
import supertest from 'supertest';
import app from '../../src/app.js';
import Product from '../../src/modules/product/product.model.js';
import Category from '../../src/modules/category/category.model.js';
import Order from '../../src/modules/order/order.model.js';
import Payment from '../../src/modules/payment/payment.model.js';
import Refund from '../../src/modules/payment/refund.model.js';
import Notification from '../../src/modules/notification/notification.model.js';
import Warehouse from '../../src/modules/warehouse/warehouse.model.js';
import User from '../../src/modules/user/user.model.js';
import Wishlist from '../../src/modules/wishlist/wishlist.model.js';
import Supplier from '../../src/modules/supplier/supplier.model.js';
import SupplierCategory from '../../src/modules/supplier/supplierCategory.model.js';
import SupplierProduct from '../../src/modules/supplier/supplierProduct.model.js';
import { clearDatabase } from '../helpers/testUtils.js';
import { seedActiveUser, seedRefreshToken } from '../helpers/integrationFixtures.js';
import { withAuth } from '../helpers/httpTestHelpers.js';

const request = supertest(app);
const api = '/api/v1';
const read = (path, actor) => request.get(api + path).set('Authorization', `Bearer ${actor.accessToken}`);
const requestDeletion = (actor, entityType, entityId) => withAuth(request.post(api + '/delete-requests'), actor)
  .send({ entityType, entityId, reason: 'Duplicate catalog entry' });
const decide = (actor, id, action) => withAuth(request.patch(`${api}/delete-requests/${id}/${action}`), actor);
beforeEach(clearDatabase);

it('lists ten scoped accounts, validates custom staff roles and preserves deleted account records', async () => {
  const [admin, reviewer] = await Promise.all([seedActiveUser({ role: 'ADMIN' }), seedActiveUser({ role: 'SUPER_ADMIN' })]);
  const staff = '/super-admin/internal-staff';
  const payload = { name: 'Staff member', email: 'staff@example.com', mobile: '9000000010', internalRole: 'OTHER' };
  const write = (actor, url, body) => withAuth(request.post(api + url), actor).send(body);
  await write(admin, staff, payload).expect(403);
  await write(reviewer, staff, payload).expect(400);
  const created = await write(reviewer, staff, { ...payload, customInternalRole: ' Cold chain coordinator ' }).expect(201);
  const id = created.body.data._id;
  const result = await read(staff + '?search=cold+chain', reviewer).expect(200);
  expect(result.body.data.users[0]).toMatchObject({ _id: id, customInternalRole: 'Cold chain coordinator' });
  await withAuth(request.patch(api + staff + '/' + id), reviewer).send({ status: 'INACTIVE' }).expect(200);
  await withAuth(request.delete(api + '/users/' + id), admin).expect(403);
  await withAuth(request.delete(api + '/users/' + id), reviewer).expect(200);
  expect(await User.collection.findOne({ _id: new mongoose.Types.ObjectId(id) })).toMatchObject({ isDeleted: true, status: 'INACTIVE' });
  expect((await read(staff, reviewer).expect(200)).body.data.pagination.total).toBe(0);

  await User.insertMany(Array.from({ length: 11 }, (_, index) => ({
    name: 'Example Vendor ' + index, businessName: 'Listing fixture ' + index, role: 'VENDOR', status: 'ACTIVE',
    email: `vendor-paged-${index}@example.com`, mobile: String(9000120000 + index), password: 'fixture-only',
  })));
  const first = (await read('/admin/users?role=VENDOR&page=1', admin).expect(200)).body.data;
  const second = (await read('/admin/users?role=VENDOR&page=2', admin).expect(200)).body.data;
  expect(first.users).toHaveLength(10);
  expect(first.pagination).toMatchObject({ totalItems: 11, totalPages: 2, hasNextPage: true });
  expect(second.users).toHaveLength(1);
  expect(first.users.map(row => row._id)).not.toContain(second.users[0]._id);
  await withAuth(request.patch(`${api}/admin/users/${second.users[0]._id}/vendor-contact`), admin)
    .send({ businessName: 'Renamed business' }).expect(403);
  await withAuth(request.patch(`${api}/admin/users/${second.users[0]._id}/vendor-contact`), reviewer)
    .send({ businessName: 'Renamed business' }).expect(200);
  const searched = (await read('/admin/users?role=VENDOR&page=1&search=Renamed', reviewer).expect(200)).body.data;
  expect(searched.users).toHaveLength(1);
});

it('returns bounded wishlist pages and keeps membership scoped to the signed-in buyer', async () => {
  const first = await seedActiveUser({ role: 'VENDOR' });
  const second = await seedActiveUser({ role: 'VENDOR' });
  const items = Array.from({ length: 11 }, () => ({ productId: new mongoose.Types.ObjectId() }));
  await Wishlist.create({ userId: first.user._id, items });
  const initial = (await read('/wishlist?page=1', first).expect(200)).body.data;
  expect(initial.pagination).toMatchObject({ totalPages: 2, totalItems: 11 });
  expect(initial.items).toHaveLength(10);
  const secondPage = (await read('/wishlist?page=2', first).expect(200)).body.data;
  expect(secondPage.items.map(item => item.productId)).toEqual([String(items[10].productId)]);
  expect((await read('/wishlist?page=1', second).expect(200)).body.data.items).toEqual([]);
  expect((await read('/wishlist?idsOnly=true', first).expect(200)).body.data.items).toHaveLength(11);
});

it('archives an active supplier, retains catalogue references and revokes linked access', async () => {
  const reviewer = await seedActiveUser({ role: 'SUPER_ADMIN' });
  const login = await seedActiveUser({ role: 'SUPPLIER' });
  const admin = await seedActiveUser({ role: 'ADMIN' });
  const supplier = await Supplier.create({ supplierName: 'Shop Supplies', companyName: 'Shop Supplies Ltd',
    phone: '9000210001', email: 'shop-supplies@example.com', status: 'ACTIVE', userId: login.user._id });
  const endpoint = `${api}/super-admin/suppliers/${supplier._id}`;
  const changeStatus = status => withAuth(request.patch(endpoint + '/status'), reviewer).send({ status }).expect(200);
  await changeStatus('INACTIVE');
  expect(await User.findById(login.user._id)).toMatchObject({ status: 'INACTIVE', activeSessionId: null });
  await changeStatus('ACTIVE');
  expect(await User.findById(login.user._id)).toMatchObject({ status: 'ACTIVE', activeSessionId: null });
  const category = await Category.create({ name: 'Supplier dependency' });
  const reference = await SupplierCategory.create({ supplierId: supplier._id, categoryId: category._id });
  const product = await Product.create({ name: 'Historical supplier item', price: 26, categoryId: category._id });
  const mapping = await SupplierProduct.create({ supplierId: supplier._id, productId: product._id, minimumOrderQuantity: 1, currentSupplierPrice: 20 });
  const comparison = `/super-admin/products/${product._id}/supplier-comparison`;
  expect((await read(comparison, reviewer).expect(200)).body.data.suppliers).toHaveLength(1);

  const credentials = { identifier: login.user.email, password: login.password };
  const signedIn = await request.post(api + '/auth/login').send(credentials).expect(200);
  const accessToken = signedIn.body.data.accessToken;
  expect(accessToken).toBeTruthy();
  await read('/users/me', { accessToken }).expect(200);
  await withAuth(request.delete(endpoint), admin).expect(403);
  const previousCsrfSetting = process.env.ENFORCE_CSRF_IN_TESTS;
  process.env.ENFORCE_CSRF_IN_TESTS = 'true';
  try {
    await request.delete(endpoint).set('Authorization', `Bearer ${reviewer.accessToken}`).expect(403);
  } finally {
    if (previousCsrfSetting === undefined) delete process.env.ENFORCE_CSRF_IN_TESTS;
    else process.env.ENFORCE_CSRF_IN_TESTS = previousCsrfSetting;
  }
  const archived = await withAuth(request.delete(endpoint), reviewer).expect(200);
  expect(archived.body.data).toMatchObject({ outcome: 'archived', retainedHistory: true });
  expect(await User.collection.findOne({ _id: login.user._id })).toMatchObject({ isDeleted: true, status: 'INACTIVE', activeSessionId: null });
  await read('/users/me', { accessToken }).expect(401);
  await request.post(api + '/auth/login').send(credentials).expect(401);
  const suppliers = '/super-admin/suppliers';
  expect((await read(suppliers, reviewer).expect(200)).body.data).toMatchObject({ total: 0, pages: 1, suppliers: [] });
  await read(suppliers + '?status=ARCHIVED', admin).expect(403);
  const history = (await read(suppliers + '?status=ARCHIVED', reviewer).expect(200)).body.data;
  expect(history).toMatchObject({ total: 1, suppliers: [{ _id: String(supplier._id), status: 'INACTIVE', archivedAt: expect.any(String) }] });
  expect((await read(suppliers + '/' + supplier._id, reviewer).expect(200)).body.data.catalogSummary).toMatchObject({ categoryCount: 1, productCount: 1 });
  expect((await read(comparison, reviewer).expect(200)).body.data.suppliers).toEqual([]);
  expect(await SupplierCategory.exists({ _id: reference._id, supplierId: supplier._id })).toBeTruthy();
  expect((await SupplierProduct.findById(mapping._id).populate('supplierId')).supplierId).toMatchObject({ supplierName: 'Shop Supplies', status: 'INACTIVE' });
  await withAuth(request.patch(endpoint + '/status'), reviewer).send({ status: 'ACTIVE' }).expect(409);
  await withAuth(request.delete(endpoint), reviewer).expect(200);
});

it('removes an unused pending supplier from the active listing and reports that no history was linked', async () => {
  const reviewer = await seedActiveUser({ role: 'SUPER_ADMIN' });
  const supplier = await Supplier.create({ supplierName: 'Unused Supplier', companyName: 'Unused Supplier Ltd', phone: '9000220001' });
  const endpoint = '/super-admin/suppliers';
  const removed = await withAuth(request.delete(`${api}${endpoint}/${supplier._id}`), reviewer).expect(200);
  expect(removed.body.data).toMatchObject({ outcome: 'archived', retainedHistory: false });
  expect((await read(endpoint, reviewer).expect(200)).body.data.total).toBe(0);
});

it.each([
  ['ADMIN', '/super-admin/admins', '/super-admin/admins', 'admins'],
  ['DELIVERY_PARTNER', '/super-admin/delivery-agents', '/super-admin/delivery-agents', 'deliveryPartners'],
  ['VENDOR', '/users', '/admin/users?role=VENDOR&page=1', 'vendors'],
])('removes only the targeted %s, preserves the record and updates dashboard totals', async (role, endpoint, listing, metric) => {
  const reviewer = await seedActiveUser({ role: 'SUPER_ADMIN', email: 'reviewer@example.com' });
  const forbidden = await seedActiveUser({ role: 'ADMIN', email: 'regular-admin@example.com' });
  const target = await seedActiveUser({ role, email: 'target@example.com' });
  const other = await seedActiveUser({ role, email: 'other@example.com' });
  const before = (await read('/super-admin/stats', reviewer).expect(200)).body.data[metric];
  const url = `${api}${endpoint}/${target.user._id}`;
  await withAuth(request.delete(url), forbidden).expect(403);
  await withAuth(request.delete(url), reviewer).expect(200);
  expect(await User.collection.findOne({ _id: target.user._id })).toMatchObject({ isDeleted: true, status: 'INACTIVE', activeSessionId: null });
  await read('/users/me', target).expect(401);
  const { users } = (await read(listing, reviewer).expect(200)).body.data;
  expect(users.map(row => row._id)).toContain(String(other.user._id));
  expect(users.map(row => row._id)).not.toContain(String(target.user._id));
  expect((await read('/super-admin/stats', reviewer).expect(200)).body.data[metric]).toBe(before - 1);
});

it('blocks direct Admin deletion and allows a single approval without deleting the product record', async () => {
  const [admin, reviewer, vendor] = await Promise.all([
    seedActiveUser({ role: 'ADMIN' }), seedActiveUser({ role: 'SUPER_ADMIN' }), seedActiveUser({ role: 'VENDOR' }),
  ]);
  const category = await Category.create({ name: 'Fixture category' });
  const product = await Product.create({ name: 'Fixture product', price: 26, categoryId: category._id });
  await withAuth(request.delete(`${api}/products/${product._id}`), admin).expect(403);
  await withAuth(request.patch(`${api}/products/${product._id}/status`), admin).send({ isActive: false }).expect(403);
  await withAuth(request.put(`${api}/products/${product._id}`), admin).send({ isActive: false }).expect(403);
  await requestDeletion(vendor, 'PRODUCT', product._id).expect(403);
  const created = await requestDeletion(admin, 'PRODUCT', product._id).expect(201);
  const id = created.body.data._id;
  await requestDeletion(admin, 'PRODUCT', product._id).expect(409);
  expect((await Product.findById(product._id)).isActive).toBe(true);
  await read('/delete-requests/' + id, admin).expect(403);
  const visible = await read('/delete-requests?search=Fixture%20product', reviewer).expect(200);
  expect(visible.body.data.counts.PENDING).toBe(1);
  await decide(admin, id, 'approve').expect(403);
  const decisions = await Promise.all([decide(reviewer, id, 'approve'), decide(reviewer, id, 'approve')]);
  expect(decisions.map((reply) => reply.status).sort()).toEqual([200, 409]);
  expect(decisions.find((reply) => reply.status === 200).body.data.status).toBe('APPROVED');
  expect((await Product.findById(product._id)).isActive).toBe(false);
  expect(await Notification.countDocuments({ userId: reviewer.user._id, eventType: 'DELETE_REQUEST_APPROVED', entityId: id })).toBe(1);
  expect(await Notification.countDocuments({ userId: admin.user._id, eventKey: `delete-request:${id}:APPROVED` })).toBe(1);
});

it('keeps dependent and rejected targets intact and records an honest outcome', async () => {
  const [admin, reviewer] = await Promise.all([seedActiveUser({ role: 'ADMIN' }), seedActiveUser({ role: 'SUPER_ADMIN' })]);
  const category = await Category.create({ name: 'Category with product' });
  const product = await Product.create({ name: 'Keep product', price: 26, categoryId: category._id });
  const blocked = (await requestDeletion(admin, 'CATEGORY', category._id).expect(201)).body.data._id;
  const detail = await read('/delete-requests/' + blocked, reviewer).expect(200);
  expect(detail.body.data.dependency).toMatch(/reference/i);
  const failed = await decide(reviewer, blocked, 'approve').expect(200);
  expect(failed.body.data).toMatchObject({ status: 'FAILED', executionResult: { reconciliationRequired: false } });
  expect(await Category.exists({ _id: category._id })).toBeTruthy();

  const rejected = (await requestDeletion(admin, 'PRODUCT', product._id).expect(201)).body.data._id;
  await decide(reviewer, rejected, 'reject').send({ rejectionReason: 'Still used in catalog' }).expect(200);
  expect((await Product.findById(product._id)).isActive).toBe(true);
  expect(await Notification.countDocuments({ userId: reviewer.user._id, eventType: 'DELETE_REQUEST_REJECTED', entityId: rejected })).toBe(1);
});

it('validates and protects uploads, edits, replacements, archives and notification marks', async () => {
  const [reviewer, admin] = await Promise.all([seedActiveUser({ role: 'SUPER_ADMIN' }), seedActiveUser({ role: 'ADMIN' })]);
  const path = '/super-admin/company-documents';
  const pdf = Buffer.from('%PDF-1.4\nSynthetic test document\n%%EOF');
  const write = (method, suffix = '') => withAuth(request[method](api + path + suffix), reviewer);
  await read(path, admin).expect(403);
  const enforce = process.env.ENFORCE_CSRF_IN_TESTS;
  try {
    process.env.ENFORCE_CSRF_IN_TESTS = 'true';
    await request.post(api + path).set('Authorization', `Bearer ${reviewer.accessToken}`).field('name', 'Missing CSRF').expect(403);
  } finally {
    if (enforce === undefined) delete process.env.ENFORCE_CSRF_IN_TESTS;
    else process.env.ENFORCE_CSRF_IN_TESTS = enforce;
  }
  await write('post').field('name', 'Invalid file').attach('file', Buffer.from('text only'), 'bad.pdf').expect(400);
  const added = await write('post').field('name', 'Fixture agreement').attach('file', pdf, 'fixture.pdf').expect(201);
  const id = added.body.data._id;
  expect(added.body.data.fileUrl).toBeUndefined();
  expect(added.body.data.fileKey).toBeUndefined();
  await read(`${path}/${id}/file`, admin).expect(403);
  const file = await read(`${path}/${id}/file`, reviewer).expect(200);
  expect(file.headers['cache-control']).toContain('no-store');
  await write('patch', '/' + id).field('name', 'Edited name').field('description', 'Searchable notes').expect(200);
  const list = await read(path + '?search=Searchable', reviewer).expect(200);
  expect(list.body.data.documents.map((row) => row.name)).toEqual(['Edited name']);
  await write('patch', '/' + id).field('name', 'Edited name').attach('file', pdf, 'replacement.pdf').expect(200);
  await write('delete', '/' + id).expect(200);
  await read(`${path}/${id}/file`, reviewer).expect(404);
  const inbox = await read('/notifications?read=false&category=SYSTEM', reviewer).expect(200);
  expect(inbox.body.data.notifications.map((row) => row.eventType)).toEqual(expect.arrayContaining([
    'DOCUMENT_ADDED', 'DOCUMENT_UPDATED', 'DOCUMENT_REPLACED', 'DOCUMENT_ARCHIVED',
  ]));
  const notificationId = inbox.body.data.notifications[0]._id;
  await withAuth(request.patch(`${api}/notifications/${notificationId}/read`), admin).expect(404);
  await withAuth(request.patch(`${api}/notifications/${notificationId}/read`), reviewer).expect(200);
  const count = await read('/notifications/unread-count', reviewer).expect(200);
  expect(count.body.data.unreadCount).toBe(3);
});

it('returns an empty supplier transaction summary from an empty database', async () => {
  const reviewer = await seedActiveUser({ role: 'SUPER_ADMIN' });
  const result = await read('/super-admin/transactions?type=supplier&page=1&limit=20', reviewer).expect(200);
  expect(result.body.data).toMatchObject({ transactions: [], authoritativeSourceAvailable: true, summary: { totalAmount: 0 } });
});

it('paginates all-time payments, counts only dated COD collections and preserves the existing date default', async () => {
  const [reviewer, buyer] = await Promise.all([seedActiveUser({ role: 'SUPER_ADMIN' }), seedActiveUser({ role: 'VENDOR' })]);
  const day = new Date('2025-02-01T04:30:00.000Z');
  const makeOrder = (data) => Order.create({
    userId: buyer.user._id, items: [{ productId: new mongoose.Types.ObjectId(), name: 'Fixture item', quantity: 1, price: 100 }],
    address: { name: 'Fixture', phone: '9000000000', addressLine: 'Fixture Road', city: 'City', state: 'State', pincode: '500001' },
    totalAmount: 100, status: 'DELIVERED', createdAt: day, paymentMethod: 'COD', paymentStatus: 'PAID', ...data,
  });
  const [cod, online] = await Promise.all([makeOrder({ paymentCollectedAt: day }), makeOrder({ paymentMethod: 'ONLINE' }), makeOrder({ paymentStatus: 'PENDING', status: 'PENDING' })]);
  await Payment.create({ orderId: online._id, userId: buyer.user._id, status: 'SUCCESS', paymentMethod: 'ONLINE', amount: 100, createdAt: day });
  await Payment.create({ orderId: cod._id, userId: buyer.user._id, status: 'SUCCESS', paymentMethod: 'COD', amount: 100, createdAt: day });
  await Payment.create({ orderId: online._id, userId: buyer.user._id, status: 'FAILED', paymentMethod: 'ONLINE', amount: 50, createdAt: day });
  await Refund.create({ orderId: cod._id, userId: buyer.user._id, amount: 25, refundType: 'PARTIAL',
    refundMethod: 'MANUAL', status: 'SUCCESS', initiatedBy: reviewer.user._id, createdAt: day, updatedAt: day });
  const base = '/super-admin/transactions';
  expect((await read(base, reviewer).expect(200)).body.data.pagination.total).toBe(0);
  const view = (await read(base + '?scope=all&includeCodCollections=true&combineCodCollections=true&limit=2', reviewer).expect(200)).body.data;
  expect(view.pagination).toMatchObject({ total: 3, pages: 2 });
  expect(view.summary.totalCollections).toBe(200);
  expect(view.summary).toMatchObject({ successfulCount: 2, pendingCount: 0, failedCount: 1, refundedAmount: 25 });
  const reference = view.transactions.find((row) => row.order._id === String(online._id))?.order.orderNumber;
  expect(reference).toMatch(/^DD-O/);
  const matches = (await read(base + '?scope=all&customer=' + reference, reviewer).expect(200)).body.data;
  expect(matches.transactions.map((row) => row.order._id)).toEqual([String(online._id), String(online._id)]);
  const cash = (await read(base + '?scope=all&method=COD&includeCodCollections=true', reviewer).expect(200)).body.data;
  expect(cash.transactions.map((row) => row._id)).toEqual([String(cod._id)]);
  const refunded = (await read(base + '?scope=all&status=REFUNDED&includeCodCollections=true&combineCodCollections=true', reviewer).expect(200)).body.data;
  expect(refunded.transactions).toEqual([expect.objectContaining({ _id: String(cod._id), displayStatus: 'PARTIALLY_REFUNDED' })]);
  const report = (await read('/super-admin/report-analysis?startDate=2025-02-01&endDate=2025-02-01', reviewer).expect(200)).body.data;
  expect(report.facts).toMatchObject({ collections: 200, failed: 50, activeVendors: 1, repeatVendors: 1,
    returnCohort: { delivered: 2, withReturn: 0 }, outstandingSupplierUnits: 0, partnerPerformance: [] });
  expect(report.sales).toMatchObject({ orders: 3, grossRevenue: 300 });
  expect(report.collectionTrend).toEqual([{ date: '2025-02-01', collected: 200, refunded: 25, net: 175 }]);
});

it('validates and protects scoped configuration writes', async () => {
  const [reviewer, admin] = await Promise.all([seedActiveUser({ role: 'SUPER_ADMIN' }), seedActiveUser({ role: 'ADMIN' })]);
  const path = '/super-admin/config/platform';
  const write = (actor, body) => withAuth(request.patch(api + path), actor).send(body);
  await write(admin, { supportEmail: 'fixture@example.com' }).expect(403);
  await write(reviewer, { supportEmail: 'invalid email' }).expect(400);
  await write(reviewer, { JWT_SECRET: 'fixture' }).expect(400);
  const result = await write(reviewer, { supportEmail: 'fixture@example.com', supportPhone: '+91 70000 12345' }).expect(200);
  expect(result.body.data).toMatchObject({ supportEmail: 'fixture@example.com', supportPhone: '+91 70000 12345' });
  expect(await Notification.countDocuments({ userId: reviewer.user._id, eventType: 'SETTINGS_CHANGED' })).toBe(1);
  await write(reviewer, { allowRegistration: false }).expect(200);
  await request.post(api + '/auth/register').send({}).expect(403);
  const publicConfig = await request.get(api + '/settings/public/config').expect(200);
  expect(publicConfig.body.data.allowRegistration).toBe(false);
  await write(reviewer, { allowRegistration: true }).expect(200);
});

it('requires the current password and revokes an existing refresh token after a privileged password change', async () => {
  const reviewer = await seedActiveUser({ role: 'SUPER_ADMIN' });
  const session = await seedRefreshToken(reviewer.user._id);
  const credentials = (oldPassword) => withAuth(request.post(api + '/auth/change-password'), reviewer)
    .send({ oldPassword, newPassword: 'Local!River93Quartz' });
  await credentials('Wrong!River93Quartz').expect(401);
  await credentials(reviewer.password).expect(200);
  expect((await session.doc.constructor.findById(session.doc._id)).revoked).toBe(true);
  expect(await Notification.countDocuments({ userId: reviewer.user._id, eventType: 'PRIVILEGED_SECURITY_CHANGED' })).toBe(1);
});

it('protects the active warehouse origin and records pickup changes on the selected warehouse', async () => {
  const [reviewer, admin] = await Promise.all([seedActiveUser({ role: 'SUPER_ADMIN' }), seedActiveUser({ role: 'ADMIN' })]);
  const location = { address: 'Fixture road', coordinates: { latitude: 17.4, longitude: 78.4 } };
  const origin = await Warehouse.create({ name: 'First location', isDeliveryOrigin: true, location });
  const destination = await Warehouse.create({ name: 'Second location', isDeliveryOrigin: false, location });
  const update = (actor, warehouse, payload) => withAuth(request.put(`${api}/warehouses/${warehouse._id}`), actor).send(payload);
  await update(admin, origin, { name: 'Unauthorized origin edit' }).expect(403);
  await update(admin, destination, { isDeliveryOrigin: true }).expect(403);
  await update(reviewer, destination, { isDeliveryOrigin: true, isActive: false }).expect(400);
  expect((await Warehouse.findById(origin._id)).isDeliveryOrigin).toBe(true);
  await update(reviewer, destination, { isDeliveryOrigin: true, location }).expect(200);
  expect((await Warehouse.find({ isDeliveryOrigin: true })).map((row) => String(row._id))).toEqual([String(destination._id)]);
  expect(await Notification.countDocuments({ userId: reviewer.user._id, eventType: 'WAREHOUSE_CHANGED', entityId: destination._id })).toBe(1);
});

it('publishes Super Admin vendor suspensions and rejects Admin suspension attempts', async () => {
  const [reviewer, admin, vendor] = await Promise.all([
    seedActiveUser({ role: 'SUPER_ADMIN' }), seedActiveUser({ role: 'ADMIN' }), seedActiveUser({ role: 'VENDOR' }),
  ]);
  const change = (actor, target) => withAuth(request.patch(`${api}/admin/users/${target.user._id}`), actor).send({ status: 'SUSPENDED' });
  await change(admin, reviewer).expect(403);
  await change(admin, vendor).expect(403);
  await change(reviewer, vendor).expect(200);
  expect(await Notification.countDocuments({ userId: reviewer.user._id, eventType: 'USER_ACCOUNT_STATUS_CHANGED', entityId: vendor.user._id })).toBe(1);
});
