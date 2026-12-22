import { useCallback, useRef, useState } from 'react';
import { getUserFacingErrorMessage } from '../utils/apiResponse';
import { useNavigate } from 'react-router-dom';
import orderService from '../services/orderService';
import paymentService from '../services/paymentService';
import api from '../services/api';
import { mapBackendOrder } from '../utils/orderMapper';
import { openRazorpayCheckout } from '../utils/razorpayCheckout';
import { fetchCsrfToken } from '../utils/csrf';
import {
  isDefiniteOrderFailure,
  isUncertainOrderError,
} from '../utils/orderReconciliation';

const PAYMENT_METHOD_MAP = {
  cod: 'COD',
  upi: 'UPI',
  credit: 'CREDIT',
  online: 'ONLINE',
  hybrid: 'HYBRID',
  card: 'CARD',
  // Map frontend Razorpay selection to backend 'ONLINE' enum to match payment model
  razorpay: 'ONLINE',
  bank_transfer: 'BANK_TRANSFER',
};

export function mapPaymentMethodToBackend(paymentId) {
  return PAYMENT_METHOD_MAP[paymentId] || 'COD';
}

const ONLINE_PAYMENT_METHODS = new Set(['razorpay', 'online', 'upi']);
const HYBRID_PAYMENT_METHODS = new Set(['hybrid']);
const BANK_TRANSFER_METHODS = new Set(['bank_transfer']);

const GLOBAL_PLACE_ORDER_KEY = '__b2bPlaceOrderInFlight';

const isPlaceOrderInFlightGlobally = () =>
  typeof window !== 'undefined' && window[GLOBAL_PLACE_ORDER_KEY] === true;

const setPlaceOrderInFlightGlobally = (inFlight) => {
  if (typeof window !== 'undefined') {
    window[GLOBAL_PLACE_ORDER_KEY] = inFlight;
  }
};

function unwrapPayload(response) {
  return response?.data ?? response;
}

async function reconcileCreatedOrder(idempotencyKey, lastPayload = null) {
  if (!idempotencyKey) return null;

  // Prefer idempotent replay with the same payload — backend returns the original order
  if (lastPayload) {
    try {
      const replay = await orderService.createOrder(
        { ...lastPayload, idempotencyKey },
        { skipInFlightGuard: true }
      );
      const orderPayload = unwrapPayload(replay);
      const mapped = mapBackendOrder(orderPayload);
      if (mapped?.id) return mapped;
    } catch {
      // Fall through to list reconciliation
    }
  }

  try {
    const listResponse = await orderService.getAllOrders({ page: 1, limit: 20 });
    const payload = unwrapPayload(listResponse);
    const orders = Array.isArray(payload)
      ? payload
      : payload?.orders ?? payload?.data?.orders ?? payload?.data ?? [];
    const match = orders.find(
      (order) => String(order?.idempotencyKey || '') === String(idempotencyKey)
    );
    return match ? mapBackendOrder(match) : null;
  } catch {
    return null;
  }
}

export function buildShippingAddress(formData) {
  const phone = String(formData.phone || '').replace(/\D/g, '').slice(-10);

  return {
    name: formData.contactPerson || formData.businessName || formData.name || 'Customer',
    phone,
    addressLine: formData.deliveryAddress || formData.addressLine || '',
    city: formData.city || '',
    state: formData.state || '',
    pincode: String(formData.pincode || '').replace(/\D/g, '').slice(0, 6),
  };
}

export async function payExistingOrder(orderId, mappedOrder, formData = {}) {
  let paymentInit;
  try {
    paymentInit = unwrapPayload(await paymentService.initiatePayment(orderId));
  } catch (error) {
    if (mappedOrder?.paymentMethod === 'HYBRID' && (error.response?.data?.error?.code || error.response?.data?.code) === 'HYBRID_NOT_INITIALIZED') {
      return processHybridPayment(orderId, mappedOrder, formData, mappedOrder.amount);
    }
    throw error;
  }
  const gateway = paymentInit?.gateway ?? paymentInit?.data?.gateway ?? {};

  const verificationPayload = await openRazorpayCheckout({
    amountMinor: gateway.amount,
    publicKeyId: gateway.publicKeyId,
    currency: gateway.currency || 'INR',
    orderId,
    razorpayOrderId: gateway.id || gateway.order_id || gateway.gatewayOrderId,
    customerName: formData.contactPerson || formData.businessName,
    customerEmail: formData.email,
    customerPhone: formData.phone,
    description: `Payment for order ${mappedOrder?.orderNumber || orderId}`,
  });

  await paymentService.verifyPayment(verificationPayload);
  return mapBackendOrder(unwrapPayload(await orderService.getOrderById(orderId)));
}

async function processHybridPayment(orderId, mappedOrder, formData, totalAmount) {
  const hybridResult = unwrapPayload(
    await paymentService.hybridPayment({
      orderId,
      totalAmount,
      useCredit: true,
      paymentMethod: 'HYBRID',
    })
  );

  if (hybridResult.paidFullyByCredit) return mapBackendOrder(unwrapPayload(await orderService.getOrderById(orderId)));

  const gateway = hybridResult.gateway || {};

  const verificationPayload = await openRazorpayCheckout({
    amountMinor: gateway.amount,
    publicKeyId: gateway.publicKeyId,
    currency: 'INR',
    orderId,
    razorpayOrderId: gateway.gatewayOrderId || gateway.id,
    customerName: formData.contactPerson || formData.businessName,
    customerEmail: formData.email,
    customerPhone: formData.phone,
    description: `Hybrid payment for order ${mappedOrder?.orderNumber || orderId}`,
  });

  await paymentService.verifyPayment(verificationPayload);

  return mapBackendOrder(unwrapPayload(await orderService.getOrderById(orderId)));
}

export function useCheckout({ onSuccess, rememberOrder } = {}) {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const placeOrderInFlightRef = useRef(false);

  const finalizeSuccess = useCallback(
    async ({ mappedOrder, paymentPending, paymentMethodId, paymentMessage }) => {
      if (onSuccess && !paymentPending) {
        await onSuccess(mappedOrder);
      }

      navigate(`/vendor/order-success?orderId=${mappedOrder.id}`, {
        replace: true,
        state: {
          order: mappedOrder,
          paymentPending,
          paymentMethodId,
          paymentMessage,
        },
      });

      return mappedOrder;
    },
    [navigate, onSuccess]
  );

  const placeOrder = useCallback(
    async ({ formData, paymentMethodId, orderTotal, idempotencyKey: providedIdempotencyKey }) => {
      if (isPlaceOrderInFlightGlobally() || placeOrderInFlightRef.current) {
        return;
      }
      placeOrderInFlightRef.current = true;
      setPlaceOrderInFlightGlobally(true);
      setSubmitting(true);
      setError(null);

      const shippingAddress = buildShippingAddress(formData);
      const idempotencyKey =
        providedIdempotencyKey ||
        `order-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

      try {
        await fetchCsrfToken(api, true);
        const payload = {
          paymentMethod: mapPaymentMethodToBackend(paymentMethodId),
          idempotencyKey,
          ...(formData.addressId && { addressId: formData.addressId }),
          ...(orderTotal != null ? { expectedTotalMinor: Math.round(orderTotal * 100) } : {}),
        };

        if (!formData.useRegisteredAddress && shippingAddress?.addressLine) {
          payload.shippingAddress = shippingAddress;
        }

        let response;
        try {
          response = await orderService.createOrder(payload);
        } catch (createError) {
          if (isDefiniteOrderFailure(createError)) {
            throw createError;
          }

          if (isUncertainOrderError(createError)) {
            const reconciled = await reconcileCreatedOrder(idempotencyKey, payload);
            if (reconciled?.id) {
              let paymentPending = reconciled?.backendStatus === 'PENDING_PAYMENT';
              if (
                !ONLINE_PAYMENT_METHODS.has(paymentMethodId) &&
                !HYBRID_PAYMENT_METHODS.has(paymentMethodId) &&
                !BANK_TRANSFER_METHODS.has(paymentMethodId)
              ) {
                return finalizeSuccess({
                  mappedOrder: reconciled,
                  paymentPending,
                  paymentMethodId,
                });
              }
              // Online / hybrid / bank_transfer still need their follow-up flows below
              response = { data: reconciled.raw || reconciled };
            } else {
              throw new Error(
                'Order status is uncertain. Please check My Orders before placing again.'
              );
            }
          } else {
            throw createError;
          }
        }

        const orderPayload = unwrapPayload(response);
        let mappedOrder = mapBackendOrder(orderPayload);
        const orderId = mappedOrder?.id;
        if (!orderId) throw new Error('The server did not return an order reference. Check My Orders before trying again.');
        const totalAmount = mappedOrder.amount;
        let paymentPending = mappedOrder?.backendStatus === 'PENDING_PAYMENT';
        let paymentMessage;

        if (HYBRID_PAYMENT_METHODS.has(paymentMethodId) || ONLINE_PAYMENT_METHODS.has(paymentMethodId)) {
          rememberOrder?.(orderId);
          try {
            if (mappedOrder.paymentStatus !== 'paid') {
              const verified = HYBRID_PAYMENT_METHODS.has(paymentMethodId)
                ? await processHybridPayment(orderId, mappedOrder, formData, totalAmount)
                : await payExistingOrder(orderId, mappedOrder, formData);
              if (verified?.id) mappedOrder = verified;
            }
          } catch (paymentError) {
            paymentMessage = paymentError.code === 'CHECKOUT_DISMISSED' ? paymentError.message
              : getUserFacingErrorMessage(paymentError, 'Payment is awaiting confirmation.');
          }
          paymentPending = mappedOrder.paymentStatus !== 'paid';
          if (!paymentPending) rememberOrder?.(null);
        } else if (BANK_TRANSFER_METHODS.has(paymentMethodId)) {
          if (onSuccess) {
            await onSuccess(mappedOrder);
          }

          navigate(`/vendor/orders/${orderId}/payment`, {
            replace: true,
            state: { order: mappedOrder },
          });

          return mappedOrder;
        }

        return finalizeSuccess({
          mappedOrder,
          paymentPending,
          paymentMethodId,
          paymentMessage,
        });
      } catch (submitError) {
        const message =
          getUserFacingErrorMessage(submitError, 'Failed to place order');
        setError(message);
        throw Object.assign(new Error(message), { code: submitError?.response?.data?.error?.code || submitError?.response?.data?.code || submitError?.code });
      } finally {
        placeOrderInFlightRef.current = false;
        setPlaceOrderInFlightGlobally(false);
        setSubmitting(false);
      }
    },
    [finalizeSuccess, navigate, onSuccess, rememberOrder]
  );

  return {
    submitting,
    error,
    placeOrder,
    setError,
  };
}

export default useCheckout;
