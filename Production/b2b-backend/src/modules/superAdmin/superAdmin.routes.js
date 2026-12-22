import express from 'express';
import * as controller from './superAdmin.controller.js';
import * as operationsController from './operations.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { parseUpload } from '../../middlewares/upload.middleware.js';
import { csrfProtection } from '../../middlewares/csrf.middleware.js';
import { platformMonitoring } from '../../controllers/health.controller.js';
import { transactionQuerySchema, documentQuerySchema, createDocumentSchema, updateDocumentSchema, internalStaffSchema, internalStaffUpdateSchema, reportQuerySchema, platformConfigSchema } from './operations.validation.js';
import {
  updateUserRoleSchema,
  createAdminSchema,
  updateAdminSchema,
  createDeliveryAgentSchema,
  updateDeliveryAgentSchema,
  listStaffSchema,
  createSupplierAccountSchema,
} from './superAdmin.validation.js';
import {
  createSupplierSchema,
  updateSupplierSchema,
  updateSupplierStatusSchema,
  supplierIdSchema,
  listSuppliersSchema,
} from '../supplier/supplier.validation.js';
import {
  listSupplierProductsSchema,
  listSupplierCategoryProductsSchema,
  createSupplierProductSchema,
  createSupplierCategoryProductSchema,
  updateSupplierCategoryProductSchema,
  supplierCategoryProductIdSchema,
  searchSupplierProductsSchema,
  updateSupplierProductSchema,
  updateSupplierProductStatusSchema,
  supplierProductIdSchema,
  updateSupplierProductPriceSchema,
  listSupplierProductPriceHistorySchema,
  supplierComparisonSchema,
  listNetworkSupplierProductsSchema,
  listNetworkCategoriesSchema,
  updateSupplierDashboardSettingsSchema,
} from '../supplier/supplierProduct.validation.js';
import {
  listSupplierCategoriesSchema,
  createSupplierCategorySchema,
  supplierCategoryIdSchema,
  updateSupplierCategoryStatusSchema,
} from '../supplier/supplierCategory.validation.js';
import {
  procurementDemandQuerySchema,
  procurementPlanDateQuerySchema,
  createProcurementPlanSchema,
  procurementPlanIdSchema,
  updateProcurementPlanSchema,
  planSupplierOptionsSchema,
  demandProductSupplierAllocationSchema,
  listPurchaseRequestsSchema,
  purchaseRequestIdSchema,
  createPurchaseRequestSchema,
  updatePurchaseRequestSchema,
  submitPurchaseRequestSchema,
  acknowledgePurchaseRequestSchema,
  receivePurchaseRequestSchema,
} from '../procurement/procurement.validation.js';

const router = express.Router();

// 🔥 Only SUPER_ADMIN access
router.use(protect, authorize('SUPER_ADMIN'));
router.get('/monitoring', platformMonitoring);

// V2 Super Admin operations (financial views are read-only).
router.get('/transactions', validate(transactionQuerySchema), operationsController.getTransactions);
router.get('/report-analysis', validate(reportQuerySchema), operationsController.getReportAnalysis);
router.get('/company-documents', validate(documentQuerySchema), operationsController.getDocuments);
const documentUpload = parseUpload('file', { category: 'documents', memoryOnly: true });
router.post('/company-documents', csrfProtection, documentUpload, validate(createDocumentSchema), operationsController.uploadDocument);
router.patch('/company-documents/:id', csrfProtection, documentUpload, validate(updateDocumentSchema), operationsController.updateDocument);
router.get('/company-documents/:id/file', operationsController.downloadDocument);
router.delete('/company-documents/:id', csrfProtection, operationsController.archiveDocument);
router.get('/internal-staff', validate(listStaffSchema), operationsController.getInternalStaff);
router.post('/internal-staff', csrfProtection, validate(internalStaffSchema), operationsController.createInternalStaff);
router.patch('/internal-staff/:id', csrfProtection, validate(internalStaffUpdateSchema), operationsController.updateInternalStaff);

// 👤 Users
router.get('/users', controller.getUsers);
router.get('/admins', validate(listStaffSchema), controller.getAdmins);
router.post('/admins', validate(createAdminSchema), controller.createAdmin);
router.patch('/admins/:id', csrfProtection, validate(updateAdminSchema), controller.updateAdmin);
router.delete('/admins/:id', csrfProtection, controller.deleteAdmin);

router.get('/delivery-agents', validate(listStaffSchema), controller.getDeliveryAgents);
router.post('/delivery-agents', validate(createDeliveryAgentSchema), controller.createDeliveryAgent);
router.post('/suppliers/onboard', csrfProtection, validate(createSupplierAccountSchema), controller.createSupplierAccount);
router.get('/supplier-network/dashboard', controller.getSupplierNetworkDashboard);
router.get('/supplier-network/products', validate(listNetworkSupplierProductsSchema), controller.getSupplierNetworkProducts);
router.get('/supplier-network/categories', validate(listNetworkCategoriesSchema), controller.getSupplierNetworkCategories);
router.get('/supplier-network/settings', controller.getSupplierDashboardSettings);
router.patch('/supplier-network/settings', csrfProtection, validate(updateSupplierDashboardSettingsSchema), controller.updateSupplierDashboardSettings);
router.patch('/delivery-agents/:id', csrfProtection, validate(updateDeliveryAgentSchema), controller.updateDeliveryAgent);
router.delete('/delivery-agents/:id', csrfProtection, controller.deleteDeliveryAgent);

router.get(
  '/products/:productId/supplier-comparison',
  validate(supplierComparisonSchema),
  controller.getSupplierComparison
);
router.get(
  '/procurement/demand',
  validate(procurementDemandQuerySchema),
  controller.getProcurementDemand
);
router.get(
  '/procurement/plans/:id/products/:productId/suppliers',
  validate(planSupplierOptionsSchema),
  controller.getProcurementPlanSupplierOptions
);
router.post(
  '/procurement/plans/:id/confirm',
  validate(procurementPlanIdSchema),
  controller.confirmProcurementPlan
);
router.post(
  '/procurement/plans/:id/cancel',
  validate(procurementPlanIdSchema),
  controller.cancelProcurementPlan
);
router.get(
  '/procurement/plans/:id',
  validate(procurementPlanIdSchema),
  controller.getProcurementPlan
);
router.patch(
  '/procurement/plans/:id',
  validate(updateProcurementPlanSchema),
  controller.updateProcurementPlan
);
router.get(
  '/procurement/plans',
  validate(procurementPlanDateQuerySchema),
  controller.getProcurementPlanByDate
);
router.post(
  '/procurement/plans',
  validate(createProcurementPlanSchema),
  controller.createProcurementPlan
);
router.get(
  '/procurement/demand/:date/products/:productId/suppliers',
  validate(demandProductSupplierAllocationSchema),
  controller.getDemandProductSupplierAllocation
);
router.get(
  '/procurement/purchase-requests',
  validate(listPurchaseRequestsSchema),
  controller.listPurchaseRequests
);
router.post(
  '/procurement/purchase-requests',
  validate(createPurchaseRequestSchema),
  controller.createPurchaseRequest
);
router.get(
  '/procurement/purchase-requests/:id',
  validate(purchaseRequestIdSchema),
  controller.getPurchaseRequest
);
router.patch(
  '/procurement/purchase-requests/:id',
  validate(updatePurchaseRequestSchema),
  controller.updatePurchaseRequest
);
router.patch(
  '/procurement/purchase-requests/:id/submit',
  validate(submitPurchaseRequestSchema),
  controller.submitPurchaseRequest
);
router.patch(
  '/procurement/purchase-requests/:id/cancel',
  validate(purchaseRequestIdSchema),
  controller.cancelPurchaseRequest
);
router.patch(
  '/procurement/purchase-requests/:id/acknowledge',
  validate(acknowledgePurchaseRequestSchema),
  controller.acknowledgePurchaseRequest
);
router.patch(
  '/procurement/purchase-requests/:id/receive',
  validate(receivePurchaseRequestSchema),
  controller.receivePurchaseRequest
);
router.get('/suppliers', validate(listSuppliersSchema), controller.getSuppliers);
router.post('/suppliers', csrfProtection, validate(createSupplierSchema), controller.createSupplier);
router.get(
  '/suppliers/:id/categories',
  validate(listSupplierCategoriesSchema),
  controller.getSupplierCategories
);
router.get(
  '/suppliers/:id/categories/:categoryId/products',
  validate(listSupplierCategoryProductsSchema),
  controller.getSupplierCategoryProducts
);
router.post(
  '/suppliers/:id/categories/:categoryId/products',
  csrfProtection,
  validate(createSupplierCategoryProductSchema),
  controller.createSupplierCategoryProduct
);
router.patch(
  '/suppliers/:id/categories/:categoryId/products/:mappingId',
  csrfProtection,
  validate(updateSupplierCategoryProductSchema),
  controller.updateSupplierCategoryProduct
);
router.delete(
  '/suppliers/:id/categories/:categoryId/products/:mappingId',
  csrfProtection,
  validate(supplierCategoryProductIdSchema),
  controller.removeSupplierCategoryProduct
);
router.post(
  '/suppliers/:id/categories',
  csrfProtection,
  validate(createSupplierCategorySchema),
  controller.createSupplierCategory
);
router.patch(
  '/suppliers/:id/categories/:mappingId/status',
  csrfProtection,
  validate(updateSupplierCategoryStatusSchema),
  controller.updateSupplierCategoryStatus
);
router.get(
  '/suppliers/:id/categories/:mappingId',
  validate(supplierCategoryIdSchema),
  controller.getSupplierCategory
);
router.get(
  '/suppliers/:id/products/search',
  validate(searchSupplierProductsSchema),
  controller.searchSupplierProducts
);
router.get('/suppliers/:id/products', validate(listSupplierProductsSchema), controller.getSupplierProducts);
router.post('/suppliers/:id/products', csrfProtection, validate(createSupplierProductSchema), controller.createSupplierProduct);
router.patch(
  '/suppliers/:id/products/:mappingId/status',
  csrfProtection,
  validate(updateSupplierProductStatusSchema),
  controller.updateSupplierProductStatus
);
router.patch(
  '/suppliers/:id/products/:mappingId/price',
  csrfProtection,
  validate(updateSupplierProductPriceSchema),
  controller.updateSupplierProductPrice
);
router.get(
  '/suppliers/:id/products/:mappingId/price-history',
  validate(listSupplierProductPriceHistorySchema),
  controller.getSupplierProductPriceHistory
);
router.get(
  '/suppliers/:id/products/:mappingId',
  validate(supplierProductIdSchema),
  controller.getSupplierProduct
);
router.patch(
  '/suppliers/:id/products/:mappingId',
  csrfProtection,
  validate(updateSupplierProductSchema),
  controller.updateSupplierProduct
);
router.delete(
  '/suppliers/:id/products/:mappingId',
  csrfProtection,
  validate(supplierProductIdSchema),
  controller.removeSupplierProduct
);
router.patch('/suppliers/:id/status', csrfProtection, validate(updateSupplierStatusSchema), controller.updateSupplierStatus);
router.get('/suppliers/:id', validate(supplierIdSchema), controller.getSupplier);
router.patch('/suppliers/:id', csrfProtection, validate(updateSupplierSchema), controller.updateSupplier);
router.delete('/suppliers/:id', csrfProtection, validate(supplierIdSchema), controller.deleteSupplier);

// 🔄 Change role
router.patch(
  '/users/:id/role',
  validate(updateUserRoleSchema),
  controller.updateUserRole
);

// 📊 System stats
router.get('/stats', controller.getStats);
router.get('/metrics', controller.getMetrics);
router.get('/audit-logs', controller.getAuditLogs);
router.get('/audit-logs/export', controller.exportAuditLogs);

// ⚙️ Config
router.get('/config', controller.getConfig);
router.post('/config', csrfProtection, controller.updateConfig);
router.patch('/config/platform', csrfProtection, validate(platformConfigSchema), controller.updateConfig);

// 🛍️ Catalog
router.get('/categories', controller.getCategories);
router.post('/categories', controller.createCategory);
router.patch('/categories/:id', controller.updateCategory);
router.delete('/categories/:id', controller.deleteCategory);

export default router;
