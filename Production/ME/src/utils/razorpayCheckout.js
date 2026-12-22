import brand from '../brand.json';

const scriptUrl = 'https://checkout.razorpay.com/v1/checkout.js';
let scriptPromise;

export function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const timeout = setTimeout(failed, 10000);
      function failed() {
        clearTimeout(timeout);
        script.remove();
        reject(new Error('Could not load Razorpay Checkout. You can retry from the order page.'));
      }
      script.src = scriptUrl;
      script.async = true;
      script.onload = () => {
        if (!window.Razorpay) return failed();
        clearTimeout(timeout);
        resolve(window.Razorpay);
      };
      script.onerror = failed;
      document.head.append(script);
    }).catch(error => {
      scriptPromise = undefined;
      throw error;
    });
  }
  return scriptPromise;
}

export async function openRazorpayCheckout({ amountMinor, publicKeyId, currency = 'INR', orderId, razorpayOrderId,
  customerName, customerEmail, customerPhone, description }) {
  const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
  if (!key || !/^rzp_(test|live)_/.test(key)) throw new Error('Online payment is unavailable on this environment.');
  if (publicKeyId && key !== publicKeyId) throw new Error('Online payment configuration does not match this environment.');
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 100 || currency !== 'INR' || !razorpayOrderId) {
    throw new Error('The server did not provide a valid payment amount and reference.');
  }
  const digits = String(customerPhone ?? '').replace(/[^\d+]/g, '');
  const contact = /^\d{10}$/.test(digits) ? '+91' + digits : /^91\d{10}$/.test(digits) ? '+' + digits : digits;
  const Razorpay = await loadRazorpayScript();
  return new Promise((resolve, reject) => {
    let failed = false;
    const checkout = new Razorpay({
      key, amount: amountMinor, currency, name: brand.name, description, order_id: razorpayOrderId,
      prefill: { name: customerName || '', email: customerEmail || '', contact },
      theme: { color: '#2563EB' },
      handler: response => resolve({ orderId, razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id, razorpay_signature: response.razorpay_signature }),
      modal: { ondismiss: () => reject(Object.assign(new Error(failed
        ? 'The payment attempt was unsuccessful. Check the order status before trying again.'
        : 'Payment window closed. Check your order before trying again.'), { code: 'CHECKOUT_DISMISSED' })) },
    });
    checkout.on?.('payment.failed', () => { failed = true; });
    checkout.open();
  });
}
