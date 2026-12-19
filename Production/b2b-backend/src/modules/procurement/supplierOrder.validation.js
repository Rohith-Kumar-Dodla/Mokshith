import Joi from 'joi';
import { SUPPLIER_ORDER_STATUS } from '../../constants/supplierOrderStatus.js';

const objectId = Joi.string().hex().length(24);

export const orderIdSchema = Joi.object({ params: Joi.object({ orderId: objectId.required() }) });
export const supplierOrderIdSchema = Joi.object({ params: Joi.object({ id: objectId.required() }) });
export const transitionSupplierOrderSchema = supplierOrderIdSchema.keys({
  body: Joi.object({
    status: Joi.string().valid(...Object.values(SUPPLIER_ORDER_STATUS)).required(),
    reason: Joi.string().trim().max(500).allow(''),
  }).required(),
});
export const receiptSchema = Joi.object({
  params: Joi.object({ id: objectId.required() }),
  body: Joi.object({
    operationId: Joi.string().trim().min(8).max(100).required(),
    items: Joi.array().min(1).max(100).items(Joi.object({
      itemId: objectId.required(), quantity: Joi.number().integer().min(1).required(),
    })).required(),
  }).required(),
});
export const createSupplierOrdersSchema = Joi.object({
  body: Joi.object({
    customerOrderId: objectId.required(),
    selections: Joi.array().items(Joi.object({
      productId: objectId.required(),
      supplierId: objectId.required(),
      supplierProductId: objectId.required(),
      quantity: Joi.number().integer().min(1).optional(),
    })).min(1).required(),
  }),
});
