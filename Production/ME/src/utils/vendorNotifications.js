export function vendorNotificationDestination(value) {
  if (typeof value !== 'string' || value.includes('\\') || !value.startsWith('/vendor/')) return null;
  const url = new URL(value, 'https://dailydropp.invalid');
  return /^\/vendor\/(orders|returns|invoices|support|profile|settings|products|notifications|order-success)(?:\/|$)/.test(url.pathname)
    ? url.pathname + url.search + url.hash : null;
}
