import express from 'express';
import { csrfProtection } from '../../middlewares/csrf.middleware.js';
import * as controller from './promotion.controller.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { applyCouponSchema, createPromotionSchema, updatePromotionSchema, listPromotionSchema, previewPromotionSchema } from './promotion.validation.js';

import { protect } from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';

const router = express.Router();

router.get('/', protect, authorize('ADMIN', 'SUPER_ADMIN'), validate(listPromotionSchema), controller.getPromotions);
router.post('/preview', protect, authorize('ADMIN', 'SUPER_ADMIN'), csrfProtection, validate(previewPromotionSchema), controller.previewPromotion);
router.post('/', protect, authorize('ADMIN', 'SUPER_ADMIN'), csrfProtection, validate(createPromotionSchema), controller.createPromotion);
router.put('/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), csrfProtection, validate(updatePromotionSchema), controller.updatePromotion);
router.delete('/:id', protect, authorize('SUPER_ADMIN'), csrfProtection, controller.deletePromotion);
router.patch('/:id/toggle', protect, authorize('ADMIN', 'SUPER_ADMIN'), csrfProtection, controller.togglePromotion);

router.post('/apply', validate(applyCouponSchema), controller.applyCoupon);

export default router;
