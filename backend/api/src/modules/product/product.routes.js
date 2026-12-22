import express from 'express';
import * as controller from './product.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { requirePermission, requireRole, requireOwnershipOr } from '../../middlewares/permission.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { createProductSchema, deleteProductSchema, updateProductSchema, updateStockSchema, updateStatusSchema } from './product.validation.js';
import { uploadImageToCloud } from '../../middlewares/upload.middleware.js';
import { clearCacheMiddleware } from '../../middlewares/cache.middleware.js';
import { csrfProtection } from '../../middlewares/csrf.middleware.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { ROLES } from '../../constants/roles.js';

const router = express.Router();
const vendorDiscoveryAccess = (req, res, next) => {
  if (req.query.discovery !== 'vendor') return next();
  return authenticate(req, res, error => error ? next(error) : requireRole(ROLES.VENDOR, ROLES.B2B_CUSTOMER, ROLES.B2C_CUSTOMER)(req, res, next));
};

// List/detail — no Redis cache (admin catalog changes frequently)
router.get('/', vendorDiscoveryAccess, controller.getProducts);
router.get('/:id', vendorDiscoveryAccess, controller.getProductById);
router.get(
  '/:id/supplier-comparison',
  authenticate,
  requireRole(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  controller.getSupplierComparison
);

// Super Admin retains legacy catalogue maintenance access.
router.post(
  '/',
  authenticate,
  csrfProtection,
  requireRole(ROLES.SUPER_ADMIN),
  requirePermission(PERMISSIONS.PRODUCTS_CREATE),
  uploadImageToCloud('image'),
  validate(createProductSchema),
  controller.createProduct,
  clearCacheMiddleware(['cache:*products*', 'cache:*categories*'])
);

// VENDOR (own products) or ADMIN: Update product (CSRF protected)
router.put(
  '/:id',
  authenticate,
  csrfProtection,
  controller.loadProduct, // Loads product into req.product
  requireOwnershipOr('product', 'vendorId', PERMISSIONS.PRODUCTS_UPDATE),
  uploadImageToCloud('image'),
  validate(updateProductSchema),
  controller.updateProduct,
  clearCacheMiddleware(['cache:*products*', 'cache:*categories*'])
);

// Destructive catalog administration is SUPER_ADMIN-only. The service archives
// referenced products instead of physically removing commerce history.
router.delete(
  '/:id',
  authenticate,
  csrfProtection,
  requireRole(ROLES.SUPER_ADMIN),
  requirePermission(PERMISSIONS.PRODUCTS_DELETE),
  validate(deleteProductSchema),
  controller.deleteProduct,
  clearCacheMiddleware(['cache:*products*', 'cache:*categories*'])
);

// VENDOR (own products) or ADMIN: Update stock (CSRF protected)
router.patch(
  '/:id/stock',
  authenticate,
  csrfProtection,
  controller.loadProduct,
  requireOwnershipOr('product', 'vendorId', PERMISSIONS.INVENTORY_UPDATE),
  validate(updateStockSchema),
  controller.updateStock,
  clearCacheMiddleware(['cache:*products*', 'cache:product:*'])
);

// ADMIN/SUPER_ADMIN: Update status
router.patch(
  '/:id/status',
  authenticate,
  csrfProtection,
  requireRole(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  validate(updateStatusSchema),
  controller.updateStatus
);

export default router;
