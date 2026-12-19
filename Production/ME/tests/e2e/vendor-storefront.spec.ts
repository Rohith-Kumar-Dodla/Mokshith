import type { Page } from '@playwright/test';
import { createRequire } from 'node:module';
import { test, expect, p2ApiOrigin, p2WebOrigin } from './helpers/localBrowser';
import { seedAuthenticatedSession } from './helpers/auth';

const api = p2ApiOrigin + '/api/v1';
const grainId = '507f191e810c19729de860e1';
const riceId = '507f191e810c19729de860e2';
const oilId = '507f191e810c19729de860e3';
const artwork = (name: string) => p2WebOrigin + '/storefront/category-' + name + '.webp';
const grain = { _id: grainId, name: 'Rice & grains', image: artwork('grains'), isActive: true };
const oil = { _id: '507f191e810c19729de860e4', name: 'Cooking oils', image: artwork('oils'), isActive: true };
const dry = { _id: '507f191e810c19729de860e5', name: 'Dals & pulses', image: artwork('pulses'), isActive: true };
const drinks = { _id: '507f191e810c19729de860e6', name: 'Drinks', image: artwork('beverages'), isActive: true };
const rice = { _id: riceId, name: 'Premium Sona Masoori rice', description: 'A 25 kg sack of medium-grain rice.', categoryId: grain,
  price: 1200, mrp: 1400, moq: 2, stock: 40, unit: 'bag', packSize: '25 kg', isActive: true,
  image: artwork('grains'), images: [artwork('grains'), artwork('pulses')], bulkPricing: [{ minQuantity: 5, price: 1100 }] };
const listing = [rice,
  { ...rice, _id: oilId, name: 'Filtered groundnut oil', categoryId: oil, price: 900, mrp: 1000, unit: 'tin',
    packSize: '5 L', image: artwork('oils'), images: [], bulkPricing: [] },
  { ...rice, _id: '507f191e810c19729de860e7', name: 'Unpolished toor dal', categoryId: dry, price: 1920, mrp: null,
    packSize: '20 kg', image: artwork('pulses'), images: [], bulkPricing: [{ minQuantity: 6, price: 1800 }] },
  { ...rice, _id: '507f191e810c19729de860e8', name: 'Assorted fruit drinks', categoryId: drinks, price: 480, mrp: null,
    unit: 'case', packSize: '24 × 200 ml', image: artwork('beverages'), images: [], bulkPricing: [] },
];

async function setup(page: Page, { savedAtStart = false, historyAtStart = false, activeAtStart = false, expanded = false } = {}) {
  const categories = [grain, oil, dry, drinks,
    { ...oil, _id: '507f191e810c19729de860f7', name: 'Cleaning', image: artwork('cleaning') },
    { ...oil, _id: '507f191e810c19729de860f8', name: 'Packaging', image: artwork('packaging') },
  ];
  const additional = ['Idli rice', 'Groundnut oil tins', 'Whole moong', 'Lemon drinks', 'Cleaning packs', 'Takeaway boxes',
    'Basmati sacks', 'Sunflower oil'].map((name, index) => ({
    ...rice, _id: '507f191e810c19729de8610' + index, name, categoryId: categories[index % categories.length],
    image: categories[index % categories.length].image, images: [], bulkPricing: index < 4 ? rice.bulkPricing : [],
  }));
  const catalog = expanded ? [...listing, ...additional] : listing;
  const { user } = await seedAuthenticatedSession(page, 'vendor');
  let saved = savedAtStart ? [{ productId: rice }] : [];
  let cart: { _id: string; productId: typeof rice; quantity: number; pricing: { finalUnitPrice: number; itemSubtotal: number } }[] = [];
  const mutations: { productId: string; quantity: number }[] = [];
  let preferences = { theme: 'light', language: 'en', dashboardLayout: 'default' };
  let createdOrder: Record<string, unknown> | null = null;
  const testOrderId = '507f191e810c19729de86118';
  const cartPayload = () => {
    const discountedSubtotal = cart.reduce((sum, item) => sum + item.pricing.itemSubtotal, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.productId.price * item.quantity, 0);
    const tax = Math.round(discountedSubtotal * 5) / 100;
    return { _id: 'test-cart', items: cart, pricing: { discountedSubtotal, subtotal,
      bulkDiscountAmount: subtotal - discountedSubtotal, tax, delivery: 0, grandTotal: discountedSubtotal + tax } };
  };
  await page.route(api + '/**', async route => {
    const url = new URL(route.request().url());
    const path = url.pathname.slice('/api/v1/'.length);
    const send = (data: unknown) => route.fulfill({ json: { success: true, data } });
    if (path === 'products') {
      const search = (url.searchParams.get('search') || '').toLowerCase();
      const products = catalog.filter(p => p.name.toLowerCase().includes(search)
        && (!url.searchParams.has('categoryId') || p.categoryId._id === url.searchParams.get('categoryId')));
      return send({ products, pagination: { totalItems: products.length, currentPage: 1, totalPages: 1 } });
    }
    if (path.startsWith('products/')) {
      const product = catalog.find(p => path === 'products/' + p._id);
      return product ? send(product) : route.fulfill({ status: 404, json: { message: 'Product not found' } });
    }
    if (path === 'categories') return send(expanded ? categories : categories.slice(0, 4));
    if (path === 'wishlist/add') {
      const product = catalog.find(p => p._id === route.request().postDataJSON().productId);
      if (product) saved = [...saved.filter(p => p.productId._id !== product._id), { productId: product }];
    }
    if (path.startsWith('wishlist/remove/')) saved = saved.filter(p => !path.endsWith(p.productId._id));
    if (path.startsWith('wishlist')) return send({ items: saved });
    if (path === 'cart' && route.request().method() === 'POST') {
      const { productId, quantity } = route.request().postDataJSON();
      const product = catalog.find(p => p._id === productId);
      if (!product) return route.fulfill({ status: 404, json: { message: 'Product not found' } });
      if (quantity < product.moq || quantity > product.stock) return route.fulfill({ status: 400, json: { message: 'Quantity unavailable' } });
      mutations.push({ productId, quantity });
      const existing = cart.find(item => item.productId._id === productId);
      const combined = quantity + (existing?.quantity || 0);
      const finalUnitPrice = combined >= 5 && productId === riceId ? 1100 : product.price;
      cart = [...cart.filter(item => item.productId._id !== productId),
        { _id: productId, productId: product, quantity: combined, pricing: { finalUnitPrice, itemSubtotal: finalUnitPrice * combined } }];
    }
    if (path.startsWith('cart/')) {
      if (route.request().method() === 'DELETE') cart = cart.filter(item => !path.endsWith(item._id));
      if (route.request().method() === 'PATCH') cart = cart.map(item => {
        if (!path.endsWith(item._id)) return item;
        const { quantity } = route.request().postDataJSON();
        const finalUnitPrice = quantity >= 5 && item._id === riceId ? 1100 : item.productId.price;
        return { ...item, quantity, pricing: { finalUnitPrice, itemSubtotal: finalUnitPrice * quantity } };
      });
    }
    if (path.startsWith('cart')) return send(cartPayload());
    if (path === 'pricing') {
      const { price, quantity, productId } = route.request().postDataJSON();
      return send({ final: quantity >= 5 && productId === riceId ? 1100 : price });
    }
    if (path === 'orders' && route.request().method() === 'POST') {
      const body = route.request().postDataJSON();
      const total = cartPayload().pricing.grandTotal;
      if (body.expectedTotalMinor !== Math.round(total * 100)) return route.fulfill({ status: 409, json: { message: 'Cart total changed' } });
      createdOrder = { _id: testOrderId, orderNumber: 'DD-CHECKOUT-1', totalAmount: total, paymentMethod: body.paymentMethod,
        status: body.paymentMethod === 'COD' ? 'CONFIRMED' : 'PENDING_PAYMENT', paymentStatus: 'PENDING', items: [] };
      if (body.paymentMethod === 'COD') cart = [];
      return send(createdOrder);
    }
    if (path === 'orders/' + testOrderId) return send(createdOrder);
    if (path === 'invoices/' + testOrderId && createdOrder?.paymentMethod === 'COD') return send({ invoiceNumber: 'DD-INVOICE-1' });
    if (path === 'payments/initiate/' + testOrderId) return send({ gateway: { id: 'order_mock', amount: Math.round(Number(createdOrder?.totalAmount) * 100), currency: 'INR' } });
    if (path === 'payments/reconcile/' + testOrderId) return send({ status: 'PENDING' });
    if (path === 'payments/verify' && createdOrder) {
      createdOrder = { ...createdOrder, paymentStatus: 'PAID', status: 'CONFIRMED' };
      cart = [];
      return send({ status: 'SUCCESS' });
    }
    if (path.startsWith('orders')) return send({
      orders: [...(activeAtStart ? [{ _id: '507f191e810c19729de860f2', orderNumber: 'ACTIVE-1', status: 'OUT_FOR_DELIVERY', items: [] }] : []), ...(historyAtStart ? [{
        _id: '507f191e810c19729de860f1', orderNumber: 'BUY-AGAIN-1', status: 'DELIVERED',
        totalAmount: 625, items: [{ productId: rice, quantity: 1, price: 625 }],
      }] : [])],
      pagination: { pages: 1 },
    });
    if (path === 'notifications') return send({ notifications: [{
      _id: riceId, title: 'Account notification', message: 'Your delivery preferences were updated.', isRead: false,
    }] });
    if (path === 'notifications/unread-count') return send({ unreadCount: 1 });
    if (path === 'settings/public/config') return send({});
    if (path === 'settings') {
      if (route.request().method() === 'PUT') preferences = { ...preferences, ...route.request().postDataJSON().preferences };
      return send({ preferences });
    }
    return route.fallback();
  });
  await page.route(api + '/users/me', route => route.fulfill({
    json: { success: true, data: { ...user, mobile: '9876543210', vendorAddress: { line1: '12 Market Road', city: 'Hyderabad', state: 'Telangana', pincode: '500001' } } },
  }));
  return mutations;
}

const widths = [320, 375, 390, 425, 768, 1024, 1280, 1440, 1920];
const routes = [
  ['home', '/vendor/dashboard', 'Stock up for business.'],
  ['categories', '/vendor/categories', 'Shop by category'],
  ['products', '/vendor/products', 'Browse Products'],
  ['product-details', '/vendor/products/' + riceId, rice.name],
  ['saved', '/vendor/wishlist', 'Saved products'],
];

for (const [name, path, heading] of routes) {
  test(name + ' fits all nine widths', async ({ page }, info) => {
    test.setTimeout(90000);
    await setup(page, { savedAtStart: true });
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(path);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: heading, exact: true, level: 1 })).toBeVisible({ timeout: 20000 });
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await expect(page.getByRole('combobox', { name: 'Search the catalog' })).toBeVisible();
      expect(await main.evaluate(node => node.scrollWidth)).toBeLessThanOrEqual(width + 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
      if ([390, 768, 1440].includes(width)) {
        await page.screenshot({ path: info.outputPath(name + '-' + width + '.png'), animations: 'disabled', fullPage: true });
      }
    }
  });
}

test('mobile search, filters and bulk pricing lead to the existing cart', async ({ page }, info) => {
  const mutations = await setup(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/vendor/dashboard');
  const search = page.getByRole('combobox', { name: 'Search the catalog' });
  await search.fill('rice');
  await expect(page.getByRole('option', { name: /Premium Sona Masoori rice/ })).toBeVisible();
  await page.screenshot({ path: info.outputPath('search-suggestions.png'), animations: 'disabled' });
  await search.press('Enter');
  await expect(page.getByText('Search results for “rice”')).toBeVisible();
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  const drawer = page.getByRole('dialog', { name: 'Filters' });
  await expect(drawer).toBeVisible();
  await page.screenshot({ path: info.outputPath('mobile-filter.png'), animations: 'disabled' });
  await drawer.getByLabel('Category').selectOption(grainId);
  await drawer.getByRole('button', { name: 'Show products' }).click();
  await expect(page).toHaveURL(/categoryId=/);
  await page.getByRole('link', { name: rice.name, exact: true }).click();
  const quantity = page.getByRole('spinbutton', { name: 'Quantity' });
  await quantity.fill('1');
  await expect(page.getByRole('button', { name: 'Add to Cart', exact: true }).first()).toBeDisabled();
  await quantity.fill('5');
  await expect(page.getByText('Current tier')).toBeVisible();
  await expect(page.getByRole('main')).toContainText('₹5500.00');
  await page.getByRole('button', { name: 'Add to Cart', exact: true }).first().click();
  await expect(page.getByRole('status')).toContainText('added to cart');
  await expect(page.getByRole('status')).toHaveCSS('position', 'fixed');
  await expect(page.getByRole('status')).toHaveCSS('z-index', '55');
  await expect(page.getByRole('navigation', { name: 'Mobile shopping' }).getByRole('link', { name: /Cart/ })).toContainText('1');
  await page.getByRole('navigation', { name: 'Mobile shopping' }).getByRole('link', { name: /Cart/ }).click();
  const quickCart = page.getByRole('dialog', { name: 'Shopping cart' });
  await expect(quickCart.getByText(rice.name)).toBeVisible();
  await page.screenshot({ path: info.outputPath('quick-cart-mobile.png') });
  await quickCart.getByRole('link', { name: 'View cart', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Shopping Cart' })).toBeVisible();
  await expect(page.getByRole('main')).toContainText(rice.name);
  await expect(page.getByRole('main')).toContainText(/₹\s*5,?500(?:\.00)?/);
  await page.screenshot({ path: info.outputPath('full-cart-mobile.png'), fullPage: true });
  expect(mutations).toEqual([{ productId: riceId, quantity: 5 }]);
  await page.getByRole('link', { name: 'Proceed to Checkout' }).click();
  await expect(page).toHaveURL(/\/vendor\/checkout$/);
  await expect(page.getByRole('heading', { name: 'Order Checkout' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Mobile shopping' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('checkout-mobile.png'), fullPage: true });
});

test('part 2 shares Quick Cart edits and confirms COD as pending collection', async ({ page }, info) => {
  test.setTimeout(90000);
  await setup(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/vendor/products/' + riceId);
  await page.getByRole('spinbutton', { name: 'Quantity' }).fill('5');
  await page.getByRole('button', { name: 'Add to Cart', exact: true }).first().click();
  await expect(page.getByRole('status')).toContainText('added to cart');
  const cartTrigger = page.getByRole('button', { name: 'Open quick cart' });
  await cartTrigger.click();
  const quick = page.getByRole('dialog', { name: 'Shopping cart' });
  await expect(quick.getByRole('button', { name: 'Close shopping cart' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(quick).toHaveCount(0);
  await expect(cartTrigger).toBeFocused();
  await cartTrigger.press('Enter');
  await expect(quick.getByText(/5,500\.00/).first()).toBeVisible();
  await quick.getByRole('button', { name: /Increase.*quantity/ }).click();
  await expect(quick.getByText(/6,600\.00/).first()).toBeVisible();
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    expect(await quick.evaluate(node => node.scrollWidth)).toBeLessThanOrEqual(width + 1);
    await expect(quick.getByRole('link', { name: 'View cart' })).toBeVisible();
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: info.outputPath('quick-cart-desktop.png') });
  await quick.getByRole('link', { name: 'View cart' }).click();
  await expect(page.getByRole('main')).toContainText(/6,600\.00/);
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.getByRole('main').evaluate(node => node.scrollWidth)).toBeLessThanOrEqual(width + 1);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: info.outputPath('full-cart-desktop.png'), fullPage: true });
  await page.getByRole('link', { name: 'Proceed to Checkout' }).click();
  await page.getByRole('radio', { name: /Cash on delivery/i }).check();
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.getByRole('main').evaluate(node => node.scrollWidth)).toBeLessThanOrEqual(width + 1);
    await expect(page.getByRole('button', { name: 'Place order', exact: true })).toBeEnabled();
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: info.outputPath('checkout-desktop.png'), fullPage: true });
  await page.getByRole('button', { name: 'Place order', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Order confirmed' })).toBeVisible();
  await expect(page.getByText('Pending collection')).toBeVisible();
  await expect(page.getByRole('link', { name: 'View invoice' })).toHaveAttribute('href', '/vendor/invoices/507f191e810c19729de86118');
  await expect(page.getByRole('main')).toContainText('₹6,930.00');
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.getByRole('main').evaluate(node => node.scrollWidth)).toBeLessThanOrEqual(width + 1);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: info.outputPath('cod-confirmation.png'), fullPage: true });
  await page.goto('/vendor/cart');
  await expect(page.getByRole('heading', { name: 'Your cart is empty' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('empty-cart.png'), fullPage: true });
});

test('part 2 resumes a cancelled mocked Razorpay payment on the same order', async ({ page }, info) => {
  await setup(page);
  await page.addInitScript(() => {
    (window as any).Razorpay = class {
      constructor(private options: any) {}
      open() {
        if (this.options.amount !== 252000 || this.options.currency !== 'INR') throw new Error('Invalid provider payload');
        if (!sessionStorage.getItem('test-razorpay-cancelled')) {
          sessionStorage.setItem('test-razorpay-cancelled', 'yes');
          this.options.modal.ondismiss();
        } else {
          this.options.handler({ razorpay_order_id: 'order_mock', razorpay_payment_id: 'pay_mock', razorpay_signature: 'mocked' });
        }
      }
    };
  });
  await page.goto('/vendor/products/' + riceId);
  await page.getByRole('button', { name: 'Add to Cart', exact: true }).first().click();
  await expect(page.getByRole('status')).toContainText('added to cart');
  await page.goto('/vendor/checkout');
  await page.getByRole('radio', { name: /Online payment/i }).check();
  await page.getByRole('button', { name: /Pay ₹2,520\.00/ }).click();
  await expect(page.getByRole('heading', { name: 'Order awaiting payment' })).toBeVisible();
  await expect(page.getByText(/Payment window closed/)).toBeVisible();
  await page.screenshot({ path: info.outputPath('online-payment-pending.png'), fullPage: true });
  const orderUrl = page.url();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Order awaiting payment' })).toBeVisible();
  await page.getByRole('button', { name: 'Complete payment' }).click();
  await expect(page.getByRole('heading', { name: 'Order confirmed' })).toBeVisible();
  await expect(page.getByText('Paid', { exact: true })).toBeVisible();
  expect(page.url()).toBe(orderUrl);
  await page.screenshot({ path: info.outputPath('online-confirmation.png'), fullPage: true });
});

test('part 2 holds a verified capture for inventory review without asking the buyer to pay again', async ({ page }, info) => {
  await setup(page);
  const id = '507f191e810c19729de86118';
  await page.route(`${api}/orders/${id}`, route => route.fulfill({ json: { success: true, data: {
    _id: id, orderNumber: 'DD-REVIEW-1', status: 'PENDING_PAYMENT', paymentStatus: 'PENDING', paymentMethod: 'ONLINE',
    totalAmount: 2520, metadata: { capturedPaymentNeedsReview: true },
  } } }));
  await page.goto(`/vendor/order-success?orderId=${id}`);
  await expect(page.getByRole('heading', { name: /Payment received.*under review/i })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Complete payment' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Payment support' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('captured-inventory-review.png'), fullPage: true });
});

test('category discovery, list preference and saved products stay connected', async ({ page }, info) => {
  const mutations = await setup(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/vendor/categories');
  const categorySearch = page.getByRole('searchbox', { name: 'Search categories' });
  await categorySearch.fill('rice');
  await page.getByRole('link', { name: grain.name, exact: true }).click();
  await expect(page).toHaveURL(/categoryId=/);
  const toggle = page.getByRole('button', { name: 'Quick-order list' });
  await toggle.click();
  const card = page.locator('[data-product-card]').first();
  await expect(card).toHaveAttribute('data-list', 'true');
  await page.screenshot({ path: info.outputPath('quick-order.png'), fullPage: true, animations: 'disabled' });
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await card.getByRole('button', { name: /Add to wishlist/ }).click();
  await expect(card.getByRole('button', { name: /Remove from wishlist/ })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: 'Wishlist', exact: true }).click();
  await expect(page.getByRole('link', { name: rice.name, exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Add to Cart', exact: true }).click();
  expect(mutations).toEqual([{ productId: riceId, quantity: 2 }]);
  await page.getByRole('button', { name: /Remove from wishlist/ }).click();
  await expect(page.getByRole('heading', { name: 'Your wishlist is empty' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('saved-empty.png'), fullPage: true, animations: 'disabled' });
});

test('account navigation exposes existing customer tools at narrow widths', async ({ page }, info) => {
  await setup(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/vendor/dashboard');
  const account = page.getByRole('navigation', { name: 'Mobile shopping' }).getByRole('button', { name: 'Account' });
  await account.press('Enter');
  const panel = page.getByRole('dialog', { name: 'Your account' });
  await expect(panel.getByRole('link', { name: 'Returns' })).toHaveAttribute('href', '/vendor/returns');
  for (const [label, route] of [['Profile','profile'],['Settings','settings'],['Orders','orders'],['Invoices','invoices'],['Saved products','wishlist'],['Support','support']]) {
    await expect(panel.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', '/vendor/' + route);
  }
  await page.screenshot({ path: info.outputPath('mobile-account.png'), animations: 'disabled' });
  await page.keyboard.press('Escape');
  await expect(account).toBeFocused();
  await page.getByRole('button', { name: 'Notifications' }).click();
  await expect(page.getByRole('dialog', { name: 'Notifications' })).toContainText('Account notification');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Notifications' })).toBeFocused();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('.vc-location')).toBeVisible();
  await expect(page.locator('.vc-location')).toContainText('Hyderabad');
});

test('catalog loading, failure recovery and targeted accessibility', async ({ page }, info) => {
  await setup(page);
  await page.setViewportSize({ width: 390, height: 844 });
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route(url => url.origin === p2ApiOrigin && url.pathname === '/api/v1/products', async (route) => {
    await gate;
    await route.fulfill({ status: 503, json: { message: 'Catalog temporarily unavailable' } });
  }, { times: 1 });
  await page.goto('/vendor/products');
  await expect(page.getByRole('status', { name: 'Loading products' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('catalog-loading.png'), animations: 'disabled' });
  release();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('link', { name: rice.name, exact: true })).toBeVisible();
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async () => {
    const axe = (window as Window & { axe: typeof import('axe-core') }).axe;
    const result = await axe.run('.vc-shell', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return result.violations.map(item => ({ id: item.id, targets: item.nodes.map(node => node.target) }));
  });
  expect(violations).toEqual([]);
});

test('Buy Again uses the current MOQ and price; autocomplete supports keyboard selection', async ({ page }) => {
  const mutations = await setup(page, { historyAtStart: true });
  await page.goto('/vendor/dashboard');
  const repeat = page.getByRole('region', { name: 'Buy again' });
  await expect(repeat).toContainText('₹1200.00');
  await expect(repeat).not.toContainText('₹625');
  await repeat.getByRole('button', { name: 'Add to Cart', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('added to cart');
  expect(mutations).toEqual([{ productId: riceId, quantity: 2 }]);

  const search = page.getByRole('combobox', { name: 'Search the catalog' });
  await search.fill('rice');
  const suggestion = page.getByRole('option', { name: /Premium Sona Masoori rice/ });
  await expect(suggestion).toBeVisible();
  await search.press('ArrowDown');
  await expect(suggestion).toHaveAttribute('aria-selected', 'true');
  await search.press('Enter');
  await expect(page.getByRole('heading', { name: rice.name, level: 1 })).toBeVisible();
});

test('Vendor home displays three independent discovery shelves and a single desktop navigation row', async ({ page }, info) => {
  test.setTimeout(90000);
  await setup(page, { expanded: true, savedAtStart: true });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/vendor/dashboard');
  const titles = ['Browse categories', 'Browse products', 'Bulk offers'];
  const shelves = titles.map(name => page.getByRole('region', { name, exact: true }));
  await expect(page.getByRole('region', { name: 'Active orders' })).toHaveCount(0);
  const productIds = async index => shelves[index].locator('[data-product-id]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-product-id')));
  for (let index = 0; index < shelves.length; index++) {
    const shelf = shelves[index];
    const track = shelf.getByRole('list');
    const previous = shelf.getByRole('button', { name: 'Previous in ' + titles[index] });
    const next = shelf.getByRole('button', { name: 'Next in ' + titles[index] });
    const visible = () => track.evaluate(node => {
      const box = node.getBoundingClientRect();
      return [...node.children].filter(item => {
        const card = item.getBoundingClientRect();
        return card.left >= box.left - 1 && card.right <= box.right + 1;
      }).length;
    });
    await expect(shelf.getByRole('listitem')).toHaveCount(6);
    await expect.poll(visible).toBe(4);
    await expect(previous).toBeDisabled();
    await expect(next).toBeEnabled();
    await shelf.screenshot({ path: info.outputPath('shelf-' + index + '-initial.png') });
    await next.click();
    await next.click();
    await expect(next).toBeDisabled();
    await expect(previous).toBeEnabled();
    await expect.poll(visible).toBe(4);
    await shelf.screenshot({ path: info.outputPath('shelf-' + index + '-end.png') });
    await track.press('ArrowLeft');
    await previous.click();
    await expect(previous).toBeDisabled();
  }
  expect(new Set([...(await productIds(1)), ...(await productIds(2))]).size).toBe(12);

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
  const homepageViolations = await page.evaluate(async () => {
    const axe = (window as Window & { axe: typeof import('axe-core') }).axe;
    const result = await axe.run('.vc-shell', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return result.violations.map(item => ({ id: item.id, targets: item.nodes.map(node => node.target) }));
  });
  expect(homepageViolations).toEqual([]);
  await page.screenshot({ path: info.outputPath('homepage-desktop.png'), fullPage: true });
  await page.locator('.vc-header').screenshot({ path: info.outputPath('navbar-desktop.png') });
  for (const width of [...widths, 967]) {
    await page.setViewportSize({ width, height: 960 });
    const main = page.getByRole('main');
    expect(await main.evaluate(node => node.scrollWidth)).toBeLessThanOrEqual(width + 1);
    if (width >= 900) {
      const header = page.locator('.vc-header-inner');
      const boxes = await header.evaluate(node => [...node.children].map(child => {
        const rect = child.getBoundingClientRect();
        return { x: rect.x, right: rect.right, mid: rect.y + rect.height / 2 };
      }));
      expect(Math.max(...boxes.map(box => box.mid)) - Math.min(...boxes.map(box => box.mid))).toBeLessThan(2);
      expect(boxes.every((box, index) => index === 0 || box.x >= boxes[index - 1].right)).toBe(true);
      expect(boxes.at(-1)!.right).toBeLessThan(width);
      await expect(page.getByRole('navigation', { name: 'Shop', exact: true }).getByRole('link')).toHaveCount(4);
      for (const shelf of shelves) {
        await expect.poll(() => shelf.getByRole('list').evaluate(node => {
          node.scrollLeft = 0;
          const box = node.getBoundingClientRect();
          return [...node.children].filter(item => {
            const card = item.getBoundingClientRect();
            return card.left >= box.left - 1 && card.right <= box.right + 1;
          }).length;
        })).toBe(4);
      }
    }
    if ([390, 768, 967].includes(width)) await page.screenshot({ path: info.outputPath('homepage-' + width + '.png'), fullPage: true });
  }

  await page.setViewportSize({ width: 390, height: 844 });
  const track = shelves[1].getByRole('list');
  await track.scrollIntoViewIfNeeded();
  const box = await track.boundingBox();
  const cdp = await page.context().newCDPSession(page);
  const y = Math.round(Math.min(box!.y + 70, 760));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 300, y }] });
  for (const x of [265, 220, 170, 115, 60]) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(() => track.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
  await shelves[1].screenshot({ path: info.outputPath('mobile-swipe.png') });
  await expect(shelves[0].getByRole('link', { name: /^See all/ })).toHaveAttribute('href', '/vendor/categories');
  await expect(shelves[1].getByRole('link', { name: /^See all/ })).toHaveAttribute('href', '/vendor/products');
  await shelves[2].getByRole('link', { name: /^See all/ }).click();
  await expect(page).toHaveURL(/bulk=1/);
  await expect(page.locator('[data-product-card]')).toHaveCount(6);
  await expect(page.getByRole('link', { name: 'Filtered groundnut oil', exact: true })).toHaveCount(0);
});

test('Vendor home preserves shelf space while loading and does not pad sparse results', async ({ page }, info) => {
  await setup(page);
  let productsResponse = [listing[1]];
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route(url => url.origin === p2ApiOrigin && url.pathname === '/api/v1/products', async route => {
    await gate;
    await route.fulfill({ json: { success: true, data: { products: productsResponse } } });
  });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/vendor/dashboard');
  const products = page.getByRole('region', { name: 'Browse products', exact: true });
  await expect(products.getByRole('list')).toHaveAttribute('aria-busy', 'true');
  await products.screenshot({ path: info.outputPath('loading.png') });
  release();
  await expect(products.getByRole('listitem')).toHaveCount(1);
  await expect(products.getByRole('button', { name: /^Next/ })).toBeDisabled();
  await expect(page.getByRole('region', { name: 'Bulk offers', exact: true })).toContainText('There are no eligible bulk offers right now.');
  await products.screenshot({ path: info.outputPath('sparse.png') });

  productsResponse = [];
  await page.reload();
  await expect(products.getByRole('list')).toHaveCount(0);
  await expect(products.getByRole('link', { name: /^See all/ })).toBeVisible();
  await products.screenshot({ path: info.outputPath('empty.png') });
});

test('Vendor homepage follows the requested order and the saved appearance applies across pages', async ({ page }, info) => {
  await setup(page, { historyAtStart: true, activeAtStart: true, expanded: true });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 967, height: 900 });
  await page.goto('/vendor/dashboard');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('.vc-shell')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(page.getByRole('region', { name: 'Active orders' }).getByRole('link', { name: /ACTIVE-1.*Out for delivery/i }))
    .toHaveAttribute('href', '/vendor/orders/507f191e810c19729de860f2');
  await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText([
    'Active orders', 'Browse categories', 'Browse products', 'Bulk offers', 'Buy again',
  ]);
  const firstCards = ['Active orders', 'Browse categories', 'Browse products', 'Bulk offers', 'Buy again']
    .map(name => page.getByRole('region', { name, exact: true }).getByRole('article').first());
  for (const card of firstCards) {
    await expect(card.locator(':scope > .vc-card-media > .vc-card-image')).toBeVisible();
    await expect(card.locator(':scope > .vc-card-body').getByRole('heading', { level: 3 })).toBeVisible();
    await expect(card.locator(':scope > .vc-card-body > .vc-card-controls')).toBeVisible();
  }
  const mediaSizes = await Promise.all(firstCards.map(card => card.locator('.vc-card-image').boundingBox()));
  expect(mediaSizes[0]!.height).toBeLessThan(mediaSizes[1]!.height);
  for (const size of mediaSizes.slice(1)) {
    expect(size?.height).toBe(mediaSizes[1]?.height);
    expect(Math.abs(size!.width - mediaSizes[0]!.width)).toBeLessThan(1);
  }
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Customer support' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('homepage-light.png'), fullPage: true });

  await page.goto('/vendor/settings');
  await page.getByRole('button', { name: 'Preferences', exact: true }).click();
  const theme = page.getByRole('combobox', { name: 'Theme' });
  await expect(theme).toHaveValue('light');
  await theme.selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(theme).toBeEnabled();
  await page.screenshot({ path: info.outputPath('preferences-dark.png'), fullPage: true });
  await page.getByRole('link', { name: 'DailyDropp home' }).click();
  await expect(page.locator('.vc-shell')).toHaveCSS('background-color', 'rgb(9, 10, 12)');
  await expect(page.getByRole('region', { name: 'Buy again' }).locator('[data-product-card]')).toHaveCount(1);
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async () => {
    const axe = (window as Window & { axe: typeof import('axe-core') }).axe;
    const result = await axe.run('.vc-shell', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return result.violations.map(item => ({ id: item.id, targets: item.nodes.map(node => node.target) }));
  });
  expect(violations).toEqual([]);
  await page.screenshot({ path: info.outputPath('homepage-dark.png'), fullPage: true });
  await page.setViewportSize({ width: 390, height: 850 });
  await page.screenshot({ path: info.outputPath('homepage-dark-mobile.png'), fullPage: true });
  await page.setViewportSize({ width: 967, height: 900 });
  await page.getByRole('navigation', { name: 'Shop', exact: true }).getByRole('link', { name: 'All products' }).click();
  await expect(page.locator('.vc-shell')).toHaveCSS('background-color', 'rgb(9, 10, 12)');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.goto('/');
  await expect(page.locator('.dd-home')).toHaveCSS('background-color', 'rgb(9, 10, 12)');

  await page.goto('/vendor/settings');
  await page.getByRole('button', { name: 'Preferences', exact: true }).click();
  await expect(theme).toHaveValue('dark');
  await theme.selectOption('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(theme).toBeEnabled();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('the shared Vendor navbar keeps the same layout and stays visible when scrolling', async ({ page }, info) => {
  await setup(page, { expanded: true, savedAtStart: true });
  await page.setViewportSize({ width: 967, height: 740 });
  await page.goto('/vendor/dashboard');
  const header = page.getByRole('banner');
  const nav = header.getByRole('navigation', { name: 'Shop', exact: true });
  const tabs = ['Home', 'Categories', 'All products', 'My orders'];
  await expect(nav.getByRole('link')).toHaveText(tabs);
  const initial = await header.boundingBox();

  for (const [label, pattern] of [['Categories', /\/vendor\/categories$/], ['All products', /\/vendor\/products$/], ['My orders', /\/vendor\/orders$/]] as const) {
    await nav.getByRole('link', { name: label }).click();
    await expect(page).toHaveURL(pattern);
    await expect(nav.getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page');
    await expect(nav.getByRole('link')).toHaveText(tabs);
    expect((await header.boundingBox())?.height).toBe(initial?.height);
  }

  await nav.getByRole('link', { name: 'All products' }).click();
  await expect(page.getByRole('link', { name: rice.name, exact: true })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 480));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  expect((await header.boundingBox())?.y).toBe(0);
  await header.screenshot({ path: info.outputPath('navbar-desktop.png') });

  await page.setViewportSize({ width: 390, height: 740 });
  const mobile = page.getByRole('navigation', { name: 'Mobile shopping' });
  await expect(mobile.getByRole('link')).toHaveText(['Home', 'Categories', 'Cart', 'Orders']);
  const mobileHeight = (await header.boundingBox())?.height;
  await mobile.getByRole('button', { name: 'Account' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Settings' }).click();
  await expect(page).toHaveURL(/\/vendor\/settings$/);
  await expect(mobile).toBeVisible();
  await expect(header.getByRole('combobox', { name: 'Search the catalog' })).toBeVisible();
  expect((await header.boundingBox())?.height).toBe(mobileHeight);
  await header.screenshot({ path: info.outputPath('navbar-mobile.png') });
});

test('part 3 order search, authentic tracking and buy again use current data', async ({ page }, info) => {
  const mutations = await setup(page);
  const id = '507f191e810c19729de860f1';
  const record = { _id: id, orderNumber: 'DD-OPURCHASE1', status: 'DELIVERED', paymentMethod: 'COD', paymentStatus: 'PAID',
    totalAmount: 1890, createdAt: '2026-11-25T10:00:00.000Z',
    shipmentId: { trackingNumber: 'TRACK-102' },
    statusHistory: [{ status: 'DELIVERED', changedAt: '2026-11-26T10:00:00.000Z' }],
    items: [{ _id: '507f191e810c19729de86011', name: rice.name, productId: rice, quantity: 2, finalPrice: 900 }] };
  let query = '';
  await page.route(url => url.pathname === '/api/v1/orders', route => {
    query = new URL(route.request().url()).searchParams.get('search') || '';
    return route.fulfill({ json: { success: true, data: { orders: [record], pagination: { pages: 1 } } } });
  });
  await page.route(api + '/orders/' + id, route => route.fulfill({ json: { success: true, data: record } }));
  await page.route(api + '/invoices/' + id, route => route.fulfill({ json: { success: true, data: { invoiceNumber: 'INV-122' } } }));
  await page.setViewportSize({ width: 1280, height: 950 });
  await page.goto('/vendor/orders');
  await expect(page.getByRole('heading', { name: 'My Orders' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Search orders' }).fill('DD-OPURCHASE1');
  await page.getByRole('search', { name: 'Order history' }).getByRole('button', { name: 'Search', exact: true }).click();
  await expect.poll(() => query).toBe('DD-OPURCHASE1');
  await page.screenshot({ path: info.outputPath('my-orders-desktop.png'), fullPage: true, animations: 'disabled' });
  await page.getByRole('link', { name: 'Order details' }).click();
  const tracking = page.getByRole('region', { name: 'Tracking' });
  await expect(tracking).toContainText('TRACK-102');
  await expect(tracking).toContainText('26 Nov 2026');
  await expect(tracking).not.toContainText('Packed');
  await expect(page.getByRole('link', { name: 'View and download invoice' })).toBeVisible();
  await page.setViewportSize({ width: 375, height: 850 });
  await page.screenshot({ path: info.outputPath('order-details-phone.png'), fullPage: true, animations: 'disabled' });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Buy again' }).click();
  await expect(page.getByRole('dialog')).toContainText('1,200.00');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Buy again' })).toBeFocused();
  await page.getByRole('button', { name: 'Buy again' }).click();
  await page.getByRole('button', { name: 'Add available items' }).click();
  await expect(page.getByRole('dialog').getByText('Added to cart', { exact: true })).toBeVisible();
  expect(mutations).toEqual([{ productId: riceId, quantity: 2 }]);
});

test('part 3 returns use remaining quantities and keep pending refunds visible', async ({ page }, info) => {
  await setup(page);
  const id = '507f191e810c19729de860f1';
  const itemId = '507f191e810c19729de86011';
  const returnId = '507f191e810c19729de86044';
  const reference = 'DD-ORETURN1';
  const order = { _id: id, orderNumber: reference, status: 'DELIVERED', paymentStatus: 'PAID' };
  let submission: Record<string, unknown> = {};
  await page.route(url => url.pathname === '/api/v1/orders', route => route.fulfill({ json: { success: true, data: { orders: [order], pagination: { pages: 1 } } } }));
  await page.route(api + '/returns/eligibility/' + id, route => route.fulfill({ json: { success: true, data: {
    orderNumber: reference, items: [{ orderItemId: itemId, name: rice.name, orderedQuantity: 3, remainingQuantity: 1 }],
  } } }));
  await page.route(url => url.pathname === '/api/v1/returns', route => {
    if (route.request().method() !== 'POST') return route.fulfill({ json: { success: true, data: { returns: [], pagination: { pages: 1 } } } });
    submission = route.request().postDataJSON();
    return route.fulfill({ json: { success: true, data: { _id: returnId } } });
  });
  await page.route(api + '/returns/' + returnId, route => route.fulfill({ json: { success: true, data: {
    _id: returnId, orderId: order, createdAt: '2026-11-28T13:00:00.000Z', status: 'REFUND_PENDING', reason: 'DAMAGED',
    requestedResolution: 'REFUND', finalResolution: 'REFUND', items: [{ _id: itemId, name: rice.name, requestedQuantity: 1 }],
    refundId: { amount: 900, status: 'PROCESSING', razorpayRefundId: 'rfnd_fixture' },
    history: [{ status: 'REFUND_PENDING', at: '2026-11-29T13:00:00.000Z' }], evidence: [],
  } } }));
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto('/vendor/returns?orderId=' + id);
  const quantity = page.getByRole('spinbutton', { name: 'Return quantity for ' + rice.name });
  await expect(quantity).toHaveAttribute('max', '1');
  await page.screenshot({ path: info.outputPath('request-return-phone.png'), fullPage: true, animations: 'disabled' });
  await quantity.fill('1');
  await page.getByLabel('Reason', { exact: true }).selectOption('DAMAGED');
  await page.getByRole('button', { name: 'Submit return request' }).click();
  await expect(page.getByRole('heading', { name: 'Return request', exact: true })).toBeVisible();
  await expect(page.getByText('rfnd_fixture')).toBeVisible();
  await expect(page.getByText('Refund completed', { exact: true })).toHaveCount(0);
  expect(submission.items).toEqual([{ orderItemId: itemId, requestedQuantity: 1 }]);
  expect(submission.idempotencyKey).toEqual(expect.any(String));
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('part 3 invoices are searchable and readable in dark mode on mobile', async ({ page }, info) => {
  await setup(page);
  const id = '507f191e810c19729de860f1';
  const invoice = { invoiceNumber: 'INV-122', orderNumber: 'DD-OINVOICE1', createdAt: '2026-11-28T13:00:00.000Z',
    paymentStatus: 'PAID', amount: 100, taxAmount: 18, totalAmount: 118, orderId: { _id: id, orderNumber: 'DD-OINVOICE1' } };
  await page.route(api + '/invoices', route => route.fulfill({ json: { success: true, data: [invoice] } }));
  await page.route(api + '/invoices/' + id, route => route.fulfill({ json: { success: true, data: invoice } }));
  await page.route(api + '/orders/' + id + '/invoice', route => route.fulfill({ contentType: 'application/pdf', body: '%PDF-1.4 fixture' }));
  await page.goto('/vendor/settings');
  await page.getByRole('button', { name: 'Preferences', exact: true }).click();
  const theme = page.getByRole('combobox', { name: 'Theme' });
  await theme.selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(theme).toBeEnabled();
  await page.goto('/vendor/invoices');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('searchbox', { name: 'Search invoices' }).fill('DD-OINVOICE1');
  await expect(page.getByRole('heading', { name: 'INV-122' })).toBeVisible();
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.getByRole('link', { name: 'View invoice' }).click();
  await expect(page.getByRole('heading', { name: 'Invoice INV-122' })).toBeVisible();
  await page.getByRole('button', { name: 'Get invoice PDF' }).click();
  await expect(page.getByRole('link', { name: 'Download PDF' })).toHaveAttribute('href', /^blob:/);
  await page.setViewportSize({ width: 390, height: 850 });
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async () => {
    const axe = (window as Window & { axe: typeof import('axe-core') }).axe;
    const result = await axe.run('#vendor-main', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return result.violations.map(item => ({ id: item.id, targets: item.nodes.map(node => node.target) }));
  });
  expect(violations).toEqual([]);
  await page.screenshot({ path: info.outputPath('invoice-dark-phone.png'), fullPage: true, animations: 'disabled' });
});

test('part 4 public application preserves review steps and opens pending status without a session', async ({ page }, info) => {
  const businessName = 'Market Lane Wholesale';
  const application = { businessName, reference: 'DD-VBROWSER1', status: 'PENDING', submittedAt: '2026-12-09T08:00:00Z' };
  let submitted: Record<string, unknown> = {};
  await page.route(api + '/settings/public/config', route => route.fulfill({ json: { success: true, data: { supportEmail: 'help@example.test' } } }));
  await page.route(api + '/auth/register', route => {
    submitted = route.request().postDataJSON() as Record<string, unknown>;
    return route.fulfill({ status: 201, json: { success: true, data: { application, user: { businessName, status: 'PENDING', role: 'VENDOR' } } } });
  });
  await page.route(api + '/auth/login', route => route.fulfill({ status: 403, json: {
    success: false, message: 'Account pending approval.', error: { code: 'ACCOUNT_PENDING_APPROVAL' }, data: { application },
  } }));
  await page.setViewportSize({ width: 390, height: 870 });
  await page.goto('/register');
  await expect(page.getByRole('heading', { name: 'Vendor registration' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('registration-phone.png'), animations: 'disabled', fullPage: true });
  await page.getByLabel('Full name', { exact: true }).fill('Test Application');
  await page.getByLabel('Email address', { exact: true }).fill('buyer@example.test');
  await page.getByLabel('Mobile number', { exact: true }).fill('9876543210');
  await page.getByLabel('Password', { exact: true }).fill('FixtureOnly@935832');
  await page.getByLabel('Confirm password', { exact: true }).fill('FixtureOnly@935832');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByLabel('Business name', { exact: true }).fill(businessName);
  for (const [field, value] of [['Address Line 1', '42 Market Lane'], ['Area', 'Central'], ['City', 'Hyderabad'], ['District', 'Hyderabad'], ['State', 'Telangana'], ['Pincode', '500001']]) {
    await page.getByLabel(field, { exact: true }).fill(value);
  }
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Review application' })).toBeVisible();
  expect(submitted).toEqual({});
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.screenshot({ path: info.outputPath('application-review-desktop.png'), animations: 'disabled', fullPage: true });
  await page.getByRole('button', { name: 'Submit application' }).click();
  await expect(page.getByRole('heading', { name: 'Application submitted' })).toBeVisible();
  expect(submitted).toMatchObject({ businessName, mobile: '9876543210', address: { pincode: '500001' } });
  expect(submitted).not.toHaveProperty('role');
  await page.getByRole('link', { name: 'Check application status' }).click();
  await page.getByLabel('Mobile Number', { exact: true }).fill('9876543210');
  await page.getByLabel('Password', { exact: true }).fill('FixtureOnly@935832');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Application status' })).toBeVisible();
  await expect(page.getByText('DD-VBROWSER1')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Awaiting review' })).toBeFocused();
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
  expect(await page.evaluate(async () => {
    const axe = (window as Window & { axe: typeof import('axe-core') }).axe;
    return (await axe.run('main', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map(item => item.id);
  })).toEqual([]);
  await page.screenshot({ path: info.outputPath('pending-application.png'), animations: 'disabled', fullPage: true });
});

test('part 4 account pages share appearance and notification actions update the inbox', async ({ page }, info) => {
  await setup(page);
  let read = false;
  const id = '507f191e810c19729de860f4';
  await page.route(url => url.pathname === '/api/v1/notifications', route => route.fulfill({ json: { success: true, data: {
    notifications: new URL(route.request().url()).searchParams.get('read') === 'false' && read ? [] : [{
      _id: id, title: 'Order update', message: 'Your order has been packed.', category: 'ORDER',
      isRead: read, actionUrl: '/vendor/orders/507f191e810c19729de860f1', createdAt: '2026-12-09T08:00:00Z',
    }], pagination: { pages: 1 },
  } } }));
  await page.route(api + '/notifications/' + id + '/read', route => {
    read = true;
    return route.fulfill({ json: { success: true, data: { isRead: true } } });
  });
  await page.route(api + '/notifications/unread-count', route => route.fulfill({ json: { success: true, data: { unreadCount: Number(!read) } } }));
  await page.route(api + '/auth/sessions', route => route.fulfill({ json: { success: true, data: [{
    _id: id, deviceInfo: { browser: 'Chrome', deviceName: 'Current device' }, createdAt: '2026-12-09T08:00:00Z',
  }] } }));
  await page.setViewportSize({ width: 375, height: 860 });
  await page.goto('/vendor/settings');
  const theme = page.getByRole('combobox', { name: 'Theme' });
  await expect(theme).toHaveValue('light');
  await theme.selectOption('dark');
  await expect(theme).toBeEnabled();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Security', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Active sessions' })).toBeVisible();
  await expect(page.getByText('Current device')).toBeVisible();
  await page.getByRole('button', { name: 'End session', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'End this session?' })).toBeVisible();
  await page.getByRole('button', { name: 'Keep session' }).click();
  await page.getByRole('navigation', { name: 'Account sections' }).getByRole('link', { name: 'Business profile' }).click();
  await expect(page.getByRole('heading', { name: 'Registered business address' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('navigation', { name: 'Account sections' }).getByRole('link', { name: 'Notifications' }).click();
  await expect(page.getByRole('heading', { name: 'Order update' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open Order update' })).toHaveAttribute('href', '/vendor/orders/507f191e810c19729de860f1');
  await page.getByRole('button', { name: 'Mark Order update as read' }).click();
  await expect(page.getByRole('button', { name: 'Unread (0)' })).toBeVisible();
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 900 });
  await page.screenshot({ path: info.outputPath('notifications-dark-phone.png'), animations: 'disabled', fullPage: true });
});

test('part 4 account closure opens a support case and keeps the account signed in', async ({ page }, info) => {
  await setup(page);
  const ticketId = '507f191e810c19729de860f5';
  let payload: Record<string, unknown> = {};
  const ticket = { _id: ticketId, ticketId: 'SUP-1002', subject: 'Account closure request', status: 'OPEN',
    messages: [{ message: 'The business has stopped trading.', senderRole: 'VENDOR' }] };
  await page.route(api + '/support', route => {
    payload = route.request().postDataJSON() as Record<string, unknown>;
    return route.fulfill({ status: 201, json: { success: true, data: ticket } });
  });
  await page.route(api + '/support/' + ticketId, route => route.fulfill({ json: { success: true, data: ticket } }));
  await page.route(api + '/support/my-tickets', route => route.fulfill({ json: { success: true, data: [ticket] } }));
  await page.route(api + '/support/contact', route => route.fulfill({ json: { success: true, data: {} } }));
  await page.goto('/vendor/settings?tab=account');
  await page.getByRole('link', { name: 'Request account closure' }).click();
  await expect(page.getByLabel('Subject')).toHaveValue('Account closure request');
  await page.getByLabel('Message', { exact: true }).fill('The business has stopped trading.');
  await page.getByRole('button', { name: 'Submit support case' }).click();
  await expect(page.getByText('Case reference SUP-1002')).toBeVisible();
  expect(payload).toMatchObject({ subject: 'Account closure request', message: 'The business has stopped trading.' });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.screenshot({ path: info.outputPath('account-support-case.png'), animations: 'disabled', fullPage: true });
});
