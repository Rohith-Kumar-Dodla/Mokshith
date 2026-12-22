import { createHash } from 'node:crypto';
import express from 'express';
import Joi from 'joi';
import mongoose from 'mongoose';
import { protect } from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import { csrfProtection } from '../../middlewares/csrf.middleware.js';
import { parseUpload } from '../../middlewares/upload.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { successResponse } from '../../utils/responseHandler.js';
import { uploadFile } from '../../services/fileUpload.service.js';
import { CATALOG_SCOPE } from '../../constants/catalogScope.js';
import AppError from '../../errors/AppError.js';
import Category from '../category/category.model.js';
import * as categories from '../category/category.service.js';
import Product from '../product/product.model.js';
import Supplier from './supplier.model.js';
import * as offers from './supplierProduct.service.js';
import { logAction } from '../audit/audit.service.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { deleteStoredAsset } from '../../utils/imageUpload.utils.js';

const router = express.Router();
const objectId = Joi.string().hex().length(24).lowercase();
const paging = {
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().trim().max(100).allow(''),
};
const availabilityStatus = Joi.string().valid('ACTIVE', 'INACTIVE');
const offerFields = {
  minimumOrderQuantity: Joi.number().integer().min(1),
  quantity: Joi.number().integer().min(0),
  availabilityStatus,
};
const priceSchema = Joi.number().min(0.01).max(Number.MAX_SAFE_INTEGER / 100).precision(2).strict().required();
const formPriceSchema = Joi.alternatives().try(priceSchema, Joi.string().pattern(/^\d+(?:\.\d{1,2})?$/)
  .custom((value, helpers) => {
    const result = priceSchema.validate(Number(value));
    return result.error ? helpers.error('any.invalid') : result.value;
  })).required();
const offerId = { params: Joi.object({ id: objectId.required() }) };
const readSchema = Joi.object({ query: Joi.object({ ...paging, eligibleForProduct: Joi.string().valid('true', 'false') }) });
const masterFields = 'name description image imageUrl categoryId sku isActive';
const nameKey = (name) => name.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase();
const uploadImage = parseUpload('image', { memoryOnly: true });

router.use(protect, authorize('SUPPLIER', 'SUPER_ADMIN'), asyncHandler(async (req, res, next) => {
  if (req.user.role === 'SUPER_ADMIN') return next();
  // Read enough to detect a legacy account accidentally linked to multiple suppliers.
  const links = await Supplier.find({ userId: req.user._id, archivedAt: null, status: 'ACTIVE' })
    .select('supplierName companyName').limit(2).lean();
  if (links.length !== 1) throw new AppError('An active linked supplier profile is required.', 403);
  req.supplier = links[0];
  next();
}));

router.get('/profile', authorize('SUPPLIER'), (req, res) => successResponse(res, req.supplier));
router.get('/categories', validate(readSchema), asyncHandler(async (req, res) => {
  const { eligibleForProduct, ...query } = req.query;
  return successResponse(res, await categories.getCategories({ staff: true, activeOnly: eligibleForProduct === 'true', query }));
}));
router.post('/categories', csrfProtection, uploadImage, validate(Joi.object({ body: Joi.object({
  name: Joi.string().trim().min(1).max(120).required(),
  description: Joi.string().trim().max(500).allow(''),
  parentId: objectId.allow(''),
  isActive: Joi.boolean().default(true),
}).unknown(false).required() }), { normalizeBody: false }), asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Choose a category image.', 400);
  const parentId = req.body.parentId || null;
  if (parentId && !await Category.exists({ _id: parentId, isActive: { $ne: false }, procurementOnly: { $ne: true } })) {
    throw new AppError('Select an active customer category as the parent.', 400);
  }
  const uploaded = await uploadFile(req.file, 'mokshith/categories', { allowLocalBuffer: true });
  let category;
  try {
    category = await categories.createCategory({ ...req.body, parentId, image: uploaded.url, imagePublicId: uploaded.publicId });
  } catch (error) {
    await deleteStoredAsset(uploaded.publicId);
    throw error;
  }
  await logAction({ userId: req.user._id, action: 'CATEGORY_CREATED', entity: 'Category', entityId: category._id, details: 'Supplier created a shared category.' }).catch(() => {});
  await publishSuperAdminEvent('CATEGORY_CREATED', { entityType: 'CATEGORY', entityId: category._id, actorId: req.user._id });
  return successResponse(res, category, 'Category created.', 201);
}));

router.get('/products', validate(Joi.object({ query: Joi.object({ ...paging, categoryId: objectId }) })),
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, search, categoryId } = req.query;
    const filter = { catalogRemovedAt: null, ...(categoryId && { categoryId }) };
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { sku: regex }];
    }
    const [products, total] = await Promise.all([
      Product.find(filter).select(masterFields).populate('categoryId', 'name').sort({ name: 1, _id: 1 })
        .skip((page - 1) * limit).limit(limit).lean(),
      Product.countDocuments(filter),
    ]);
    return successResponse(res, { products, page, total, pages: Math.max(1, Math.ceil(total / limit)) });
  }));
async function createMaster({ name, categoryId, description, isActive = true }, file, supplierId, actorId, createOffer) {
  if (!file) throw new AppError('Choose a product image.', 400);
  if (!await Category.exists({ _id: categoryId, isActive: { $ne: false } })) throw new AppError('Select an active category.', 400);
  const normalized = nameKey(name);
  // The existing unique SKU index serializes simultaneous submissions of the same identity.
  const sku = 'MASTER-' + createHash('sha256').update(`${categoryId}:${normalized}`).digest('hex').toUpperCase();
  const duplicate = () => new AppError('A product with this name already exists in this category. Select the existing product to add a price.', 409);
  for await (const product of Product.find({ categoryId }).select('name').lean().cursor()) {
    if (nameKey(product.name) === normalized) throw duplicate();
  }
  const uploaded = await uploadFile(file, 'mokshith/products', { allowLocalBuffer: true });
  const payload = {
    name, categoryId, description, sku, image: uploaded.url, imageUrl: uploaded.url, imagePublicId: uploaded.publicId,
    createdBySupplierId: supplierId, catalogScope: CATALOG_SCOPE.SUPPLIER_ONLY, price: 0, gst: 0, isActive,
  };
  let product;
  let offer;
  try {
    if (createOffer) {
      await mongoose.connection.transaction(async session => {
        [product] = await Product.create([payload], { session });
        offer = await createOffer(product, session);
      });
    } else {
      product = await Product.create(payload);
    }
  } catch (error) {
    await deleteStoredAsset(uploaded.publicId);
    if (error.code === 11000 && error.keyPattern?.sku) throw duplicate();
    throw error;
  }
  await logAction({ userId: actorId, action: 'PROCUREMENT_PRODUCT_CREATED', entity: 'Product', entityId: product._id, details: 'Created a master product.' }).catch(() => {});
  await publishSuperAdminEvent('PRODUCT_CREATED', { entityType: 'PRODUCT', entityId: product._id, actorId, businessKey: 'supplier-master' });
  return { product, offer };
}

const productName = Joi.string().trim().min(1).max(160);
router.post('/products', csrfProtection, uploadImage, validate(Joi.object({ body: Joi.object({
  name: productName.required(),
  categoryId: objectId.required(),
  description: Joi.string().trim().max(2000).allow(''),
  isActive: Joi.boolean().default(true),
}).unknown(false).required() }), { normalizeBody: false }), asyncHandler(async (req, res) => {
  const { product } = await createMaster(req.body, req.file, req.supplier?._id, req.user._id);
  return successResponse(res, await Product.findById(product._id).select(masterFields), 'Master product created.', 201);
}));

router.get('/offers', authorize('SUPPLIER'), validate(Joi.object({ query: Joi.object({ ...paging, status: availabilityStatus }) })),
  asyncHandler(async (req, res) => successResponse(res, await offers.listSupplierProducts(req.supplier._id, req.query))));
router.post('/offers', csrfProtection, uploadImage, validate(Joi.object({ body: Joi.object({
  productId: objectId,
  name: productName,
  categoryId: objectId.when('name', { is: Joi.exist(), then: Joi.required() }),
  supplierId: objectId,
  supplierPrice: formPriceSchema,
  minimumOrderQuantity: offerFields.minimumOrderQuantity.default(1),
  quantity: offerFields.quantity.required(),
}).xor('productId', 'name').unknown(false).required() }), { normalizeBody: false }), asyncHandler(async (req, res) => {
  if (req.supplier && req.body.supplierId) throw new AppError('Only your own supplier catalogue can be changed.', 403);
  const supplierId = req.supplier?._id || req.body.supplierId;
  if (!supplierId || !await Supplier.exists({ _id: supplierId, archivedAt: null, status: 'ACTIVE' })) {
    throw new AppError('Select an active supplier.', 400);
  }
  const { productId, categoryId, supplierPrice, quantity, minimumOrderQuantity } = req.body;
  const payload = { supplierPrice, quantity, minimumOrderQuantity };
  if (!productId) {
    const { offer } = await createMaster(req.body, req.file, supplierId, req.user._id,
      (product, session) => offers.createInitialSupplierOffer(supplierId, product, payload, req.user._id, req.ip, session));
    await publishSuperAdminEvent('SUPPLIER_PRODUCT_CHANGED', {
      entityType: 'SUPPLIER_PRODUCT', entityId: offer._id, actorId: req.user._id, supplierId, businessKey: 'created',
    });
    return successResponse(res, offer, 'Master product and supplier pricing saved.', 201);
  }
  if (categoryId && !await Product.exists({ _id: productId, categoryId })) throw new AppError('Select a product from this category.', 400);
  const offer = await offers.createSupplierProduct(supplierId, { ...payload, productId, linkCategory: true }, req.user._id, req.ip);
  return successResponse(res, offer, 'Supplier pricing saved.', 201);
}));
router.patch('/offers/:id', authorize('SUPPLIER'), csrfProtection, validate(Joi.object({
  ...offerId, body: Joi.object(offerFields).unknown(false).min(1).required(),
})), asyncHandler(async (req, res) =>
  successResponse(res, await offers.updateSupplierProduct(req.supplier._id, req.params.id, req.body, req.user._id, req.ip))));
router.patch('/offers/:id/price', authorize('SUPPLIER'), csrfProtection, validate(Joi.object({
  ...offerId, body: Joi.object({ supplierPrice: priceSchema }).unknown(false).required(),
})), asyncHandler(async (req, res) =>
  successResponse(res, await offers.setSupplierProductPrice(req.supplier._id, req.params.id, req.body.supplierPrice, req.user._id, req.ip))));

export default router;
