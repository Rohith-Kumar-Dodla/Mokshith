import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import supertest from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import Category from '../../src/modules/category/category.model.js';
import Product from '../../src/modules/product/product.model.js';
import User from '../../src/modules/user/user.model.js';
import {
  clearDatabase,
  generateTestUser,
} from '../helpers/testUtils.js';
import { hashPassword } from '../../src/utils/hashPassword.js';
import { ROLES } from '../../src/constants/roles.js';
import { USER_STATUS } from '../../src/constants/userStatus.js';
import { redisClient } from '../../src/config/redis.js';

const request = supertest(app);

/**
 * 🔥 PHASE 3: Category Module - Comprehensive Integration Tests
 * Tests category CRUD, hierarchy, validation, and orphan handling
 */

describe('Category Module - Integration Tests', () => {
  let adminUser;
  let customerUser;
  let adminToken;
  let superAdminToken;
  let customerToken;

  it('pages active public root categories without exposing procurement-only or child rows', async () => {
    const parent = await Category.create({ name: 'Public root category', slug: 'public-root-category', isActive: true });
    await Category.insertMany([
      { name: 'Public child category', slug: 'public-child-category', parentId: parent._id, isActive: true },
      { name: 'Private procurement category', slug: 'private-procurement-category', procurementOnly: true, isActive: true },
      { name: 'Inactive root category', slug: 'inactive-root-category', isActive: false },
    ]);
    const response = await request.get('/api/v1/categories?page=1&rootsOnly=true&status=active&search=category').expect(200);
    expect(response.body.data.categories.map(row => row._id)).toEqual([String(parent._id)]);
    expect(response.body.data.pagination).toMatchObject({ currentPage: 1, itemsPerPage: 10, totalItems: 1 });
  });

  beforeEach(async () => {
    await clearDatabase();
    await redisClient.flushdb();

    // Create admin user
    const hashedPassword = await hashPassword('Admin@1234');
    adminUser = await User.create({
      ...generateTestUser({
        email: 'admin@test.com',
        mobile: '9876543210',
      }),
      password: hashedPassword,
      role: ROLES.ADMIN,
      status: USER_STATUS.ACTIVE,
    });

    // Create customer user
    customerUser = await User.create({
      ...generateTestUser({
        email: 'customer@test.com',
        mobile: '9876543211',
      }),
      password: hashedPassword,
      role: ROLES.B2B_CUSTOMER,
      status: USER_STATUS.ACTIVE,
    });

    await User.create({
      ...generateTestUser({ email: 'superadmin@test.com', mobile: '9876543219' }),
      password: hashedPassword,
      role: ROLES.SUPER_ADMIN,
      status: USER_STATUS.ACTIVE,
    });

    // Login users and capture CSRF tokens
    const adminLogin = await request
      .post('/api/v1/auth/login')
      .send({ identifier: 'admin@test.com', password: 'Admin@1234' });
    adminToken = adminLogin.body.data.accessToken;
    const adminCsrf = adminLogin.body.data.csrfToken;

    const customerLogin = await request
      .post('/api/v1/auth/login')
      .send({ identifier: 'customer@test.com', password: 'Admin@1234' });
    customerToken = customerLogin.body.data.accessToken;
    const customerCsrf = customerLogin.body.data.csrfToken;
    const superAdminLogin = await request.post('/api/v1/auth/login').send({ identifier: 'superadmin@test.com', password: 'Admin@1234' });
    superAdminToken = { token: superAdminLogin.body.data.accessToken, csrf: superAdminLogin.body.data.csrfToken };

    // Attach csrf helpers to tokens for convenience in tests
    adminToken = { token: adminToken, csrf: adminCsrf };
    customerToken = { token: customerToken, csrf: customerCsrf };
  });

  afterEach(async () => {
    await redisClient.flushdb();
  });

  describe('POST /api/v1/categories - Create Category', () => {
    it('should create a category with valid data (super admin)', async () => {
      const categoryData = {
        name: 'Electronics',
      };

      const response = await request
        .post('/api/v1/categories')
        .set('Authorization', `Bearer ${superAdminToken.token}`)
        .set('x-csrf-token', superAdminToken.csrf)
        .set('Cookie', `csrf-token=${superAdminToken.csrf}`)
        .send(categoryData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('_id');
      expect(response.body.data.name).toBe(categoryData.name);
      expect(response.body.data.isActive).toBe(true);

      // Verify in database
      const saved = await Category.findById(response.body.data._id);
      expect(saved).toBeDefined();
      expect(saved.name).toBe(categoryData.name);
    });

    it('should create nested category with valid parent', async () => {
      // Create parent category
      const parent = await Category.create({
        name: 'Electronics',
        slug: 'electronics',
      });

      const subcategoryData = {
        name: 'Laptops',
        parentId: parent._id.toString(),
      };

      const response = await request
        .post('/api/v1/categories')
        .set('Authorization', `Bearer ${superAdminToken.token}`)
        .set('x-csrf-token', superAdminToken.csrf)
        .set('Cookie', `csrf-token=${superAdminToken.csrf}`)
        .send(subcategoryData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(subcategoryData.name);
      expect(response.body.data.parentId).toBe(parent._id.toString());
    });

    it('should reject category creation with missing name', async () => {
      const invalidData = {};

      const response = await request
        .post('/api/v1/categories')
        .set('Authorization', `Bearer ${superAdminToken.token}`)
        .set('x-csrf-token', superAdminToken.csrf)
        .set('Cookie', `csrf-token=${superAdminToken.csrf}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/required|validation/i);
    });

    it('should reject duplicate category name at same level', async () => {
      // Create first category
      await Category.create({
        name: 'Electronics',
        slug: 'electronics',
        parentId: null,
      });

      // Try to create duplicate
      const duplicateData = {
        name: 'Electronics',
      };

      const response = await request
        .post('/api/v1/categories')
        .set('Authorization', `Bearer ${superAdminToken.token}`)
        .set('x-csrf-token', superAdminToken.csrf)
        .set('Cookie', `csrf-token=${superAdminToken.csrf}`)
        .send(duplicateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/duplicate|exists/i);
    });

    it('should create category with non-existent parentId (production does not validate parent existence)', async () => {
      const invalidData = {
        name: 'Subcategory Without Parent',
        parentId: new mongoose.Types.ObjectId().toString(),
      };

      const response = await request
        .post('/api/v1/categories')
        .set('Authorization', `Bearer ${superAdminToken.token}`)
        .set('x-csrf-token', superAdminToken.csrf)
        .set('Cookie', `csrf-token=${superAdminToken.csrf}`)
        .send(invalidData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.parentId).toBe(invalidData.parentId);
    });

    it('should reject category creation by non-admin', async () => {
      const categoryData = {
        name: 'Unauthorized Category',
      };

      const response = await request
        .post('/api/v1/categories')
        .set('Authorization', `Bearer ${customerToken.token}`)
        .set('x-csrf-token', customerToken.csrf)
        .set('Cookie', `csrf-token=${customerToken.csrf}`)
        .send(categoryData)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('should trim whitespace from category name', async () => {
      const categoryData = {
        name: '  Trimmed Category  ',
      };

      const response = await request
        .post('/api/v1/categories')
        .set('Authorization', `Bearer ${superAdminToken.token}`)
        .set('x-csrf-token', superAdminToken.csrf)
        .set('Cookie', `csrf-token=${superAdminToken.csrf}`)
        .send(categoryData)
        .expect(200);

      expect(response.body.data.name).toBe('Trimmed Category');
    });
  });

  describe('GET /api/v1/categories - Get Categories', () => {
    beforeEach(async () => {
      // Create test categories
      await Category.create([
        { name: 'Electronics', slug: 'electronics', isActive: true },
        { name: 'Clothing', slug: 'clothing', isActive: true },
        { name: 'Inactive Category', slug: 'inactive', isActive: false },
      ]);
    });

    it('should fetch all categories', async () => {
      const response = await request
        .get('/api/v1/categories')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('should include inactive categories in results', async () => {
      const response = await request
        .get('/api/v1/categories')
        .expect(200);

      const categories = response.body.data;
      const inactiveCategory = categories.find(c => c.name === 'Inactive Category');
      expect(inactiveCategory).toBeDefined();
    });
  });

  describe('GET /api/v1/categories/:id - Get Category By ID', () => {
    let testCategory;

    beforeEach(async () => {
      testCategory = await Category.create({
        name: 'Single Category',
        slug: 'single-category',
      });
    });

    it('should fetch category by valid ID', async () => {
      const response = await request
        .get(`/api/v1/categories/${testCategory._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(testCategory._id.toString());
      expect(response.body.data.name).toBe(testCategory.name);
    });

    it('should return 404 for non-existent category', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request
        .get(`/api/v1/categories/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/not found/i);
    });

    it('should return 400 for invalid ObjectId', async () => {
      const response = await request
        .get('/api/v1/categories/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/v1/categories/:id - Update Category', () => {
    let testCategory;

    beforeEach(async () => {
      testCategory = await Category.create({
        name: 'Original Category',
        slug: 'original-category',
      });
    });

    it('should update category with valid data (admin)', async () => {
      const updateData = {
        name: 'Updated Category',
      };

      const response = await request
        .put(`/api/v1/categories/${testCategory._id}`)
        .set('Authorization', `Bearer ${superAdminToken.token}`)
        .set('x-csrf-token', superAdminToken.csrf)
        .set('Cookie', `csrf-token=${superAdminToken.csrf}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(updateData.name);

      // Verify in database
      const updated = await Category.findById(testCategory._id);
      expect(updated.name).toBe(updateData.name);
    });

    it('should allow partial updates', async () => {
      const updateData = {
        isActive: false,
      };

      const response = await request
        .put(`/api/v1/categories/${testCategory._id}`)
        .set('Authorization', `Bearer ${superAdminToken.token}`)
        .set('x-csrf-token', superAdminToken.csrf)
        .set('Cookie', `csrf-token=${superAdminToken.csrf}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.isActive).toBe(false);
      expect(response.body.data.name).toBe(testCategory.name); // Unchanged
    });

    it('should reject update for non-existent category', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const updateData = {
        name: 'Updated Name',
      };

      const response = await request
        .put(`/api/v1/categories/${fakeId}`)
        .set('Authorization', `Bearer ${superAdminToken.token}`)
        .set('x-csrf-token', superAdminToken.csrf)
        .set('Cookie', `csrf-token=${superAdminToken.csrf}`)
        .send(updateData)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should prevent unauthorized update', async () => {
      const updateData = {
        name: 'Unauthorized Update',
      };

      const response = await request
        .put(`/api/v1/categories/${testCategory._id}`)
        .set('Authorization', `Bearer ${customerToken.token}`)
        .set('x-csrf-token', customerToken.csrf)
        .set('Cookie', `csrf-token=${customerToken.csrf}`)
        .send(updateData)
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/v1/categories/:id - Delete Category', () => {
    let testCategory;

    beforeEach(async () => {
      testCategory = await Category.create({
        name: 'To Be Deleted',
        slug: 'to-be-deleted',
      });
    });

    it('should delete an unreferenced category by super admin', async () => {
      const response = await request
        .delete(`/api/v1/categories/${testCategory._id}`)
        .set('Authorization', `Bearer ${superAdminToken.token}`)
        .set('x-csrf-token', superAdminToken.csrf)
        .set('Cookie', `csrf-token=${superAdminToken.csrf}`)
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify deletion
      const deleted = await Category.findById(testCategory._id);
      expect(deleted).toBeNull();
    });

    it('should preserve a category when products are linked', async () => {
      await Product.create({
        name: 'Linked Product',
        price: 1000,
        categoryId: testCategory._id,
      });

      const response = await request
        .delete(`/api/v1/categories/${testCategory._id}`)
        .set('Authorization', `Bearer ${superAdminToken.token}`)
        .set('x-csrf-token', superAdminToken.csrf)
        .set('Cookie', `csrf-token=${superAdminToken.csrf}`)
        .expect(409);

      expect(response.body.success).toBe(false);

      const deleted = await Category.findById(testCategory._id);
      expect(deleted).not.toBeNull();
    });

    it('should reject deletion for non-existent category', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request
        .delete(`/api/v1/categories/${fakeId}`)
        .set('Authorization', `Bearer ${superAdminToken.token}`)
        .set('x-csrf-token', superAdminToken.csrf)
        .set('Cookie', `csrf-token=${superAdminToken.csrf}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should prevent unauthorized deletion', async () => {
      const response = await request
        .delete(`/api/v1/categories/${testCategory._id}`)
        .set('Authorization', `Bearer ${customerToken.token}`)
        .set('x-csrf-token', customerToken.csrf)
        .set('Cookie', `csrf-token=${customerToken.csrf}`)
        .expect(403);

      expect(response.body.success).toBe(false);

      // Verify category still exists
      const stillExists = await Category.findById(testCategory._id);
      expect(stillExists).toBeDefined();
    });

    it('should enforce read-only category access for admin', async () => {
      await request
        .delete(`/api/v1/categories/${testCategory._id}`)
        .set('Authorization', `Bearer ${adminToken.token}`)
        .set('x-csrf-token', adminToken.csrf)
        .set('Cookie', `csrf-token=${adminToken.csrf}`)
        .send({ role: ROLES.SUPER_ADMIN })
        .expect(403);

      await request
        .put(`/api/v1/categories/${testCategory._id}`)
        .set('Authorization', `Bearer ${adminToken.token}`)
        .set('x-csrf-token', adminToken.csrf)
        .set('Cookie', `csrf-token=${adminToken.csrf}`)
        .send({ name: 'Still Editable' })
        .expect(403);
    });
  });

  describe('Category Hierarchy Tests', () => {
    let parentCategory;
    let childCategory;
    let grandchildCategory;

    beforeEach(async () => {
      // Create category hierarchy
      parentCategory = await Category.create({
        name: 'Electronics',
        slug: 'electronics',
        parentId: null,
      });

      childCategory = await Category.create({
        name: 'Computers',
        slug: 'computers',
        parentId: parentCategory._id,
      });

      grandchildCategory = await Category.create({
        name: 'Laptops',
        slug: 'laptops',
        parentId: childCategory._id,
      });
    });

    it('should expose child categories in flat GET /categories list', async () => {
      const response = await request
        .get('/api/v1/categories')
        .expect(200);

      expect(response.body.success).toBe(true);
      const children = response.body.data.filter(
        (cat) => String(cat.parentId?._id ?? cat.parentId) === parentCategory._id.toString()
      );
      expect(children.some((c) => c._id.toString() === childCategory._id.toString())).toBe(true);
    });

    it('should preserve a category that has child categories', async () => {
      await request
        .delete(`/api/v1/categories/${childCategory._id}`)
        .set('Authorization', `Bearer ${superAdminToken.token}`)
        .set('x-csrf-token', superAdminToken.csrf)
        .set('Cookie', `csrf-token=${superAdminToken.csrf}`)
        .expect(409);

      expect(await Category.findById(childCategory._id)).not.toBeNull();
      const grandchild = await Category.findById(grandchildCategory._id);
      expect(grandchild).toBeDefined();
      expect(String(grandchild.parentId)).toBe(childCategory._id.toString());
    });
  });

  describe('Category Slug Generation', () => {
    it('should auto-generate slug from name', async () => {
      const categoryData = {
        name: 'Home & Garden',
      };

      const response = await request
        .post('/api/v1/categories')
        .set('Authorization', `Bearer ${superAdminToken.token}`)
        .set('x-csrf-token', superAdminToken.csrf)
        .set('Cookie', `csrf-token=${superAdminToken.csrf}`)
        .send(categoryData)
        .expect(200);

      expect(response.body.data.slug).toBeDefined();
      expect(response.body.data.slug).toMatch(/home.*garden/i);
    });
  });
});
