import express from 'express';
import Joi from 'joi';
import multer from 'multer';
import { protect } from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import * as controller from './supplierOrder.controller.js';
import { orderIdSchema, supplierOrderIdSchema, createSupplierOrdersSchema, receiptSchema, receiptEvidenceSchema, transitionSupplierOrderSchema, communicationFailureSchema } from './supplierOrder.validation.js';
import { csrfProtection } from '../../middlewares/csrf.middleware.js';
import AppError from '../../errors/AppError.js';

const router = express.Router();
const staff = ['ADMIN', 'SUPER_ADMIN'];
const receiveUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 1024 * 1024, files: 1, fields: 1, fieldSize: 24000 } }).single('evidence');
function parseReceipt(req, res, next) {
  if (!req.is('multipart/form-data')) return next();
  return receiveUpload(req, res, (error) => {
    if (error) return next(new AppError('Attach one JPEG, PNG or PDF up to 1 MB.', 400));
    try {
      const body = JSON.parse(req.body.payload);
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Invalid receipt');
      req.body = body;
      return next();
    } catch {
      return next(new AppError('Invalid receipt details.', 400));
    }
  });
}
router.get('/mine', protect, authorize('SUPPLIER'), validate(Joi.object({ query: Joi.object({
  page: Joi.number().integer().min(1), limit: Joi.number().integer().min(1).max(50),
}) })), controller.own);
router.get('/eligible-for-order/:orderId', protect, authorize(...staff), validate(orderIdSchema), controller.eligible);
router.get('/order/:orderId', protect, authorize(...staff), validate(orderIdSchema), controller.listForOrder);
router.post('/', protect, authorize('SUPER_ADMIN'), csrfProtection, validate(createSupplierOrdersSchema), controller.create);
router.post('/:id/send-whatsapp', protect, authorize(...staff), csrfProtection, validate(supplierOrderIdSchema), controller.whatsapp);
router.post('/:id/whatsapp-opened', protect, authorize(...staff), csrfProtection, validate(supplierOrderIdSchema), controller.whatsappOpened);
router.post('/:id/send-email', protect, authorize(...staff), csrfProtection, validate(supplierOrderIdSchema), controller.dispatchEmail);
router.post('/:id/compose-email', protect, authorize(...staff), csrfProtection, validate(supplierOrderIdSchema), controller.email);
router.post('/:id/communication-failure', protect, authorize(...staff), csrfProtection, validate(communicationFailureSchema), controller.communicationFailure);
router.post('/:id/status', protect, authorize(...staff, 'SUPPLIER'), csrfProtection, validate(transitionSupplierOrderSchema), controller.transition);
router.get('/:id/receipt-evidence/:evidenceId', protect, authorize(...staff), validate(receiptEvidenceSchema), controller.receiptEvidence);
router.post('/:id/receipts', protect, authorize(...staff), csrfProtection, parseReceipt, validate(receiptSchema, { normalizeBody: false }), controller.receive);
router.post('/:id/payment', protect, authorize('SUPER_ADMIN'), csrfProtection, validate(Joi.object({
  params: Joi.object({ id: Joi.string().hex().length(24).required() }).required(),
  body: Joi.object({ method: Joi.string().valid('BANK_TRANSFER').required() }).required(),
})), controller.initiatePayment);
export default router;
