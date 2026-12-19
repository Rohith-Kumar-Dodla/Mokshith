export const pendingOrderKey = user => `dailydropp:checkout:${user?._id || user?.id || ''}`;

export async function cartOrderKey(cart) {
  const items = cart.cartItems.map(item => [item.productId, item.quantity]).sort();
  const version = JSON.stringify([cart.cart?.id, cart.cart?.updatedAt, items, Math.round(cart.grandTotal * 100)]);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(version));
  return 'cart-' + [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}
