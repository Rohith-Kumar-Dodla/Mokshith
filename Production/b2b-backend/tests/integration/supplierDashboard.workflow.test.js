import supertest from 'supertest';
import app from '../../src/app.js';
import Product from '../../src/modules/product/product.model.js';
import Supplier from '../../src/modules/supplier/supplier.model.js';
import Logistics from '../../src/modules/logistics/logistics.model.js';
import Inventory from '../../src/modules/inventory/inventory.model.js';
import { clearDatabase } from '../helpers/testUtils.js';
import { seedActiveUser, seedDeliveryPartner, seedInventory, seedWarehouse } from '../helpers/integrationFixtures.js';
import { withAuth } from '../helpers/httpTestHelpers.js';

const request = supertest(app);
const api = '/api/v1';
const catalog = '/procurement-catalog';
const staffCatalog = '/staff-catalog';
const allocations = '/supplier-allocations';
const read = (path, session) => withAuth(request.get(api + path), session);
const write = (method, path, session, payload) => withAuth(request[method](api + path), session).send(payload);
const payload = (response) => response.body.data;
const address = { name: 'Test Buyer', phone: '9000000000', addressLine: 'Warehouse Test Road', city: 'Test City', state: 'Test State', pincode: '560001' };
const operators = () => Promise.all([
  seedActiveUser({ role: 'SUPER_ADMIN', email: 'supplier-super@example.invalid' }),
  seedActiveUser({ role: 'ADMIN', email: 'supplier-admin@example.invalid' }),
  seedActiveUser({ role: 'VENDOR', email: 'supplier-buyer@example.invalid' }),
]);
const addProduct = (session, categoryId, name, sku, unit = 'kg') => write('post', catalog + '/products', session,
  { name, sku, categoryId, unit, packSize: unit === 'pack' ? '25 kg per pack' : '' });
const configure = (productId, session, publish) => write('patch', staffCatalog + '/drafts/' + productId, session,
  { price: 60, description: 'Customer listing', moq: 1, gst: 0, publish });
const attach = (session, supplier, product, supplierPrice) => write('post', '/super-admin/suppliers/' + supplier._id + '/products', session,
  { productId: product._id, supplierPrice, minimumOrderQuantity: 1, quantity: 100, linkCategory: true });
beforeEach(clearDatabase);

it('shares catalogue identities, groups supplier associations, and keeps draft and price data private', async () => {
  const [operator, admin, buyer] = await operators();
  await write('post', catalog + '/categories', admin, { name: 'Fixture supply' }).expect(403);
  const category = payload(await write('post', catalog + '/categories', operator, { name: 'Fixture supply' }).expect(201));
  const product = payload(await addProduct(operator, category._id, 'Fixture 25kg pack', 'FIX-PACK', 'pack').expect(201));
  expect(product).toMatchObject({ catalogScope: 'SUPPLIER_ONLY', price: 0, packSize: '25 kg per pack' });
  await write('post', catalog + '/products', operator, { name: 'Missing pack size', sku: 'PACK-SIZE', categoryId: category._id, unit: 'pack', packSize: '' }).expect(400);
  await addProduct(operator, category._id, 'Duplicate pack', 'fix-pack', 'pack').expect(409);
  await request.get(api + '/categories/' + category._id).expect(404);
  await request.get(api + '/products/' + product._id).expect(404);
  expect(payload(await read('/categories/manage', admin).expect(200)).some((row) => row._id === category._id)).toBe(true);
  await read('/categories/manage', buyer).expect(403);
  await read(catalog + '/products', admin).expect(403);
  await read(staffCatalog + '/drafts', buyer).expect(403);
  const [a, b] = await Supplier.create([
    { supplierName: 'Fixture A', companyName: 'Company A', phone: '9000000201', status: 'ACTIVE' },
    { supplierName: 'Fixture B', companyName: 'Company B', phone: '9000000202', status: 'ACTIVE' },
  ]);
  await attach(operator, a, product, 48).expect(201);
  await attach(operator, b, product, 47).expect(201);
  const unique = payload(await read(catalog + '/products?categoryId=' + category._id, operator).expect(200));
  expect(unique.products).toHaveLength(1);
  expect(unique.products[0]).toMatchObject({ supplierCount: 2, priceComparison: null });
  const detail = payload(await read(catalog + '/products?productId=' + product._id, operator).expect(200));
  expect(detail.products[0].associations.map((row) => row.currentSupplierPrice).sort()).toEqual([47, 48]);
  const drafts = payload(await read(staffCatalog + '/drafts', admin).expect(200));
  expect(drafts.products[0].associations).toBeUndefined();
  await write('patch', staffCatalog + '/drafts/' + product._id, admin,
    { price: 60, description: '', moq: 1, gst: 0, publish: false, catalogScope: 'CUSTOMER' }).expect(400);
  await configure(product._id, admin, false).expect(200);
  await request.get(api + '/products/' + product._id).expect(404);
  await configure(product._id, admin, true).expect(409);
  await write('patch', staffCatalog + '/categories/' + category._id + '/publish', buyer, {}).expect(403);
  await write('patch', staffCatalog + '/categories/' + category._id + '/publish', admin, {}).expect(200);
  await configure(product._id, admin, true).expect(200);
  const staffDetail = () => read(staffCatalog + '/products/' + product._id, admin);
  await read(staffCatalog + '/products', buyer).expect(403);
  const list = payload(await read(staffCatalog + '/products?limit=1&search=FIX-PACK', admin).expect(200));
  expect(list.products[0]).toMatchObject({ _id: product._id, supplierCount: 2, stock: 0 });
  const listing = payload(await staffDetail().expect(200));
  expect(listing.suppliers.map((row) => row.currentSupplierPrice).sort()).toEqual([47, 48]);
  const commercial = { price: 71, gst: 5, moq: 2, bulkPricing: [{ minQuantity: 10, price: 65 }], publication: 'publish', version: listing.updatedAt };
  const save = (actor, data) => write('patch', staffCatalog + '/products/' + product._id, actor, data);
  await save(buyer, commercial).expect(403);
  await save(admin, { ...commercial, publication: 'inactive' }).expect(403);
  await save(admin, { ...commercial, name: 'Forbidden identity change' }).expect(400);
  await save(admin, { ...commercial, gst: 101 }).expect(400);
  await save(admin, { ...commercial, moq: 0 }).expect(400);
  await save(admin, { ...commercial, bulkPricing: [...commercial.bulkPricing, commercial.bulkPricing[0]] }).expect(400);
  await save(admin, commercial).expect(200);
  await save(admin, commercial).expect(409);
  const published = payload(await request.get(api + '/products/' + product._id).expect(200));
  expect(published).toMatchObject({ _id: product._id, name: product.name, price: 71, gst: 5, moq: 2, minOrderQty: 2 });
  expect(payload(await staffDetail().expect(200)).suppliers.map((row) => row.currentSupplierPrice).sort()).toEqual([47, 48]);
  const updatedCategory = await write('put', '/categories/' + category._id, admin, { isActive: false }).expect(200);
  expect(payload(updatedCategory).isActive).toBe(false);
  await request.get(api + '/products/' + product._id).expect(404);
  await request.get(api + '/categories/' + category._id).expect(404);
  await write('put', '/categories/' + category._id, admin, { isActive: true }).expect(200);
  await request.get(api + '/products/' + product._id).expect(200);
  expect(JSON.stringify(published)).not.toContain('currentSupplierPrice');
  expect(await Product.countDocuments({ sku: 'FIX-PACK' })).toBe(1);
});

it('places one customer order, splits and receives quantities, and shares receipt values with the finance view', async () => {
  const [operator, admin, buyer] = await operators();
  const partner = await seedDeliveryPartner({ email: 'supplier-driver@example.invalid' });
  const warehouse = await seedWarehouse({ name: 'Receipt fixture warehouse', isDeliveryOrigin: true,
    location: { address: 'Receipt Fixture Road', coordinates: { latitude: 17.4, longitude: 78.4 } } });
  const category = payload(await write('post', catalog + '/categories', operator, { name: 'Test sourcing' }).expect(201));
  await write('patch', staffCatalog + '/categories/' + category._id + '/publish', admin, {}).expect(200);
  const grains = payload(await addProduct(operator, category._id, 'Fixture grains', 'FIX-GRAIN').expect(201));
  const oil = payload(await addProduct(operator, category._id, 'Fixture oil', 'FIX-OIL', 'L').expect(201));
  for (const product of [grains, oil]) {
    await configure(product._id, admin, true).expect(200);
    await seedInventory({ productId: product._id, warehouseId: warehouse._id, stock: 20 });
  }
  const [a, b] = await Supplier.create([
    { supplierName: 'Fixture A', companyName: 'Company A', phone: '9000000201', status: 'ACTIVE' },
    { supplierName: 'Fixture B', companyName: 'Company B', phone: '9000000202', status: 'ACTIVE' },
  ]);
  const [grainA, grainB, oilA] = await Promise.all([
    attach(operator, a, grains, 25), attach(operator, b, grains, 38), attach(operator, a, oil, 39),
  ]).then((responses) => responses.map((result) => {
    expect(result.status).toBe(201);
    return payload(result);
  }));
  const response = await write('post', '/orders', buyer, { paymentMethod: 'COD', shippingAddress: address,
    items: [{ productId: grains._id, quantity: 5 }, { productId: oil._id, quantity: 2 }], idempotencyKey: 'supplier-test-order' }).expect(200);
  const order = payload(response).order || payload(response);
  const orderId = order._id;
  const listing = payload(await read(staffCatalog + '/products/' + grains._id, admin).expect(200));
  await write('patch', staffCatalog + '/products/' + grains._id, admin, {
    price: 85, gst: 5, moq: 2, bulkPricing: [], version: listing.updatedAt, publication: 'publish',
  }).expect(200);
  const snapshot = payload(await read('/orders/' + orderId, admin).expect(200));
  expect(snapshot.items[0].price).toBe(order.items[0].price);
  expect(snapshot.totalAmount).toBe(order.totalAmount);
  const home = payload(await read('/admin/operations-dashboard?period=today', admin).expect(200));
  expect(home).toMatchObject({ orderCount: 1, awaitingAllocation: 1, methods: { COD: 1 } });
  expect(home.orderValue).toBe(order.totalAmount);
  await read('/admin/operations-dashboard', buyer).expect(403);
  for (const actor of [admin, operator]) {
    const list = payload(await read('/orders?receiving=true', actor).expect(200));
    expect(list.orders.some((row) => row._id === orderId)).toBe(true);
  }
  const withoutAllocation = payload(await read('/orders?allocation=unallocated&sort=oldest', admin).expect(200));
  expect(withoutAllocation.orders.map((row) => row._id)).toContain(orderId);
  const statusChange = (session, expectedStatus, status) => write('patch', '/orders/' + orderId + '/status', session, { expectedStatus, status });
  await statusChange(buyer, order.status, 'CONFIRMED').expect(403);
  await statusChange(admin, 'DELIVERED', 'CONFIRMED').expect(409);
  const trail = () => read(allocations + '/order/' + orderId, operator);
  expect(payload(await trail().expect(200)).receiving.eligible).toBe(false);
  const allocate = (session, product, supplier, mapping, quantity, key) => write('post', allocations, session, {
    productId: product._id, supplierId: supplier._id, supplierProductId: mapping._id, quantity, customerOrderId: orderId, idempotencyKey: key,
  });
  await allocate(buyer, grains, a, grainA, 2, 'buyer-forbidden-alloc').expect(403);
  const firstAllocation = payload(await allocate(admin, grains, a, grainA, 2, 'grain-allocation-a').expect(201));
  const assigned = payload(await read('/orders?allocation=assigned&sort=amountHigh', operator).expect(200));
  expect(assigned.orders.map((row) => row._id)).toContain(orderId);
  const repeatedAllocation = payload(await allocate(operator, grains, a, grainA, 2, 'grain-allocation-a').expect(201));
  expect(repeatedAllocation._id).toBe(firstAllocation._id);
  await allocate(operator, grains, b, grainB, 3, 'grain-allocation-b').expect(201);
  await allocate(operator, grains, b, grainB, 1, 'grain-over-allocation').expect(400);
  await allocate(operator, oil, a, oilA, 2, 'whole-oil-allocation').expect(201);
  const shipment = await Logistics.findOne({ orderId }) || await Logistics.create({ orderId, status: 'PENDING', address: address.addressLine });
  const assign = () => write('patch', '/logistics/' + shipment._id + '/assign', operator, { deliveryPartnerId: partner.user._id });
  await assign().expect(409);
  const create = (actor = operator) => write('post', allocations + '/requests', actor, { customerOrderId: orderId });
  const requests = payload(await create(admin).expect(201));
  expect(requests).toHaveLength(2);
  expect(payload(await create().expect(201)).map((entry) => entry._id).sort()).toEqual(requests.map((entry) => entry._id).sort());
  const first = requests.find((entry) => entry.items.length === 2);
  await assign().expect(409);
  const draft = payload(await write('post', '/supplier-orders/' + first._id + '/send-whatsapp?draftOnly=true', operator, {}).expect(200));
  expect(draft.supplierOrder.status).toBe('ASSIGNED');
  expect(new URL(draft.whatsappUrl).searchParams.get('text')).toContain('Receipt Fixture Road');
  for (const entry of requests) {
    const transition = (status) => write('post', '/supplier-orders/' + entry._id + '/status', operator, { status });
    for (const status of ['SENT', 'ACKNOWLEDGED', 'CONFIRMED', 'PROCESSING', 'READY', 'COLLECTED']) await transition(status).expect(200);
  }
  const receipt = (entry, pairs, operationId, actor = operator) => write('post', '/supplier-orders/' + entry._id + '/receipts', actor, {
    operationId, items: pairs.map(([item, quantity]) => ({ itemId: item._id, quantity })),
  });
  const stockBefore = await Inventory.find({ warehouseId: warehouse._id }).select('stock reservedStock soldStock').lean();
  await receipt(first, [[first.items[0], 1]], 'admin-receive-01', admin).expect(403);
  await receipt(first, [[first.items[0], 1]], 'supplier-receive-one').expect(200);
  await receipt(first, [[first.items[0], 1]], 'supplier-receive-one').expect(200);
  await receipt(first, [[first.items[0], 2]], 'supplier-receive-one').expect(409);
  await assign().expect(409);
  const financePath = '/super-admin/transactions?type=supplier&scope=all&includeSupplierReceiving=true';
  const partial = payload(await read(financePath + '&requestId=' + first._id, operator).expect(200));
  expect(partial.summary).toMatchObject({ partial: 1, verifiedReceiptValue: first.items[0].unitSupplierPrice });
  await read(financePath, admin).expect(403);
  await receipt(first, first.items.map((item, index) => [item, item.quantity - Number(index === 0)]), 'supplier-receive-rest').expect(200);
  const second = requests.find((entry) => entry._id !== first._id);
  await receipt(second, [[second.items[0], 3]], 'supplier-receive-other').expect(200);
  expect((await Inventory.find({ warehouseId: warehouse._id }).select('stock reservedStock soldStock').lean())).toEqual(stockBefore);
  const completed = payload(await read(financePath, operator).expect(200));
  expect(completed.summary.verifiedReceiptValue).toBe(242);
  expect(completed.financialTransaction).toBe(false);
  expect(payload(await trail().expect(200)).receiving.eligible).toBe(true);
  await assign().expect(200);
});

it('validates, previews and lists paginated product offers and excludes disabled or expired records', async () => {
  const [operator, admin, buyer] = await operators();
  const category = payload(await write('post', catalog + '/categories', operator, { name: 'Offer fixture category' }).expect(201));
  await write('patch', staffCatalog + '/categories/' + category._id + '/publish', admin, {}).expect(200);
  const item = payload(await addProduct(operator, category._id, 'Offer fixture rice', 'FIX-OFFER-RICE').expect(201));
  await configure(item._id, admin, true).expect(200);
  const offer = { name: 'Weekday rice offer', productIds: [item._id], target: 'PRODUCTS', discountType: 'FLAT',
    discountApplication: 'PER_UNIT', promotionKind: 'SPECIAL', value: 5, status: 'ACTIVE', isActive: true };
  await write('post', '/promotions', buyer, offer).expect(403);
  await write('post', '/promotions', admin, { ...offer, productIds: [] }).expect(400);
  await write('post', '/promotions', admin, { ...offer, productIds: [item._id, item._id] }).expect(400);
  await write('post', '/promotions', admin, { ...offer, value: 61 }).expect(400);
  const preview = async (overrides) => payload(await write('post', '/promotions/preview', admin, { ...offer, quantity: 10, ...overrides }).expect(200));
  expect((await preview({}))[0]).toMatchObject({ original: 600, discount: 50, subtotal: 550 });
  expect((await preview({ discountApplication: 'ORDER_FLAT' }))[0]).toMatchObject({ discount: 5, subtotal: 595 });
  expect((await preview({ discountType: 'PERCENTAGE', value: 10 }))[0]).toMatchObject({ discount: 60, subtotal: 540 });
  const created = payload(await write('post', '/promotions', admin, offer).expect(200));
  await write('post', '/promotions', admin, { ...offer, name: 'Expired test offer',
    startAt: '2020-01-01T00:00:00Z', endAt: '2020-01-02T00:00:00Z' }).expect(200);
  await write('post', '/promotions', admin, { ...offer, name: 'Scheduled test offer', startAt: '2099-01-01T00:00:00Z' }).expect(200);
  const active = payload(await read('/promotions?page=1&limit=1&status=ACTIVE', admin).expect(200));
  expect(active).toMatchObject({ total: 1, promotions: [{ _id: created._id, effectiveStatus: 'ACTIVE' }] });
  expect(payload(await request.get(api + '/products/' + item._id).expect(200)).activePromotions).toHaveLength(1);
  await write('patch', '/promotions/' + created._id + '/toggle', admin, {}).expect(200);
  expect(payload(await request.get(api + '/products/' + item._id).expect(200)).activePromotions).toHaveLength(0);
});
