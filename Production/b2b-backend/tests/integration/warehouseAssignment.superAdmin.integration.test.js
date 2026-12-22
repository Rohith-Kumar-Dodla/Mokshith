import { beforeEach, describe, expect, it } from '@jest/globals';
import supertest from 'supertest';
import app from '../../src/app.js';
import { clearDatabase } from '../helpers/testUtils.js';
import { seedDeliveryPartner, seedProduct, seedCategory, seedSuperAdminUser, seedVendorUser, seedWarehouse } from '../helpers/integrationFixtures.js';
import { withAuth } from '../helpers/httpTestHelpers.js';
import Order from '../../src/modules/order/order.model.js';
import Logistics from '../../src/modules/logistics/logistics.model.js';
import Supplier from '../../src/modules/supplier/supplier.model.js';
import SupplierProduct from '../../src/modules/supplier/supplierProduct.model.js';
import SupplierOrder from '../../src/modules/procurement/supplierOrder.model.js';

const api = supertest(app);
const queue = '/api/v1/supplier-allocations';
const suppliersPath = '/api/v1/supplier-orders';

describe('Customer-order warehouse receiving and delivery eligibility', () => {
  let operator;
  let buyer;
  let partner;
  let order;
  let shipment;
  let product;
  let mappings;

  beforeEach(async () => {
    await clearDatabase();
    operator = await seedSuperAdminUser({ email: 'warehouse-admin@example.invalid' });
    buyer = await seedVendorUser({ email: 'warehouse-buyer@example.invalid' });
    partner = await seedDeliveryPartner({ email: 'warehouse-driver@example.invalid' });
    const category = await seedCategory({ name: 'Receiving fixtures' });
    product = await seedProduct(category._id, { name: 'Fixture grain bag' });
    await seedWarehouse({ name: 'DailyDropp Warehouse', isDeliveryOrigin: true,
      location: { address: 'DailyDropp Warehouse', coordinates: { latitude: 17.4, longitude: 78.4 } } });
    order = await Order.create({
      userId: buyer.user._id, items: [{ productId: product._id, name: product.name, quantity: 5, price: 50 }],
      totalAmount: 250, paymentMethod: 'COD', paymentStatus: 'PENDING', status: 'CONFIRMED', warehouseReceiptRequired: true,
      address: { name: 'Test Buyer', phone: '9000000201', addressLine: 'Fixture Road', city: 'Bengaluru', state: 'KA', pincode: '560001' },
    });
    shipment = await Logistics.create({ orderId: order._id, status: 'PENDING', address: 'Fixture Road' });
    const suppliers = await Supplier.create([
      { supplierName: 'Supplier A', companyName: 'Company A', phone: '9000000101', status: 'ACTIVE' },
      { supplierName: 'Supplier B', companyName: 'Company B', phone: '9000000102', status: 'ACTIVE' },
    ]);
    mappings = await SupplierProduct.create(suppliers.map((supplier) => ({
      supplierId: supplier._id, productId: product._id, minimumOrderQuantity: 1, currentSupplierPrice: 20, quantity: 5,
    })));
  });

  it('blocks direct assignment and offers until split quantities are fully received', async () => {
    const assignment = () => withAuth(api.patch(`/api/v1/logistics/${shipment._id}/assign`), operator).send({ deliveryPartnerId: partner.user._id });
    const offers = () => withAuth(api.post(`/api/v1/logistics/${shipment._id}/offers`), operator)
      .set('Idempotency-Key', 'warehouse-offer-test').send({ deliveryPartnerId: partner.user._id, deliveryAmount: 25, idempotencyKey: 'warehouse-offer-test' });
    const workspace = () => withAuth(api.get(`${queue}/order/${order._id}`), operator);
    await assignment().expect(409);
    await offers().expect(409);
    const initialQueue = await withAuth(api.get(queue + '?view=active'), operator).expect(200);
    expect(initialQueue.body.data.orders.map((entry) => entry.orderId)).toContain(String(order._id));
    const initial = await workspace().expect(200);
    expect(initial.body.data.items[0].suppliers).toHaveLength(2);
    for (const [index, mapping] of mappings.entries()) {
      const body = {
        customerOrderId: order._id, productId: product._id, supplierId: mapping.supplierId,
        supplierProductId: mapping._id, quantity: index === 0 ? 3 : 2, idempotencyKey: `warehouse-allocation-${index}`,
      };
      await withAuth(api.post(queue), operator).send(body).expect(201);
      await withAuth(api.post(queue), operator).send(body).expect(201);
    }
    const prepare = () => withAuth(api.post(queue + '/requests'), operator).send({ customerOrderId: order._id });
    const requests = (await prepare().expect(201)).body.data;
    expect(requests).toHaveLength(2);
    expect((await prepare().expect(201)).body.data.map((row) => row._id).sort()).toEqual(requests.map((row) => row._id).sort());

    const first = requests.find((row) => row.items[0].quantity === 3);
    const second = requests.find((row) => row.items[0].quantity === 2);
    await SupplierOrder.updateOne({ _id: first._id }, { $set: { warehouseDestination: 'Legacy customer address' } });
    const sent = await withAuth(api.post(`${suppliersPath}/${first._id}/send-whatsapp`), operator).expect(200);
    const message = new URL(sent.body.data.whatsappUrl).searchParams.get('text');
    expect(message).toContain('DailyDropp Warehouse');
    expect(message).not.toContain('Legacy customer address');
    await assignment().expect(409);
    for (const entry of requests) {
      await SupplierOrder.updateOne({ _id: entry._id }, { $set: { status: 'COLLECTED' } });
    }
    const receipt = (entry, operationId, quantity, session = operator) => withAuth(api.post(`${suppliersPath}/${entry._id}/receipts`), session)
      .send({ operationId, items: [{ itemId: entry.items[0]._id, quantity }] });
    await receipt(first, 'warehouse-outside-role', 1, buyer).expect(403);
    await receipt(first, 'warehouse-over-receipt', 4).expect(400);
    const partial = await receipt(first, 'warehouse-receipt-one', 1).expect(200);
    expect(partial.body.data.status).toBe('COLLECTED');
    const retry = await receipt(first, 'warehouse-receipt-one', 1).expect(200);
    expect(retry.body.data.items[0].receivedQuantity).toBe(1);
    await assignment().expect(409);
    await receipt(first, 'warehouse-receipt-two', 2).expect(200);
    await assignment().expect(409);
    await receipt(second, 'warehouse-receipt-three', 2).expect(200);
    const complete = await workspace().expect(200);
    expect(complete.body.data.receiving).toMatchObject({ totalReceived: 5, totalRequired: 5, fullyReceived: true, eligible: true });
    await assignment().expect(200);
  });
});
