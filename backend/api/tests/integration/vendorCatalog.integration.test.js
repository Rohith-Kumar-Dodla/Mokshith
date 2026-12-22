import { describe, it, expect, beforeEach } from '@jest/globals';
import supertest from 'supertest';
import app from '../../src/app.js';
import Product from '../../src/modules/product/product.model.js';
import Supplier from '../../src/modules/supplier/supplier.model.js';
import SupplierProduct from '../../src/modules/supplier/supplierProduct.model.js';
import Inventory from '../../src/modules/inventory/inventory.model.js';
import { clearDatabase } from '../helpers/testUtils.js';
import { seedCategory, seedWarehouse, seedVendorUser } from '../helpers/integrationFixtures.js';
import { sessionHeaders } from '../helpers/httpTestHelpers.js';
import { changeHomepage } from '../../src/modules/settings/homepage.service.js';

describe('Vendor catalogue discovery', () => {
  beforeEach(async () => { await clearDatabase(); });

  it('filters across the complete customer catalogue before paging and exposes only eligible supplier associations', async () => {
    const category = await seedCategory({ name: 'Rice and Grains' });
    const headers = sessionHeaders(await seedVendorUser());
    const warehouse = await seedWarehouse();
    const supplier = await Supplier.create({ supplierName: 'Rice Supply', companyName: 'Rice Supply Ltd', phone: '9000000222', status: 'ACTIVE' });
    const products = await Product.insertMany(Array.from({ length: 65 }, (_, index) => ({
      name: `Rice pack ${index}`, categoryId: category._id, price: 100 + index, moq: 2,
      bulkPricing: [{ minQuantity: 5, price: 80 }], isActive: true,
    })));
    await Inventory.insertMany(products.map(product => ({ productId: product._id, warehouseId: warehouse._id, stock: 10 })));
    await SupplierProduct.create({ supplierId: supplier._id, productId: products[0]._id, minimumOrderQuantity: 1, currentSupplierPrice: 50, quantity: 20 });
    await changeHomepage(config => ({ ...config, brands: [{ name: 'Rice Brand', slug: 'rice-brand', active: true, productIds: [String(products[0]._id)] }] }));
    await Product.create({ name: 'Rice private', categoryId: category._id, price: 101, catalogScope: 'SUPPLIER_ONLY' });
    const list = page => supertest(app).get('/api/v1/products').set(headers).query({ discovery: 'vendor', search: 'Rice and Grains', categoryId: String(category._id), min: 100, max: 164, availability: 'in_stock', bulk: 1, sort: 'price_low', page, limit: 30 }).expect(200);
    const first = (await list(1)).body.data;
    const second = (await list(2)).body.data;
    const third = (await list(3)).body.data;
    expect(first.products).toHaveLength(30);
    expect(second.products).toHaveLength(30);
    expect(third.products).toHaveLength(5);
    expect(first.pagination.totalItems).toBe(65);
    expect(third.pagination.hasNextPage).toBe(false);
    expect(new Set([...first.products, ...second.products, ...third.products].map(row => row._id)).size).toBe(65);
    expect(first.products[0].price).toBe(100);
    expect(second.products[0].price).toBe(130);
    const detail = (await supertest(app).get(`/api/v1/products/${products[0]._id}`).set(headers).query({ discovery: 'vendor' }).expect(200)).body.data;
    expect(detail.suppliers).toEqual([expect.objectContaining({ _id: String(supplier._id), companyName: 'Rice Supply Ltd' })]);
    expect(detail.suppliers[0].phone).toBeUndefined();
    const supplied = (await supertest(app).get('/api/v1/products').set(headers).query({ discovery: 'vendor', supplierId: String(supplier._id) }).expect(200)).body.data;
    expect(supplied.products.map(row => row._id)).toEqual([String(products[0]._id)]);
    const branded = (await supertest(app).get('/api/v1/products').set(headers).query({ discovery: 'vendor', brand: 'Rice Brand', maxMoq: 2 }).expect(200)).body.data;
    expect(branded.products).toEqual([expect.objectContaining({ _id: String(products[0]._id), brand: 'Rice Brand' })]);
    await Inventory.updateOne({ productId: products[0]._id }, { $set: { reservedStock: 10 } });
    const unavailable = (await supertest(app).get('/api/v1/products').set(headers).query({ discovery: 'vendor', brand: 'Rice Brand', availability: 'purchasable' }).expect(200)).body.data;
    expect(unavailable.products).toEqual([]);
    await supertest(app).get('/api/v1/products').query({ discovery: 'vendor' }).expect(401);
  });
});
