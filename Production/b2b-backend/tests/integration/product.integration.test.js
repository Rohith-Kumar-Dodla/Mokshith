import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import supertest from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import Product from '../../src/modules/product/product.model.js';
import Category from '../../src/modules/category/category.model.js';
import User from '../../src/modules/user/user.model.js';
import {
  clearDatabase,
  generateTestProduct,
} from '../helpers/testUtils.js';
import {
  seedRoleSessions,
  seedActiveUser,
  seedCategory,
  resolveCategoryId,
} from '../helpers/integrationFixtures.js';
import { withAuth } from '../helpers/httpTestHelpers.js';
import { redisClient } from '../../src/config/redis.js';
import { ROLES } from '../../src/constants/roles.js';
import Inventory from '../../src/modules/inventory/inventory.model.js';
import SupplierProduct from '../../src/modules/supplier/supplierProduct.model.js';
import Cart from '../../src/modules/cart/cart.model.js';
import Wishlist from '../../src/modules/wishlist/wishlist.model.js';

const request = supertest(app);

/**
 * 🔥 PHASE 3: Product Module - Comprehensive Integration Tests
 * Tests product CRUD, validation, search, filtering, authorization
 */

describe('Product Module - Integration Tests', () => {
  let adminSession;
  let superAdminSession;
  let vendorSession;
  let customerSession;
  let testCategory;

  beforeEach(async () => {
    await clearDatabase();
    await redisClient.flushdb();

    testCategory = await seedCategory({ name: 'Test Category', slug: 'test-category' });
    const roles = await seedRoleSessions();
    adminSession = roles.admin;
    vendorSession = roles.vendor;
    customerSession = roles.customer;
    superAdminSession = await seedActiveUser({ role: 'SUPER_ADMIN', email: 'superadmin@test.com', mobile: '9876543299' });
  });

  afterEach(async () => {
    await redisClient.flushdb();
  });

  describe('POST /api/v1/products - Create Product', () => {
    it('should create a product with valid data (super admin)', async () => {
      const productData = {
        name: 'New Test Product',
        description: 'A great test product',
        price: 1500,
        stock: 50,
        categoryId: testCategory._id.toString(),
        moq: 5,
      };

      const response = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .send(productData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('_id');
      expect(response.body.data.name).toBe(productData.name);
      expect(response.body.data.price).toBe(productData.price);
      expect(response.body.data.stock).toBe(productData.stock);

      // Verify in database
      const savedProduct = await Product.findById(response.body.data._id);
      expect(savedProduct).toBeDefined();
      expect(savedProduct.name).toBe(productData.name);
    });

    it('should reject product creation with missing required fields', async () => {
      const invalidData = {
        description: 'Missing name and price',
      };

      const response = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/required|validation/i);
    });

    it('should reject product with invalid price (zero)', async () => {
      const invalidData = {
        name: 'Invalid Price Product',
        price: 0,
        categoryId: testCategory._id.toString(),
      };

      const response = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject product with negative price', async () => {
      const invalidData = {
        name: 'Negative Price Product',
        price: -100,
        categoryId: testCategory._id.toString(),
      };

      const response = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject product with negative stock', async () => {
      const invalidData = {
        name: 'Negative Stock Product',
        price: 1000,
        stock: -10,
        categoryId: testCategory._id.toString(),
      };

      const response = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject product with invalid category ID', async () => {
      const invalidData = {
        name: 'Invalid Category Product',
        price: 1000,
        categoryId: 'invalid-id',
      };

      const response = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject product creation by non-admin user', async () => {
      const productData = {
        name: 'Unauthorized Product',
        price: 1000,
        categoryId: testCategory._id.toString(),
      };

      const response = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${customerSession.accessToken}`)
        .send(productData)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('should set default values for optional fields', async () => {
      const productData = {
        name: 'Product with Defaults',
        price: 1000,
        categoryId: testCategory._id.toString(),
      };

      const response = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .send(productData)
        .expect(200);

      expect(response.body.data.stock).toBe(0); // Default stock
      expect(response.body.data.isActive).toBe(true); // Default active status
      expect(response.body.data.minOrderQty).toBe(1); // Default MOQ
    });
  });

  describe('GET /api/v1/products - Get Products', () => {
    beforeEach(async () => {
      // Create test products
      await Product.create([
        {
          name: 'Product 1',
          price: 100,
          stock: 10,
          categoryId: testCategory._id,
          isActive: true,
        },
        {
          name: 'Product 2',
          price: 200,
          stock: 20,
          categoryId: testCategory._id,
          isActive: true,
        },
        {
          name: 'Inactive Product',
          price: 300,
          stock: 30,
          categoryId: testCategory._id,
          isActive: false,
        },
      ]);
    });

    it('should fetch all products with pagination', async () => {
      const response = await request
        .get('/api/v1/products')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('products');
      expect(response.body.data).toHaveProperty('pagination');
      expect(Array.isArray(response.body.data.products)).toBe(true);
      expect(response.body.data.products.length).toBeGreaterThan(0);
    });

    it('should filter products by category', async () => {
      const response = await request
        .get(`/api/v1/products?categoryId=${testCategory._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.products.length).toBeGreaterThan(0);
      response.body.data.products.forEach(product => {
        expect(resolveCategoryId(product.categoryId)).toBe(testCategory._id.toString());
      });
    });

    it('should search products by name', async () => {
      const response = await request
        .get('/api/v1/products?search=Product 1')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.products.length).toBeGreaterThan(0);
      expect(response.body.data.products[0].name).toMatch(/Product 1/i);
    });

    it('should handle pagination with page and limit', async () => {
      const response = await request
        .get('/api/v1/products?page=1&limit=2')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.products.length).toBeLessThanOrEqual(2);
      expect(response.body.data.pagination?.page ?? 1).toBe(1);
      expect(response.body.data.pagination?.limit ?? 2).toBe(2);
    });

    it('should return empty array for non-existent category', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request
        .get(`/api/v1/products?categoryId=${fakeId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.products).toEqual([]);
    });
  });

  describe('GET /api/v1/products/:id - Get Product By ID', () => {
    let testProduct;

    beforeEach(async () => {
      testProduct = await Product.create({
        name: 'Single Product',
        price: 500,
        stock: 15,
        categoryId: testCategory._id,
      });
    });

    it('should fetch a product by valid ID', async () => {
      const response = await request
        .get(`/api/v1/products/${testProduct._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(testProduct._id.toString());
      expect(response.body.data.name).toBe(testProduct.name);
    });

    it('should return 404 for non-existent product', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request
        .get(`/api/v1/products/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/not found/i);
    });

    it('should return 400 for invalid ObjectId', async () => {
      const response = await request
        .get('/api/v1/products/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/v1/products/:id - Update Product', () => {
    let testProduct;

    beforeEach(async () => {
      testProduct = await Product.create({
        name: 'Original Product',
        price: 1000,
        stock: 50,
        categoryId: testCategory._id,
        vendorId: vendorSession.user._id,
      });
    });

    it('should update product with valid data (admin)', async () => {
      const updateData = {
        name: 'Updated Product',
        price: 1500,
      };

      const response = await request
        .put(`/api/v1/products/${testProduct._id}`)
        .set('Authorization', `Bearer ${adminSession.accessToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(updateData.name);
      expect(response.body.data.price).toBe(updateData.price);

      // Verify in database
      const updated = await Product.findById(testProduct._id);
      expect(updated.name).toBe(updateData.name);
      expect(updated.price).toBe(updateData.price);
    });

    it('should allow partial updates', async () => {
      const updateData = {
        price: 2000,
      };

      const response = await request
        .put(`/api/v1/products/${testProduct._id}`)
        .set('Authorization', `Bearer ${adminSession.accessToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.price).toBe(2000);
      expect(response.body.data.name).toBe(testProduct.name); // Unchanged
    });

    it('should reject update with invalid price', async () => {
      const updateData = {
        price: -100,
      };

      const response = await request
        .put(`/api/v1/products/${testProduct._id}`)
        .set('Authorization', `Bearer ${adminSession.accessToken}`)
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject update for non-existent product', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const updateData = {
        name: 'Updated Name',
      };

      const response = await request
        .put(`/api/v1/products/${fakeId}`)
        .set('Authorization', `Bearer ${adminSession.accessToken}`)
        .send(updateData)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should prevent unauthorized user from updating', async () => {
      const updateData = {
        name: 'Unauthorized Update',
      };

      const response = await request
        .put(`/api/v1/products/${testProduct._id}`)
        .set('Authorization', `Bearer ${customerSession.accessToken}`)
        .send(updateData)
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/v1/products/:id - Delete Product', () => {
    let testProduct;

    beforeEach(async () => {
      testProduct = await Product.create({
        name: 'To Be Deleted',
        price: 1000,
        stock: 50,
        categoryId: testCategory._id,
      });
    });

    it('should safely deactivate product by super admin', async () => {
      const response = await request
        .delete(`/api/v1/products/${testProduct._id}`)
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);

      const archived = await Product.findById(testProduct._id);
      expect(archived).not.toBeNull();
      expect(archived.isActive).toBe(false);
      expect(response.body.data.archived).toBe(true);
    });

    it('stores product GST and rejects invalid GST values', async () => {
      const payload = { name: 'Five Percent GST Product', price: 1000, gst: 5, categoryId: testCategory._id.toString() };
      const created = await request.post('/api/v1/products').set('Authorization', `Bearer ${superAdminSession.accessToken}`).send(payload).expect(200);
      expect(created.body.data.gst).toBe(5);
      await request.post('/api/v1/products').set('Authorization', `Bearer ${superAdminSession.accessToken}`).send({ ...payload, name: 'Invalid GST Product', gst: -1 }).expect(400);
      await request.post('/api/v1/products').set('Authorization', `Bearer ${superAdminSession.accessToken}`).send({ ...payload, name: 'Excess GST Product', gst: 101 }).expect(400);
    });

    it('preserves inventory, supplier mappings, cart and wishlist references', async () => {
      const warehouseId = new mongoose.Types.ObjectId();
      const supplierId = new mongoose.Types.ObjectId();
      await Inventory.create({ productId: testProduct._id, warehouseId, stock: 50 });
      await SupplierProduct.create({ productId: testProduct._id, supplierId, minimumOrderQuantity: 1, quantity: 50 });
      await Cart.create({ userId: customerSession.user._id, items: [{ productId: testProduct._id, quantity: 2 }] });
      await Wishlist.create({ userId: vendorSession.user._id, items: [{ productId: testProduct._id }] });

      await request
        .delete(`/api/v1/products/${testProduct._id}`)
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .expect(200);

      expect(await Product.exists({ _id: testProduct._id, isActive: false })).toBeTruthy();
      expect(await Inventory.exists({ productId: testProduct._id })).toBeTruthy();
      expect(await SupplierProduct.exists({ productId: testProduct._id })).toBeTruthy();
      expect(await Cart.exists({ 'items.productId': testProduct._id })).toBeTruthy();
      expect(await Wishlist.exists({ 'items.productId': testProduct._id })).toBeTruthy();
    });

    it('returns 403 for admin even when role values are forged', async () => {
      await request
        .delete(`/api/v1/products/${testProduct._id}?role=SUPER_ADMIN`)
        .set('Authorization', `Bearer ${adminSession.accessToken}`)
        .set('x-user-role', 'SUPER_ADMIN')
        .send({ role: 'SUPER_ADMIN' })
        .expect(403);
      expect((await Product.findById(testProduct._id)).isActive).toBe(true);
    });

    it.each([
      ROLES.VENDOR,
      ROLES.B2B_CUSTOMER,
      ROLES.B2C_CUSTOMER,
      ROLES.DELIVERY_PARTNER,
      ROLES.SUPPLIER,
    ])('returns 403 for %s', async (role) => {
      const session = await seedActiveUser({ role });
      await request
        .delete(`/api/v1/products/${testProduct._id}`)
        .set('Authorization', `Bearer ${session.accessToken}`)
        .expect(403);
      expect((await Product.findById(testProduct._id)).isActive).toBe(true);
    });

    it('returns 401 when unauthenticated', async () => {
      await request.delete(`/api/v1/products/${testProduct._id}`).expect(401);
      expect((await Product.findById(testProduct._id)).isActive).toBe(true);
    });

    it('returns 409 when an already deactivated product is deleted again', async () => {
      await Product.updateOne({ _id: testProduct._id }, { isActive: false });
      await request
        .delete(`/api/v1/products/${testProduct._id}`)
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .expect(409);
    });

    it('should reject deletion for non-existent product', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request
        .delete(`/api/v1/products/${fakeId}`)
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should prevent unauthorized user from deleting', async () => {
      const response = await request
        .delete(`/api/v1/products/${testProduct._id}`)
        .set('Authorization', `Bearer ${customerSession.accessToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);

      // Verify product still exists
      const stillExists = await Product.findById(testProduct._id);
      expect(stillExists).toBeDefined();
    });
  });

  describe('Product Validation Edge Cases', () => {
    it('should sanitize product name (trim whitespace)', async () => {
      const productData = {
        name: '   Whitespace Product   ',
        price: 1000,
        categoryId: testCategory._id.toString(),
      };

      const response = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .send(productData)
        .expect(200);

      expect(response.body.data.name).toBe('Whitespace Product');
    });

    it('should handle very long product descriptions', async () => {
      const longDescription = 'A'.repeat(5000);
      const productData = {
        name: 'Long Description Product',
        description: longDescription,
        price: 1000,
        categoryId: testCategory._id.toString(),
      };

      const response = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .send(productData)
        .expect(200);

      expect(response.body.data.description).toBe(longDescription);
    });

    it('should handle bulk pricing arrays', async () => {
      const productData = {
        name: 'Bulk Pricing Product',
        price: 1000,
        categoryId: testCategory._id.toString(),
        bulkPricing: [
          { minQuantity: 10, price: 900 },
          { minQuantity: 50, price: 800 },
          { minQuantity: 100, price: 700 },
        ],
      };

      const response = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .send(productData)
        .expect(200);

      expect(response.body.data.bulkPricing).toHaveLength(3);
      expect(response.body.data.bulkPricing[0].minQuantity).toBe(10);
    });

    it('should reject duplicate bulk pricing quantities', async () => {
      const productData = {
        name: 'Duplicate Bulk Product',
        price: 100,
        categoryId: testCategory._id.toString(),
        bulkPricing: [
          { minQuantity: 5, price: 90 },
          { minQuantity: 5, price: 80 },
        ],
      };

      const response = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .send(productData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/duplicate/i);
    });

    it('should reject bulk tier price equal to base price', async () => {
      const productData = {
        name: 'Invalid Bulk Product',
        price: 100,
        categoryId: testCategory._id.toString(),
        bulkPricing: [{ minQuantity: 5, price: 100 }],
      };

      const response = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .send(productData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should allow creating product without bulk pricing', async () => {
      const productData = {
        name: 'No Bulk Product',
        price: 100,
        categoryId: testCategory._id.toString(),
      };

      const response = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .send(productData)
        .expect(200);

      expect(response.body.data.bulkPricing ?? []).toEqual([]);
    });

    it('should allow clearing bulk pricing on update', async () => {
      const created = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .send({
          name: 'Clear Bulk Product',
          price: 100,
          categoryId: testCategory._id.toString(),
          bulkPricing: [{ minQuantity: 5, price: 90 }],
        })
        .expect(200);

      const response = await request
        .put(`/api/v1/products/${created.body.data._id}`)
        .set('Authorization', `Bearer ${adminSession.accessToken}`)
        .send({ bulkPricing: [] })
        .expect(200);

      expect(response.body.data.bulkPricing).toEqual([]);
    });

    it('should handle product variants', async () => {
      const productData = {
        name: 'Variant Product',
        price: 1000,
        categoryId: testCategory._id.toString(),
        variants: [
          { name: 'Size', value: 'Small', additionalPrice: 0, stock: 10 },
          { name: 'Size', value: 'Large', additionalPrice: 100, stock: 5 },
        ],
      };

      const response = await request
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${superAdminSession.accessToken}`)
        .send(productData)
        .expect(200);

      expect(response.body.data.variants).toHaveLength(2);
    });
  });

  describe('Product Stock Management', () => {
    let testProduct;

    beforeEach(async () => {
      testProduct = await Product.create({
        name: 'Stock Test Product',
        price: 1000,
        stock: 100,
        categoryId: testCategory._id,
      });
    });

    it('should update stock via dedicated endpoint', async () => {
      const response = await request
        .patch(`/api/v1/products/${testProduct._id}/stock`)
        .set('Authorization', `Bearer ${adminSession.accessToken}`)
        .send({ stock: 150 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.stock).toBe(150);
    });

    it('should reject negative stock updates', async () => {
      const response = await request
        .patch(`/api/v1/products/${testProduct._id}/stock`)
        .set('Authorization', `Bearer ${adminSession.accessToken}`)
        .send({ stock: -10 })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('Product Status Management', () => {
    let testProduct;

    beforeEach(async () => {
      testProduct = await Product.create({
        name: 'Status Test Product',
        price: 1000,
        stock: 100,
        categoryId: testCategory._id,
        isActive: true,
      });
    });

    it('requires Super Admin to deactivate through the product status endpoint', async () => {
      const path = `/api/v1/products/${testProduct._id}/status`;
      await withAuth(request.patch(path), adminSession).send({ isActive: false }).expect(403);
      const response = await withAuth(request.patch(path), superAdminSession).send({ isActive: false }).expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.isActive).toBe(false);
    });
  });
});
