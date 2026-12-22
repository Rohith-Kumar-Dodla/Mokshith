import { getHomepage, activeHomepagePromotion, saveBrand, deleteBrand, moveBrand } from './homepage.service.js';
import { logAction } from '../audit/audit.service.js';
import Product from '../product/product.model.js';
import Category from '../category/category.model.js';
import { CUSTOMER_CATALOG_SCOPE_FILTER } from '../../constants/catalogScope.js';
import { transformProductsArray } from '../../utils/cdn.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { successResponse } from '../../utils/responseHandler.js';
import express from 'express';
import * as platformController from './settings.controller.js';
import * as userSettingsController from '../userSettings/userSettings.controller.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { updateSettingSchema } from './settings.validation.js';
import { updateUserSettingsSchema } from '../userSettings/userSettings.validation.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import { csrfProtection, requireCsrfProtection } from '../../middlewares/csrf.middleware.js';
import { logger } from '../../config/logger.js';
import { buildPaginationMeta, parsePaginationParams } from '../../utils/pagination.js';

const router = express.Router();

// Public config (must be before /:key)
router.get('/public/config', platformController.getPublicConfig);
router.get('/public/homepage', asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const config = await getHomepage();
  const categoryIds = await Category.distinct('_id', { isActive: true, procurementOnly: { $ne: true } }).catch(error => {
    logger.warn('Homepage category lookup failed', { message: error.message });
    return [];
  });
  const activeIds = new Set(categoryIds.map(String));
  const associatedIds = config.brands.filter(brand => brand.active).flatMap(brand => brand.productIds);
  const products = associatedIds.length && categoryIds.length ? transformProductsArray(await Product.find({ _id: { $in: associatedIds }, isActive: true,
    ...CUSTOMER_CATALOG_SCOPE_FILTER, categoryId: { $in: categoryIds } }).select('name image imageUrl imagePublicId').lean().catch(error => {
    logger.warn('Homepage featured product lookup failed', { message: error.message });
    return [];
  })) : [];
  const byId = new Map(products.map(product => [String(product._id), product]));
  const brands = config.brands.filter(brand => brand.active).map(brand => ({
    name: brand.name, slug: brand.slug, logo: brand.logo, visible: brand.visible,
    productIds: brand.productIds.filter(id => byId.has(id)),
  })).filter(brand => brand.productIds.length);
  const ids = config.productIds.length ? config.productIds : brands.flatMap(brand => brand.productIds);
  const featuredProducts = ids.filter(id => byId.has(id)).slice(0, 12).map(id => {
    const product = byId.get(id);
    return { _id: id, name: product.name, image: product.image, imageUrl: product.imageUrl,
      brand: brands.find(brand => brand.productIds.includes(id))?.name };
  });
  const campaign = config.campaign;
  const activeCampaign = campaign?.active && new Date(campaign.startAt) <= new Date() && new Date(campaign.endAt) > new Date();
  const promotion = activeCampaign && await activeHomepagePromotion(campaign.promotionId).catch(error => {
    logger.warn('Homepage campaign lookup failed', { message: error.message });
    return null;
  });
  const eligibleCampaign = activeCampaign && (!campaign.promotionId || promotion);
  successResponse(res, { categoryIds: config.categoryIds.filter(id => activeIds.has(id)), featuredProducts,
    brands: config.brands.filter(brand => brand.active && brand.visible !== false).map(({ name, slug, logo }) => ({ name, slug, logo })),
    campaign: eligibleCampaign ? { title: campaign.title, description: campaign.description, active: true,
      startAt: campaign.startAt, endAt: campaign.endAt, image: campaign.image, ctaLabel: campaign.ctaLabel,
      ctaCategoryId: activeIds.has(campaign.ctaCategoryId) ? campaign.ctaCategoryId : null,
      offerCollection: promotion ? 'homepage-offers' : null,
      categoryIds: campaign.categoryIds.filter(id => activeIds.has(id)) } : null, app: config.app });
}));

// Authenticated user settings
router.get('/', protect, userSettingsController.getUserSettings);
router.put('/', protect, csrfProtection, validate(updateUserSettingsSchema), userSettingsController.updateUserSettings);

// Platform settings (admin only)
router.post(
  '/platform',
  protect,
  authorize('SUPER_ADMIN'),
  csrfProtection,
  validate(updateSettingSchema),
  platformController.updateSetting
);

router.get(
  '/platform',
  protect,
  authorize('SUPER_ADMIN'),
  platformController.getAllSettings
);

const brandAdmin = [protect, authorize('SUPER_ADMIN')];
router.get('/platform/brands', ...brandAdmin, asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const brands = (await getHomepage()).brands;
  if (req.query.page === undefined && req.query.limit === undefined && req.query.search === undefined) {
    return successResponse(res, brands);
  }
  const term = String(req.query.search || '').trim().slice(0, 100).toLowerCase();
  const filtered = brands.filter(brand => [brand.name, brand.description].some(value => value?.toLowerCase().includes(term)));
  const { page, limit, skip } = parsePaginationParams({ limit: 10, ...req.query });
  successResponse(res, { brands: filtered.slice(skip, skip + limit), pagination: buildPaginationMeta(page, limit, filtered.length),
    beforeSlug: !term && skip > 0 ? brands[skip - 1]?.slug : undefined });
}));

function brandMutation(action, mutate, status = 200) {
  return asyncHandler(async (req, res) => {
    const setting = await mutate(req);
    await logAction({ userId: req.user.id, action, entity: 'Settings',
      entityId: setting._id, details: req.params.slug || req.body.name }).catch(() => {});
    successResponse(res, setting.value.brands, undefined, status);
  });
}

router.post('/platform/brands', ...brandAdmin, requireCsrfProtection,
  brandMutation('HOMEPAGE_BRAND_CREATED', req => saveBrand(req.body), 201));
router.put('/platform/brands/:slug', ...brandAdmin, requireCsrfProtection,
  brandMutation('HOMEPAGE_BRAND_UPDATED', req => saveBrand(req.body, req.params.slug)));
router.patch('/platform/brands/:slug', ...brandAdmin, requireCsrfProtection,
  brandMutation('HOMEPAGE_BRANDS_REORDERED', req => moveBrand(req.params.slug, req.body)));
router.delete('/platform/brands/:slug', ...brandAdmin, requireCsrfProtection,
  brandMutation('HOMEPAGE_BRAND_DELETED', req => deleteBrand(req.params.slug)));

router.get('/platform/:key', protect, authorize('SUPER_ADMIN'), platformController.getSetting);

// Legacy key lookup (admin)
router.get('/:key', protect, authorize('SUPER_ADMIN'), platformController.getSetting);

export default router;
