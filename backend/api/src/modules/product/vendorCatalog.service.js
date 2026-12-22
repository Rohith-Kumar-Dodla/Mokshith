import mongoose from 'mongoose';
import Product from './product.model.js';
import Category from '../category/category.model.js';
import Supplier from '../supplier/supplier.model.js';
import SupplierProduct from '../supplier/supplierProduct.model.js';
import Inventory from '../inventory/inventory.model.js';
import Promotion from '../promotion/promotion.model.js';
import { availableStockExpression } from '../inventory/inventory.service.js';
import { CUSTOMER_CATALOG_SCOPE_FILTER } from '../../constants/catalogScope.js';
import { getHomepage, getCollectionProductIds } from '../settings/homepage.service.js';
import AppError from '../../errors/AppError.js';

const id = value => {
  if (!mongoose.isValidObjectId(value)) throw new AppError('Invalid catalogue reference.', 400);
  return new mongoose.Types.ObjectId(value);
};
const list = value => (Array.isArray(value) ? value : value ? [value] : []).slice(0, 50);
const pattern = value => new RegExp(String(value).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
const number = value => value !== undefined && value !== '' && Number.isFinite(Number(value)) && Number(value) >= 0 ? Number(value) : null;
const mappingFilter = { availabilityStatus: 'ACTIVE', catalogRemovedAt: null };
const supplierFilter = { status: 'ACTIVE', archivedAt: null, isDeleted: { $ne: true } };
const publicProduct = { isActive: true, catalogRemovedAt: null, ...CUSTOMER_CATALOG_SCOPE_FILTER };

async function includeSubcategories(ids) {
  const found = new Map(ids.map(value => [String(value), value]));
  let parents = ids;
  while (parents.length) {
    const children = await Category.distinct('_id', { parentId: { $in: parents }, isActive: { $ne: false }, procurementOnly: { $ne: true } });
    parents = children.filter(value => !found.has(String(value)));
    parents.forEach(value => found.set(String(value), value));
  }
  return [...found.values()];
}

export async function vendorProductSuppliers(productId) {
  const ids = await SupplierProduct.distinct('supplierId', { ...mappingFilter, productId });
  return Supplier.find({ ...supplierFilter, _id: { $in: ids } }).select('supplierName companyName').sort({ supplierName: 1 }).lean();
}

export async function getVendorCatalog(query, { skip, limit, page }) {
  const hidden = await Category.distinct('_id', { $or: [{ isActive: false }, { procurementOnly: true }] });
  const visibility = { ...publicProduct, categoryId: { $nin: hidden } };
  const clauses = [visibility];
  const config = await getHomepage();
  const brands = (config.brands || []).filter(brand => brand.active && brand.productIds?.length);
  const brandByProduct = new Map(brands.flatMap(brand => brand.productIds.map(productId => [String(productId), brand.name])));
  const categoryIds = list(query.categoryId).map(id);
  if (categoryIds.length) clauses.push({ categoryId: { $in: query.exactCategory === '1' ? categoryIds : await includeSubcategories(categoryIds) } });
  if (query.collection) {
    if (typeof query.collection !== 'string' || !/^[a-z0-9-]{1,100}$/.test(query.collection)) throw new AppError('Invalid collection', 400);
    clauses.push({ _id: { $in: (await getCollectionProductIds(query.collection)).map(id) } });
  }
  const selectedBrands = list(query.brand ?? query['brand[]']);
  if (selectedBrands.length) clauses.push({ _id: { $in: brands.filter(brand => selectedBrands.includes(brand.name)).flatMap(brand => brand.productIds.map(id)) } });
  const regex = query.search && String(query.search).trim() ? pattern(String(query.search).trim()) : null;
  if (regex) {
    const matchingCategories = await includeSubcategories(await Category.distinct('_id', { name: regex, isActive: { $ne: false }, procurementOnly: { $ne: true } }));
    clauses.push({ $or: [{ name: regex }, { sku: regex }, { categoryId: { $in: matchingCategories } },
      { _id: { $in: brands.filter(brand => regex.test(brand.name)).flatMap(brand => brand.productIds.map(id)) } }] });
  }
  if (query.supplierId) {
    const supplierId = id(query.supplierId);
    const supplier = await Supplier.exists({ ...supplierFilter, _id: supplierId });
    const productIds = supplier ? await SupplierProduct.distinct('productId', { ...mappingFilter, supplierId }) : [];
    clauses.push({ _id: { $in: productIds } });
  }
  if (query.excludeId) clauses.push({ _id: { $ne: id(query.excludeId) } });
  const min = number(query.min), max = number(query.max);
  if (min != null || max != null) clauses.push({ price: { ...(min != null && { $gte: min }), ...(max != null && { $lte: max }) } });
  const now = new Date();
  const pipeline = [
    { $match: { $and: clauses } },
    { $lookup: { from: Inventory.collection.name, localField: '_id', foreignField: 'productId', pipeline: [
      { $project: { free: availableStockExpression(now) } }, { $group: { _id: null, stock: { $sum: '$free' } } },
    ], as: 'inventoryAvailability' } },
    { $set: { stock: { $ifNull: [{ $first: '$inventoryAvailability.stock' }, 0] }, orderMinimum: { $ifNull: ['$moq', { $ifNull: ['$minOrderQty', 1] }] } } },
    { $set: { purchasable: { $gte: ['$stock', '$orderMinimum'] } } },
  ];
  if (regex) pipeline.push({ $set: { nameMatch: { $regexMatch: { input: { $ifNull: ['$name', ''] }, regex } } } });
  if (query.availability === 'in_stock') pipeline.push({ $match: { stock: { $gt: 0 } } });
  if (query.availability === 'purchasable') pipeline.push({ $match: { purchasable: true } });
  if (query.availability === 'out_of_stock') pipeline.push({ $match: { stock: { $lte: 0 } } });
  const maxMoq = number(query.maxMoq);
  if (maxMoq != null) pipeline.push({ $match: { orderMinimum: { $lte: maxMoq } } });
  if (query.bulk === '1' || query.offers === '1') {
    pipeline.push({ $lookup: { from: Promotion.collection.name, localField: '_id', foreignField: 'productIds', pipeline: [
      { $match: { isActive: true, status: { $nin: ['PAUSED', 'DRAFT'] }, value: { $gt: 0 },
        $and: [{ $or: [{ startAt: null }, { startAt: { $lte: now } }] }, { $or: [{ endAt: null }, { endAt: { $gt: now } }] }, { $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] }] } },
      { $project: { minimumQuantity: 1, promotionKind: 1 } },
    ], as: 'currentOffers' } });
    const eligibleTier = { $anyElementTrue: [{ $map: { input: { $ifNull: ['$bulkPricing', []] }, as: 'tier', in: { $and: [
      { $gt: ['$$tier.price', 0] }, { $lt: ['$$tier.price', '$price'] }, { $lte: [{ $max: ['$$tier.minQuantity', '$orderMinimum'] }, '$stock'] },
    ] } } }] };
    const eligibleOffer = { $anyElementTrue: [{ $map: { input: '$currentOffers', as: 'offer', in: { $and: [
      ...(query.bulk === '1' ? [{ $eq: ['$$offer.promotionKind', 'BULK'] }] : []),
      { $lte: [{ $max: [{ $ifNull: ['$$offer.minimumQuantity', 1] }, '$orderMinimum'] }, '$stock'] },
    ] } } }] };
    pipeline.push({ $match: { purchasable: true, $expr: { $or: [eligibleTier, eligibleOffer] } } });
  }
  const sort = { price_low: { price: 1, _id: 1 }, price_high: { price: -1, _id: 1 }, newest: { createdAt: -1, _id: -1 } }[query.sort] || { ...(regex && { nameMatch: -1 }), purchasable: -1, createdAt: -1, _id: -1 };
  pipeline.push({ $facet: {
    rows: [{ $sort: sort }, { $skip: skip }, { $limit: limit }, { $project: { name: 1, sku: 1, price: 1, stock: 1, categoryId: 1, image: 1, imageUrl: 1, images: 1, unit: 1, packSize: 1, minOrderQty: 1, moq: 1, gst: 1, isActive: 1, updatedAt: 1, createdAt: 1, bulkPricing: 1, mrp: 1 } }],
    count: [{ $count: 'total' }],
  } });
  const [result] = await Product.aggregate(pipeline).option({ maxTimeMS: 10000 });
  const products = await Product.populate(result?.rows || [], { path: 'categoryId', select: 'name' });
  let facets;
  if (page === 1) {
    const mapped = await SupplierProduct.aggregate([{ $match: mappingFilter },
      { $lookup: { from: Product.collection.name, localField: 'productId', foreignField: '_id', pipeline: [{ $match: visibility }, { $project: { _id: 1 } }], as: 'publicProduct' } },
      { $match: { 'publicProduct.0': { $exists: true } } }, { $group: { _id: '$supplierId' } }]).option({ maxTimeMS: 5000 });
    facets = { brands: brands.map(brand => brand.name).sort(), suppliers: await Supplier.find({ ...supplierFilter, _id: { $in: mapped.map(row => row._id) } }).select('supplierName companyName').sort({ supplierName: 1 }).lean() };
  }
  return { products: products.map(product => ({ ...product, brand: brandByProduct.get(String(product._id)) || null })), total: result?.count?.[0]?.total || 0, facets };
}
