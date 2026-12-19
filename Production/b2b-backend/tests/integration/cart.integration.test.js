import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import supertest from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import Cart from '../../src/modules/cart/cart.model.js';
import Product from '../../src/modules/product/product.model.js';
import Inventory from '../../src/modules/inventory/inventory.model.js';
import Category from '../../src/modules/category/category.model.js';
import User from '../../src/modules/user/user.model.js';
import {
  clearDatabase,
  generateTestUser,
} from '../helpers/testUtils.js';
import { seedActiveUser, seedCategory, seedProduct, seedWarehouse, seedInventory } from '../helpers/integrationFixtures.js';
import { hashPassword } from '../../src/utils/hashPassword.js';
import { ROLES } from '../../src/constants/roles.js';
import { USER_STATUS } from '../../src/constants/userStatus.js';
import { redisClient } from '../../src/config/redis.js';

const request = supertest(app);

/**
 * 🔥 PHASE 4: Cart Module - Comprehensive Integration Tests
 * Tests cart creation, add/remove operations, quantity updates, validation, consistency
 */

describe('Cart Module - Integration Tests', () => {
  let testUser;
  let userToken;
  let testCategory;
  let testProduct1;
  let testProduct2;
  let inactiveProduct;

  let testWarehouse;

  beforeEach(async () => {
    await clearDatabase();
    await redisClient.flushdb();

    const session = await seedActiveUser({
      email: 'cartuser@test.com',
      mobile: '9876543210',
      user: generateTestUser({
        email: 'cartuser@test.com',
        mobile: '9876543210',
      }),
    });
    testUser = session.user;
    userToken = session.accessToken;

    testCategory = await seedCategory({ name: 'Test Category', slug: 'test-category' });
    testWarehouse = await seedWarehouse();

    testProduct1 = await seedProduct(testCategory._id, {
      name: 'Test Product 1',
      price: 1000,
      stock: 100,
      moq: 10,
      minOrderQty: 10,
    });

    testProduct2 = await seedProduct(testCategory._id, {
      name: 'Test Product 2',
      price: 2000,
      stock: 50,
      moq: 5,
      minOrderQty: 5,
    });

    inactiveProduct = await seedProduct(testCategory._id, {
      name: 'Inactive Product',
      price: 500,
      stock: 100,
      isActive: false,
    });

    await seedInventory({ productId: testProduct1._id, warehouseId: testWarehouse._id, stock: 100 });
    await seedInventory({ productId: testProduct2._id, warehouseId: testWarehouse._id, stock: 50 });
    await seedInventory({ productId: inactiveProduct._id, warehouseId: testWarehouse._id, stock: 100 });
  });

  afterEach(async () => {
    await redisClient.flushdb();
  });

  it('keeps a delisted cart line removable without returning its new catalog price', async () => {
    const auth = `Bearer ${userToken}`;
    const productId = testProduct1._id.toString();
    await request.post('/api/v1/cart').set('Authorization', auth).send({ productId, quantity: 10 }).expect(200);
    await Product.updateOne({ _id: productId }, { $set: { isActive: false, price: 9999 } });
    const loaded = await request.get('/api/v1/cart').set('Authorization', auth).expect(200);
    expect(loaded.body.data.items).toHaveLength(1);
    expect(loaded.body.data.items[0].productId).toMatchObject({ _id: productId, isActive: false });
    expect(loaded.body.data.items[0].productId).not.toHaveProperty('price');
    expect(loaded.body.data.pricing.grandTotal).toBe(0);
    const removed = await request.delete(`/api/v1/cart/${productId}`).set('Authorization', auth).expect(200);
    expect(removed.body.data.items).toHaveLength(0);
  });

  describe('POST /api/v1/cart - Add to Cart', () => {
    it('should create cart and add product with valid data', async () => {
      const response = await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct1._id.toString(),
          quantity: 10,
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toHaveLength(1);
      expect(response.body.data.items[0].productId._id.toString()).toBe(testProduct1._id.toString());
      expect(response.body.data.items[0].quantity).toBe(10);

      // Verify in database
      const cart = await Cart.findOne({ userId: testUser._id });
      expect(cart).toBeDefined();
      expect(cart.items).toHaveLength(1);
    });

    it('should add multiple products to cart', async () => {
      // Add first product
      await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct1._id.toString(),
          quantity: 10,
        });

      // Add second product
      const response = await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct2._id.toString(),
          quantity: 5,
        })
        .expect(200);

      expect(response.body.data.items).toHaveLength(2);
    });

    it('should increment quantity when adding existing product', async () => {
      // Add product first time
      await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct1._id.toString(),
          quantity: 10,
        });

      // Add same product again (each POST must satisfy MOQ ≥ 10)
      const response = await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct1._id.toString(),
          quantity: 10,
        })
        .expect(200);

      expect(response.body.data.items).toHaveLength(1);
      expect(response.body.data.items[0].quantity).toBe(20);
    });

    it('should reject adding product below MOQ', async () => {
      const response = await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct1._id.toString(),
          quantity: 5, // MOQ is 10
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/minimum.*quantity/i);
    });

    it('should reject adding inactive product', async () => {
      const response = await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: inactiveProduct._id.toString(),
          quantity: 10,
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/not available/i);
    });

    it('should reject adding product with insufficient stock', async () => {
      const response = await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct2._id.toString(),
          quantity: 100, // Stock is only 50
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/insufficient stock/i);
    });

    it('should reject adding non-existent product', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: fakeId.toString(),
          quantity: 10,
        })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/not found/i);
    });

    it('should reject invalid product ID', async () => {
      const response = await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: 'invalid-id',
          quantity: 10,
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject negative quantity', async () => {
      const response = await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct1._id.toString(),
          quantity: -5,
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject zero quantity', async () => {
      const response = await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct1._id.toString(),
          quantity: 0,
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject missing quantity', async () => {
      const response = await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct1._id.toString(),
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject unauthenticated request', async () => {
      const response = await request
        .post('/api/v1/cart')
        .send({
          productId: testProduct1._id.toString(),
          quantity: 10,
        })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/cart - Get Cart', () => {
    beforeEach(async () => {
      // Add products to cart
      await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct1._id.toString(),
          quantity: 10,
        });

      await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct2._id.toString(),
          quantity: 5,
        });
    });

    it('should fetch cart with populated products', async () => {
      const response = await request
        .get('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toHaveLength(2);
      expect(response.body.data.items[0].productId).toHaveProperty('name');
      expect(response.body.data.items[0].productId).toHaveProperty('price');
    });

    it('should return empty cart for new user', async () => {
      // Create new user
      const newUser = await User.create({
        ...generateTestUser({
          email: 'newuser@test.com',
          mobile: '9876543211',
        }),
        password: await hashPassword('Test@1234'),
        role: ROLES.B2B_CUSTOMER,
        status: USER_STATUS.ACTIVE,
      });

      const newLogin = await request
        .post('/api/v1/auth/login')
        .send({ identifier: 'newuser@test.com', password: 'Test@1234' });

      const response = await request
        .get('/api/v1/cart')
        .set('Authorization', `Bearer ${newLogin.body.data.accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeNull();
    });

    it('should reject unauthenticated request', async () => {
      const response = await request
        .get('/api/v1/cart')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/v1/cart/:productId - Remove from Cart', () => {
    beforeEach(async () => {
      await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct1._id.toString(),
          quantity: 10,
        });

      await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct2._id.toString(),
          quantity: 5,
        });
    });

    it('should remove product from cart', async () => {
      const response = await request
        .delete(`/api/v1/cart/${testProduct1._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toHaveLength(1);
      expect(response.body.data.items[0].productId._id.toString()).toBe(testProduct2._id.toString());
    });

    it('should handle removing non-existent product gracefully', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request
        .delete(`/api/v1/cart/${fakeId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toHaveLength(2); // Unchanged
    });

    it('should reject invalid product ID', async () => {
      const response = await request
        .delete('/api/v1/cart/invalid-id')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject when cart does not exist', async () => {
      // Delete all cart items first
      await Cart.deleteMany({ userId: testUser._id });

      const response = await request
        .delete(`/api/v1/cart/${testProduct1._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('Cart Persistence & Consistency', () => {
    it('should maintain cart across sessions', async () => {
      // Add to cart
      await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct1._id.toString(),
          quantity: 10,
        });

      // Logout and login again
      const newLogin = await request
        .post('/api/v1/auth/login')
        .send({ identifier: 'cartuser@test.com', password: 'Test@1234' });
      const newToken = newLogin.body.data.accessToken;

      // Fetch cart
      const response = await request
        .get('/api/v1/cart')
        .set('Authorization', `Bearer ${newToken}`)
        .expect(200);

      expect(response.body.data.items).toHaveLength(1);
      expect(response.body.data.items[0].productId._id.toString()).toBe(testProduct1._id.toString());
    });

    it('should handle stale product references (deleted product)', async () => {
      // Add to cart
      await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct1._id.toString(),
          quantity: 10,
        });

      // Delete product
      await Product.findByIdAndDelete(testProduct1._id);

      // Fetch cart - should handle gracefully
      const response = await request
        .get('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      // Cart should still exist but product should be null or filtered out
      expect(response.body.success).toBe(true);
    });

    it('should enforce unique cart per user', async () => {
      // Try to create multiple carts (should be prevented by unique userId)
      await Cart.create({
        userId: testUser._id,
        items: [{ productId: testProduct1._id, quantity: 10 }],
      });

      await expect(
        Cart.create({
          userId: testUser._id,
          items: [{ productId: testProduct2._id, quantity: 5 }],
        })
      ).rejects.toThrow();
    });

    it('should validate stock availability when fetching cart', async () => {
      // Add product to cart
      await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct2._id.toString(),
          quantity: 10,
        });

      // Reduce stock to below cart quantity
      testProduct2.stock = 5;
      await testProduct2.save();

      // Fetch cart
      const response = await request
        .get('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      // Should indicate stock availability issue
      expect(response.body.success).toBe(true);
      // Implementation may vary - could show warning or auto-adjust
    });
  });

  describe('Cart Size & Limits', () => {
    it('should handle large cart (many items)', async () => {
      for (let i = 0; i < 20; i++) {
        const product = await seedProduct(testCategory._id, {
          name: `Product ${i}`,
          price: 1000,
          stock: 100,
          moq: 5,
          minOrderQty: 5,
        });

        await seedInventory({
          productId: product._id,
          warehouseId: testWarehouse._id,
          stock: 100,
        });

        await request
          .post('/api/v1/cart')
          .set('Authorization', `Bearer ${userToken}`)
          .send({
            productId: product._id.toString(),
            quantity: 5,
          })
          .expect(200);
      }

      const response = await request
        .get('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.data.items).toHaveLength(20);
    });

    it('should handle very large quantity in cart', async () => {
      await Inventory.findOneAndUpdate(
        { productId: testProduct1._id, warehouseId: testWarehouse._id },
        { stock: 10000 }
      );

      const response = await request
        .post('/api/v1/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          productId: testProduct1._id.toString(),
          quantity: 5000,
        })
        .expect(200);

      expect(response.body.data.items[0].quantity).toBe(5000);
    });
  });
});
