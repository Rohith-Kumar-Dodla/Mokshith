import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './payment.service.js';
import { successResponse } from '../../utils/responseHandler.js';
import { logger } from '../../config/logger.js';
import AppError from '../../errors/AppError.js';

export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  if (typeof orderId !== 'string' || !/^[a-f0-9]{24}$/i.test(orderId)) throw new AppError('An order reference is required', 400);
  const data = await service.createRazorpayOrder(undefined, req.user.id, orderId);
  successResponse(res, data, 'Razorpay order created');
});

export const hybridPayment = asyncHandler(async (req, res) => {
  const { orderId, useCredit, totalAmount, paymentMethod } = req.body;

  // Fallback support for both body and params
  const finalOrderId = orderId || req.params.orderId;

  // Validation
  if (!finalOrderId) {
    throw new Error('orderId is required for hybrid payment');
  }

  const data = await service.hybridPayment(finalOrderId, req.user, useCredit, totalAmount, paymentMethod);

  successResponse(res, data, 'Hybrid payment processed');
});

export const initiatePayment = asyncHandler(async (req, res) => {
  const data = await service.initiatePayment(
    req.params.orderId,
    req.user
  );

  successResponse(res, data, 'Payment initiated');
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const payment = await service.verifyPayment(req.body, req.user);

  successResponse(res, payment, 'Payment successful');
});

export const reconcileOrderPayment = asyncHandler(async (req, res) => {
  successResponse(res, await service.reconcileOrderPayment(req.params.orderId, req.user), 'Payment status checked');
});

export const failPayment = asyncHandler(async (req, res) => {
  const { orderId, reason } = req.body;
  const result = await service.failPayment(orderId, reason, req.user);
  successResponse(res, result, 'Payment failure recorded');
});

export const razorpayWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  
  // 🔒 CRITICAL: Only use raw body for signature verification
  // Never fall back to JSON.stringify to prevent signature bypass
  const rawBody = req.rawBody;
  
  if (!rawBody) {
    logger.error('Webhook rejected: rawBody missing', {
      path: req.path,
      contentType: req.headers['content-type']
    });
    throw new AppError('Webhook processing error - invalid request format', 400);
  }
  
  const result = await service.handleWebhook(rawBody, signature, req.get('x-razorpay-event-id'));
  successResponse(res, result, 'Webhook processed');
});

/**
 * 🔒 PHASE 4: Refund endpoints with authorization and validation
 */
export const createRefund = asyncHandler(async (req, res) => {
  const { orderId, amount, reason } = req.body;
  
  const refund = await service.createRefund(
    orderId,
    req.user.id,
    amount,
    reason,
    req.user // Pass full user object for role checking
  );
  
  successResponse(res, refund, 'Refund initiated successfully');
});

export const getRefundHistory = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  
  const refunds = await service.getRefundHistory(orderId, req.user);
  
  successResponse(res, refunds, 'Refund history retrieved');
});

export const getRefundById = asyncHandler(async (req, res) => {
  const { refundId } = req.params;
  
  const refund = await service.getRefundById(refundId, req.user);
  
  successResponse(res, refund, 'Refund details retrieved');
});
