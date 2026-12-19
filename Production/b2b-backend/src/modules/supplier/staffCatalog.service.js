import mongoose from 'mongoose';
import Product from '../product/product.model.js';
import Category from '../category/category.model.js';
import Inventory from '../inventory/inventory.model.js';
import Supplier from './supplier.model.js';
import SupplierProduct from './supplierProduct.model.js';
import { CATALOG_SCOPE } from '../../constants/catalogScope.js';
import { calculateLinePricing, validateBulkPricingTiers } from '../../utils/bulkPricing.utils.js';
import { calculateLineTax, money } from '../../utils/tax.utils.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { logAction } from '../audit/audit.service.js';
import AppError from '../../errors/AppError.js';

const objectId = (value) => new mongoose.Types.ObjectId(value);
const productFields = 'name sku description image imageUrl categoryId unit packSize price gst moq minOrderQty bulkPricing catalogScope isActive stock updatedAt';
const supplierFields = 'supplierName companyName status';
const eligible = (row) => row.availabilityStatus === 'ACTIVE' && row.supplierId?.status === 'ACTIVE' && row.currentSupplierPrice > 0;

export async function list({ search, categoryId, supplierId, status, stock, sort, page = 1, limit = 20 } = {}) {
  page = Number(page);
  limit = Number(limit);
  const match = {};
  const orderBy = sort === 'stock' ? { stock: 1, name: 1, _id: 1 }
    : sort === 'updated' ? { inventoryUpdatedAt: -1, _id: 1 } : { name: 1, _id: 1 };
  if (search) {
    const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    match.$or = [{ name: pattern }, { sku: pattern }];
  }
  if (categoryId) match.categoryId = objectId(categoryId);
  if (status === 'draft') match.catalogScope = CATALOG_SCOPE.SUPPLIER_ONLY;
  if (status === 'unpriced') match.price = { $lte: 0 };
  if (status === 'published') Object.assign(match, { catalogScope: { $ne: CATALOG_SCOPE.SUPPLIER_ONLY }, isActive: { $ne: false }, price: { $gt: 0 } });
  if (status === 'inactive') match.isActive = false;

  const stockFilter = stock ? [{ $match: stock === 'no-supplier' ? { eligibleSupplierCount: 0 } : { stockStatus: stock } }] : [];
  const [result] = await Product.aggregate([
    { $match: match },
    { $project: Object.fromEntries(productFields.split(' ').map((key) => [key, 1])) },
    { $lookup: { from: SupplierProduct.collection.name, localField: '_id', foreignField: 'productId', pipeline: [
      { $lookup: { from: Supplier.collection.name, localField: 'supplierId', foreignField: '_id', as: 'supplier' } },
      { $unwind: '$supplier' },
      { $match: { 'supplier.isDeleted': { $ne: true } } },
      { $project: { supplierId: 1, isEligible: { $and: [
        { $eq: ['$availabilityStatus', 'ACTIVE'] }, { $eq: ['$supplier.status', 'ACTIVE'] }, { $gt: ['$currentSupplierPrice', 0] },
      ] } } },
    ], as: 'mappings' } },
    ...(supplierId ? [{ $match: { 'mappings.supplierId': objectId(supplierId) } }] : []),
    { $lookup: { from: Inventory.collection.name, localField: '_id', foreignField: 'productId', pipeline: [{ $project: { stock: 1, reorderLevel: 1, updatedAt: 1 } }], as: 'inventory' } },
    { $set: { stock: { $sum: '$inventory.stock' }, reorderLevel: { $max: '$inventory.reorderLevel' }, inventoryUpdatedAt: { $max: '$inventory.updatedAt' },
      supplierCount: { $size: '$mappings' },
      eligibleSupplierCount: { $size: { $filter: { input: '$mappings', cond: '$$this.isEligible' } } },
    } },
    { $set: { stockStatus: { $switch: { branches: [
      { case: { $lte: ['$stock', 0] }, then: 'out' },
      { case: { $and: [{ $ne: ['$reorderLevel', null] }, { $lte: ['$stock', '$reorderLevel'] }] }, then: 'low' },
    ], default: 'healthy' } } } },
    { $unset: ['mappings', 'inventory'] },
    { $facet: {
      products: [
        ...stockFilter,
        { $sort: orderBy },
        { $skip: (page - 1) * limit }, { $limit: limit },
        { $lookup: { from: Category.collection.name, localField: 'categoryId', foreignField: '_id', pipeline: [{ $project: { name: 1, isActive: 1, procurementOnly: 1 } }], as: 'category' } },
        { $set: { category: { $first: '$category' } } },
      ],
      total: [...stockFilter, { $count: 'count' }],
      summary: [{ $group: { _id: null, total: { $sum: 1 },
        published: { $sum: { $cond: [{ $and: [{ $ne: ['$catalogScope', CATALOG_SCOPE.SUPPLIER_ONLY] }, { $gt: ['$price', 0] }] }, 1, 0] } },
        active: { $sum: { $cond: [{ $ne: ['$isActive', false] }, 1, 0] } },
        awaitingPrice: { $sum: { $cond: [{ $lte: ['$price', 0] }, 1, 0] } },
        available: { $sum: { $cond: [{ $gt: ['$stock', 0] }, 1, 0] } },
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
  const [product, rows, inventory] = await Promise.all([
    Product.findById(id).select(productFields).populate('categoryId', 'name isActive procurementOnly').lean(),
    SupplierProduct.find({ productId: id }).select('supplierId currentSupplierPrice quantity minimumOrderQuantity availabilityStatus updatedAt')
      .populate({ path: 'supplierId', select: supplierFields, match: { isDeleted: { $ne: true } } }).lean(),
    Inventory.find({ productId: id }).select('stock reorderLevel updatedAt').lean(),
  ]);
  if (!product) throw new AppError('Catalogue product not found.', 404);
  const suppliers = rows.filter((row) => row.supplierId).map((row) => ({ ...row, eligible: eligible(row) }));
  const stock = inventory.reduce((sum, row) => sum + row.stock, 0);
  const reorderLevel = inventory.length ? Math.max(...inventory.map((row) => row.reorderLevel)) : null;
  const updatedAt = inventory.reduce((latest, row) => row.updatedAt > latest || !latest ? row.updatedAt : latest, null);
  return { ...product, stock, suppliers, inventory: { reorderLevel, updatedAt } };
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
  const product = await Product.findById(id).select('categoryId catalogScope updatedAt');
  if (!product) throw new AppError('Catalogue product not found.', 404);
  const tiers = validateTiers(price, bulkPricing);
  if (publication === 'publish' && !await Category.exists({ _id: product.categoryId, procurementOnly: { $ne: true }, isActive: true })) {
    throw new AppError('Activate and publish the product category before publishing this listing.', 409);
  }
  if (publication === 'publish' && product.catalogScope === CATALOG_SCOPE.SUPPLIER_ONLY) {
    const { suppliers } = await detail(id);
    if (!suppliers.some((row) => row.eligible)) throw new AppError('Link an active supplier with a procurement price before publishing this product.', 409);
  }
  if (publication === 'draft' && product.catalogScope !== CATALOG_SCOPE.SUPPLIER_ONLY) {
    throw new AppError('Use inactive status for an existing customer listing.', 409);
  }
  const result = await Product.findOneAndUpdate({ _id: id, updatedAt: version }, {
    price, gst, moq, minOrderQty: moq, bulkPricing: tiers,
    ...(publication === 'publish' && { catalogScope: CATALOG_SCOPE.CUSTOMER, isActive: true }),
    ...(publication === 'inactive' && { isActive: false }),
  }, { new: true, runValidators: true }).select(productFields).lean();
  if (!result) throw new AppError('The product changed. Reload its details and try again.', 409);
  await logAction({ userId: actorId, action: 'CUSTOMER_LISTING_UPDATED', entity: 'Product', entityId: id, details: 'Updated commercial settings for the canonical product.' });
  await publishSuperAdminEvent('CUSTOMER_LISTING_UPDATED', { entityType: 'PRODUCT', entityId: id, actorId,
    businessKey: result.updatedAt.getTime(), status: publication, message: 'Customer pricing, tax or publication settings changed.' });
  return result;
}
