import * as repo from './category.repository.js';
import AppError from '../../errors/AppError.js';
import Product from '../product/product.model.js';
import Category from './category.model.js';
import SupplierCategory from '../supplier/supplierCategory.model.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { buildPaginationMeta, parsePaginationParams } from '../../utils/pagination.js';

const nameCollation = { locale: 'en', strength: 2 };
const duplicateError = () => new AppError('Category already exists under this parent', 400);

async function assertCategoryName(name, parentId, except) {
  const filter = { name, parentId: parentId || null, ...(except && { _id: { $ne: except } }) };
  if (await Category.exists(filter).collation(nameCollation)) throw duplicateError();
}

const generateSlug = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const createCategory = async (data) => {
  const { name, parentId } = data;
  if (parentId && !data.procurementOnly && await Category.exists({ _id: parentId, procurementOnly: true })) {
    throw new AppError('Publish the parent procurement category before creating a customer category under it.', 409);
  }

  await assertCategoryName(name, parentId);
  try {
    return await repo.createCategory({ ...data, slug: data.slug || generateSlug(name) });
  } catch (error) {
    if (error.code === 11000) throw duplicateError();
    throw error;
  }
};

export const getCategories = async ({ staff = false, activeOnly = false, query = {} } = {}) => {
  const filter = staff ? {} : { procurementOnly: { $ne: true } };
  if (activeOnly) filter.isActive = { $ne: false };
  if (query.page === undefined && query.limit === undefined) return repo.findAllCategories(filter);
  const { page, limit, skip } = parsePaginationParams({ ...query, limit: query.limit ?? 10 });
  const term = String(query.search || '').trim().slice(0, 100);
  if (term) filter.name = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  if (staff && query.status === 'procurement') filter.procurementOnly = true;
  if (!staff && query.rootsOnly === 'true') filter.parentId = null;
  if (['active', 'inactive'].includes(query.status)) {
    filter.procurementOnly = { $ne: true };
    filter.isActive = query.status === 'active' ? { $ne: false } : false;
  }
  const sort = query.sort === 'updated' ? { updatedAt: -1, _id: -1 } : { name: 1, _id: 1 };
  const [categories, total] = await Promise.all([
    repo.findAllCategories(filter, { sort, skip, limit }),
    Category.countDocuments(filter),
  ]);
  return { categories, pagination: buildPaginationMeta(page, limit, total) };
};

export const getCategoryById = async (id) => {
  const category = await repo.findById(id);

  if (!category) throw new AppError('Category not found', 404);

  return category;
};

export const updateCategory = async (id, data) => {
  const category = await repo.findById(id);
  if (!category) throw new AppError('Category not found', 404);
  if (data.parentId && !category.procurementOnly && await Category.exists({ _id: data.parentId, procurementOnly: true })) {
    throw new AppError('Publish the parent procurement category before moving a customer category under it.', 409);
  }

  if (data.name || data.parentId !== undefined) {
    const parentId = data.parentId === undefined ? category.parentId?._id : data.parentId;
    await assertCategoryName(data.name || category.name, parentId, id);
  }
  try {
    return await repo.updateCategory(id, data);
  } catch (error) {
    if (error.code === 11000) throw duplicateError();
    throw error;
  }
};

export async function getCategoryDeletionBlocker(id) {
  const references = await Promise.all([
    Product.exists({ categoryId: id }),
    Category.exists({ parentId: id }),
    SupplierCategory.exists({ categoryId: id }),
  ]);
  return references.some(Boolean) ? 'Products, child categories, or supplier mappings reference this category.' : null;
}

export const deleteCategory = async (id, version, actorId) => {
  const category = await repo.findById(id);
  if (!category) throw new AppError('Category not found', 404);
  const blocker = await getCategoryDeletionBlocker(id);
  if (blocker) throw new AppError(blocker, 409, 'DELETE_DEPENDENCIES');
  if (!await repo.deleteCategory(id, version) && version) {
    throw new AppError('Category changed before deletion', 409, 'DELETE_TARGET_STALE');
  }
  await publishSuperAdminEvent('CATEGORY_DELETED', { entityType: 'CATEGORY', entityId: category._id, actorId,
    message: `Category ${category.name} was deleted.` });
  return category;
};
