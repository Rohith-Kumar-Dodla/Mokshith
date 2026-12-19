const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const dates = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

export const orderMoney = value => currency.format(value ?? 0);
export const purchaseDate = date => date && Number.isFinite(new Date(date).getTime()) ? dates.format(new Date(date)) : '';
export const purchaseLabel = value => String(value ?? '').toLowerCase().replaceAll('_', ' ');
export const purchaseMethod = method => ({
  COD: 'Cash on delivery', BANK_TRANSFER: 'Bank transfer', UPI: 'UPI',
  ONLINE: 'Online payment', RAZORPAY: 'Razorpay',
})[method] ?? purchaseLabel(method);

export function purchaseState(order) {
  if (order.raw?.metadata?.capturedPaymentNeedsReview || order.raw?.metadata?.inventoryNeedsReview) return 'Fulfilment review';
  if (order.backendStatus === 'PENDING_PAYMENT') return 'Awaiting payment';
  if (order.status === 'dispatched') return 'Out for delivery';
  return purchaseLabel(order.status);
}

export function purchasePayment(order) {
  if (order.raw?.metadata?.capturedPaymentNeedsReview) return 'Payment received';
  if (order.paymentMethod === 'COD' && order.paymentStatus === 'pending') return 'Pending collection';
  return purchaseLabel(order.paymentStatus);
}

export const canRequestReturn = order => ['DELIVERED', 'COMPLETED'].includes(order?.backendStatus) && order?.paymentStatus === 'paid';
export const canCheckPayment = order => order?.backendStatus === 'PENDING_PAYMENT'
  && order?.paymentStatus === 'pending' && !order.raw?.metadata?.capturedPaymentNeedsReview && !order.raw?.metadata?.inventoryNeedsReview;
