import mongoose from 'mongoose';
import Product from '../product/product.model.js';
import Category from '../category/category.model.js';
import Inventory from '../inventory/inventory.model.js';
import Order from '../order/order.model.js';
import { availableStockExpression, getAvailableStockByProduct } from '../inventory/inventory.service.js';
import Supplier from './supplier.model.js';
import SupplierProduct from './supplierProduct.model.js';
import { CATALOG_SCOPE } from '../../constants/catalogScope.js';
import { calculateLinePricing, validateBulkPricingTiers } from '../../utils/bulkPricing.utils.js';
import { calculateLineTax, money } from '../../utils/tax.utils.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { logAction } from '../audit/audit.service.js';
import AppError from '../../errors/AppError.js';
import { applyUploadedImage, deleteStoredAsset } from '../../utils/imageUpload.utils.js';

const objectId = (value) => new mongoose.Types.ObjectId(value);
const productFields = 'name sku description image imageUrl categoryId unit packSize price gst moq minOrderQty bulkPricing catalogScope isActive stock updatedAt';
const supplierFields = 'supplierName companyName status';
const eligible = (row) => row.availabilityStatus === 'ACTIVE' && row.supplierId?.status === 'ACTIVE' && row.currentSupplierPrice > 0;

export async function list({ search, categoryId, supplierId, status, stock, sort, view, productStatus, publicationStatus, page = 1, limit = 20 } = {}) {
  page = Number(page);
  limit = Number(limit);
  const management = view === 'management';
  const match = { catalogRemovedAt: null };
  const orderBy = management ? { statusRank: 1, updatedAt: -1, _id: 1 }
    : sort === 'stock' ? { stock: 1, name: 1, _id: 1 }
    : sort === 'updated' ? { inventoryUpdatedAt: -1, _id: 1 } : { name: 1, _id: 1 };
  if (search) {
    const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    match.$or = [{ name: pattern }, { sku: pattern }];
  }
  if (categoryId) match.categoryId = objectId(categoryId);
  if (status === 'draft') match.catalogScope = CATALOG_SCOPE.SUPPLIER_ONLY;
  if (status === 'unpriced') match.price = { $lte: 0 };
  if (status === 'awaiting-configuration') Object.assign(match, {
    catalogScope: CATALOG_SCOPE.SUPPLIER_ONLY,
    price: { $lte: 0 },
  });
  if (status === 'published') Object.assign(match, { catalogScope: { $ne: CATALOG_SCOPE.SUPPLIER_ONLY }, isActive: { $ne: false }, price: { $gt: 0 } });
  if (status === 'inactive') match.isActive = false;
  if (publicationStatus) match.catalogScope = publicationStatus === 'draft'
    ? CATALOG_SCOPE.SUPPLIER_ONLY : { $ne: CATALOG_SCOPE.SUPPLIER_ONLY };

  const now = new Date();
  const stockFilter = stock ? [{ $match: stock === 'no-supplier' ? { eligibleSupplierCount: 0 } : { stockStatus: stock } }] : [];
  const [result] = await Product.aggregate([
    { $match: match },
    { $project: Object.fromEntries(productFields.split(' ').map((key) => [key, 1])) },
    { $lookup: { from: SupplierProduct.collection.name, localField: '_id', foreignField: 'productId', pipeline: [
      { $lookup: { from: Supplier.collection.name, localField: 'supplierId', foreignField: '_id', as: 'supplier' } },
      { $unwind: '$supplier' },
      { $match: { 'supplier.isDeleted': { $ne: true }, 'supplier.archivedAt': null } },
      { $project: { supplierId: 1, quantity: 1, isEligible: { $and: [
        { $eq: ['$availabilityStatus', 'ACTIVE'] }, { $eq: ['$supplier.status', 'ACTIVE'] }, { $gt: ['$currentSupplierPrice', 0] },
      ] } } },
    ], as: 'mappings' } },
    ...(supplierId ? [{ $match: { 'mappings.supplierId': objectId(supplierId) } }] : []),
    { $lookup: { from: Inventory.collection.name, localField: '_id', foreignField: 'productId', pipeline: [
      { $project: { stock: 1, reorderLevel: 1, updatedAt: 1, ...(management && { available: availableStockExpression(now) }) } },
    ], as: 'inventory' } },
    { $set: { stock: { $sum: '$inventory.stock' }, reorderLevel: { $max: '$inventory.reorderLevel' }, inventoryUpdatedAt: { $max: '$inventory.updatedAt' },
      supplierCount: { $size: '$mappings' },
      eligibleSupplierCount: { $size: { $filter: { input: '$mappings', cond: '$$this.isEligible' } } },
      ...(management && {
        currentStock: { $sum: { $map: { input: '$mappings', in: { $cond: [
          '$$this.isEligible', { $max: [0, { $ifNull: ['$$this.quantity', 0] }] }, 0,
        ] } } } },
        remainingStock: { $sum: '$inventory.available' },
        statusRank: { $cond: [{ $eq: ['$isActive', false] }, 2, { $cond: [{ $eq: ['$catalogScope', CATALOG_SCOPE.SUPPLIER_ONLY] }, 1, 0] }] },
      }),
    } },
    { $set: { stockStatus: { $switch: { branches: [
      { case: { $lte: [management ? '$remainingStock' : '$stock', 0] }, then: 'out' },
      { case: { $and: [{ $ne: ['$reorderLevel', null] }, { $lte: [management ? '$remainingStock' : '$stock', '$reorderLevel'] }] }, then: 'low' },
    ], default: 'healthy' } } } },
    ...(management ? [{ $set: { minimumOrderQuantity: { $ifNull: ['$moq', { $ifNull: ['$minOrderQty', 1] }] } } }] : []),
    { $unset: ['mappings', 'inventory'] },
    ...(management && productStatus ? [{ $match: { statusRank: ['active', 'draft', 'inactive'].indexOf(productStatus) } }] : []),
    { $facet: {
      products: [
        ...stockFilter,
        { $sort: orderBy },
        { $skip: (page - 1) * limit }, { $limit: limit },
        { $lookup: { from: Category.collection.name, localField: 'categoryId', foreignField: '_id', pipeline: [{ $project: { name: 1, isActive: 1, procurementOnly: 1 } }], as: 'category' } },
        { $set: { category: { $first: '$category' } } },
        ...(management ? [
          { $lookup: { from: Order.collection.name, localField: '_id', foreignField: 'items.productId', let: { productId: '$_id' },
            pipeline: [
              { $match: { status: { $in: ['DELIVERED', 'COMPLETED'] }, paymentStatus: 'PAID', replacementForOrderId: null } },
              { $project: { quantity: { $sum: { $map: {
                input: { $filter: { input: '$items', cond: { $eq: ['$$this.productId', '$$productId'] } } }, in: '$$this.quantity',
              } } } } },
              { $group: { _id: null, quantity: { $sum: '$quantity' } } },
            ], as: 'completedSales',
          } },
          { $set: {
            checkoutStock: { $ifNull: [{ $first: '$completedSales.quantity' }, 0] },
            vendorPurchasable: { $and: [
              { $ne: ['$isActive', false] }, { $ne: ['$catalogScope', CATALOG_SCOPE.SUPPLIER_ONLY] },
              { $gt: ['$price', 0] }, { $eq: ['$category.isActive', true] }, { $ne: ['$category.procurementOnly', true] },
              { $gte: ['$remainingStock', '$minimumOrderQuantity'] },
            ] },
          } },
          { $unset: ['completedSales', 'statusRank'] },
        ] : []),
      ],
      total: [...stockFilter, { $count: 'count' }],
      summary: [{ $group: { _id: null, total: { $sum: 1 },
        published: { $sum: { $cond: [{ $and: [{ $ne: ['$catalogScope', CATALOG_SCOPE.SUPPLIER_ONLY] }, { $gt: ['$price', 0] }] }, 1, 0] } },
        active: { $sum: { $cond: [{ $ne: ['$isActive', false] }, 1, 0] } },
        awaitingPrice: { $sum: { $cond: [{ $lte: ['$price', 0] }, 1, 0] } },
        available: { $sum: { $cond: [{ $gt: [management ? '$remainingStock' : '$stock', 0] }, 1, 0] } },
        low: { $sum: { $cond: [{ $eq: ['$stockStatus', 'low'] }, 1, 0] } },
        out: { $sum: { $cond: [{ $eq: ['$stockStatus', 'out'] }, 1, 0] } },
        noSupplier: { $sum: { $cond: [{ $eq: ['$eligibleSupplierCount', 0] }, 1, 0] } },
      } }],
    } },
  ]);
  const total = result?.total?.[0]?.count || 0;
  return { products: result?.products || [], total, page, pages: Math.max(1, Math.ceil(total / limit)), summary: result?.summary?.[0] || {} };
}

export async function detail(id) {
  const [product, rows, inventory, availability] = await Promise.all([
    Product.findOne({ _id: id, catalogRemovedAt: null }).select(productFields).populate('categoryId', 'name isActive procurementOnly').lean(),
    SupplierProduct.find({ productId: id }).select('supplierId currentSupplierPrice quantity minimumOrderQuantity availabilityStatus updatedAt')
      .populate({ path: 'supplierId', select: supplierFields, match: { isDeleted: { $ne: true }, archivedAt: null } }).lean(),
    Inventory.find({ productId: id }).select('stock reorderLevel updatedAt').lean(),
    getAvailableStockByProduct([id]),
  ]);
  if (!product) throw new AppError('Catalogue product not found.', 404);
  const suppliers = rows.filter((row) => row.supplierId).map((row) => ({ ...row, eligible: eligible(row) }));
  const stock = inventory.reduce((sum, row) => sum + row.stock, 0);
  const reorderLevel = inventory.length ? Math.max(...inventory.map((row) => row.reorderLevel)) : null;
  const updatedAt = inventory.reduce((latest, row) => row.updatedAt > latest || !latest ? row.updatedAt : latest, null);
  return { ...product, stock, availableStock: availability.get(String(id)) ?? 0, suppliers, inventory: { reorderLevel, updatedAt } };
}

function validateTiers(price, bulkPricing) {
  try {
    return validateBulkPricingTiers(bulkPricing, price);
  } catch (error) {
    throw new AppError(error.message, 400);
  }
}

export function preview({ price, gst, moq, bulkPricing, quantity }) {
  if (quantity < moq) throw new AppError('Example quantity must meet the minimum order quantity.', 400);
  const line = calculateLinePricing({ price, bulkPricing: validateTiers(price, bulkPricing) }, quantity);
  const tax = calculateLineTax(line.itemTotal, gst);
  return { ...line, tax, total: money(line.itemTotal + tax) };
}

export async function configure(id, { price, gst, moq, bulkPricing, publication, version }, actorId) {
  const product = await Product.findOne({ _id: id, catalogRemovedAt: null }).select('categoryId catalogScope updatedAt');
  if (!product) throw new AppError('Catalogue product not found.', 404);
  const tiers = validateTiers(price, bulkPricing);
  if (publication === 'publish' && !await Category.exists({ _id: product.categoryId, procurementOnly: { $ne: true }, isActive: true })) {
    throw new AppError('Activate and publish the product category before publishing this listing.', 409);
  }
  if (publication === 'publish') {
    const { suppliers } = await detail(id);
    if (!suppliers.some((row) => row.eligible)) throw new AppError('Link an active supplier with a procurement price before publishing this product.', 409);
  }
  if (publication === 'draft-inactive' && product.catalogScope !== CATALOG_SCOPE.SUPPLIER_ONLY) {
    throw new AppError('Use Save as Draft to unpublish an existing listing.', 409);
  }
  const result = await Product.findOneAndUpdate({ _id: id, updatedAt: version, catalogRemovedAt: null }, {
    price, gst, moq, minOrderQty: moq, bulkPricing: tiers,
    ...(publication === 'publish' && { catalogScope: CATALOG_SCOPE.CUSTOMER }),
    ...(['draft', 'draft-inactive'].includes(publication) && { catalogScope: CATALOG_SCOPE.SUPPLIER_ONLY }),
    ...(['inactive', 'draft-inactive'].includes(publication) && { isActive: false }),
  }, { new: true, runValidators: true }).select(productFields).lean();
  if (!result) throw new AppError('The product changed. Reload its details and try again.', 409);
  await logAction({ userId: actorId, action: 'CUSTOMER_LISTING_UPDATED', entity: 'Product', entityId: id, details: 'Updated commercial settings for the canonical product.' });
  await publishSuperAdminEvent('CUSTOMER_LISTING_UPDATED', { entityType: 'PRODUCT', entityId: id, actorId,
    businessKey: result.updatedAt.getTime(), status: publication, message: 'Customer pricing, tax or publication settings changed.' });
  return result;
}

export async function editIdentity(id, { version, moq, ...changes }, file, actor) {
  if (changes.isActive !== undefined && actor.role !== 'SUPER_ADMIN') {
    throw new AppError('Only Super Admin can change operational status.', 403);
  }
  const product = await Product.findOne({ _id: id, catalogRemovedAt: null }).select('imagePublicId categoryId catalogScope updatedAt').lean();
  if (!product) throw new AppError('Catalogue product not found.', 404);
  if (product.updatedAt.getTime() !== version.getTime()) throw new AppError('The product changed. Reload and try again.', 409);
  if (String(product.categoryId) !== changes.categoryId) {
    const target = await Category.findById(changes.categoryId).select('isActive procurementOnly').lean();
    if (!target || (product.catalogScope !== CATALOG_SCOPE.SUPPLIER_ONLY && (target.isActive === false || target.procurementOnly))) {
      throw new AppError('Select a category eligible for this listing.', 409);
    }
  }
  const payload = await applyUploadedImage({ ...changes, moq, minOrderQty: moq }, file, 'mokshith/products');
  let updated;
  try {
    updated = await Product.findOneAndUpdate({ _id: id, updatedAt: version, catalogRemovedAt: null }, payload,
      { new: true, runValidators: true }).select(productFields).lean();
    if (!updated) throw new AppError('The product changed. Reload and try again.', 409);
  } catch (error) {
    if (file && payload.imagePublicId !== product.imagePublicId) await deleteStoredAsset(payload.imagePublicId);
    throw error;
  }
  if (file && payload.imagePublicId !== product.imagePublicId) await deleteStoredAsset(product.imagePublicId);
  await logAction({ userId: actor._id, action: 'PRODUCT_UPDATED', entity: 'Product', entityId: id, details: 'Updated master product information.' }).catch(() => {});
  await publishSuperAdminEvent('PRODUCT_UPDATED', { entityType: 'PRODUCT', entityId: id, actorId: actor._id, businessKey: updated.updatedAt.getTime() }).catch(() => {});
  return updated;
}
