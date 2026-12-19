import * as repo from './promotion.repository.js';
import Promotion from './promotion.model.js';
import Product from '../product/product.model.js';
import { CUSTOMER_CATALOG_SCOPE_FILTER } from '../../constants/catalogScope.js';
import { applyBestProductPromotion, calculateLinePricing } from '../../utils/bulkPricing.utils.js';
import { calculateLineTax, money, normalizeGstRate } from '../../utils/tax.utils.js';
import AppError from '../../errors/AppError.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { logAction } from '../audit/audit.service.js';

const effectiveStatus = (promotion, now = new Date()) => {
  if (promotion.status === 'PAUSED' || promotion.isActive === false) return 'PAUSED';
  if (promotion.endAt && new Date(promotion.endAt) <= now) return 'EXPIRED';
  if (promotion.expiresAt && new Date(promotion.expiresAt) <= now) return 'EXPIRED';
  if (promotion.startAt && new Date(promotion.startAt) > now) return 'SCHEDULED';
  return promotion.status === 'DRAFT' ? 'DRAFT' : 'ACTIVE';
};

const generatedCode = (data) =>
  (data.code || data.name || 'PROMO').toString().toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28)
    + (data.code ? '' : `-${Date.now().toString().slice(-6)}`);

export const getPromotions = async ({ page, limit = 20, search, status, sort = 'newest' } = {}) => {
  if (!page && !search && !status) {
    const rows = await repo.findAll();
    return rows.map((row) => ({ ...row.toObject(), effectiveStatus: effectiveStatus(row) }));
  }
  page = Number(page || 1);
  limit = Number(limit);
  const pattern = search && new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const now = new Date();
  const sortBy = sort === 'name' ? { name: 1, _id: 1 } : sort === 'oldest' ? { createdAt: 1, _id: 1 } : { createdAt: -1, _id: -1 };
  const [result] = await Promotion.aggregate([
    ...(pattern ? [{ $match: { $or: [{ name: pattern }, { code: pattern }] } }] : []),
    { $set: { effectiveStatus: { $switch: { branches: [
      { case: { $or: [{ $eq: ['$status', 'PAUSED'] }, { $eq: ['$isActive', false] }] }, then: 'PAUSED' },
      { case: { $or: ['endAt', 'expiresAt'].map((key) => ({ $and: [
        { $ne: [{ $ifNull: ['$' + key, null] }, null] }, { $lte: ['$' + key, now] },
      ] })) }, then: 'EXPIRED' },
      { case: { $gt: ['$startAt', now] }, then: 'SCHEDULED' },
      { case: { $eq: ['$status', 'DRAFT'] }, then: 'DRAFT' },
    ], default: 'ACTIVE' } } } },
    ...(status ? [{ $match: { effectiveStatus: status } }] : []),
    { $facet: { rows: [{ $sort: sortBy }, { $skip: (page - 1) * limit }, { $limit: limit }], total: [{ $count: 'count' }] } },
  ]);
  const total = result.total[0]?.count || 0;
  const rows = await Promotion.populate(result.rows, { path: 'productIds', select: 'name sku price' });
  return { promotions: rows, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
};

async function validateProductOffer(data) {
  if (!data.name?.trim()) throw new AppError('Offer name is required.', 400);
  if (!data.productIds?.length) throw new AppError('Select at least one customer product.', 400);
  if (data.discountType === 'PERCENTAGE' && data.value > 100) throw new AppError('Percentage cannot exceed 100.', 400);
  const products = await Product.find({
    _id: { $in: data.productIds }, ...CUSTOMER_CATALOG_SCOPE_FILTER, price: { $gt: 0 },
  }).select('name sku price gst moq minOrderQty bulkPricing').lean();
  if (products.length !== data.productIds.length) throw new AppError('Every selected product must have valid customer pricing.', 400);
  const invalid = data.discountType === 'FLAT' && products.find((product) => data.value > product.price);
  if (invalid) throw new AppError('The flat discount exceeds the selling price of ' + invalid.name + '.', 400);
  return products;
}

export async function previewPromotion({ quantity, ...data }) {
  const products = await validateProductOffer(data);
  return products.slice(0, 3).map((product) => {
    const qty = Math.max(quantity, product.minOrderQty || product.moq || 1);
    const base = calculateLinePricing(product, qty);
    const pricing = applyBestProductPromotion(product, qty, base, [data]);
    const tax = calculateLineTax(pricing.itemTotal, normalizeGstRate(product.gst));
    return { product: product.name, quantity: qty, original: money(pricing.basePrice * qty),
      discount: money(pricing.discountAmount), subtotal: money(pricing.itemTotal), tax, total: money(pricing.itemTotal + tax) };
  });
}

async function monitorOffer(promo, actorId, action) {
  await publishSuperAdminEvent('PROMOTION_CHANGED', { entityType: 'PROMOTION', entityId: promo._id, actorId,
    businessKey: action + ':' + promo.updatedAt.getTime(), status: promo.status, message: 'A catalogue offer was ' + action + '.' });
}

export const createPromotion = async (data) => {
  if (!data.value || !data.discountType) throw new AppError('Discount type and value are required', 400);
  if (data.startAt && data.endAt && new Date(data.endAt) <= new Date(data.startAt)) throw new AppError('End date must be after start date', 400);
  if (data.target === 'PRODUCTS') await validateProductOffer(data);
  const promo = await repo.create({ ...data, code: generatedCode(data), status: data.status || 'ACTIVE' });
  await logAction({ userId: data.actorId, action: 'PROMOTION_CREATED', entity: 'Promotion', entityId: promo._id, details: 'Promotion created', data: { code: promo.code } }).catch(() => {});
  await monitorOffer(promo, data.actorId, 'created');
  return promo;
};

export const updatePromotion = async (id, data, actorId) => {
  const existing = await repo.findById(id);
  if (!existing) throw new AppError('Promotion not found', 404);
  const next = { ...existing.toObject(), ...data };
  if (next.startAt && next.endAt && new Date(next.endAt) <= new Date(next.startAt)) throw new AppError('End date must be after start date', 400);
  if (next.target === 'PRODUCTS') await validateProductOffer(next);
  const promo = await repo.update(id, data);
  if (!promo) throw new AppError('Promotion not found', 404);
  await monitorOffer(promo, actorId, 'updated');
  return promo;
};

export const deletePromotion = async (id) => {
  const promo = await repo.findById(id);
  if (!promo) throw new AppError('Promotion not found', 404);
  return repo.remove(id);
};

export const togglePromotion = async (id, actorId) => {
  const promo = await repo.findById(id);
  if (!promo) throw new AppError('Promotion not found', 404);
  const updated = await repo.update(id, { isActive: !promo.isActive, status: promo.isActive ? 'PAUSED' : 'ACTIVE' });
  if (!updated) throw new AppError('Promotion not found', 404);
  await monitorOffer(updated, actorId, updated.isActive ? 'enabled' : 'disabled');
  return updated;
};

export const getEligiblePromotions = async (productIds) => {
  const rows = await repo.findEligibleForProducts(productIds);
  return rows.filter((row) => effectiveStatus(row) === 'ACTIVE');
};

export { effectiveStatus };

export const applyCoupon = async (code, amount) => {
  if (!code) {
    throw new AppError('Coupon code required', 400);
  }

  if (!amount || amount <= 0) {
    throw new AppError('Invalid amount', 400);
  }

  const promo = await repo.findByCode(code);

  if (!promo) throw new AppError('Invalid coupon', 400);

  // 🔥 Check expiry
  const status = effectiveStatus(promo);
  if (status !== 'ACTIVE') {
    throw new AppError(status === 'SCHEDULED' ? 'Coupon is not active yet' : 'Coupon expired', 400);
  }

  let discount = 0;

  if (promo.discountType === 'PERCENTAGE') {
    discount = (amount * promo.value) / 100;

    // 🔥 Apply max cap
    if (promo.maxDiscount) {
      discount = Math.min(discount, promo.maxDiscount);
    }
  } else {
    discount = promo.value;
  }

  // 🔥 Prevent negative final amount
  const finalAmount = Math.max(amount - discount, 0);

  return {
    originalAmount: amount,
    discount,
    finalAmount,
    code: promo.code,
  };
};
