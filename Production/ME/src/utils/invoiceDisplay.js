import { mapBackendPaymentStatus } from './orderMapper';

export const invoicePaymentStatus = invoice => {
  const status = invoice?.paymentStatus ?? invoice?.orderId?.paymentStatus;
  return status ? mapBackendPaymentStatus(status) : 'unknown';
};

export const invoiceStatusLabel = invoice => {
  const status = invoicePaymentStatus(invoice);
  return status.charAt(0).toUpperCase() + status.slice(1);
};
