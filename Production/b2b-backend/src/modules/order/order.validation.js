import Joi from 'joi';
import { ORDER_STATUS } from '../../constants/orderStatus.js';

// Reusable ObjectId pattern
const objectIdPattern = /^[0-9a-fA-F]{24}$/;

export const createOrderSchema = Joi.object({
  body: Joi.object({
    paymentMethod: Joi.string()
      .valid('COD', 'ONLINE', 'CREDIT', 'RAZORPAY', 'UPI', 'CARD', 'HYBRID', 'BANK_TRANSFER')
      .required(),
    items: Joi.array().items(
      Joi.object({
        productId: Joi.alternatives().try(
          Joi.string().pattern(objectIdPattern),
          Joi.object() // Allow populated object
        ).required(),
        quantity: Joi.number().integer().min(1).max(10000).required(),
      }).unknown(true)
    ).min(1).optional(), // Optional because items can come from cart
    shippingAddress: Joi.object({
      name: Joi.string().trim().min(2).max(100).required(),
      phone: Joi.string().trim().pattern(/^[0-9]{10,15}$/).required(),
      addressLine: Joi.string().trim().min(5).max(200).required(),
      city: Joi.string().trim().min(2).max(50).required(),
      state: Joi.string().trim().min(2).max(50).required(),
      pincode: Joi.string().trim().pattern(/^[0-9]{6}$/).required(),
      location: Joi.object({
        latitude: Joi.number().min(-90).max(90).required(),
        longitude: Joi.number().min(-180).max(180).required(),
      }).optional(),
    }).optional(),
    idempotencyKey: Joi.string().pattern(/^[a-zA-Z0-9_-]+$/).max(255).optional(),
    addressId: Joi.string().pattern(objectIdPattern).optional(),
    expectedTotalMinor: Joi.number().integer().min(0).max(Number.MAX_SAFE_INTEGER).optional(),
  }).unknown(true),
});

export const updateOrderStatusSchema = Joi.object({
  body: Joi.object({
    status: Joi.string()
      .valid(...Object.values(ORDER_STATUS))
      .required(),
    note: Joi.string().trim().max(500).optional().allow(''),
    expectedStatus: Joi.string().valid(...Object.values(ORDER_STATUS)).optional(),
  }),
  params: Joi.object({
    id: Joi.string().pattern(objectIdPattern).required(),
  }),
});

export const getOrderByIdSchema = Joi.object({
  params: Joi.object({
    id: Joi.string().pattern(objectIdPattern).required(),
  }),
});

export const getOrdersQuerySchema = Joi.object({
  query: Joi.object({
    page: Joi.number().integer().min(1).optional(),
    limit: Joi.number().integer().min(1).max(100).optional(),
    search: Joi.string().trim().max(200).allow('').optional(),
    status: Joi.string().trim().max(50).allow('all', '').optional(),
    startDate: Joi.string().trim().max(40).allow('').optional(),
    endDate: Joi.string().trim().max(40).allow('').optional(),
    paymentMethod: Joi.string()
      .uppercase()
      .valid('COD', 'ONLINE', 'CREDIT', 'RAZORPAY', 'UPI', 'CARD', 'HYBRID', 'BANK_TRANSFER', 'ALL')
      .optional(),
    paymentStatus: Joi.string()
      .uppercase()
      .valid('PENDING', 'PAID', 'FAILED', 'REJECTED', 'REFUNDED', 'ALL')
      .optional(),
    paymentCompleted: Joi.alternatives()
      .try(Joi.boolean(), Joi.string().valid('true', 'false', '1', '0'))
      .optional(),
    receiving: Joi.boolean().optional(),
    operations: Joi.boolean().optional(),
    bucket: Joi.string().valid('total', 'pending', 'delivery', 'completed'),
    procurementStatus: Joi.string().valid('UNASSIGNED', 'PARTIALLY_ALLOCATED', 'FULLY_ALLOCATED', 'PARTIALLY_RECEIVED', 'RECEIVED'),
    vendor: Joi.string().trim().max(120).allow(''),
    partner: Joi.string().trim().max(120).allow(''),
    minAmount: Joi.number().min(0),
    maxAmount: Joi.number().min(0),
    allocation: Joi.string().valid('assigned', 'unallocated'),
    customerView: Joi.string().valid('all', 'active', 'delivered', 'cancelled', 'eligible'),
    customerSummary: Joi.boolean().optional(),
    sort: Joi.string().valid('newest', 'oldest', 'amountHigh', 'amountLow'),
    deliveryStatus: Joi.string()
      .uppercase()
      .valid('PENDING', 'ASSIGNED', 'ACCEPTED', 'PICKED', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'COMPLETED', 'CANCELLED', 'FAILED', 'REJECTED',
        'UNASSIGNED', 'AWAITING_PROCUREMENT', 'READY_FOR_DELIVERY')
      .optional(),
    deliveryFilter: Joi.string()
      .lowercase()
      .valid('unassigned', 'active', 'attention')
      .optional(),
    _refresh: Joi.any().optional(),
  }).unknown(true),
});
