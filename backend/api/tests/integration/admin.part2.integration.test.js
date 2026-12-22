import supertest from 'supertest';
import app from '../../src/app.js';
import Logistics from '../../src/modules/logistics/logistics.model.js';
import Notification from '../../src/modules/notification/notification.model.js';
import Order from '../../src/modules/order/order.model.js';
import Support from '../../src/modules/support/support.model.js';
import User from '../../src/modules/user/user.model.js';
import { seedActiveUser } from '../helpers/integrationFixtures.js';
import { clearDatabase } from '../helpers/testUtils.js';
import { withAuth } from '../helpers/httpTestHelpers.js';

const request = supertest(app);
const call = (method, path, actor) => withAuth(request[method]('/api/v1' + path), actor);
beforeEach(clearDatabase);

it('stores a support conversation, deduplicates a retried reply and isolates operator notifications', async () => {
  const [buyer, other, admin, peer, reviewer] = await Promise.all([
    seedActiveUser({ role: 'VENDOR', email: 'buyer-support@example.invalid' }),
    seedActiveUser({ role: 'VENDOR', email: 'other-support@example.invalid' }),
    seedActiveUser({ role: 'ADMIN', email: 'admin-support@example.invalid' }),
    seedActiveUser({ role: 'ADMIN', email: 'peer-support@example.invalid' }),
    seedActiveUser({ role: 'SUPER_ADMIN', email: 'reviewer-support@example.invalid' }),
  ]);
  const { body } = await call('post', '/support', buyer).send({ subject: 'Fixture issue', message: 'Initial customer message' }).expect(201);
  const id = body.data._id;
  const ticket = '/support/' + id;
  await call('get', ticket, other).expect(403);
  await call('get', '/support/all', buyer).expect(403);
  await call('patch', ticket + '/assign', admin).send({ assigneeId: admin.user._id }).expect(200);
  const reply = { message: 'Customer-visible reply', messageKey: '41ec2ee2-158c-4cd5-8dd6-190276a5ce93' };
  await call('post', ticket + '/reply', admin).send(reply).expect(200);
  await call('post', ticket + '/reply', admin).send(reply).expect(200);
  const persisted = await call('get', ticket, buyer).expect(200);
  expect(persisted.body.data.messages.map(({ message }) => message)).toEqual(['Initial customer message', reply.message]);
  expect(persisted.body.data.staffRead).toBeUndefined();
  await call('post', ticket + '/reply', buyer).send({ message: 'Second customer message' }).expect(200);
  const list = await call('get', '/support/all?assignee=' + admin.user._id + '&limit=1', admin).expect(200);
  expect(list.body.data.tickets[0]).toMatchObject({ _id: id, isUnread: true });
  expect(list.body.data.tickets[0].messages).toBeUndefined();
  await call('patch', ticket + '/read', admin).send({ through: list.body.data.tickets[0].lastCustomerMessageAt }).expect(200);
  expect((await call('get', '/support/all', admin).expect(200)).body.data.summary.unreadTickets).toBe(0);
  expect((await call('get', '/support/all', peer).expect(200)).body.data.summary.unreadTickets).toBe(1);
  expect(await Support.countDocuments()).toBe(1);
  const notice = await Notification.findOne({ userId: admin.user._id, eventType: 'SUPPORT_CUSTOMER_REPLIED' });
  expect(notice.actionUrl).toBe('/admin/support?ticketId=' + id);
  expect(await Notification.exists({ userId: peer.user._id, eventType: 'SUPPORT_CUSTOMER_REPLIED' })).toBeNull();
  expect(await Notification.exists({ userId: reviewer.user._id, eventType: 'SUPPORT_CUSTOMER_REPLIED' })).toBeTruthy();
  await call('patch', '/notifications/' + notice._id + '/read', peer).expect(404);
  await call('patch', '/notifications/' + notice._id + '/read', admin).expect(200);
});

it('protects Admin identifiers and uses the same verified password change on the compatibility route', async () => {
  const [admin, reviewer] = await Promise.all([
    seedActiveUser({ role: 'ADMIN', email: 'admin-profile@example.invalid' }),
    seedActiveUser({ role: 'SUPER_ADMIN', email: 'reviewer-profile@example.invalid' }),
  ]);
  await call('put', '/users/me', admin).send({ email: 'changed@example.com' }).expect(403);
  await call('put', '/users/me', admin).send({ name: 'Verified Admin Name', role: 'SUPER_ADMIN' }).expect(200);
  const current = await User.findById(admin.user._id);
  expect(current).toMatchObject({ name: 'Verified Admin Name', role: 'ADMIN' });
  expect(current.email).toBe(admin.user.email);
  expect(await Notification.exists({ userId: reviewer.user._id, eventType: 'PRIVILEGED_PROFILE_UPDATED' })).toBeTruthy();
  await call('put', '/users/change-password', admin).send({ newPassword: 'Local!Birch97Ocean' }).expect(400);
  await call('put', '/users/change-password', admin).send({ oldPassword: admin.password, newPassword: 'Local!Birch97Ocean' }).expect(200);
  expect(await Notification.exists({ userId: admin.user._id, eventType: 'ADMIN_PASSWORD_CHANGED' })).toBeTruthy();
});

it('authorizes delivery details by order ownership or assignment and records GPS time', async () => {
  const [buyer, other, driver, admin] = await Promise.all([
    seedActiveUser({ role: 'VENDOR', email: 'buyer-delivery@example.invalid' }),
    seedActiveUser({ role: 'VENDOR', email: 'other-delivery@example.invalid' }),
    seedActiveUser({ role: 'DELIVERY_PARTNER', email: 'driver-delivery@example.invalid' }),
    seedActiveUser({ role: 'ADMIN', email: 'admin-delivery@example.invalid' }),
  ]);
  const order = await Order.collection.insertOne({ userId: buyer.user._id, status: 'ASSIGNED', items: [] });
  const shipment = await Logistics.create({ orderId: order.insertedId, deliveryPartnerId: driver.user._id, status: 'ASSIGNED', address: 'Synthetic fixture avenue' });
  const path = '/logistics/' + shipment._id;
  await call('get', path, other).expect(403);
  await call('get', path, buyer).expect(200);
  await call('post', path + '/location', driver).send({ lat: 17.25, lng: 78.52 }).expect(200);
  const updated = await call('get', path, admin).expect(200);
  expect(updated.body.data).toMatchObject({ currentLocation: { lat: 17.25, lng: 78.52 }, locationUpdatedAt: expect.any(String) });
  const directory = await call('get', '/admin/users?role=DELIVERY_PARTNER', admin).expect(200);
  expect(directory.body.data[0]).toMatchObject({ _id: String(driver.user._id), currentDeliveries: 1 });
  expect(directory.body.data[0].email).toBeUndefined();
});
