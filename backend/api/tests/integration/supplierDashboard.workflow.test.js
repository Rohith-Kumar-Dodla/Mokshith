import supertest from 'supertest';
import app from '../../src/app.js';
import Product from '../../src/modules/product/product.model.js';
import Supplier from '../../src/modules/supplier/supplier.model.js';
import SupplierProduct from '../../src/modules/supplier/supplierProduct.model.js';
import User from '../../src/modules/user/user.model.js';
import Logistics from '../../src/modules/logistics/logistics.model.js';
import Inventory from '../../src/modules/inventory/inventory.model.js';
import { clearDatabase } from '../helpers/testUtils.js';
import { seedActiveUser, seedConfirmedOrder, seedDeliveryPartner, seedInventory, seedWarehouse } from '../helpers/integrationFixtures.js';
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

it('registers a business without a login and lists product-linked categories only', async () => {
  const [operator, admin] = await operators();
  const supplierData = { supplierName: 'Business Fixture', companyName: 'Fixture Company', phone: '9000000222', email: 'business@example.com' };
  await write('post', '/super-admin/suppliers', admin, supplierData).expect(403);
  const supplier = payload(await write('post', '/super-admin/suppliers', operator, supplierData).expect(201));
  expect(supplier).toMatchObject({ ...supplierData, status: 'PENDING', userId: null });
  expect(await User.exists({ email: supplierData.email })).toBeNull();

  const linked = payload(await write('post', catalog + '/categories', operator, { name: 'Linked grains' }).expect(201));
  const empty = payload(await write('post', catalog + '/categories', operator, { name: 'Unused category' }).expect(201));
  const products = await Promise.all([
    addProduct(operator, linked._id, 'Linked rice', 'LINK-RICE').expect(201),
    addProduct(operator, linked._id, 'Linked wheat', 'LINK-WHEAT').expect(201),
  ]).then((responses) => responses.map(payload));
  await Supplier.updateOne({ _id: supplier._id }, { status: 'ACTIVE' });
  for (const product of products) {
    await SupplierProduct.create({ supplierId: supplier._id, productId: product._id, minimumOrderQuantity: 1 });
  }
  const supplierPath = '/super-admin/suppliers/' + supplier._id;
  await write('post', supplierPath + '/categories', operator, { categoryId: empty._id }).expect(201);
  const categories = payload(await read(supplierPath + '/categories?productLinkedOnly=true&limit=1', operator).expect(200));
  expect(categories).toMatchObject({ total: 1, categories: [{ categoryId: linked._id, productCount: 2, status: 'ACTIVE' }] });
  expect(payload(await read(supplierPath + '/categories?productLinkedOnly=true&search=unused', operator).expect(200))).toMatchObject({ total: 0 });
  expect(payload(await read(supplierPath + '/categories/' + linked._id + '/products', operator).expect(200)).total).toBe(2);
  const detail = payload(await read(supplierPath, operator).expect(200));
  expect(detail.operationalSummary).toEqual({ categoryCount: 1, pendingRequests: 0, completedRequests: 0 });
  expect(detail.recentActivity).toEqual(expect.arrayContaining([expect.objectContaining({ kind: 'product', name: 'Linked rice' })]));
});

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
  await write('patch', staffCatalog + '/categories/' + category._id + '/publish', admin, {}).expect(403);
  await write('patch', staffCatalog + '/categories/' + category._id + '/publish', operator, {}).expect(200);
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
  const updatedCategory = await write('put', '/categories/' + category._id, operator, { isActive: false }).expect(200);
  expect(payload(updatedCategory).isActive).toBe(false);
  await request.get(api + '/products/' + product._id).expect(404);
  await request.get(api + '/categories/' + category._id).expect(404);
  await write('put', '/categories/' + category._id, operator, { isActive: true }).expect(200);
  await request.get(api + '/products/' + product._id).expect(200);
  expect(JSON.stringify(published)).not.toContain('currentSupplierPrice');
  expect(await Product.countDocuments({ sku: 'FIX-PACK' })).toBe(1);
});

it('places one customer order, splits and receives quantities, and shares receipt values with the finance view', async () => {
  const [operator, admin, buyer] = await operators();
  const [supplierA, supplierB] = await Promise.all([
    seedActiveUser({ role: 'SUPPLIER', email: 'supplier-a@example.invalid' }),
    seedActiveUser({ role: 'SUPPLIER', email: 'supplier-b@example.invalid' }),
  ]);
  const partner = await seedDeliveryPartner({ email: 'supplier-driver@example.invalid' });
  const warehouse = await seedWarehouse({ name: 'Receipt fixture warehouse', isDeliveryOrigin: true,
    location: { address: 'Receipt Fixture Road', coordinates: { latitude: 17.4, longitude: 78.4 } } });
  const category = payload(await write('post', catalog + '/categories', operator, { name: 'Test sourcing' }).expect(201));
  await write('patch', staffCatalog + '/categories/' + category._id + '/publish', operator, {}).expect(200);
  const grains = payload(await addProduct(operator, category._id, 'Fixture grains', 'FIX-GRAIN').expect(201));
  const oil = payload(await addProduct(operator, category._id, 'Fixture oil', 'FIX-OIL', 'L').expect(201));
  for (const product of [grains, oil]) {
    await configure(product._id, admin, true).expect(200);
    await seedInventory({ productId: product._id, warehouseId: warehouse._id, stock: 20 });
  }
  const [a, b] = await Supplier.create([
    { supplierName: 'Fixture A', companyName: 'Company A', phone: '9000000201', email: 'fixture-a@example.invalid', status: 'ACTIVE', userId: supplierA.user._id },
    { supplierName: 'Fixture B', companyName: 'Company B', phone: '9000000202', status: 'ACTIVE', userId: supplierB.user._id },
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
  const operations = '/orders?operations=true';
  for (const staff of [admin, operator]) {
    const latest = payload(await read(operations + '&bucket=pending&paymentMethod=COD&minAmount=10&search=' + order.orderNumber, staff).expect(200));
    expect(latest.summary).toEqual({ total: 1, pending: 1, delivery: 0, completed: 0 });
    expect(latest.orders).toEqual([expect.objectContaining({ _id: orderId, productCount: 2, allocatedLines: 0,
      receivedLines: 0, deliveryStage: 'AWAITING_PROCUREMENT' })]);
  }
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
  await statusChange(admin, order.status, 'DELIVERED').expect(403);
  await statusChange(operator, order.status, 'ACCEPTED').expect(403);
  await statusChange(admin, 'DELIVERED', 'CONFIRMED').expect(409);
  const trail = () => read(allocations + '/order/' + orderId, operator);
  const queue = (query, actor = admin) => read(allocations + '?orderId=' + orderId + '&' + query, actor);
  expect(payload(await trail().expect(200)).receiving.eligible).toBe(false);
  const allocationQueue = payload(await queue('view=allocation').expect(200));
  expect(allocationQueue.summary).toMatchObject({ unallocated: 1, partiallyAllocated: 0, allocated: 0 });
  expect(allocationQueue.orders[0].productCards).toEqual(expect.arrayContaining([
    expect.objectContaining({ productId: grains._id, name: grains.name, quantity: 5, remaining: 5, supplierCount: 2 }),
  ]));
  const allocate = (session, product, supplier, mapping, quantity, key) => write('post', allocations, session, {
    productId: product._id, supplierId: supplier._id, supplierProductId: mapping._id, quantity, customerOrderId: orderId, idempotencyKey: key,
  });
  await allocate(buyer, grains, a, grainA, 2, 'buyer-forbidden-alloc').expect(403);
  const firstAllocation = payload(await allocate(admin, grains, a, grainA, 2, 'grain-allocation-a').expect(201));
  expect(firstAllocation.orderItemIds).toHaveLength(1);
  const create = (actor = operator) => write('post', allocations + '/requests', actor, { customerOrderId: orderId });
  await create(admin).expect(409);
  const partialQueue = payload(await queue('view=allocation&allocationStage=PARTIALLY_ALLOCATED&category=Test%20sourcing&product=grains&supplier=Company%20A').expect(200));
  expect(partialQueue.summary).toMatchObject({ unallocated: 0, partiallyAllocated: 1, allocated: 0 });
  expect(partialQueue.orders).toEqual([expect.objectContaining({ stage: 'PARTIALLY_ALLOCATED', pendingProducts: 2 })]);
  const edit = (quantity, expectedQuantity, operationId, actor = admin) => write('patch', allocations + '/' + firstAllocation._id,
    actor, { quantity, expectedQuantity, operationId });
  await edit(3, 2, 'edit-allocation-first', buyer).expect(403);
  await edit(3, 2, 'edit-allocation-first').expect(200);
  await edit(3, 2, 'edit-allocation-first').expect(200);
  await edit(2, 2, 'edit-stale-allocation').expect(409);
  await edit(2, 3, 'edit-allocation-back').expect(200);
  const assigned = payload(await read('/orders?allocation=assigned&sort=amountHigh', operator).expect(200));
  expect(assigned.orders.map((row) => row._id)).toContain(orderId);
  const repeatedAllocation = payload(await allocate(operator, grains, a, grainA, 2, 'grain-allocation-a').expect(201));
  expect(repeatedAllocation._id).toBe(firstAllocation._id);
  await allocate(operator, grains, b, grainB, 3, 'grain-allocation-b').expect(201);
  await allocate(operator, grains, b, grainB, 1, 'grain-over-allocation').expect(400);
  await allocate(operator, oil, a, oilA, 2, 'whole-oil-allocation').expect(201);
  const shipment = await Logistics.findOne({ orderId }) || await Logistics.create({ orderId, status: 'PENDING', address: address.addressLine });
  const assign = () => write('patch', '/logistics/' + shipment._id + '/assign', admin, { deliveryPartnerId: partner.user._id });
  await assign().expect(409);
  const requests = payload(await create(admin).expect(201));
  expect(requests).toHaveLength(2);
  expect(payload(await create().expect(201)).map((entry) => entry._id).sort()).toEqual(requests.map((entry) => entry._id).sort());
  const first = requests.find((entry) => entry.items.length === 2);
  await edit(3, 2, 'edit-after-request').expect(409);
  expect(payload(await queue('view=allocation&allocationStage=NOT_ALLOCATED').expect(200))).toMatchObject({ total: 0, summary: { allocated: 1 } });
  await assign().expect(409);
  const draft = payload(await write('post', '/supplier-orders/' + first._id + '/send-whatsapp', admin, {}).expect(200));
  expect(draft.supplierOrder.status).toBe('ASSIGNED');
  const draftUrl = new URL(draft.whatsappUrl);
  expect(draftUrl.pathname).toBe('/919000000201');
  expect(draftUrl.searchParams.get('text')).toContain('Receipt Fixture Road');
  expect(draftUrl.searchParams.get('text')).toContain(order.orderNumber || orderId);
  const email = payload(await write('post', '/supplier-orders/' + first._id + '/compose-email', admin, {}).expect(200));
  expect(decodeURIComponent(email.emailUrl)).toContain('mailto:fixture-a@example.invalid');
  expect(decodeURIComponent(email.emailUrl)).toContain(grains.name);
  await write('post', '/supplier-orders/' + first._id + '/whatsapp-opened', admin, {}).expect(200);
  expect(payload(await trail().expect(200)).requests.find(({ _id }) => _id === first._id).status).toBe('ASSIGNED');
  await write('post', '/supplier-orders/' + first._id + '/communication-failure', admin, { channel: 'WHATSAPP', note: 'Failed to send draft' }).expect(200);
  expect(payload(await queue('view=allocation&requestStatus=DELIVERY_FAILED').expect(200)).total).toBe(1);
  const scopedRequests = '/super-admin/transactions?type=supplier&scope=all&supplier=';
  const supplierRequests = payload(await read(scopedRequests + a._id, operator).expect(200));
  expect(supplierRequests.transactions).toHaveLength(1);
  expect(supplierRequests.transactions[0]).toMatchObject({ order: { orderNumber: order.orderNumber }, items: [
    expect.objectContaining({ quantity: 2 }), expect.objectContaining({ quantity: 2 }),
  ] });
  const wrongSupplier = payload(await read(scopedRequests + b._id + '&requestId=' + first._id, operator).expect(200));
  expect(wrongSupplier.transactions).toEqual([]);
  const declined = requests.find((entry) => entry._id !== first._id);
  await write('post', '/supplier-orders/' + first._id + '/status', admin, { status: 'SENT', channel: 'EMAIL' }).expect(200);
  await write('post', '/supplier-orders/' + first._id + '/status', buyer, { status: 'ACKNOWLEDGED' }).expect(403);
  await write('post', '/supplier-orders/' + declined._id + '/status', operator, { status: 'SENT' }).expect(200);
  expect(payload(await read('/supplier-orders/mine', supplierA).expect(200)).requests.map((row) => row._id)).toEqual([first._id]);
  await write('post', '/supplier-orders/' + declined._id + '/status', supplierA, { status: 'CONFIRMED' }).expect(404);
  await write('post', '/supplier-orders/' + first._id + '/status', supplierA, { status: 'CONFIRMED' }).expect(200);
  await write('post', '/supplier-orders/' + declined._id + '/status', supplierB, { status: 'REJECTED', reason: 'Supplier stock unavailable' }).expect(200);
  const awaiting = payload(await read(operations + '&procurementStatus=PARTIALLY_ALLOCATED', admin).expect(200));
  expect(awaiting.orders[0]).toMatchObject({ _id: orderId, allocatedLines: 1, receivedLines: 0 });
  await allocate(admin, grains, a, grainA, 3, 'grain-reassigned-to-a').expect(201);
  const nextRequests = payload(await create().expect(201));
  const second = nextRequests.find((entry) => entry._id !== first._id);
  for (const entry of [first, second]) {
    const transition = (status) => write('post', '/supplier-orders/' + entry._id + '/status', operator, { status });
    const statuses = entry._id === first._id ? [] : ['SENT', 'ACKNOWLEDGED', 'CONFIRMED'];
    for (const status of [...statuses, 'PROCESSING', 'READY', 'COLLECTED']) await transition(status).expect(200);
  }
  const receipt = (entry, pairs, operationId, actor = operator) => write('post', '/supplier-orders/' + entry._id + '/receipts', actor, {
    operationId, items: pairs.map(([item, quantity]) => ({ itemId: item._id, quantity })),
  });
  const warehouseStock = () => Inventory.find({ warehouseId: warehouse._id }).select('productId stock reservedStock').sort({ _id: 1 }).lean();
  const stockBefore = await warehouseStock();
  await receipt(first, [[first.items[0], 1]], 'buyer-receive-01', buyer).expect(403);
  const attachment = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9WHn9K0AAAAASUVORK5CYII=', 'base64');
  const discrepancy = payload(await write('post', '/supplier-orders/' + first._id + '/receipts', operator, {
    operationId: 'supplier-damage-note', items: [{ itemId: first.items[0]._id, quantity: 0, damaged: 1, delivered: 1 }],
    note: 'Rejected damaged packaging at inspection.', deliveryReference: 'D-001', receivedAt: '2026-01-01',
  }).expect(200));
  expect(discrepancy.status).toBe('COLLECTED');
  expect(discrepancy.receiptHistory[0]).toMatchObject({ items: [{ quantity: 0, damaged: 1, allocationId: first.items[0].allocationId }],
    deliveryReference: 'D-001', note: 'Rejected damaged packaging at inspection.' });
  expect(await warehouseStock()).toEqual(stockBefore);
  const staffDetails = payload(await read('/orders/' + orderId, admin).expect(200));
  expect(staffDetails.receiving.requests.find((row) => row._id === first._id).receiptHistory[0].note).toBe('Rejected damaged packaging at inspection.');
  expect(payload(await read('/orders/' + orderId, buyer).expect(200)).receiving).toBeUndefined();
  await receipt(first, [[first.items[0], 1]], 'supplier-receive-one', admin).expect(200);
  await receipt(first, [[first.items[0], 1]], 'supplier-receive-one', admin).expect(200);
  await receipt(first, [[first.items[0], 2]], 'supplier-receive-one').expect(409);
  await receipt(first, [[first.items[0], 2]], 'supplier-over-receipt').expect(400);
  const partialReceiving = payload(await queue('view=receiving&partialReceiving=true&requestStatus=PARTIALLY_FULFILLED&dispatchStatus=DISPATCHED').expect(200));
  expect(partialReceiving.orders).toEqual([expect.objectContaining({ outstandingQuantity: 6, dispatchedQuantity: 7, stage: 'FULLY_ALLOCATED' })]);
  const attachmentPayload = { operationId: 'supplier-receive-evidence', items: [], note: 'Delivery slip logged.' };
  const uploadEvidence = (file) => withAuth(request.post('/api/v1/supplier-orders/' + first._id + '/receipts'), operator)
    .field('payload', JSON.stringify(attachmentPayload))
    .attach('evidence', file, { filename: 'slip.png', contentType: 'image/png' });
  await uploadEvidence(Buffer.from('not an image')).expect(400);
  const evidence = payload(await uploadEvidence(attachment).expect(200)).receiptHistory.at(-1).evidence;
  expect(evidence).toMatchObject({ id: expect.any(String), name: 'slip.png' });
  expect(payload(await uploadEvidence(attachment).expect(200)).receiptHistory.at(-1).evidence.id).toBe(evidence.id);
  const evidencePath = '/supplier-orders/' + first._id + '/receipt-evidence/' + evidence.id;
  const downloaded = await read(evidencePath, admin).expect(200).expect('Content-Type', 'image/png');
  expect(downloaded.body).toEqual(attachment);
  await read(evidencePath, buyer).expect(403);
  await read('/supplier-orders/' + second._id + '/receipt-evidence/' + evidence.id, operator).expect(404);
  await assign().expect(409);
  const financePath = '/super-admin/transactions?type=supplier&scope=all&includeSupplierReceiving=true';
  const pay = (entry, actor = operator) => write('post', '/supplier-orders/' + entry._id + '/payment', actor, { method: 'BANK_TRANSFER' });
  await pay(first, admin).expect(403);
  await pay(first, supplierA).expect(403);
  await pay(first).expect(409);
  await pay(declined).expect(409);
  const partial = payload(await read(financePath + '&requestId=' + first._id, operator).expect(200));
  expect(partial.summary).toMatchObject({ partial: 1, verifiedReceiptValue: first.items[0].unitSupplierPrice });
  expect(partial.transactions[0].payable).toMatchObject({ eligible: false, items: [{ acceptedQuantity: 1 }] });
  const grouped = payload(await read(financePath + '&groupSuppliers=true', operator).expect(200));
  expect(grouped.supplierGroups).toEqual(expect.arrayContaining([
    expect.objectContaining({ _id: String(a._id), total: 2, accepted: 2 }),
    expect.objectContaining({ _id: String(b._id), total: 1, accepted: 0 }),
  ]));
  await read(financePath, admin).expect(403);
  await receipt(first, first.items.map((item, index) => [item, item.quantity - Number(index === 0)]), 'supplier-receive-rest').expect(200);
  await receipt(second, [[second.items[0], 3]], 'supplier-receive-other').expect(200);
  expect(await warehouseStock()).toEqual(stockBefore.map((row) => ({
    ...row, stock: row.stock + (String(row.productId) === grains._id ? 5 : 2),
  })));
  const completed = payload(await read(financePath, operator).expect(200));
  expect(completed.summary.verifiedReceiptValue).toBe(203);
  expect(completed.financialTransaction).toBe(false);
  const verified = payload(await read(financePath + '&verifiedOnly=true', operator).expect(200));
  expect(verified.transactions.map((entry) => entry._id).sort()).toEqual([first._id, second._id].sort());
  const [firstPayment, repeatedPayment] = await Promise.all([pay(first).expect(200), pay(first).expect(200)]);
  expect(payload(firstPayment)).toEqual(payload(repeatedPayment));
  expect(payload(firstPayment)).toMatchObject({ reference: expect.stringMatching(/^SP-/), status: 'PENDING_EXTERNAL',
    amountMinor: Math.round(first.totalSupplierCost * 100), method: 'BANK_TRANSFER' });
  expect(payload(await trail().expect(200)).receiving.eligible).toBe(true);
  const ready = payload(await read(operations + '&deliveryStatus=READY_FOR_DELIVERY', admin).expect(200));
  expect(ready.orders[0]).toMatchObject({ _id: orderId, receivedLines: 2, allocatedLines: 2 });
  expect(ready.summary.pending).toBe(0);
  await assign().expect(200);
  const inDelivery = payload(await read(operations + '&bucket=delivery', operator).expect(200));
  expect(inDelivery.orders[0]).toMatchObject({ _id: orderId, paymentStatus: 'PENDING', deliveryStage: 'ASSIGNED' });
  expect(payload(await read('/orders/' + orderId, admin).expect(200)).paymentDetails).toMatchObject({ amountPaid: 0, amountPending: order.totalAmount });
  const deliveryPath = '/logistics/' + shipment._id;
  const driverOrders = payload(await read('/logistics/my-assignments?page=1', partner).expect(200));
  expect(driverOrders.items.some((row) => String(row._id) === String(shipment._id))).toBe(true);
  for (const action of ['accept', 'pick', 'start']) {
    await write('post', deliveryPath + '/' + action, partner, {}).expect(200);
  }
  await write('post', deliveryPath + '/delivered', partner, {}).expect(400);
  const collections = await Promise.all([1, 2].map(() => write('post', deliveryPath + '/collect-payment', partner, { collectionMode: 'QR' })));
  expect(collections.filter((response) => response.status === 200)).toHaveLength(1);
  expect(collections.filter((response) => [400, 409].includes(response.status))).toHaveLength(1);
  await write('post', deliveryPath + '/delivered', partner, {}).expect(200);
  const completedOrders = payload(await read(operations + '&bucket=completed', admin).expect(200));
  expect(completedOrders.summary).toMatchObject({ completed: 1, delivery: 0 });
  expect(payload(await read('/orders/' + orderId, operator).expect(200)).paymentDetails).toMatchObject({
    amountPaid: order.totalAmount, amountPending: 0, paidAt: expect.any(String),
  });
  expect(payload(await read('/orders/' + orderId, buyer).expect(200))).toMatchObject({ status: 'DELIVERED', paymentStatus: 'PAID' });
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const report = payload(await read('/super-admin/report-analysis?startDate=' + today + '&endDate=' + today, operator).expect(200));
  expect(report.facts.collections).toBe(order.totalAmount);
  expect(report.suppliers).toEqual(expect.arrayContaining([expect.objectContaining({ _id: String(a._id), requests: 2, received: 7, completed: 2 })]));
});

it('reserves supplier capacity across two orders under simultaneous staff allocations', async () => {
  const [operator, admin, buyer] = await operators();
  const category = payload(await write('post', catalog + '/categories', operator, { name: 'Capacity fixture' }).expect(201));
  const product = payload(await addProduct(operator, category._id, 'Capacity rice', 'CAP-RICE').expect(201));
  const supplier = await Supplier.create({ supplierName: 'Capacity Supplier', companyName: 'Capacity Company', phone: '9000000203', status: 'ACTIVE' });
  const mapping = await SupplierProduct.create({ supplierId: supplier._id, productId: product._id, quantity: 10, currentSupplierPrice: 25, minimumOrderQuantity: 1 });
  const orders = await Promise.all([1, 2].map(() => seedConfirmedOrder(buyer.user._id, { product1: product })));
  const attempts = await Promise.all(orders.map((order, index) => write('post', allocations, index ? operator : admin, {
    customerOrderId: String(order._id), supplierId: String(supplier._id), productId: product._id, supplierProductId: String(mapping._id),
    quantity: 7, idempotencyKey: 'capacity-concurrent-' + index,
  })));
  expect(attempts.map((response) => response.status).sort()).toEqual([201, 409]);
  expect(await SupplierProduct.findById(mapping._id).lean()).toMatchObject({ quantity: 10 });
});

it('validates, previews and lists paginated product offers and excludes disabled or expired records', async () => {
  const [operator, admin, buyer] = await operators();
  const category = payload(await write('post', catalog + '/categories', operator, { name: 'Offer fixture category' }).expect(201));
  await write('patch', staffCatalog + '/categories/' + category._id + '/publish', operator, {}).expect(200);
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
