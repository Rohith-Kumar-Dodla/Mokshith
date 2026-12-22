import mongoose from 'mongoose';
import Product from '../product/product.model.js';
import Category from '../category/category.model.js';
import Supplier from './supplier.model.js';
import SupplierProduct from './supplierProduct.model.js';
import AppError from '../../errors/AppError.js';
import { CATALOG_SCOPE } from '../../constants/catalogScope.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { logAction } from '../audit/audit.service.js';

const id = (value) => new mongoose.Types.ObjectId(value);
const regex = (value) => new RegExp(value.replace(/[.*+?^$${}()|[\]\\]/g, '\\$&'), 'i');
const safeProductFields = 'name sku unit packSize categoryId catalogScope isActive price description moq gst';
const activeMapping = { availabilityStatus: 'ACTIVE', 'supplier.status': 'ACTIVE', 'supplier.isDeleted': { $ne: true } };

export async function listProducts({ search, categoryId, supplierId, productId, status, view = 'unique', page = 1, limit = 20 }) {
  page = Number(page);
  limit = Number(limit);
  const filter = { catalogRemovedAt: null };
  if (productId) filter._id = id(productId);
  if (categoryId && categoryId !== 'all') filter.categoryId = id(categoryId);
  if (search) filter.$or = [{ name: regex(search) }, { sku: regex(search) }];
  if (view === 'drafts') filter.catalogScope = CATALOG_SCOPE.SUPPLIER_ONLY;
  if (view !== 'unique') {
    const [products, total] = await Promise.all([
      Product.find(filter).select(safeProductFields).populate('categoryId', 'name procurementOnly')
        .sort({ name: 1, _id: 1 }).skip((page - 1) * limit).limit(limit).lean(),
      Product.countDocuments(filter),
    ]);
    return { products, total, page, pages: Math.ceil(total / limit) || 1 };
  }
  const mappingFilter = {};
  if (supplierId && supplierId !== 'all') mappingFilter.supplierId = id(supplierId);
  if (status && status !== 'all') mappingFilter.availabilityStatus = status;
  const hasFilter = Object.keys(mappingFilter).length > 0;
  const pipeline = [
    { $match: filter },
    { $project: Object.fromEntries(safeProductFields.split(' ').map((field) => [field, 1])) },
    { $lookup: { from: SupplierProduct.collection.name, localField: '_id', foreignField: 'productId', pipeline: [
      { $match: mappingFilter },
      { $lookup: { from: Supplier.collection.name, localField: 'supplierId', foreignField: '_id', as: 'supplier' } },
      { $unwind: '$supplier' },
      { $match: { 'supplier.isDeleted': { $ne: true }, 'supplier.archivedAt': null } },
      { $project: { supplierId: 1, supplierCategoryId: 1, quantity: 1, currentSupplierPrice: 1, minimumOrderQuantity: 1, availabilityStatus: 1,
        'supplier._id': 1, 'supplier.supplierName': 1, 'supplier.companyName': 1, 'supplier.status': 1 } },
    ], as: 'associations' } },
    ...(view === 'unique' && !productId ? [{ $match: hasFilter ? { 'associations.0': { $exists: true } }
      : { $or: [{ 'associations.0': { $exists: true } }, { catalogScope: CATALOG_SCOPE.SUPPLIER_ONLY }] } }] : []),
    { $lookup: { from: Category.collection.name, localField: 'categoryId', foreignField: '_id', as: 'category' } },
    { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
    { $sort: { name: 1, _id: 1 } },
    { $facet: { rows: [{ $skip: (page - 1) * limit }, { $limit: limit }], meta: [{ $count: 'total' }] } },
  ];
  const [result] = await Product.aggregate(pipeline);
  const total = result?.meta?.[0]?.total || 0;
  const products = (result?.rows || []).map(({ associations, ...record }) => {
    const prices = associations.filter((row) => row.availabilityStatus === activeMapping.availabilityStatus
      && row.supplier.status === activeMapping['supplier.status'] && row.currentSupplierPrice > 0).map((row) => row.currentSupplierPrice);
    return {
      ...record, supplierCount: new Set(associations.map((row) => String(row.supplierId))).size,
      // Price records currently carry no tax basis to compare multiple quotes on a like-for-like basis.
      priceComparison: prices.length === 1 ? { minimum: prices[0], maximum: prices[0] } : null,
      ...(productId && view === 'unique' ? { associations } : {}),
    };
  });
  return { products, total, page, pages: Math.ceil(total / limit) || 1 };
}

export async function createDraft(data, actorId) {
  if (!await Category.exists({ _id: data.categoryId })) throw new AppError('Category not found.', 404);
  const sku = data.sku.toUpperCase();
  if (await Product.exists({ sku })) throw new AppError('This SKU already exists. Select the existing product.', 409);
  let product;
  try {
    product = await Product.create({ ...data, sku, price: 0, stock: 0, isActive: true, catalogScope: CATALOG_SCOPE.SUPPLIER_ONLY });
  } catch (error) {
    if (error.code === 11000) throw new AppError('This SKU already exists. Select the existing product.', 409);
    throw error;
  }
  await logAction({ userId: actorId, action: 'PROCUREMENT_PRODUCT_CREATED', entity: 'Product', entityId: product._id, details: 'Created a procurement product identity.' });
  await publishSuperAdminEvent('PRODUCT_CREATED', { entityId: product._id, entityType: 'PRODUCT', actorId, businessKey: 'procurement-draft', message: `Procurement product ${product.name} was created.` });
  return product;
}

export async function configureDraft(productId, data, actorId) {
  const existing = await Product.findOne({ _id: productId, catalogScope: CATALOG_SCOPE.SUPPLIER_ONLY, catalogRemovedAt: null }).select('categoryId updatedAt +createdBySupplierId');
  if (!existing) throw new AppError('Procurement product unavailable or already published.', 404);
  if (existing.createdBySupplierId) throw new AppError('Configure supplier-created products from the staff catalogue.', 409);
  const { publish, price, description, moq, gst } = data;
  if (publish && !await Category.exists({ _id: existing.categoryId, procurementOnly: { $ne: true }, isActive: true })) {
    throw new AppError('Publish the active product category before publishing this listing.', 409);
  }
  const updated = await Product.findOneAndUpdate({ _id: productId, catalogScope: CATALOG_SCOPE.SUPPLIER_ONLY, catalogRemovedAt: null, updatedAt: existing.updatedAt },
    { price, description, moq, gst, ...(publish && { catalogScope: CATALOG_SCOPE.CUSTOMER, isActive: true }) }, { new: true, runValidators: true });
  if (!updated) throw new AppError('Product changed. Refresh and try again.', 409);
  await logAction({ userId: actorId, action: publish ? 'PROCUREMENT_PRODUCT_PUBLISHED' : 'PROCUREMENT_PRODUCT_CONFIGURED',
    entity: 'Product', entityId: productId, details: 'Updated customer listing configuration for an existing product identity.' });
  return updated;
}
