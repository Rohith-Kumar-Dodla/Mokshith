import type { Page } from '@playwright/test';
import { test, expect, p2ApiOrigin } from './helpers/localBrowser';
import { seedAuthenticatedSession } from './helpers/auth';

const api = p2ApiOrigin + '/api/v1';
const date = '2026-11-25T12:00:00Z';
const orderId = '507f191e810c19729de860e1';
const deliveryId = '507f191e810c19729de860e2';
const noticeId = '507f191e810c19729de860e3';
const order = {
  _id: orderId, orderNumber: 'DD-1042', totalAmount: 1800, status: 'OUT_FOR_DELIVERY', createdAt: date,
  userId: { name: 'Oak Street Groceries' },
  address: { addressLine1: '102 Oak Street, Building C', city: 'Hyderabad', state: 'Telangana', pincode: '500001' },
  items: [],
};
const delivery = { _id: deliveryId, orderId: order, status: 'OUT_FOR_DELIVERY', deliveryAmount: 85, distanceKm: 9,
  distanceUnit: 'km', address: '102 Oak Street, Building C, Hyderabad, Telangana 500001', createdAt: date };

async function fixture(page: Page, role: 'admin' | 'super-admin' | 'delivery' | 'vendor') {
  let read = false;
  const records: Record<string, unknown> = {
    'settings/public/config': {},
    'super-admin/stats': { revenue: 32400, orders: 28, vendors: 6, products: 42, pendingApprovals: 3 },
    'super-admin/metrics': { ordersToday: 4, revenueToday: 3600 },
    'super-admin/audit-logs': [],
    'orders': { orders: [order], pagination: { page: 1, pages: 1, total: 1 } },
    'supplier-allocations/metrics': { pendingAllocation: 2, fullyAllocated: 8 },
    'admin/operations-dashboard': {
      period: { start: '2026-11-19', end: '2026-11-25', today: '2026-11-25' }, updatedAt: date,
      orderCount: 28, orderValue: 32400, statuses: { PENDING: 2 }, payments: { PENDING: 2 },
      inventory: { low: 2 }, delivery: {}, returns: {}, recent: [order], changes: [],
      trend: [{ date: '2026-11-24', orders: 7, value: 2400 }, { date: '2026-11-25', orders: 4, value: 3600 }], awaitingAllocation: 2,
    },
    'super-admin/supplier-network/settings': { refreshSeconds: 60 },
    'super-admin/supplier-network/dashboard': { totalSuppliers: 6, activeSuppliers: 4, uniqueProcurementCategories: 8, uniqueProcurementProducts: 42 },
    'super-admin/transactions': { transactions: [], pagination: { pages: 1 }, summary: { statuses: { COLLECTED: 3, PENDING: 2, CONFIRMED: 5 } } },
    'logistics/my-assignments': [delivery],
    'logistics/my-offers': [],
    'logistics/history': { items: [] },
    'logistics/analytics': { todaysEarnings: 85, completedDeliveries: 1 },
    ['logistics/' + deliveryId]: delivery,
    'products': { products: [], total: 0 },
  };
  await page.route(api + '/**', (route) => {
    const path = new URL(route.request().url()).pathname.slice('/api/v1/'.length);
    const send = (data: unknown) => route.fulfill({ json: { success: true, data } });
    if (path === 'notifications/' + noticeId + '/read') { read = true; return send({}); }
    if (path === 'notifications/unread-count') return send({ unreadCount: read ? 0 : 1 });
    if (path === 'notifications') {
      const notifications = [{
        _id: noticeId, title: 'Delivery assigned', message: 'Review the route to Oak Street Groceries.',
        createdAt: date, isRead: read, type: 'new_delivery',
      }];
      // Exercise the array response that the legacy delivery adapter can display.
      return send(role === 'delivery' ? notifications : { notifications });
    }
    return Object.hasOwn(records, path) ? send(records[path]) : route.fallback();
  });
  await seedAuthenticatedSession(page, role);
}

const workspaces = [
  ['super-admin', '/super-admin/dashboard', 'Business Overview', 'Super Admin', 'super-admin'],
  ['admin', '/admin/dashboard', 'Home', 'Admin', 'admin'],
  ['super-admin', '/supplier-dashboard', 'Supplier Dashboard', 'Supplier Dashboard', 'supplier'],
  ['delivery', '/delivery/dashboard', 'Test Delivery', 'Delivery Portal', 'delivery'],
] as const;
const widths = [320, 360, 375, 390, 425, 768, 1024, 1280, 1366, 1440, 1920];

for (const [role, path, heading, workspace, filename] of workspaces) {
  test(workspace + ' shares the shell at every target width', async ({ page }, info) => {
    test.setTimeout(90000);
    await fixture(page, role);
    await page.setViewportSize({ width: widths[0], height: 900 });
    await page.goto(path);
    const main = page.getByRole('main');
    const title = main.getByRole('heading', { name: heading, exact: true });
    await expect(title).toBeVisible({ timeout: 20000 });
    if (role === 'delivery') await expect(main.getByRole('link', { name: 'Open active delivery' })).toBeVisible();
    const profile = page.getByRole('button', { name: 'Profile menu' });
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      const sidebar = page.getByRole('complementary', { name: 'Main navigation' });
      const menu = page.getByRole('button', { name: 'Open menu' });
      const toggle = page.getByRole('button', { name: 'Toggle sidebar' });
      await expect(width < 1024 ? menu : toggle).toBeVisible();
      await expect.poll(() => main.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (role === 'delivery') {
        const performance = main.locator('section').filter({ has: page.getByRole('heading', { name: 'Delivery performance' }) }).locator('dl');
        await expect(performance).toBeVisible();
        const columns = await performance.evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length);
        expect(columns).toBe(width < 768 ? 2 : 4);
      }
      const bounds = (await profile.boundingBox())!;
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
      expect(bounds.height).toBeGreaterThanOrEqual(44);
      if ([390, 768, 1440].includes(width)) {
        await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); });
        await page.screenshot({ path: info.outputPath(filename + '-' + width + '.png'), animations: 'disabled', fullPage: true });
      }
      if (width === 320) {
        await menu.press('Enter');
        await expect(sidebar.getByRole('button', { name: 'Close menu' })).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(sidebar).not.toBeVisible();
        await expect(menu).toBeFocused();
      }
      if (width === 1024) {
        await toggle.press('Enter');
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(sidebar.getByRole('button', { name: 'Logout' })).toBeVisible();
        await toggle.press('Enter');
      }
    }
    await profile.press('Enter');
    await expect(profile).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(profile).toBeFocused();
    await page.reload();
    await expect(title).toBeVisible({ timeout: 20000 });
  });
}

test('delivery notification drawer returns focus and preserves the read action', async ({ page }) => {
  await fixture(page, 'delivery');
  await page.setViewportSize({ width: 320, height: 650 });
  await page.goto('/delivery/dashboard');
  const bell = page.getByRole('button', { name: 'Notifications, 1 unread' });
  await expect(bell).toBeVisible({ timeout: 20000 });
  await bell.press('Enter');
  const drawer = page.getByRole('dialog', { name: 'Notifications' });
  await expect(drawer.getByRole('button', { name: 'Close notifications' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(drawer.getByRole('button', { name: 'Mark all as read' })).toBeFocused();
  const request = page.waitForRequest((req) => req.method() === 'PATCH' && req.url().endsWith('/' + noticeId + '/read'));
  await drawer.getByRole('button', { name: /Delivery assigned/ }).click();
  await request;
  await expect(drawer.getByRole('button', { name: 'Mark all as read' })).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(drawer).not.toBeVisible();
  await expect(page.getByRole('button', { name: 'Notifications', exact: true })).toBeFocused();
});

test('narrow delivery list keeps filters, addresses and order actions usable', async ({ page }) => {
  await fixture(page, 'delivery');
  await page.setViewportSize({ width: 320, height: 650 });
  await page.goto('/delivery/assigned-orders');
  const details = page.getByRole('link', { name: 'View details' });
  await expect(details).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name: 'Expand' }).click();
  await page.getByLabel('Status', { exact: true }).selectOption('delivered');
  await expect(page.getByText('No orders found')).toBeVisible();
  await page.getByRole('button', { name: 'Clear All Filters' }).click();
  await expect(details).toBeVisible();
  await expect(page.getByText(/102 Oak Street/)).toBeVisible();
  expect((await details.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await details.click();
  await expect(page.getByRole('heading', { name: 'Order Details' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mark Delivered' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('Vendor catalog keeps its shopping shell after operational navigation', async ({ page }) => {
  await fixture(page, 'vendor');
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto('/admin/orders');
  await expect(page).toHaveURL(/\/vendor\/dashboard$/);
  await page.goto('/vendor/products');
  await expect(page.getByRole('heading', { name: 'Browse Products' })).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.op-shell')).toHaveCount(0);
  const menu = page.getByRole('navigation', { name: 'Mobile shopping' }).getByRole('button', { name: 'Account' });
  await menu.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Your account' }).getByRole('link', { name: 'Saved products' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
});
