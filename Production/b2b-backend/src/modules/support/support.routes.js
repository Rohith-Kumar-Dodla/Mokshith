import express from 'express';
import * as controller from './support.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { csrfProtection } from '../../middlewares/csrf.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import {
  createTicketSchema,
  replyTicketSchema,
  updateTicketStatusSchema,
  listTicketsSchema,
  markTicketReadSchema,
  assignTicketSchema,
  ticketIdSchema,
} from './support.validation.js';

const router = express.Router();

router.get('/contact', protect, controller.getContactInfo);

router.post('/', protect, authorize('VENDOR', 'B2B_CUSTOMER', 'B2C_CUSTOMER'), csrfProtection, validate(createTicketSchema), controller.createTicket);
router.get('/my-tickets', protect, authorize('VENDOR', 'B2B_CUSTOMER', 'B2C_CUSTOMER'), controller.getMyTickets);

router.get(
  '/all',
  protect,
  authorize('ADMIN', 'SUPER_ADMIN'),
  validate(listTicketsSchema),
  controller.getAllTickets
);

router.get('/assignees', protect, authorize('ADMIN', 'SUPER_ADMIN'), controller.getAssignableAdmins);
router.get('/:id', protect, validate(ticketIdSchema), controller.getTicketById);
router.post('/:id/reply', protect, csrfProtection, validate(replyTicketSchema), controller.replyToTicket);
router.patch('/:id/read', protect, authorize('ADMIN', 'SUPER_ADMIN'), csrfProtection, validate(markTicketReadSchema), controller.markTicketRead);
router.patch(
  '/:id/status',
  protect,
  authorize('ADMIN', 'SUPER_ADMIN'),
  csrfProtection,
  validate(updateTicketStatusSchema),
  controller.updateTicketStatus
);
router.patch('/:id/assign', protect, authorize('ADMIN', 'SUPER_ADMIN'), csrfProtection, validate(assignTicketSchema), controller.assignTicket);

export default router;
