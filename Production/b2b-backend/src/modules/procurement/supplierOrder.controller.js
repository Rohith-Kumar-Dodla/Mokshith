import { asyncHandler } from '../../utils/asyncHandler.js';
import { successResponse } from '../../utils/responseHandler.js';
import { privateMediaHeaders } from '../../utils/privateMedia.js';
import * as service from './supplierOrder.service.js';

export const eligible = asyncHandler(async (req, res) => successResponse(res, await service.getEligibleForOrder(req.params.orderId)));
export const listForOrder = asyncHandler(async (req, res) => successResponse(res, await service.listForOrder(req.params.orderId)));
export const create = asyncHandler(async (req, res) => successResponse(res, await service.createForOrder({ ...req.body, actorId: req.user._id }), 'Supplier orders created', 201));
export const whatsapp = asyncHandler(async (req, res) => successResponse(res, await service.generateWhatsApp(req.params.id, req.user._id)));
export const email = asyncHandler(async (req, res) => successResponse(res, await service.composeEmail(req.params.id, req.user._id)));
export const communicationFailure = asyncHandler(async (req, res) => successResponse(res,
  await service.recordCommunicationFailure(req.params.id, req.user._id, req.body)));
export const whatsappOpened = asyncHandler(async (req, res) => successResponse(res, await service.markWhatsAppOpened(req.params.id, req.user._id)));
export const transition = asyncHandler(async (req, res) => successResponse(res, await service.transition(req.params.id, req.body.status, req.user._id, req.body.reason, {
  supplierOnly: req.user.role === 'SUPPLIER', adminOnly: req.user.role === 'ADMIN', channel: req.body.channel,
})));
export const own = asyncHandler(async (req, res) => successResponse(res, await service.supplierRequests(req.user._id, req.query)));
export const initiatePayment = asyncHandler(async (req, res) => successResponse(res,
  await service.initiateSupplierPayment(req.params.id, req.user._id, req.body.method)));
export const receive = asyncHandler(async (req, res) => successResponse(res, await service.recordReceipt(req.params.id, req.user._id, req.body, req.file)));
export const receiptEvidence = asyncHandler(async (req, res) => {
  const file = await service.getReceiptEvidence(req.params.id, req.params.evidenceId);
  privateMediaHeaders(res);
  res.type(file.contentType);
  res.set('Content-Disposition', `attachment; filename="${file.name}"`);
  res.send(file.data);
});
export const dispatchEmail = asyncHandler(async (req, res) => successResponse(res, await service.dispatchEmail(req.params.id, req.user._id)));
