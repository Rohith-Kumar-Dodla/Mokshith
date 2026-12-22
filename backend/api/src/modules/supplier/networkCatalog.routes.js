import express from 'express';
import Joi from 'joi';
import { protect } from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import { csrfProtection } from '../../middlewares/csrf.middleware.js';
import { uploadImageToCloud } from '../../middlewares/upload.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { successResponse } from '../../utils/responseHandler.js';
import { logAction } from '../audit/audit.service.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import Category from '../category/category.model.js';
import * as categoryService from '../category/category.service.js';
import * as catalog from './networkCatalog.service.js';
import * as staff from './staffCatalog.service.js';
import AppError from '../../errors/AppError.js';

const objectId = Joi.string().hex().length(24);
const listSchema = Joi.object({ query: Joi.object({
  search: Joi.string().trim().allow('').max(100), page: Joi.number().integer().min(1).default(1), limit: Joi.number().integer().min(1).max(100).default(20),
  categoryId: objectId.allow('all'), supplierId: objectId.allow('all'), productId: objectId,
  status: Joi.string().valid('all', 'ACTIVE', 'INACTIVE'), view: Joi.string().valid('unique', 'master').default('unique'),
}) });
const productSchema = Joi.object({ body: Joi.object({
  name: Joi.string().trim().min(1).max(160).required(), sku: Joi.string().trim().min(1).max(80).required(),
  categoryId: objectId.required(), unit: Joi.string().valid('kg', 'g', 'L', 'mL', 'piece', 'pack', 'unit', 'box', 'dozen').required(),
  packSize: Joi.string().trim().max(80).when('unit', { is: Joi.valid('pack', 'box'), then: Joi.string().min(1), otherwise: Joi.string().allow('') }).required(),
}).unknown(false).required() });
const categorySchema = Joi.object({ body: Joi.object({
  name: Joi.string().trim().min(1).max(120).required(), description: Joi.string().trim().allow('').max(500), parentId: objectId.allow(null),
}).unknown(false).required() });
const categoryIdSchema = Joi.object({ params: Joi.object({ id: objectId.required() }) });
const configureSchema = categoryIdSchema.keys({ body: Joi.object({
  price: Joi.number().positive().precision(2).required(), description: Joi.string().trim().allow('').max(2000).required(),
  moq: Joi.number().integer().min(1).required(), gst: Joi.number().min(0).max(100).precision(2).required(), publish: Joi.boolean().strict().required(),
}).unknown(false).required() });

export const supplierCatalogRouter = express.Router();
supplierCatalogRouter.use(protect, authorize('SUPER_ADMIN'));
supplierCatalogRouter.get('/products', validate(listSchema), asyncHandler(async (req, res) =>
  successResponse(res, await catalog.listProducts(req.query))));
supplierCatalogRouter.post('/products', csrfProtection, validate(productSchema), asyncHandler(async (req, res) =>
  successResponse(res, await catalog.createDraft(req.body, req.user._id), 'Procurement product created', 201)));
supplierCatalogRouter.get('/categories/:id', validate(categoryIdSchema), asyncHandler(async (req, res) =>
  successResponse(res, await categoryService.getCategoryById(req.params.id))));
supplierCatalogRouter.post('/categories', csrfProtection, validate(categorySchema), asyncHandler(async (req, res) => {
  if (req.body.parentId && !await Category.exists({ _id: req.body.parentId })) throw new AppError('Parent category not found.', 404);
  const category = await categoryService.createCategory({ ...req.body, procurementOnly: true });
  await logAction({ userId: req.user._id, entity: 'Category', entityId: category._id, action: 'PROCUREMENT_CATEGORY_CREATED', details: 'Created an internal procurement category.' });
  await publishSuperAdminEvent('CATEGORY_CREATED', { entityType: 'CATEGORY', entityId: category._id, actorId: req.user._id, message: 'A procurement category was created.' });
  return successResponse(res, category, 'Procurement category created', 201);
}));

export const staffCatalogRouter = express.Router();
staffCatalogRouter.use(protect, authorize('ADMIN', 'SUPER_ADMIN'));
const commercialFields = {
  price: Joi.number().positive().precision(2).required(),
  gst: Joi.number().min(0).max(100).precision(2).default(0),
  moq: Joi.number().integer().min(1).required(),
  bulkPricing: Joi.array().max(50).items(Joi.object({
    minQuantity: Joi.number().integer().positive().required(),
    price: Joi.number().positive().precision(2).required(),
  }).unknown(false)).default([]),
};
staffCatalogRouter.get('/products', validate(Joi.object({ query: Joi.object({
  search: Joi.string().trim().allow('').max(100), categoryId: objectId, supplierId: objectId,
  status: Joi.string().valid('draft', 'published', 'inactive', 'unpriced', 'awaiting-configuration'),
  stock: Joi.string().valid('healthy', 'low', 'out', 'no-supplier'),
  sort: Joi.string().valid('name', 'stock', 'updated'),
  view: Joi.string().valid('management'),
  productStatus: Joi.string().valid('active', 'draft', 'inactive'),
  publicationStatus: Joi.string().valid('published', 'draft'),
  page: Joi.number().integer().min(1).default(1), limit: Joi.number().integer().min(1).max(100).default(20),
}) })), asyncHandler(async (req, res) => successResponse(res, await staff.list(req.query))));
staffCatalogRouter.get('/products/:id', validate(categoryIdSchema),
  asyncHandler(async (req, res) => {
    res.set('Cache-Control', 'private, no-store');
    return successResponse(res, await staff.detail(req.params.id));
  }));
staffCatalogRouter.post('/products/preview', csrfProtection, validate(Joi.object({ body: Joi.object({
  ...commercialFields, quantity: Joi.number().integer().min(1).required(),
}) })), asyncHandler(async (req, res) => successResponse(res, staff.preview(req.body))));
staffCatalogRouter.patch('/products/:id', csrfProtection, validate(categoryIdSchema.keys({ body: Joi.object({
  ...commercialFields, publication: Joi.string().valid('draft', 'draft-inactive', 'publish', 'inactive', 'preserve').required(),
  version: Joi.date().iso().required(),
}).unknown(false) })), asyncHandler(async (req, res) => {
  if (req.body.publication === 'inactive' && req.user.role === 'ADMIN') {
    throw new AppError('Submit a deletion request for Super Admin approval.', 403, 'DELETE_APPROVAL_REQUIRED');
  }
  return successResponse(res, await staff.configure(req.params.id, req.body, req.user._id));
}));
staffCatalogRouter.patch('/products/:id/identity', csrfProtection, uploadImageToCloud('image'),
  validate(categoryIdSchema.keys({ body: Joi.object({
    name: Joi.string().trim().min(1).max(160).required(),
    categoryId: objectId.required(),
    description: Joi.string().trim().allow('').max(2000).default(''),
    moq: Joi.number().integer().min(1).required(),
    isActive: Joi.boolean(),
    version: Joi.date().iso().required(),
  }).unknown(false).required() }), { normalizeBody: false }),
  asyncHandler(async (req, res) => successResponse(res, await staff.editIdentity(req.params.id, req.body, req.file, req.user))));
staffCatalogRouter.get('/drafts', validate(listSchema), asyncHandler(async (req, res) =>
  successResponse(res, await catalog.listProducts({ ...req.query, view: 'drafts' }))));
staffCatalogRouter.patch('/drafts/:id', csrfProtection, validate(configureSchema), asyncHandler(async (req, res) =>
  successResponse(res, await catalog.configureDraft(req.params.id, req.body, req.user._id))));
staffCatalogRouter.patch('/categories/:id/publish', authorize('SUPER_ADMIN'), csrfProtection, validate(categoryIdSchema), asyncHandler(async (req, res) => {
  const category = await Category.findOne({ _id: req.params.id, procurementOnly: true });
  if (!category) throw new AppError('Procurement category unavailable or already published.', 404);
  if (category.parentId && !await Category.exists({ _id: category.parentId, procurementOnly: { $ne: true }, isActive: true })) {
    throw new AppError('Publish the active parent category first.', 409);
  }
  const published = await Category.findOneAndUpdate({ _id: category._id, procurementOnly: true },
    { procurementOnly: false, isActive: true }, { new: true });
  if (!published) throw new AppError('Category changed. Refresh and retry.', 409);
  await logAction({ userId: req.user._id, entity: 'Category', entityId: category._id, action: 'PROCUREMENT_CATEGORY_PUBLISHED', details: 'Published an existing procurement category.' });
  return successResponse(res, published);
}));
