import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import supertest from 'supertest';
import app from '../../src/app.js';
import User from '../../src/modules/user/user.model.js';
import UserSettings from '../../src/modules/userSettings/userSettings.model.js';
import {
  clearDatabase,
  generateTestUser,
} from '../helpers/testUtils.js';
import { hashPassword } from '../../src/utils/hashPassword.js';
import { ROLES } from '../../src/constants/roles.js';
import { USER_STATUS } from '../../src/constants/userStatus.js';
import { redisClient } from '../../src/config/redis.js';
import { seedSuperAdminUser, seedCategory, seedProduct } from '../helpers/integrationFixtures.js';
import { sessionHeaders } from '../helpers/httpTestHelpers.js';
import Product from '../../src/modules/product/product.model.js';
import Settings from '../../src/modules/settings/settings.model.js';

const request = supertest(app);

describe('Settings API - Integration Tests', () => {
  let accessToken;
  let csrfToken;
  let userId;

  beforeEach(async () => {
    await clearDatabase();
    await redisClient.flushdb();

    const hashedPassword = await hashPassword('Admin@1234');
    const user = await User.create({
      ...generateTestUser({
        email: 'vendor-settings@test.com',
        mobile: '9876500001',
      }),
      password: hashedPassword,
      role: ROLES.B2B_CUSTOMER,
      status: USER_STATUS.ACTIVE,
    });
    userId = user._id.toString();

    const login = await request
      .post('/api/v1/auth/login')
      .send({ identifier: 'vendor-settings@test.com', password: 'Admin@1234' });

    accessToken = login.body.data.accessToken;
    csrfToken = login.body.data.csrfToken;
  });

  afterEach(async () => {
    await redisClient.flushdb();
  });

  describe('Homepage merchandising', () => {
    it('restricts writes and exposes only eligible public brand associations', async () => {
      const admin = await seedSuperAdminUser({ mobile: '9876500998' });
      const category = await seedCategory({ name: 'Homepage category' });
      const product = await seedProduct(category._id, { name: 'Homepage product' });
      const productId = String(product._id);
      const payload = { key: 'homepageMerchandising', value: {
        categoryIds: [String(category._id)], productIds: [productId],
        brands: [{ name: 'Fixture brand', slug: 'fixture-brand', logo: '/uploads/fixture.webp', productIds: [productId] }],
      } };
      await request.post('/api/v1/settings/platform').send(payload).expect(401);
      await request.post('/api/v1/settings/platform').set('Authorization', `Bearer ${accessToken}`)
        .set('x-csrf-token', csrfToken).set('Cookie', `csrf-token=${csrfToken}`).send(payload).expect(403);
      await request.post('/api/v1/settings/platform').set(sessionHeaders(admin)).send(payload).expect(200);
      const response = await request.get('/api/v1/settings/public/homepage').expect(200);
      expect(response.body.data.brands).toEqual([{ name: 'Fixture brand', slug: 'fixture-brand', logo: '/uploads/fixture.webp' }]);
      expect(response.body.data.featuredProducts[0]).toMatchObject({ _id: productId, brand: 'Fixture brand' });
      expect(response.body.data.featuredProducts[0]).not.toHaveProperty('vendorId');
      const collection = await request.get('/api/v1/products?collection=fixture-brand').expect(200);
      expect(collection.body.data.products.map(row => row._id)).toEqual([productId]);
      await Product.updateOne({ _id: product._id }, { isActive: false });
      const inactive = await request.get('/api/v1/settings/public/homepage').expect(200);
      expect(inactive.body.data.featuredProducts).toEqual([]);
      expect(inactive.body.data.brands).toEqual(response.body.data.brands);
    });

    it('persists brand changes, protects associations and refreshes public brands without product dependencies', async () => {
      const admin = sessionHeaders(await seedSuperAdminUser({ mobile: '9876500998' }));
      const category = await seedCategory({ name: 'Brand products' });
      const product = await seedProduct(category._id, { name: 'Associated product', packSize: 'Case of 6' });
      const id = String(product._id);
      const endpoint = '/api/v1/settings/platform/brands';
      const homepage = '/api/v1/settings/public/homepage';
      const brand = { name: 'Café Wholesale', logo: '/uploads/logo.webp', description: 'Brand description', active: true };

      await request.get(endpoint).expect(401);
      const buyer = { Authorization: `Bearer ${accessToken}`, 'x-csrf-token': csrfToken, Cookie: `csrf-token=${csrfToken}` };
      await request.post(endpoint).set(buyer).send(brand).expect(403);
      await request.put(endpoint + '/cafe-wholesale').set(buyer).send(brand).expect(403);
      await request.delete(endpoint + '/cafe-wholesale').set(buyer).expect(403);
      await request.post(endpoint).set(admin).send({ ...brand, logo: '' }).expect(400);
      await request.post(endpoint).set(admin).send({ ...brand, logo: '/uploads/payment-proofs/logo.webp' }).expect(400);
      await request.post(endpoint).set(admin).send({ ...brand, productIds: ['507f1f77bcf86cd799439013'] }).expect(400);
      const created = await request.post(endpoint).set(admin).send(brand).expect(201);
      const slug = created.body.data[0].slug;
      const target = endpoint + '/' + slug;
      expect(slug).toBe('cafe-wholesale');
      expect(await Settings.findOne({ key: 'homepageMerchandising' }).lean()).toMatchObject({
        value: { brands: [{ ...brand, slug, productIds: [] }] },
      });
      const publicBrand = { name: brand.name, logo: brand.logo, slug };
      expect((await request.get(homepage).expect(200).expect('Cache-Control', 'no-store')).body.data.brands).toEqual([publicBrand]);
      await request.post(endpoint).set(admin).send({ ...brand, name: ' café WHOLESALE  ' }).expect(409);

      const updated = { ...brand, name: 'Café Foods', logo: '/uploads/updated.png', productIds: [id] };
      await request.put(target).set(admin).send(updated).expect(200);
      const newerProduct = await seedProduct(category._id, { name: 'Unbranded product' });
      await request.post(endpoint).set(admin).send({ name: 'Other brand', logo: '/uploads/other.png', productIds: [id] }).expect(400);
      await request.post('/api/v1/settings/platform').set(admin).send({
        key: 'homepageMerchandising', preserveBrands: true, value: { productIds: [id], brands: [] },
      }).expect(200);
      const discovery = await request.get('/api/v1/products?discovery=homepage&limit=12').expect(200);
      expect(discovery.body.data.products.map(row => row._id)).toEqual([id, String(newerProduct._id)]);
      expect(discovery.body.data.products[0]).toMatchObject({ brand: updated.name, packSize: 'Case of 6' });
      expect((await request.get(homepage)).body.data.brands).toEqual([{ name: updated.name, logo: updated.logo, slug }]);
      await request.delete(target).set(admin).expect(409);
      await request.put(target).set(admin).send({ name: updated.name, active: false }).expect(200);
      expect((await request.get(endpoint).set(admin)).body.data[0]).toMatchObject({
        name: updated.name, logo: updated.logo, description: brand.description, productIds: [id], active: false, visible: true,
      });
      expect((await request.get(homepage)).body.data.brands).toEqual([]);
      expect((await request.get('/api/v1/products?collection=' + slug)).body.data.products).toEqual([]);
      await request.put(target).set(admin).send({ productIds: [] }).expect(200);
      await request.delete(target).set(admin).expect(200);
      expect((await request.get(endpoint).set(admin)).body.data).toEqual([]);
      expect((await request.get(homepage)).body.data).toMatchObject({ brands: [], featuredProducts: [] });
      expect(await Product.exists({ _id: id })).toBeTruthy();
    });

    it('requires CSRF even when a brand slug matches a legacy callback prefix', async () => {
      const admin = sessionHeaders(await seedSuperAdminUser({ mobile: '9876500998' }));
      const saved = process.env.ENFORCE_CSRF_IN_TESTS;
      process.env.ENFORCE_CSRF_IN_TESTS = 'true';
      try {
        const endpoint = '/api/v1/settings/platform/brands';
        const brand = { name: 'Callback brand', logo: '/uploads/logo.png' };
        await request.post(endpoint).set('Authorization', admin.Authorization).send(brand).expect(403);
        const created = await request.post(endpoint).set(admin).send(brand).expect(201);
        await request.delete(endpoint + '/' + created.body.data[0].slug).set('Authorization', admin.Authorization).expect(403);
      } finally {
        if (saved === undefined) delete process.env.ENFORCE_CSRF_IN_TESTS;
        else process.env.ENFORCE_CSRF_IN_TESTS = saved;
      }
    });

    it('lets an administrator deactivate a legacy brand with no uploaded logo', async () => {
      const admin = sessionHeaders(await seedSuperAdminUser({ mobile: '9876500998' }));
      const brand = { name: 'Legacy brand', slug: 'legacy-brand', logo: '' };
      await request.post('/api/v1/settings/platform').set(admin)
        .send({ key: 'homepageMerchandising', value: { brands: [brand] } }).expect(200);
      expect((await request.get('/api/v1/settings/public/homepage')).body.data.brands).toEqual([brand]);
      await request.put('/api/v1/settings/platform/brands/legacy-brand').set(admin)
        .send({ name: brand.name, active: false, logo: '' }).expect(200);
      expect((await request.get('/api/v1/settings/public/homepage')).body.data.brands).toEqual([]);
    });

    it('maintains concurrent edits and rejects invalid brand image uploads', async () => {
      const admin = sessionHeaders(await seedSuperAdminUser({ mobile: '9876500998' }));
      const endpoint = '/api/v1/settings/platform/brands';
      await request.post('/api/v1/upload/image').set(admin).field('folder', 'homepage')
        .attach('image', Buffer.from('invalid image content'), { filename: 'logo.png', contentType: 'image/png' }).expect(400);
      const names = ['First brand', 'Second brand'];
      await Promise.all(names.map(name => request.post(endpoint).set(admin).send({ name, logo: '/uploads/logo.png' }).expect(201)));
      const listing = await request.get(endpoint).set(admin).expect(200);
      expect(listing.body.data.map(brand => brand.name).sort()).toEqual(names);
      const [first, second] = listing.body.data;
      await request.patch(endpoint + '/' + second.slug).set(admin).send({ before: first.slug }).expect(200);
      expect((await request.get(endpoint).set(admin)).body.data.map(brand => brand.slug)).toEqual([second.slug, first.slug]);
      const page = (await request.get(endpoint + '?page=2&limit=1').set(admin).expect(200)).body.data;
      expect(page).toMatchObject({ brands: [{ slug: first.slug }], beforeSlug: second.slug, pagination: { totalItems: 2, currentPage: 2 } });
    });
  });

  describe('GET /api/v1/settings', () => {
    it('returns default user settings for authenticated user', async () => {
      const response = await request
        .get('/api/v1/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.notifications.email).toBe(true);
      expect(response.body.data.preferences.theme).toBe('light');

      const stored = await UserSettings.findOne({ userId });
      expect(stored).toBeTruthy();
    });

    it('rejects unauthenticated requests', async () => {
      const response = await request.get('/api/v1/settings').expect(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/v1/settings', () => {
    it('updates notification and theme preferences', async () => {
      const response = await request
        .put('/api/v1/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('x-csrf-token', csrfToken)
        .set('Cookie', `csrf-token=${csrfToken}`)
        .send({
          notifications: { email: false, sms: true },
          preferences: { theme: 'dark', language: 'en' },
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.notifications.email).toBe(false);
      expect(response.body.data.preferences.theme).toBe('dark');
    });

    it('rejects empty update payload', async () => {
      const response = await request
        .put('/api/v1/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('x-csrf-token', csrfToken)
        .set('Cookie', `csrf-token=${csrfToken}`)
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('rejects invalid theme value', async () => {
      const response = await request
        .put('/api/v1/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('x-csrf-token', csrfToken)
        .set('Cookie', `csrf-token=${csrfToken}`)
        .send({ preferences: { theme: 'neon' } })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });
});
