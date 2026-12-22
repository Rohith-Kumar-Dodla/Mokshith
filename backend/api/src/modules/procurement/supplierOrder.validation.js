import Joi from 'joi';
import { SUPPLIER_ORDER_STATUS } from '../../constants/supplierOrderStatus.js';

const objectId = Joi.string().hex().length(24);

export const orderIdSchema = Joi.object({ params: Joi.object({ orderId: objectId.required() }) });
export const supplierOrderIdSchema = Joi.object({ params: Joi.object({ id: objectId.required() }) });
export const receiptEvidenceSchema = supplierOrderIdSchema.keys({
  params: Joi.object({ id: objectId.required(), evidenceId: objectId.required() }),
});
export const transitionSupplierOrderSchema = supplierOrderIdSchema.keys({
  body: Joi.object({
    status: Joi.string().valid(...Object.values(SUPPLIER_ORDER_STATUS)).required(),
    reason: Joi.string().trim().max(500).allow(''),
    channel: Joi.string().valid('WHATSAPP', 'EMAIL', 'PORTAL'),
  }).required(),
});
export const communicationFailureSchema = supplierOrderIdSchema.keys({ body: Joi.object({
  channel: Joi.string().valid('WHATSAPP', 'EMAIL').required(), note: Joi.string().trim().min(1).max(500).required(),
}).required() });
export const receiptSchema = Joi.object({
  params: Joi.object({ id: objectId.required() }),
  body: Joi.object({
    operationId: Joi.string().trim().min(8).max(100).required(),
    note: Joi.string().trim().max(500).allow(''),
    deliveryReference: Joi.string().trim().max(150).allow(''),
    receivedAt: Joi.string().isoDate(),
    items: Joi.array().max(100).items(Joi.object({
      itemId: objectId.required(), quantity: Joi.number().integer().min(0).required(),
      delivered: Joi.number().integer().min(0), damaged: Joi.number().integer().min(0), rejected: Joi.number().integer().min(0), shortage: Joi.number().integer().min(0),
    })).when('note', { is: Joi.string().min(1).required(), otherwise: Joi.array().min(1) }).required(),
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
