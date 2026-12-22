import supertest from 'supertest';
import app from '../../src/app.js';
import Order from '../../src/modules/order/order.model.js';
import Product from '../../src/modules/product/product.model.js';
import Inventory from '../../src/modules/inventory/inventory.model.js';
import Supplier from '../../src/modules/supplier/supplier.model.js';
import SupplierProduct from '../../src/modules/supplier/supplierProduct.model.js';
import SupplierProductPriceHistory from '../../src/modules/supplier/supplierProductPriceHistory.model.js';
import { withAuth } from '../helpers/httpTestHelpers.js';
import { clearDatabase } from '../helpers/testUtils.js';
import { DEFAULT_SHIPPING_ADDRESS, seedActiveUser, seedCategory, seedConfirmedOrder, seedInventory, seedProduct, seedWarehouse } from '../helpers/integrationFixtures.js';

const request = supertest(app);
const api = '/api/v1';
const catalogue = '/staff-catalog/products';
const list = catalogue + '?view=management';
const auth = (method, path, actor) => withAuth(request[method](api + path), actor);
const data = (response) => response.body.data;
const actor = (role) => seedActiveUser({ role, email: `managed-products-${role.toLowerCase()}@test.com` });

beforeEach(clearDatabase);

it('sorts and filters before pagination and reads each stock figure from its authoritative ledger', async () => {
  const [admin, buyer] = await Promise.all([actor('ADMIN'), actor('VENDOR')]);
  const category = await seedCategory();
  const [active, draft, inactive] = await Promise.all([
    seedProduct(category._id, { name: 'Managed Rice', sku: 'RICE-LEDGER', unit: 'kg' }),
    seedProduct(category._id, { name: 'Managed Lentils', catalogScope: 'SUPPLIER_ONLY' }),
    seedProduct(category._id, { name: 'Managed Flour', isActive: false }),
  ]);
  const suppliers = await Supplier.create([
    { supplierName: 'Rice A', companyName: 'Rice Co A', phone: '9000000201', status: 'ACTIVE' },
    { supplierName: 'Rice B', companyName: 'Rice Co B', phone: '9000000202', status: 'ACTIVE' },
    { supplierName: 'Rice C', companyName: 'Rice Co C', phone: '9000000203', status: 'INACTIVE' },
  ]);
  await SupplierProduct.create(suppliers.map((supplier, index) => ({
    supplierId: supplier._id, productId: active._id, currentSupplierPrice: 15, minimumOrderQuantity: 1,
    quantity: [50, 75, 1000][index],
  })));
  const [first, second] = await Promise.all([seedWarehouse({ name: 'Rice East' }), seedWarehouse({ name: 'Rice West' })]);
  const row = await seedInventory({ productId: active._id, warehouseId: first._id, stock: 90, reservedStock: 5 });
  await seedInventory({ productId: active._id, warehouseId: second._id, stock: 10, reservedStock: 20 });
  const statuses = [
    ['DELIVERED', 'PAID', 20], ['COMPLETED', 'PAID', 15], ['CANCELLED', 'PAID', 100],
    ['DELIVERED', 'FAILED', 100], ['CONFIRMED', 'PAID', 100], ['PENDING_PAYMENT', 'PENDING', 7],
  ];
  const orders = await Order.create(statuses.map(([status, paymentStatus, quantity]) => ({
    userId: buyer.user._id, items: [{ productId: active._id, name: active.name, price: 100, quantity }],
    totalAmount: quantity * 100, status, paymentStatus, address: DEFAULT_SHIPPING_ADDRESS,
  })));
  await Inventory.updateOne({ _id: row._id }, { checkoutHolds: [
    { orderId: orders[5]._id, quantity: 7, expiresAt: new Date(Date.now() + 60000) },
    { orderId: orders[2]._id, quantity: 30, expiresAt: new Date(Date.now() - 1000) },
  ] });
  const firstPage = data(await auth('get', list + '&limit=1', admin).expect(200));
  expect(firstPage).toMatchObject({ total: 3, pages: 3, products: [
    { _id: String(active._id), currentStock: 125, stock: 100, checkoutStock: 35, remainingStock: 78, vendorPurchasable: true },
  ] });
  expect(data(await request.get(api + '/products/' + active._id).expect(200)).stock).toBe(78);
  expect(data(await auth('get', '/products?discovery=vendor&search=Managed%20Rice', buyer).expect(200)).products[0].stock).toBe(78);
  await auth('post', '/cart', buyer).send({ productId: String(active._id), quantity: 79 }).expect(400);
  expect(data(await auth('get', list + '&limit=1&page=2', admin).expect(200)).products[0]._id).toBe(String(draft._id));
  expect(data(await auth('get', list + '&limit=1&page=3', admin).expect(200)).products[0]._id).toBe(String(inactive._id));
  expect(data(await auth('get', list + '&search=rice-ledger&stock=healthy&publicationStatus=published', admin).expect(200)).total).toBe(1);
  expect(data(await auth('get', list + '&search=managed&productStatus=draft&publicationStatus=draft', admin).expect(200)).total).toBe(1);
  await auth('get', list, buyer).expect(403);
});

it('edits identity separately, keeps inactive publications hidden and saves published listings back to draft', async () => {
  const [admin, superAdmin] = await Promise.all([actor('ADMIN'), actor('SUPER_ADMIN')]);
  const category = await seedCategory();
  const product = await seedProduct(category._id, { catalogScope: 'SUPPLIER_ONLY', isActive: false, price: 0 });
  const supplier = await Supplier.create({ supplierName: 'Editor Rice', companyName: 'Editor Co', phone: '9000000204', status: 'ACTIVE' });
  const offer = await SupplierProduct.create({ supplierId: supplier._id, productId: product._id, minimumOrderQuantity: 2, quantity: 75, currentSupplierPrice: 15 });
  const identity = () => ({ name: 'Revised Rice', description: 'Whole grain', categoryId: String(category._id), moq: 4, version: product.updatedAt });
  const path = catalogue + '/' + product._id;
  await auth('patch', path + '/identity', admin).send({ ...identity(), isActive: true }).expect(403);
  const edited = data(await auth('patch', path + '/identity', superAdmin).send(identity()).expect(200));
  expect(edited).toMatchObject({ name: 'Revised Rice', moq: 4, minOrderQty: 4, price: 0, isActive: false });
  const commercial = { price: 30, gst: 0, moq: 4, bulkPricing: [{ minQuantity: 10, price: 28 }] };
  const published = data(await auth('patch', path, admin).send({ ...commercial, publication: 'publish', version: edited.updatedAt }).expect(200));
  expect(published).toMatchObject({ catalogScope: 'CUSTOMER', isActive: false, ...commercial });
  await request.get(api + '/products/' + product._id).expect(404);
  const activated = data(await auth('patch', path + '/identity', superAdmin).send({ ...identity(), version: published.updatedAt, isActive: true }).expect(200));
  await request.get(api + '/products/' + product._id).expect(200);
  const drafted = data(await auth('patch', path, admin).send({ ...commercial, publication: 'draft', version: activated.updatedAt }).expect(200));
  expect(drafted).toMatchObject({ catalogScope: 'SUPPLIER_ONLY', isActive: true, ...commercial });
  await request.get(api + '/products/' + product._id).expect(404);
  expect(await SupplierProduct.findById(offer._id).lean()).toMatchObject({ currentSupplierPrice: 15, quantity: 75, minimumOrderQuantity: 2 });
});

it('blocks removal during fulfilment, then permanently removes the catalogue entry while preserving order and price history', async () => {
  const [admin, operator, buyer] = await Promise.all([
    actor('ADMIN'), actor('SUPER_ADMIN'), actor('VENDOR'),
  ]);
  const category = await seedCategory();
  const product = await seedProduct(category._id);
  const supplier = await Supplier.create({ supplierName: 'Removal Rice', companyName: 'Removal Co', phone: '9000000205', status: 'ACTIVE' });
  const offer = await SupplierProduct.create({ productId: product._id, supplierId: supplier._id, minimumOrderQuantity: 1, quantity: 20, currentSupplierPrice: 15 });
  await SupplierProductPriceHistory.create({ productId: product._id, supplierId: supplier._id, supplierProductId: offer._id, price: 15 });
  const order = await seedConfirmedOrder(buyer.user._id, { product1: product });
  const endpoint = '/products/' + product._id + '?permanent=true';
  await auth('delete', endpoint, admin).expect(403);
  await auth('delete', endpoint, operator).expect(409);
  await Order.updateOne({ _id: order._id }, { status: 'COMPLETED', paymentStatus: 'PAID' });
  expect(data(await auth('delete', endpoint, operator).expect(200))).toMatchObject({ outcome: 'catalogue-removed' });
  await auth('delete', endpoint, operator).expect(200);
  await request.get(api + '/products/' + product._id).expect(404);
  expect(data(await auth('get', list, admin).expect(200)).total).toBe(0);
  await auth('patch', '/products/' + product._id + '/status', operator).send({ isActive: true }).expect(404);
  expect(await Product.findById(product._id).lean()).toMatchObject({ catalogRemovedAt: expect.any(Date), isActive: false });
  expect(await SupplierProduct.findById(offer._id).lean()).toMatchObject({ availabilityStatus: 'INACTIVE' });
  expect(await Order.findById(order._id).lean()).toMatchObject({ status: 'COMPLETED', paymentStatus: 'PAID', items: [
    expect.objectContaining({ name: product.name, price: product.price, quantity: 10 }),
  ] });
  const unused = await seedProduct(category._id, { name: 'Unused draft', price: 0, catalogScope: 'SUPPLIER_ONLY', isActive: false });
  const unreferenced = await SupplierProduct.create({ productId: unused._id, supplierId: supplier._id, minimumOrderQuantity: 1, quantity: 0 });
  const warehouse = await seedWarehouse();
  const emptyStock = await seedInventory({ warehouseId: warehouse._id, productId: unused._id, stock: 0 });
  const approval = data(await auth('post', '/delete-requests', admin).send({
    entityId: String(unused._id), entityType: 'PRODUCT', reason: 'Unused draft', permanentCatalogueRemoval: true,
  }).expect(201));
  const approved = data(await auth('patch', '/delete-requests/' + approval._id + '/approve', operator).send({}).expect(200));
  expect(approved).toMatchObject({ status: 'APPROVED', executionResult: {
    outcome: 'catalogue-removed', removedSupplierMappings: 1, removedInventoryRows: 1,
  } });
  expect(await SupplierProduct.findById(unreferenced._id)).toBeNull();
  expect(await Inventory.findById(emptyStock._id)).toBeNull();
});
