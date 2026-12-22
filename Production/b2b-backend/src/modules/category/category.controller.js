import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './category.service.js';
import { successResponse } from '../../utils/responseHandler.js';
import { replaceStoredImage, applyUploadedImage } from '../../utils/imageUpload.utils.js';
import { logAction } from '../audit/audit.service.js';
import AppError from '../../errors/AppError.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';

function normalizeCategoryBody(body = {}) {
  const allowed = ['name', 'description', 'parentId', 'slug', 'isActive', 'image', 'imageUrl', 'imagePublicId'];
  const data = Object.fromEntries(allowed.filter((key) => Object.hasOwn(body, key)).map((key) => [key, body[key]]));

  if (data.isActive === 'true') data.isActive = true;
  if (data.isActive === 'false') data.isActive = false;
  if (data.parentId === '') data.parentId = null;

  return data;
}

export const createCategory = asyncHandler(async (req, res) => {
  let data = normalizeCategoryBody(req.body);

  if (req.file) {
    data = await applyUploadedImage(data, req.file, 'mokshith/categories');
  } else if (data.imageUrl) {
    // Pre-uploaded via /upload — persist URL on the category `image` field
    data.image = data.imageUrl;
    data.imagePublicId = data.imagePublicId || null;
  }
  delete data.imageUrl;

  const category = await service.createCategory(data);
  await logAction({ userId: req.user?._id, action: 'CATEGORY_CREATED', entity: 'Category', entityId: category?._id, details: 'Category created' }).catch(() => {});
  await publishSuperAdminEvent('CATEGORY_CREATED', { entityType: 'CATEGORY', entityId: category._id, actorId: req.user?._id,
    message: 'A catalogue category was created.' });
  successResponse(res, category, 'Category created');
});

export const getCategories = asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  const categories = await service.getCategories({ query: req.query });
  successResponse(res, categories);
});
export const getStaffCategories = asyncHandler(async (req, res) => successResponse(res, await service.getCategories({ staff: true, query: req.query })));

export const getCategoryById = asyncHandler(async (req, res) => {
  const category = await service.getCategoryById(req.params.id);
  if (category.procurementOnly || category.isActive === false) throw new AppError('Category not found', 404);
  successResponse(res, category);
});

export const updateCategory = asyncHandler(async (req, res) => {
  const existingCategory = await service.getCategoryById(req.params.id);
  const data = await replaceStoredImage(
    existingCategory,
    normalizeCategoryBody(req.body),
    req.file,
    'mokshith/categories'
  );
  delete data.imageUrl;

  const category = await service.updateCategory(req.params.id, data);
  await logAction({ userId: req.user?._id, action: 'CATEGORY_UPDATED', entity: 'Category', entityId: category?._id, details: 'Category updated' }).catch(() => {});
  await publishSuperAdminEvent('CATEGORY_UPDATED', { entityType: 'CATEGORY', entityId: category._id, actorId: req.user?._id,
    businessKey: category.updatedAt.getTime(), message: 'A catalogue category was updated.' });
  successResponse(res, category, 'Category updated');
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await service.deleteCategory(req.params.id, undefined, req.user?._id);
  await logAction({ userId: req.user?._id, action: 'CATEGORY_DELETED', entity: 'Category', entityId: category?._id, details: 'Category deleted' }).catch(() => {});
  successResponse(res, category, 'Category deleted');
});
