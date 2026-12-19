import express from 'express';
import { protect } from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import * as controller from './supplierOrder.controller.js';
import { orderIdSchema, supplierOrderIdSchema, createSupplierOrdersSchema, receiptSchema, transitionSupplierOrderSchema } from './supplierOrder.validation.js';
import { csrfProtection } from '../../middlewares/csrf.middleware.js';

const router = express.Router();
const staff = ['ADMIN', 'SUPER_ADMIN'];
router.get('/eligible-for-order/:orderId', protect, authorize(...staff), validate(orderIdSchema), controller.eligible);
router.get('/order/:orderId', protect, authorize(...staff), validate(orderIdSchema), controller.listForOrder);
router.post('/', protect, authorize('SUPER_ADMIN'), csrfProtection, validate(createSupplierOrdersSchema), controller.create);
router.post('/:id/send-whatsapp', protect, authorize('SUPER_ADMIN'), csrfProtection, validate(supplierOrderIdSchema), controller.whatsapp);
router.post('/:id/whatsapp-opened', protect, authorize('SUPER_ADMIN'), csrfProtection, validate(supplierOrderIdSchema), controller.whatsappOpened);
router.post('/:id/status', protect, authorize('SUPER_ADMIN'), csrfProtection, validate(transitionSupplierOrderSchema), controller.transition);
router.post('/:id/receipts', protect, authorize('SUPER_ADMIN'), csrfProtection, validate(receiptSchema), controller.receive);
export default router;
