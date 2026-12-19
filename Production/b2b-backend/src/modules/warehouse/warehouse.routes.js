import express from 'express';
import * as controller from './warehouse.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { csrfProtection } from '../../middlewares/csrf.middleware.js';
import { createWarehouseSchema, updateWarehouseSchema } from './warehouse.validation.js';

const router = express.Router();

router.post(
  '/',
  protect,
  authorize('ADMIN', 'SUPER_ADMIN'),
  csrfProtection,
  validate(createWarehouseSchema),
  controller.createWarehouse
);

router.get('/', protect, controller.getWarehouses);

router.put(
  '/:id',
  protect,
  authorize('ADMIN', 'SUPER_ADMIN'),
  csrfProtection,
  validate(updateWarehouseSchema),
  controller.updateWarehouse
);

router.delete(
  '/:id',
  protect,
  authorize('SUPER_ADMIN'),
  csrfProtection,
  controller.deleteWarehouse
);

export default router;
