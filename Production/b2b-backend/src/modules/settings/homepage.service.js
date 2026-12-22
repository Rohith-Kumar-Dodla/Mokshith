import Joi from 'joi';
import { randomUUID } from 'node:crypto';
import AppError from '../../errors/AppError.js';
import { getSetting, insertSetting, replaceSetting } from './settings.repository.js';
import Product from '../product/product.model.js';
import Category from '../category/category.model.js';
import Promotion from '../promotion/promotion.model.js';
import { CUSTOMER_CATALOG_SCOPE_FILTER } from '../../constants/catalogScope.js';
import { privateMediaFolders } from '../../utils/privateMedia.js';

const key = 'homepageMerchandising';
const empty = { categoryIds: [], productIds: [], brands: [] };
const reservedSlugs = new Set(['original-brands', 'homepage-offers']);
const id = Joi.string().hex().length(24).lowercase();
const image = Joi.string().max(1000).custom((value, helpers) => {
  const publicPath = pathname => !pathname.split('/').some(segment => privateMediaFolders.has(segment.toLowerCase()) || segment === '..');
  if (/^\/uploads\/[\w./-]+$/.test(value) && publicPath(value)) return value;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash && publicPath(decodeURIComponent(url.pathname))) return value;
  } catch { /* Invalid media URL */ }
  return helpers.error('any.invalid');
}).allow('');
const storeUrl = host => Joi.string().uri({ scheme: ['https'] }).custom((value, helpers) => {
  const url = new URL(value);
  return url.hostname === host && !url.username && !url.password && (host === 'play.google.com' ? url.pathname === '/store/apps/details' && Boolean(url.searchParams.get('id')) : /\/id\d+/.test(url.pathname)) ? value : helpers.error('any.invalid');
}).allow('');
const brandFields = {
  name: Joi.string().trim().max(100).required(),
  logo: image.required(),
  description: Joi.string().trim().max(500).allow(''),
  active: Joi.boolean().default(true),
  visible: Joi.boolean().default(true),
  productIds: Joi.array().items(id).unique().max(200).default([]),
};
const brandInput = Joi.object({ ...brandFields, logo: image.invalid('').required() }).required();
const brandUpdateInput = brandInput.keys({ name: brandFields.name.optional(), logo: image.optional() }).min(1);
const brandOrderInput = Joi.object({ before: Joi.string().max(100).required() }).required();

export const homepageSchema = Joi.object({
  categoryIds: Joi.array().items(id).unique().max(12).default([]),
  productIds: Joi.array().items(id).unique().max(12).default([]),
  brands: Joi.array().items(Joi.object({
    ...brandFields,
    slug: Joi.string().pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100).required(),
    createdAt: Joi.date().iso().optional(), updatedAt: Joi.date().iso().optional(),
  })).unique('slug').max(50).default([]),
  campaign: Joi.object({
    active: Joi.boolean().default(false), title: Joi.string().trim().max(100).required(),
    description: Joi.string().trim().max(300).required(),
    startAt: Joi.date().iso().required(), endAt: Joi.date().iso().greater(Joi.ref('startAt')).required(),
    categoryIds: Joi.array().items(id).unique().max(4).default([]),
    image: image.default(''),
    ctaLabel: Joi.string().trim().max(60).default('Explore the catalogue'),
    ctaCategoryId: id.allow('').default(''),
    promotionId: id.allow('').default(''),
  }).optional(),
  app: Joi.object({
    visible: Joi.boolean().default(true), headline: Joi.string().trim().max(100).required(),
    description: Joi.string().trim().max(300).required(), image: image.default(''),
    androidAvailable: Joi.boolean().default(false), iosAvailable: Joi.boolean().default(false),
    androidUrl: storeUrl('play.google.com').default(''), iosUrl: storeUrl('apps.apple.com').default(''),
  }).optional(),
});

export function validateHomepage(value) {
  const result = homepageSchema.validate(value, { abortEarly: false });
  if (result.error) throw new AppError(result.error.message, 400);
  const ids = result.value.brands.flatMap(brand => brand.productIds);
  if (result.value.brands.some(brand => reservedSlugs.has(brand.slug))) throw new AppError('Reserved brand slug', 400);
  const names = result.value.brands.map(brand => brand.name.normalize('NFKC').toLowerCase());
  if (new Set(names).size !== names.length) throw new AppError('A brand with this name already exists', 409);
  if (new Set(ids).size !== ids.length) throw new AppError('A product may belong to only one brand', 400);
  if (result.value.productIds.some(id => !ids.includes(id))) throw new AppError('Featured products must belong to a brand', 400);
  if (result.value.app && (result.value.app.androidAvailable && !result.value.app.androidUrl || result.value.app.iosAvailable && !result.value.app.iosUrl)) throw new AppError('Available apps require store URLs', 400);
  return result.value;
}

export async function getHomepage() {
  const setting = await getSetting(key);
  return setting?.value || empty;
}

export async function changeHomepage(transform) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const snapshot = await getSetting(key).lean();
    const value = await transform(snapshot?.value || empty);
    if (snapshot) {
      const saved = await replaceSetting(snapshot, value);
      if (saved) return saved;
    } else {
      try { return await insertSetting(key, value); }
      catch (error) { if (error.code !== 11000) throw error; }
    }
  }
  throw new AppError('Homepage settings changed. Try again.', 409);
}

export function saveBrand(input, slug) {
  const schema = slug ? brandUpdateInput : brandInput;
  const { value, error } = schema.validate(input, { abortEarly: false, noDefaults: Boolean(slug) });
  if (error) throw new AppError(error.message, 400);
  return changeHomepage(async config => {
    const previous = config.brands.find(brand => brand.slug === slug);
    if (slug && !previous) throw new AppError('Brand not found', 404);
    const base = (value.name || previous.name).normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').slice(0, 80).replace(/^-|-$/g, '') || 'brand';
    const used = candidate => reservedSlugs.has(candidate) || config.brands.some(brand => brand.slug === candidate);
    const brandSlug = slug || (used(base) ? `${base}-${randomUUID().slice(0, 8)}` : base);
    const now = new Date();
    const brand = { ...previous, ...value, logo: value.logo || previous?.logo || '', slug: brandSlug,
      createdAt: previous?.createdAt || now, updatedAt: now };
    const brands = previous ? config.brands.map(item => item.slug === slug ? brand : item) : [...config.brands, brand];
    const previousProducts = previous?.productIds ?? [];
    const nextProducts = brand.productIds ?? [];
    const productIds = config.productIds.filter(id => !previousProducts.includes(id) || nextProducts.includes(id));
    const validated = validateHomepage({ ...config, brands, productIds });
    const addedIds = nextProducts.filter(id => !previousProducts.includes(id));
    if (addedIds.length && await Product.countDocuments({ _id: { $in: addedIds }, ...CUSTOMER_CATALOG_SCOPE_FILTER }) !== addedIds.length) {
      throw new AppError('Select existing customer catalogue products', 400);
    }
    return validated;
  });
}

export function deleteBrand(slug) {
  return changeHomepage(config => {
    const brand = config.brands.find(item => item.slug === slug);
    if (!brand) throw new AppError('Brand not found', 404);
    if (brand.productIds.length) throw new AppError('Remove associated products before deleting this brand.', 409);
    return validateHomepage({ ...config, brands: config.brands.filter(item => item.slug !== slug) });
  });
}

export function moveBrand(slug, input) {
  const { value, error } = brandOrderInput.validate(input);
  if (error) throw new AppError(error.message, 400);
  return changeHomepage(config => {
    const brand = config.brands.find(item => item.slug === slug);
    if (!brand || !config.brands.some(item => item.slug === value.before)) throw new AppError('Brand not found', 404);
    if (slug === value.before) return config;
    const brands = config.brands.filter(item => item.slug !== slug);
    brands.splice(brands.findIndex(item => item.slug === value.before), 0, brand);
    return { ...config, brands };
  });
}

export async function activeHomepagePromotion(promotionId) {
  if (!promotionId) return null;
  const now = new Date();
  return Promotion.findOne({ _id: promotionId, isActive: true, status: 'ACTIVE',
    $and: [{ $or: [{ startAt: null }, { startAt: { $lte: now } }] },
      { $or: [{ endAt: null }, { endAt: { $gt: now } }] },
      { $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] }] }).select('productIds name message').lean();
}

export async function getCollectionProductIds(collection) {
  const config = await getHomepage();
  if (collection === 'homepage-offers') {
    const campaign = config.campaign;
    if (!campaign?.active || new Date(campaign.startAt) > new Date() || new Date(campaign.endAt) <= new Date()) return [];
    return (await activeHomepagePromotion(campaign.promotionId))?.productIds || [];
  }
  const brands = config.brands.filter(brand => brand.active);
  return collection === 'original-brands' ? brands.flatMap(brand => brand.productIds) :
    brands.find(brand => brand.slug === collection)?.productIds || [];
}


export async function prepareHomepage(value, previous, preserveBrands = false) {
  const config = validateHomepage(value);
  const categoryIds = [...new Set([...config.categoryIds, ...(config.campaign?.categoryIds || []), config.campaign?.ctaCategoryId].filter(Boolean))];
  if (config.campaign?.promotionId && !await Promotion.exists({ _id: config.campaign.promotionId })) throw new AppError('Select an existing promotion', 400);
  const productIds = config.brands.flatMap(brand => brand.productIds);
  const [categories, products] = await Promise.all([
    Category.countDocuments({ _id: { $in: categoryIds }, procurementOnly: { $ne: true } }),
    Product.countDocuments({ _id: { $in: productIds }, ...CUSTOMER_CATALOG_SCOPE_FILTER }),
  ]);
  if (categories !== categoryIds.length || products !== productIds.length) {
    throw new AppError('Select existing customer catalogue categories and products', 400);
  }
  const now = new Date();
  config.brands = config.brands.map(brand => {
    const old = previous.brands.find(row => row.slug === brand.slug);
    return { ...brand, createdAt: old?.createdAt || now, updatedAt: (preserveBrands && old?.updatedAt) || now };
  });
  return config;
}
