import { mapBackendPaymentStatus } from './orderMapper';

export const invoicePaymentStatus = invoice => {
  const status = invoice?.paymentStatus ?? invoice?.orderId?.paymentStatus;
  return status ? mapBackendPaymentStatus(status) : 'unknown';
};
