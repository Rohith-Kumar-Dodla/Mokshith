import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { test, expect, p2ApiOrigin } from './helpers/localBrowser';
import { seedAuthenticatedSession } from './helpers/auth';

const api = p2ApiOrigin + '/api/v1';
const id = (n: number) => n.toString(16).padStart(24, '0');
const date = '2026-11-25T10:30:00Z';
const categories = ['Grains & Rice', 'Pulses & Lentils', 'Cooking Oils', 'Beverages', 'Cleaning Supplies', 'Packaging']
  .map((name, i) => ({ _id: id(i + 1), name, image: '/storefront/category-' + ['grains', 'pulses', 'oils', 'beverages', 'cleaning', 'packaging'][i] + '.webp',
    description: ['Everyday staples in wholesale packs', 'Bulk pantry essentials', 'Kitchen and food-service stock', 'Tea and refreshments', 'Supplies for commercial cleaning', 'Packing and food storage'][i],
    isActive: i !== 5, productCount: 48 - 5 * i, activeProductCount: 44 - 5 * i, updatedAt: date }));
const products = ['Idli Rice', 'Toor Dal', 'Groundnut Oil', 'Assam Tea', 'Floor Cleaner', 'Food Storage Pouches', 'Sona Masoori Rice', 'Whole Moong Dal']
  .map((name, i) => ({ _id: id(i + 21), name, sku: 'DD-' + (301 + i), imageUrl: categories[i % 6].image, category: categories[i % 6],
    categoryId: categories[i % 6], unit: i === 2 ? 'L' : 'kg', packSize: '5 per case', price: 290 + i * 55, gst: 5, moq: 5,
    stock: [82, 14, 3, 0, 20, 45, 6, 9][i], stockStatus: ['healthy', 'healthy', 'low', 'out', 'healthy', 'healthy', 'low', 'low'][i],
    reorderLevel: 10, supplierCount: 2, eligibleSupplierCount: 2, catalogScope: i === 7 ? 'SUPPLIER_ONLY' : 'CUSTOMER', isActive: i !== 5,
    inventoryUpdatedAt: date, updatedAt: date, suppliers: [] }));
const customers = ['Lakeview Grocers', 'Mango Tree Foods', 'North Avenue Mart', 'Orchard Kitchen', 'Market Lane Stores'];
const orders = customers.map((name, index) => ({
  _id: id(41 + index), orderNumber: 'DD-104' + index, userId: { name, businessName: name }, totalAmount: 2400 + 341 * index,
  createdAt: date, status: ['CONFIRMED', 'PROCESSING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'PENDING'][index],
  paymentMethod: index % 2 ? 'ONLINE' : 'COD', paymentStatus: index % 2 ? 'PAID' : 'PENDING',
  city: 'Hyderabad', shippingAddress: { city: 'Hyderabad', addressLine: '31 Market Road' },
  items: [{ name: products[index].name, quantity: 5, price: products[index].price, productId: products[index]._id }],
  receiving: { eligible: true, managed: index === 0, totalReceived: 5, totalRequired: 5 }, logisticsStatus: index === 2 ? 'OUT_FOR_DELIVERY' : undefined,
}));
const ticket = { _id: id(60), ticketId: 'SUP-218', subject: 'Delivery window for next order', userId: { name: customers[0] }, status: 'IN_PROGRESS',
  priority: 'HIGH', category: 'DELIVERY', lastMessage: 'We are available from 10 am.', isUnread: true, createdAt: date, updatedAt: date,
  messages: [{ _id: id(61), message: 'We are available from 10 am.', senderRole: 'VENDOR', createdAt: date }], relatedOrder: orders[0]._id };
const partner = { _id: id(70), name: 'Asha Nair', vehicleType: 'Two-wheeler', serviceArea: 'Hyderabad', status: 'ACTIVE', currentDeliveries: 1, completedDeliveries: 12 };
const routeNames = ['dashboard', 'categories', 'products', 'discounts', 'inventory', 'orders', 'returns', 'supplier-allocation',
  'delivery-assignment', 'support', 'settings', 'profile', 'notifications'];

async function fixture(page, emptyDashboard = false) {
  await seedAuthenticatedSession(page, 'admin');
  await page.route(api + '/**', (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname.slice('/api/v1/'.length);
    const send = (data) => route.fulfill({ json: { success: true, data } });
    if (path === 'admin/operations-dashboard') return send({
      period: { start: '2026-11-19', end: '2026-11-25', today: '2026-11-25' }, updatedAt: date, today: emptyDashboard ? 0 : 16,
      orderCount: emptyDashboard ? 0 : 184, orderValue: emptyDashboard ? 0 : 486250, statuses: emptyDashboard ? {} : { PENDING: 12, PENDING_PAYMENT: 6, CONFIRMED: 27, PROCESSING: 42, PACKED: 9, READY_TO_DISPATCH: 8, OUT_FOR_DELIVERY: 29, DELIVERED: 45, COMPLETED: 4, CANCELLED: 2 },
      methods: emptyDashboard ? {} : { COD: 109, ONLINE: 64, BANK_TRANSFER: 11 }, payments: emptyDashboard ? {} : { PENDING: 19, FAILED: 3 },
      onlinePaid: 61, inventory: { total: 527, active: 471, published: 456, available: 412, low: 14, out: 9, noSupplier: 7, awaitingPrice: 18 },
      delivery: { ASSIGNED: 5, OUT_FOR_DELIVERY: 29, COMPLETED: 49, FAILED: 2 }, unassigned: 8, returns: { REQUESTED: 4, REFUND_PENDING: 2, REFUNDED: 7 },
      recent: emptyDashboard ? [] : orders.map(({ _id, orderNumber, createdAt, status }) => ({ _id, orderNumber, createdAt, status })), changes: [{ _id: id(88), createdAt: date, action: 'SUPPLIER_ALLOCATION_CREATED', entityId: orders[0]._id }],
      trend: emptyDashboard ? [] : [15, 22, 19, 33, 28, 38, 29].map((count, i) => ({ date: '2026-11-' + (19 + i), orders: count, value: count * 2600 })),
      returnCount: 12, awaitingAllocation: 13, rejectedRequests: 3,
    });
    if (path === 'categories/manage') return send(categories.map((category) => ({
      ...category, image: new URL(category.image, page.url()).href,
    })));
    if (path === 'staff-catalog/products') return send({ products, pages: 27, total: 527,
      summary: { total: 527, available: 412, low: 14, out: 9, noSupplier: 7, published: 456, active: 471, awaitingPrice: 18 } });
    if (path === 'staff-catalog/products/' + products[0]._id) return send(products[0]);
    if (path === 'promotions') return send({ promotions: ['Weekend Pantry Offer', 'Wholesale Essentials', 'November Cases'].map((name, i) => ({
      _id: id(90 + i), name, code: 'DD-OFFER-' + i, value: i ? 25 : 10, discountType: i ? 'FLAT' : 'PERCENTAGE',
      discountApplication: 'PER_UNIT', productIds: products.slice(0, 5 - i), effectiveStatus: ['ACTIVE', 'SCHEDULED', 'EXPIRED'][i], startAt: date, updatedAt: date, isActive: i !== 2,
    })), pages: 1, total: 3 });
    if (path === 'orders') {
      const status = url.searchParams.get('status');
      const matching = status ? orders.filter((order) => order.status === status) : orders;
      return send({ orders: matching, pagination: { page: 1, pages: status ? 1 : 10, total: status ? matching.length : 184 } });
    }
    if (path.startsWith('orders/')) return send(orders.find((order) => path.endsWith(order._id)) || orders[0]);
    if (path === 'returns') return send({ returns: [{ _id: id(65), returnNumber: 'RT-152', orderId: orders[0], customerId: orders[0].userId,
      status: 'REQUESTED', reason: 'WRONG_PRODUCT', createdAt: date, items: [{ name: 'Idli Rice', requestedQuantity: 2 }] }], pagination: { pages: 1, total: 1 } });
    if (path === 'supplier-allocations') return send({ orders: orders.slice(0, 3).map((row, i) => ({
      orderId: row._id, orderNumber: row.orderNumber, customer: customers[i], productCount: 3, createdAt: date, receiving: row.receiving,
      status: 'PARTIALLY_ALLOCATED', bucket: 'pendingAllocation',
    })), pages: 1, summary: { pendingAllocation: 13, awaitingProducts: 8, partiallyReceived: 4, fullyReceived: 27, ordersAwaitingProducts: 12, readyForDelivery: 8 } });
    if (path === 'logistics/delivery-queue') return send([{ _id: id(71), orderId: orders[0], status: 'PENDING', createdAt: date, updatedAt: date }]);
    if (path === 'logistics/history') return send([]);
    if (path === 'admin/users') return send([partner]);
    if (path === 'support/all') return send({ tickets: [ticket, { ...ticket, _id: id(62), subject: 'Invoice copy requested', priority: 'MEDIUM', isUnread: false }],
      summary: { total: 18, open: 4, inProgress: 5, waiting: 2, resolved: 7, highPriority: 3, unreadTickets: 2 }, pagination: { pages: 1 } });
    if (path === 'support/assignees') return send([{ _id: id(73), name: 'Test Admin', role: 'ADMIN' }]);
    if (path === 'support/' + ticket._id) return send(ticket);
    if (path === 'notifications/unread-count') return send({ unreadCount: 3 });
    if (path === 'notifications') return send({ notifications: [
      { _id: id(81), title: 'Supplier allocation ready for review', message: 'Order DD-1040 has an updated supplier request.', category: 'SUPPLIER', actionUrl: '/admin/supplier-allocation', createdAt: date },
      { _id: id(82), title: 'New support reply', message: 'Lakeview Grocers replied to SUP-218.', category: 'SYSTEM', actionUrl: '/admin/support?ticketId=' + ticket._id, createdAt: date },
      { _id: id(83), title: 'Delivery assignment updated', message: 'A delivery offer is waiting for acceptance.', category: 'LOGISTICS', actionUrl: '/admin/delivery-assignment', createdAt: date },
    ], unreadCount: 3, pagination: { pages: 1 } });
    if (['settings', 'settings/public/config'].includes(path)) return send({});
    if (['auth/sessions', 'warehouses'].includes(path)) return send([]);
    return route.fallback();
  });
}

const phase = process.env.DAILYDROPP_VISUAL_PHASE;
const root = resolve(process.cwd(), '../../docs/screenshots/admin-ui', phase || 'verification');
async function capture(page, route, width, name = route) {
  if (!phase) return;
  const folder = resolve(root, String(width));
  await mkdir(folder, { recursive: true });
  await page.screenshot({ path: resolve(folder, name + '.png'), fullPage: true, animations: 'disabled' });
}

for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1920]) {
  if (phase === 'before' && ![390, 1440].includes(width)) continue;
  test('Admin routes fit at ' + width + ' pixels', async ({ page }) => {
    await page.setViewportSize({ width, height: width >= 1024 ? 1000 : 860 });
    await fixture(page);
    const routes = routeNames;
    for (const route of routes) {
      await page.goto('/admin/' + route + (route === 'support' ? '?ticketId=' + ticket._id : ''));
      await expect(page.locator('main h1').first()).toBeVisible();
      await expect(page.locator('main')).not.toContainText('Loading records…', { timeout: 8000 });
      if (route === 'dashboard') await expect(page.getByRole('heading', { name: 'Order trend' })).toBeVisible();
      if (route === 'support') await expect(page.getByRole('heading', { name: ticket.subject })).toBeVisible();
      if (route === 'notifications') await expect(page.getByText('New support reply', { exact: true })).toBeVisible();
      if (route === 'categories') await expect(page.getByText('Grains & Rice', { exact: true })).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      if ([390, 1440].includes(width) || ['dashboard', 'products', 'supplier-allocation', 'support', 'settings'].includes(route)) {
        await capture(page, route, width);
      }
      if (phase === 'before') continue;
      const overflow = await page.locator('main').evaluate((main) => ({
        width: main.clientWidth,
        scroll: main.scrollWidth,
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
      }));
      expect(overflow.scroll, route + ' main at ' + width).toBeLessThanOrEqual(overflow.width + 2);
      expect(overflow.document, route + ' document at ' + width).toBeLessThanOrEqual(overflow.viewport + 2);
    }
  });
}

if (phase !== 'before') test('captures loaded and empty states and exercises product and offer forms', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await fixture(page);
  await page.goto('/admin/products');
  await page.getByRole('button', { name: 'Configure listing for Idli Rice' }).click();
  await expect(page.getByRole('dialog')).toContainText('Idli Rice');
  await capture(page, 'products', 1440, 'product-editor');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Configure listing for Idli Rice' })).toBeFocused();
  await page.goto('/admin/discounts');
  await page.getByRole('button', { name: 'Create offer' }).click();
  await expect(page.getByRole('dialog').getByRole('checkbox', { name: /Idli Rice/ })).toBeVisible();
  await capture(page, 'discounts', 1440, 'offer-editor');
  await page.getByRole('button', { name: 'Select all on this page' }).click();
  await expect(page.getByRole('checkbox', { name: /Idli Rice/ })).toBeChecked();
  await page.goto('/admin/categories');
  await page.getByRole('button', { name: 'List', exact: true }).click();
  await expect(page.getByRole('table')).toBeVisible();
  await page.getByRole('button', { name: 'Grid', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Grains & Rice' })).toBeVisible();
  await page.goto('/admin/settings?tab=account');
  await page.getByRole('button', { name: 'Show current password' }).click();
  await expect(page.getByLabel('Current Password', { exact: true })).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'Hide current password' }).click();
  await expect(page.getByLabel('Current Password', { exact: true })).toHaveAttribute('type', 'password');
  const bell = page.getByRole('banner').getByRole('button', { name: /^Notifications/ });
  await bell.click();
  await expect(page.getByRole('region', { name: 'Recent notifications' })).toContainText('New support reply');
  await capture(page, 'notifications', 1440, 'notification-popover');
  await page.keyboard.press('Escape');
  await expect(bell).toBeFocused();
  await fixture(page, true);
  await page.goto('/admin/dashboard');
  await expect(page.getByText('No orders in this period.').first()).toBeAttached();
  await capture(page, 'dashboard', 1440, 'dashboard-empty');
});
