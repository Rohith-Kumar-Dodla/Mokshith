import Joi from 'joi';
import { SUPPLIER_ORDER_STATUS } from '../../constants/supplierOrderStatus.js';

const objectId = Joi.string().hex().length(24);
export const orderIdSchema = Joi.object({ params: Joi.object({ orderId: objectId.required() }) });
const text = Joi.string().trim().max(100).allow('');
const date = Joi.string().isoDate();
const stage = Joi.string().valid('NOT_ALLOCATED', 'PARTIALLY_ALLOCATED', 'FULLY_ALLOCATED');
export const queueSchema = Joi.object({ query: Joi.object({
  orderId: objectId, orderReference: text, vendor: text, product: text, category: text, supplier: text, search: text,
  status: stage.valid('REQUESTS_SENT', 'AWAITING_DELIVERY'), allocationStage: stage, supplierId: objectId,
  requestStatus: Joi.string().valid(...Object.values(SUPPLIER_ORDER_STATUS), 'DELIVERY_FAILED', 'PARTIALLY_FULFILLED'),
  responseStatus: Joi.string().valid('AWAITING', 'ACCEPTED', 'REJECTED'),
  dispatchStatus: Joi.string().valid('DISPATCHED', 'AWAITING_DISPATCH'),
  receivingStatus: Joi.string().valid('AWAITING_PRODUCTS', 'PARTIALLY_RECEIVED', 'FULLY_RECEIVED'),
  outstanding: Joi.boolean(), rejected: Joi.boolean(), partialReceiving: Joi.boolean(),
  view: Joi.string().valid('active', 'received', 'all', 'allocation', 'receiving'),
  startDate: date, endDate: date, requestStartDate: date, requestEndDate: date,
  page: Joi.number().integer().min(1).default(1), limit: Joi.number().integer().min(1).max(100).default(10),
}).default({}) });
export const allocationSchema = Joi.object({
  body: Joi.object({
    customerOrderId: objectId.required(),
    productId: objectId.required(),
    supplierId: objectId.required(),
    supplierProductId: objectId.required(),
    quantity: Joi.number().integer().min(1).required(),
    idempotencyKey: Joi.string().trim().min(8).max(200).required(),
  }),
});
export const requestSchema = Joi.object({ body: Joi.object({ customerOrderId: objectId.required() }) });
export const requestIdSchema = Joi.object({ params: Joi.object({ id: objectId.required() }) });
export const changeAllocationSchema = requestIdSchema.keys({ body: Joi.object({
  quantity: Joi.number().integer().min(0).required(),
  expectedQuantity: Joi.number().integer().min(1).required(),
  operationId: Joi.string().trim().min(8).max(100).required(),
}).required() });
