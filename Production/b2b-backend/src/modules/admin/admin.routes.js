import express from 'express';
import Joi from 'joi';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { successResponse } from '../../utils/responseHandler.js';
import { loadOperationsDashboard } from './operationsDashboard.service.js';
import * as adminController from './admin.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import { csrfProtection } from '../../middlewares/csrf.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { 
  updateUserStatusSchema, 
  createB2BCustomerSchema,
} from './admin.validation.js';

const router = express.Router();

router.use(protect, authorize('ADMIN', 'SUPER_ADMIN'));

router.get('/users', adminController.getUsers);
router.patch('/users/:id/vendor-contact', authorize('SUPER_ADMIN'), csrfProtection, validate(Joi.object({
  params: Joi.object({ id: Joi.string().hex().length(24).required() }),
  body: Joi.object({
    businessName: Joi.string().trim().min(2).max(200),
    ownerName: Joi.string().trim().min(2).max(100),
    email: Joi.string().email(),
    mobile: Joi.string().pattern(/^\d{10}$/),
  }).min(1).required(),
})), adminController.updateVendorContact);
router.post('/b2b-customers', validate(createB2BCustomerSchema), adminController.createB2BCustomer);
router.get('/approvals', adminController.getApprovals);
router.post('/approve/:id', csrfProtection, adminController.approveUser);
router.post('/reject/:id', csrfProtection, adminController.rejectUser);
router.get('/stats', adminController.getStats);
router.get('/operations-dashboard', validate(Joi.object({ query: Joi.object({
  period: Joi.string().valid('today', 'yesterday', 'last7', 'last30', 'month', 'custom'),
  start: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/),
  end: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/),
}) })), asyncHandler(async (req, res) => successResponse(res, await loadOperationsDashboard(req.query))));

router.patch(
  '/users/:id',
  csrfProtection,
  validate(updateUserStatusSchema),
  adminController.updateUserStatus
);

router.patch(
  '/users/:id/credit',
  adminController.updateUserCredit
);

export default router;
