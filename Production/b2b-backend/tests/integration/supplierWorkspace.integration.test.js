import supertest from 'supertest';
import app from '../../src/app.js';
import Product from '../../src/modules/product/product.model.js';
import Supplier from '../../src/modules/supplier/supplier.model.js';
import SupplierProduct from '../../src/modules/supplier/supplierProduct.model.js';
import SupplierProductPriceHistory from '../../src/modules/supplier/supplierProductPriceHistory.model.js';
import Inventory from '../../src/modules/inventory/inventory.model.js';
import Category from '../../src/modules/category/category.model.js';
import { clearDatabase } from '../helpers/testUtils.js';
import { seedActiveUser, seedInventory, seedWarehouse } from '../helpers/integrationFixtures.js';
import { withAuth } from '../helpers/httpTestHelpers.js';

const request = supertest(app);
const api = '/api/v1';
const base = api + '/supplier-catalog';
const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9WHn9K0AAAAASUVORK5CYII=', 'base64');
const read = (path, actor) => request.get(path).set('Authorization', `Bearer ${actor.accessToken}`);
const post = (path, actor) => withAuth(request.post(path), actor);
const patch = (path, actor) => withAuth(request.patch(path), actor);

async function seedSupplier(name, email) {
  const session = await seedActiveUser({ role: 'SUPPLIER', email });
  const profile = await Supplier.create({
    supplierName: name, companyName: name, phone: session.user.mobile, status: 'ACTIVE', userId: session.user._id,
  });
  return { ...session, profile };
}

function createMaster(actor, categoryId, name, { extra, isActive = true } = {}) {
  const write = post(base + '/products', actor).field('name', name).field('categoryId', categoryId)
    .field('isActive', String(isActive));
  if (extra) write.field('price', '100');
  return write.attach('image', image, { filename: 'product.png', contentType: 'image/png' });
}

beforeEach(clearDatabase);

it('creates categories and one shared master, scopes supplier pricing, then publishes with Admin pricing and tax', async () => {
  const a = await seedSupplier('Supplier A', 'supplier-a@example.com');
  const b = await seedSupplier('Rohith', 'supplier-b@example.com');
  const admin = await seedActiveUser({ role: 'ADMIN', email: 'catalogue-admin@example.com' });
  const customer = await seedActiveUser({ role: 'VENDOR', email: 'catalogue-buyer@example.com' });
  const operator = await seedActiveUser({ role: 'SUPER_ADMIN', email: 'catalogue-operator@example.com' });
  const loggedIn = await request.post(api + '/auth/login').send({ identifier: a.user.email, password: a.password }).expect(200);
  a.accessToken = loggedIn.body.data.accessToken;
  a.csrfToken = loggedIn.body.data.csrfToken;

  const addCategory = (name, active) => post(base + '/categories', a).field('name', name)
    .field('description', 'Shared rice category').field('isActive', String(active))
    .attach('image', image, { filename: 'category.png', contentType: 'image/png' });
  const category = (await addCategory('Supplier Rice', true).expect(201)).body.data;
  await post(base + '/categories', a).send({ name: 'Missing image category' }).expect(400);
  await post(base + '/categories', operator).field('name', 'Operator Catalogue Category')
    .field('isActive', 'true').attach('image', image, { filename: 'category.png', contentType: 'image/png' }).expect(201);
  const inactiveCategory = (await addCategory('Inactive Supplier Rice', false).expect(201)).body.data;
  expect(category).toMatchObject({ description: 'Shared rice category', isActive: true, image: expect.any(String) });
  expect(inactiveCategory.isActive).toBe(false);
  const { _id: categoryId } = category;
  await Category.insertMany(Array.from({ length: 110 }, (_, index) => ({ name: `Grain Category ${index}` })));
  const matches = (await read(base + '/categories?eligibleForProduct=true&limit=8&search=Supplier%20Rice', a).expect(200)).body.data;
  expect(matches.categories.map(row => row._id)).toEqual([categoryId]);
  const procurementCategory = await Category.create({ name: 'Procurement Supplies', procurementOnly: true });
  const procurement = (await read(base + '/categories?eligibleForProduct=true&limit=8&search=Procurement', a).expect(200)).body.data;
  expect(procurement.categories.map(row => row._id)).toEqual([String(procurementCategory._id)]);
  const legacyActive = (await read(base + '/categories?status=active&limit=8&search=Procurement', a).expect(200)).body.data;
  expect(legacyActive.categories).toEqual([]);
  await createMaster(a, inactiveCategory._id, 'Unavailable rice').expect(400);
  await addCategory('supplier rice', true).expect(400);
  await post(api + '/categories', admin).send({ name: 'Unauthorized category' }).expect(403);
  await withAuth(request.put(api + '/categories/' + categoryId), admin).send({ name: 'Unauthorized edit' }).expect(403);
  const visibleCategories = (await read(api + '/categories/manage?page=1&search=Supplier%20Rice', admin).expect(200)).body.data.categories;
  expect(visibleCategories.map(row => row._id)).toEqual(expect.arrayContaining([categoryId, inactiveCategory._id]));
  await post(api + '/products', admin).send({ name: 'Unauthorized product', categoryId, price: 100 }).expect(403);

  await createMaster(a, categoryId, 'Basmati Rice 5kg', { extra: true }).expect(400);
  const inactive = (await createMaster(a, categoryId, 'Inactive rice master', { isActive: false }).expect(201)).body.data;
  expect(inactive.isActive).toBe(false);
  const product = (await createMaster(a, categoryId, 'Basmati Rice 5kg').expect(201)).body.data;
  const id = product._id;
  const savedMaster = await Product.findById(id).select('+createdBySupplierId').lean();
  expect(savedMaster).toMatchObject({ catalogScope: 'SUPPLIER_ONLY', isActive: true, price: 0, createdBySupplierId: a.profile._id });
  expect(String(savedMaster.categoryId)).toBe(categoryId);
  expect(await SupplierProduct.countDocuments({ productId: id })).toBe(0);
  const addWithMaster = (session, name) => post(base + '/offers', session).field('name', name)
    .field('categoryId', categoryId).field('supplierPrice', '365').field('quantity', '100')
    .attach('image', image, { filename: 'product.png', contentType: 'image/png' });
  const createdOffer = (await addWithMaster(b, 'Golden Rice 5kg').expect(201)).body.data;
  expect(createdOffer).toMatchObject({ supplierId: b.profile.id, currentSupplierPrice: 365, quantity: 100, minimumOrderQuantity: 1 });
  expect(await Product.findById(createdOffer.productId).select('+createdBySupplierId')).toMatchObject({
    createdBySupplierId: b.profile._id, price: 0, catalogScope: 'SUPPLIER_ONLY',
  });
  expect(await SupplierProductPriceHistory.countDocuments({ supplierProductId: createdOffer._id, price: 365 })).toBe(1);
  await addWithMaster(a, 'golden rice 5KG').expect(409);
  expect(await Product.countDocuments({ name: 'Golden Rice 5kg' })).toBe(1);
  await createMaster(b, categoryId, 'basmati  rice 5KG').expect(409);
  const draft = (await read(api + '/staff-catalog/products/' + id, admin).expect(200)).body.data;
  expect(draft).toMatchObject({ _id: id, price: 0, suppliers: [] });
  const picker = () => read(api + '/staff-catalog/products?status=awaiting-configuration&search=basmati&categoryId=' + categoryId, admin);
  expect((await picker().expect(200)).body.data.products.map(row => row._id)).toEqual([id]);
  await request.get(api + '/products/' + id).expect(404);
  await post(api + '/cart', customer).send({ productId: id, quantity: 1 }).expect(400);
  const commercial = { price: 420, gst: 5, moq: 1, bulkPricing: [{ minQuantity: 5, price: 400 }], version: draft.updatedAt };
  await patch(api + '/staff-catalog/products/' + id, admin).send({ ...commercial, publication: 'publish' }).expect(409);
  await patch(api + '/staff-catalog/drafts/' + id, admin)
    .send({ price: 420, description: '', moq: 1, gst: 5, publish: true }).expect(409);

  const shared = (await read(base + '/products?search=basmati', b).expect(200)).body.data;
  expect(shared.products).toEqual([expect.objectContaining({ _id: id, imageUrl: expect.any(String) })]);
  expect(shared.products[0]).not.toHaveProperty('price');
  const offerPayload = { productId: id, quantity: 20, minimumOrderQuantity: 1 };
  const offerA = (await post(base + '/offers', operator)
    .send({ ...offerPayload, supplierId: a.profile.id, categoryId, supplierPrice: 350 }).expect(201)).body.data;
  const offerB = (await post(base + '/offers', b).send({ ...offerPayload, supplierPrice: 365 }).expect(201)).body.data;
  await post(base + '/offers', a).send({ ...offerPayload, supplierId: b.profile.id, supplierPrice: 300 }).expect(403);
  await patch(base + '/offers/' + offerB._id + '/price', a).send({ supplierPrice: 340 }).expect(404);
  await patch(base + '/offers/' + offerB._id, a).send({ quantity: 40 }).expect(404);
  await patch(base + '/offers/' + offerA._id + '/price', a).send({ supplierPrice: 340 }).expect(200);
  await patch(base + '/offers/' + offerA._id, a).send({ quantity: 40 }).expect(200);
  await patch(api + '/staff-catalog/products/' + id, a).send({ ...commercial, publication: 'publish' }).expect(403);
  expect((await read(base + '/offers?search=basmati', b).expect(200)).body.data.mappings).toMatchObject([{ _id: offerB._id, currentSupplierPrice: 365 }]);
  expect(await SupplierProduct.countDocuments({ productId: id })).toBe(2);
  const priced = (await read(api + '/staff-catalog/products/' + id, admin).expect(200)
    .expect('Cache-Control', 'private, no-store')).body.data;
  expect(priced.suppliers).toEqual(expect.arrayContaining([
    expect.objectContaining({ _id: offerA._id, currentSupplierPrice: 340, quantity: 40 }),
    expect.objectContaining({ _id: offerB._id, currentSupplierPrice: 365 }),
  ]));
  await read(api + '/staff-catalog/products/' + id, customer).expect(403);
  await read(base + '/offers', customer).expect(403);
  const saved = (await patch(api + '/staff-catalog/products/' + id, admin)
    .send({ ...commercial, publication: 'draft-inactive' }).expect(200)).body.data;
  expect(saved).toMatchObject({ isActive: false, catalogScope: 'SUPPLIER_ONLY' });
  expect((await picker().expect(200)).body.data.products).toEqual([]);
  await request.get(api + '/products/' + id).expect(404);
  await patch(api + '/staff-catalog/products/' + id, admin)
    .send({ ...commercial, version: saved.updatedAt, publication: 'publish' }).expect(200);
  await request.get(api + '/products/' + id).expect(404);
  await patch(api + '/products/' + id + '/status', operator).send({ isActive: true }).expect(200);
  await patch(base + '/offers/' + offerB._id + '/price', b).send({ supplierPrice: 370 }).expect(200);
  expect((await read(base + '/offers', a).expect(200)).body.data.mappings[0].currentSupplierPrice).toBe(340);
  const publicProduct = (await request.get(api + '/products/' + id).expect(200)).body.data;
  await patch(api + '/staff-catalog/products/' + id, admin)
    .send({ ...commercial, version: publicProduct.updatedAt, publication: 'draft-inactive' }).expect(409);
  expect(publicProduct).toMatchObject({ price: 420, gst: 5, bulkPricing: [{ minQuantity: 5, price: 400 }] });
  expect(publicProduct).not.toHaveProperty('currentSupplierPrice');
  expect(publicProduct).not.toHaveProperty('createdBySupplierId');
  const warehouse = await seedWarehouse({ isDeliveryOrigin: true,
    location: { address: 'Catalogue fixture warehouse', coordinates: { latitude: 17.4, longitude: 78.4 } } });
  const inventory = await seedInventory({ productId: id, warehouseId: warehouse._id, stock: 15 });
  await post(api + '/cart', customer).send({ productId: id, quantity: 5 }).expect(200);
  const checkout = await post(api + '/orders', customer).send({
    paymentMethod: 'COD', shippingAddress: {
      name: 'Test Buyer', phone: '9000000000', addressLine: 'Catalogue Test Road',
      city: 'Test City', state: 'Test State', pincode: '560001',
    },
  }).expect(200);
  const order = checkout.body.data.order || checkout.body.data;
  expect(order.items[0]).toMatchObject({ productId: id, quantity: 5, price: 420, finalPrice: 400,
    bulkDiscountAmount: 100, gstRate: 5, gstAmount: 100 });
  expect((await Inventory.findById(inventory._id)).stock).toBe(10);
});
