import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect as baseExpect, p2ApiOrigin } from './helpers/localBrowser';
import { mockNotifications, seedAuthenticatedSession } from './helpers/auth';

const api = p2ApiOrigin + '/api/v1';
const expect = baseExpect.configure({ timeout: 15000 });
test.describe.configure({ timeout: 60000 });
const management = '/super-admin/user-management';
const date = '2026-11-30T09:30:00Z';
const active = { _id: 'fixture-account', name: 'Meera Test', email: 'meera.operations@example.invalid', mobile: '9000000001', status: 'ACTIVE', createdAt: date };
const pending = [
  { ...active, id: 'request-admin', _id: 'request-admin', name: 'Admin Applicant', email: 'admin.applicant@example.invalid', role: 'ADMIN', status: 'PENDING' },
  { ...active, id: 'request-vendor', _id: 'request-vendor', name: 'Vendor Applicant', email: 'vendor.applicant@example.invalid', role: 'VENDOR', status: 'PENDING' },
  { ...active, id: 'request-driver', _id: 'request-driver', name: 'Delivery Applicant', email: 'delivery.applicant@example.invalid', role: 'DELIVERY_PARTNER', status: 'PENDING' },
];
const tabs = [
  ['approvals', 'Approvals', 'User Approvals'], ['admins', 'Admins', 'Admin Management'], ['vendors', 'Vendors', 'Vendor Management'],
  ['delivery', 'Delivery Partners', 'Delivery Partner Management'], ['suppliers', 'Suppliers', 'Supplier Management'], ['other-roles', 'Other Roles', 'Other Roles'],
] as const;

async function fixture(page: Page) {
  await seedAuthenticatedSession(page, 'super-admin');
  await mockNotifications(page);
  let requests = [...pending];
  let adminStatus = 'ACTIVE';
  let notificationRead = false;
  let staff = [{ ...active, _id: 'staff-person', name: 'Test Warehouse Staff', internalRole: 'WAREHOUSE_STAFF', joiningDate: date }];
  const writes: { path: string, body: Record<string, unknown> }[] = [];
  await page.route(api + '/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname.replace('/api/v1/', '');
    const method = route.request().method();
    const search = url.searchParams.get('search')?.toLowerCase();
    const status = url.searchParams.get('status');
    const filter = (rows: typeof active[]) => rows.filter((row) => (
      (!search || Object.values(row).some((value) => String(value).toLowerCase().includes(search)))
      && (!status || status === 'all' || row.status === status)
    ));
    const send = (data: unknown) => route.fulfill({ json: { success: true, data } });
    if (path === 'notifications/unread-count') return send({ unreadCount: Number(!notificationRead) });
    if (path === 'notifications') return send({ notifications: [{
      _id: 'test-notification', title: 'Fixture notification', message: 'A review request needs attention.',
      category: 'USER', createdAt: date, isRead: notificationRead,
    }] });
    if (method === 'PATCH' && path === 'notifications/read-all') {
      notificationRead = true;
      return send({});
    }
    if (path === 'super-admin/monitoring') return send({
      status: 'unavailable', timestamp: date, uptime: 7200, responseTimeMs: 98, environment: 'test', version: '1.0.0',
      checks: { database: { status: 'unavailable', latencyMs: 8 }, redis: { status: 'degraded', latencyMs: 96 }, queues: { status: 'not_configured' }, memory: { status: 'healthy', metrics: { rssBytes: 128 * 1048576 } }, disk: { status: 'healthy' } },
    });
    if (path === 'super-admin/stats') return send({ admins: 24, vendors: 1268, deliveryPartners: 42, products: 386, orders: 2847, revenue: 1284530, pendingApprovals: 3, users: 1380 });
    if (path === 'super-admin/metrics') return send({ ordersToday: 38, revenueToday: 11240, activeVendors: 1041 });
    if (path === 'super-admin/audit-logs') return send([{ _id: 'audit-1', action: 'CREATE_ADMIN', createdAt: date }]);
    if (path === 'supplier-allocations/metrics') return send({ pendingAllocation: 12, partiallyAllocated: 6, fullyAllocated: 43, requestsPending: 8, requestsSent: 17, awaitingWarehouse: 9 });
    if (path === 'orders') return send({ orders: [
      { _id: 'order-1', orderNumber: 'DD-2847', totalAmount: 9320, status: 'PENDING', userId: { name: 'Test Bazaar', businessName: 'Test Bazaar' }, createdAt: date },
      { _id: 'order-2', orderNumber: 'DD-2846', totalAmount: 14100, status: 'CONFIRMED', userId: { name: 'Test Stores', businessName: 'Test Stores' }, createdAt: date },
    ], pagination: { page: 1, total: 2, pages: 1 } });
    if (path === 'admin-approvals/pending') return send(requests);
    if (method === 'PATCH' && path.startsWith('admin-approvals/')) {
      requests = requests.filter((item) => item.id !== path.split('/')[1]);
      writes.push({ path, body: {} });
      return send({});
    }
    if (path === 'admin/users' && method === 'GET') return send([
      { ...active, _id: 'vendor-active', name: 'Test Vendor Owner', businessName: 'Test Bazaar', orderCount: 41, addresses: [{ city: 'Bengaluru' }] },
      { ...pending[1], businessName: 'Test Wholesale Traders', addresses: [{ city: 'Mysuru' }] },
    ]);
    if (path === 'super-admin/admins' && method === 'GET') return send({
      users: filter(url.searchParams.get('page') === '2' ? [{ ...active, name: 'Next Page Admin' }] : [
        { ...active, status: adminStatus, employeeId: 'DEMO-01', lastLoginAt: date },
        { ...active, _id: 'second-admin', name: 'Rohan Test', email: 'rohan.service@example.invalid', status: 'INACTIVE' },
      ]), pages: search || status !== 'all' ? 1 : 2,
    });
    if (path === 'super-admin/delivery-agents' && method === 'GET') return send({ users: filter([
      { ...active, name: 'Test Driver', vehicleType: 'TWO_WHEELER', vehicleNumber: 'TEST-00', serviceArea: 'Bengaluru East', completedDeliveries: 19, rating: 4.8 },
    ]), pages: 1 });
    if (path === 'super-admin/suppliers' && method === 'GET') return send({ suppliers: filter([
      { ...active, supplierName: 'Test Grains', companyName: 'Test Grains Company', contactPerson: 'Test Contact', userId: 'linked-account', phone: '9000000100' },
    ]), pages: 1 });
    if (path === 'super-admin/internal-staff' && method === 'GET') return send({ users: filter(staff), pagination: { pages: 1 } });
    if (path.startsWith('super-admin/') && ['POST', 'PATCH'].includes(method)) {
      const body = route.request().postDataJSON();
      writes.push({ path, body });
      if (path === 'super-admin/admins/fixture-account') adminStatus = body.status;
      if (path === 'super-admin/internal-staff') staff = [...staff, { ...active, ...body, _id: 'created-staff', joiningDate: date }];
      return send({ _id: 'created-test-record' });
    }
    return route.fallback();
  });
  return writes;
}

async function capture(page: Page, name: string, fullPage = true) {
  if (process.env.DAILYDROPP_PHASE021_SCREENSHOTS === '1') {
    await page.screenshot({ path: resolve('../../docs/screenshots', `phase021-${name}.png`), fullPage, animations: 'disabled' });
  }
}

async function assertWidth(page: Page, width: number) {
  const dimensions = await page.locator('main').evaluate((main) => ({
    document: document.documentElement.scrollWidth,
    main: main.scrollWidth - main.clientWidth,
    clipped: [...main.querySelectorAll('table th, table td, .sa-row-actions')].filter((node) =>
      node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 1
    ).map((node) => node.textContent?.trim().slice(0, 35)),
  }));
  expect(dimensions.document).toBeLessThanOrEqual(width);
  expect(dimensions.main).toBeLessThanOrEqual(1);
  expect(dimensions.clipped).toEqual([]);
}

const widths = [320, 360, 375, 390, 414, 430, 600, 768, 799, 820, 844, 1024, 1111, 1280, 1366, 1440, 1536, 1920, 2560, 3440, 3840];
for (const [index, width] of widths.entries()) {
  const height = width === 844 ? 390 : [600, 820, 1366].includes(width) ? 430 : width < 768 ? 844 : 920;
  test(`overview and management fit ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await fixture(page);
    await page.goto('/super-admin/dashboard');
    await expect(page.getByRole('heading', { name: 'Business Overview' })).toBeVisible();
    await expect(page.getByText('DD-2847')).toBeVisible();
    await assertWidth(page, width);
    const [, label, heading] = tabs[index % tabs.length];
    if (width < 1024) await page.getByRole('button', { name: 'Open menu' }).press('Enter');
    await page.getByRole('navigation', { name: 'Portal sections' }).getByRole('link', { name: 'User Management' }).click();
    await page.getByRole('navigation', { name: 'User Management sections' }).getByRole('link', { name: label, exact: true }).click();
    await expect(page.getByRole('table', { name: heading })).toBeVisible();
    await assertWidth(page, width);
    const row = page.getByRole('row').nth(1);
    await row.getByRole('button', { name: /View|Review Request/ }).press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Close dialog' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(row.getByRole('button', { name: /View|Review Request/ })).toBeFocused();
  });
}

test('desktop sidebar, deferred destinations, aliases, tab history and header controls', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 920 });
  await fixture(page);
  await page.goto('/super-admin/dashboard');
  const sidebar = page.getByRole('navigation', { name: 'Portal sections' });
  await expect(sidebar.getByRole('link', { name: 'Dashboard', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('main').getByRole('link', { name: 'Open Supplier Dashboard' })).toHaveAttribute('href', '/supplier-dashboard');
  await sidebar.getByRole('button', { name: 'Order sections' }).click();
  await sidebar.getByRole('button', { name: 'Administration' }).click();
  for (const [name, path] of [
    ['Orders', 'orders'], ['Returns', 'returns'], ['Supplier Allocation', 'supplier-allocation'], ['Payments', 'payments'],
    ['Reports & Analytics', 'analytics'], ['Company Documents', 'company-documents'], ['Platform Monitoring', 'platform'],
    ['Delete Requests', 'delete-requests'], ['System Settings', 'system-settings'],
  ]) await expect(sidebar.getByRole('link', { name, exact: true })).toHaveAttribute('href', '/super-admin/' + path);
  await expect(page.getByText('DD-2847')).toBeVisible();
  await capture(page, 'overview-desktop');
  await page.getByRole('button', { name: 'Toggle sidebar' }).click();
  await expect(sidebar.getByRole('link', { name: 'User Management' })).toHaveAttribute('title', 'User Management');
  await capture(page, 'sidebar-compact');
  await page.getByRole('button', { name: 'Toggle sidebar' }).click();
  await sidebar.getByRole('link', { name: 'Platform Monitoring' }).click();
  await expect(page.getByText('96 ms', { exact: true })).toBeVisible();
  await expect(page.getByText('2h 0m', { exact: true })).toBeVisible();
  await expect(page.getByText('Degraded', { exact: true })).toBeVisible();
  await expect(page.getByText('Not configured', { exact: true })).toBeVisible();
  await expect(page.getByText('128.0 MiB', { exact: true })).toBeVisible();
  await capture(page, 'platform-monitoring');
  await page.route('**/api/v1/super-admin/monitoring', (route) => route.abort());
  await page.getByRole('button', { name: 'Refresh' }).click();
  await expect(page.getByRole('alert')).toContainText('Showing the last successful check');
  await expect(page.getByText('Stale', { exact: true })).toBeVisible();
  await expect(page.getByText('96 ms', { exact: true })).toBeVisible();
  await sidebar.getByRole('link', { name: 'User Management' }).click();
  const choose = page.getByRole('navigation', { name: 'User Management sections' });
  for (const [, label, heading] of tabs) {
    await choose.getByRole('link', { name: label, exact: true }).click();
    await expect(page.getByRole('table', { name: heading })).toBeVisible();
    await capture(page, label.toLowerCase().replaceAll(' ', '-'));
  }
  await page.goBack();
  await expect(choose.getByRole('link', { name: 'Suppliers' })).toHaveAttribute('aria-current', 'page');
  await page.goForward();
  await expect(choose.getByRole('link', { name: 'Other Roles' })).toHaveAttribute('aria-current', 'page');
  for (const [alias, tab] of [
    ['admin-approvals', 'approvals'], ['vendors', 'vendors'], ['delivery-partners', 'delivery'], ['staff-onboarding', 'admins'], ['other-roles', 'other-roles'],
  ]) {
    await page.goto('/super-admin/' + alias + '?source=bookmark#records');
    await expect(page).toHaveURL(`${management}?source=bookmark&tab=${tab}#records`);
  }
  await page.goto('/super-admin/staff-onboarding?tab=suppliers');
  await expect(page).toHaveURL(management + '?tab=suppliers');
  const notifications = page.getByRole('banner').getByRole('link', { name: /^Notifications/ });
  await expect(notifications).toHaveAccessibleName('Notifications, 1 unread');
  await notifications.click();
  await expect(page).toHaveURL('/super-admin/notifications');
  await expect(page.getByRole('heading', { name: 'Fixture notification' })).toBeVisible();
  await page.getByRole('button', { name: 'Mark all as read' }).click();
  await expect(notifications).toHaveAccessibleName('Notifications');
  await page.getByLabel('Profile menu').click();
  await page.getByRole('link', { name: 'My Profile' }).click();
  await expect(page).toHaveURL('/super-admin/settings?tab=profile');
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toHaveCount(1);
});

test('mobile menu, responsive table and keyboard accessibility', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await fixture(page);
  await page.goto('/super-admin/dashboard');
  await expect(page.getByText('DD-2847')).toBeVisible();
  await capture(page, 'overview-mobile');
  const opener = page.getByRole('button', { name: 'Open menu' });
  await opener.press('Enter');
  const sidebar = page.getByRole('complementary', { name: 'Main navigation' });
  await expect(sidebar.getByRole('button', { name: 'Close menu' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(sidebar.getByRole('button', { name: 'Logout' })).toBeFocused();
  await capture(page, 'mobile-navigation', false);
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
  await opener.press('Enter');
  await sidebar.getByRole('link', { name: 'User Management' }).click();
  await expect(opener).toBeFocused();
  await page.getByRole('link', { name: 'Delivery Partners', exact: true }).click();
  await expect(page.getByText('Two-wheeler')).toBeVisible();
  await capture(page, 'management-mobile');
  const scan = async () => page.evaluate(async () => {
    const axe = (window as Window & { axe: typeof import('axe-core') }).axe;
    const { violations } = await axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
  });
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
  expect(await scan()).toEqual([]);
  await page.getByRole('button', { name: 'Add Delivery Partner' }).press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await scan()).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Add Delivery Partner' })).toBeFocused();
});

test('account search, status filter, pagination, review and confirmed mutations', async ({ page }) => {
  const writes = await fixture(page);
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto(management + '?tab=admins');
  await expect(page.getByRole('cell', { name: 'Meera Test', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('cell', { name: 'Next Page Admin', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Previous' }).click();
  await page.getByRole('combobox', { name: 'Status' }).selectOption('INACTIVE');
  await expect(page.getByRole('cell', { name: 'Rohan Test', exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Meera Test', exact: true })).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Status' }).selectOption('all');
  const search = page.getByRole('textbox', { name: 'Search admin accounts' });
  await search.fill('missing-account');
  await expect(page.getByText('No accounts match your search or filters.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  const row = page.getByRole('row', { name: /Meera Test/ });
  await row.locator('summary').click();
  await row.getByRole('button', { name: /Deactivate Meera/ }).click();
  await expect(row.getByText(/^inactive$/i)).toBeVisible();
  await row.locator('summary').click();
  await row.getByRole('button', { name: /Activate Meera/ }).click();
  await expect(row.getByText(/^active$/i)).toBeVisible();

  await page.getByRole('link', { name: 'Vendors', exact: true }).click();
  await page.getByRole('link', { name: 'Review Vendor Approvals' }).click();
  await expect(page.getByRole('combobox', { name: 'Role' })).toHaveValue('VENDOR');
  await expect(page.getByRole('cell', { name: 'Admin Applicant', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: /Review Request for Vendor Applicant/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Approve' }).click();
  await expect(page.getByText('Request approved.')).toBeVisible();
  await page.getByRole('combobox', { name: 'Role' }).selectOption('ADMIN');
  await page.getByRole('button', { name: /Review Request for Admin Applicant/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reject' }).click();
  await expect(page.getByText('Request rejected.')).toBeVisible();
  expect(writes.map((write) => write.path)).toEqual([
    'super-admin/admins/fixture-account', 'super-admin/admins/fixture-account',
    'admin-approvals/request-vendor/approve', 'admin-approvals/request-admin/reject',
  ]);
});

test('all four onboarding forms submit role-specific data once and refresh', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 920 });
  const writes = await fixture(page);
  await page.goto(management + '?tab=admins');
  const links = page.getByRole('navigation', { name: 'User Management sections' });
  for (const [tab, button, endpoint] of [
    ['Admins', 'Add Admin', 'admins'], ['Delivery Partners', 'Add Delivery Partner', 'delivery-agents'],
    ['Suppliers', 'Add Supplier', 'suppliers/onboard'], ['Other Roles', 'Add Staff', 'internal-staff'],
  ]) {
    await links.getByRole('link', { name: tab, exact: true }).click();
    await page.getByRole('button', { name: button, exact: true }).click();
    const form = page.getByRole('dialog', { name: button });
    await expect(form).toBeVisible();
    if (endpoint === 'suppliers/onboard') await capture(page, 'supplier-onboarding');
    await form.getByLabel(endpoint === 'suppliers/onboard' ? 'Account holder name' : 'Name', { exact: true }).fill('Phase 021 Fixture');
    await form.getByLabel('Email', { exact: true }).fill('phase021@example.invalid');
    await form.getByLabel(endpoint === 'internal-staff' ? 'Mobile' : 'Phone (10 digits)', { exact: true }).fill('9000000073');
    if (endpoint !== 'internal-staff') {
      await form.getByLabel('Password', { exact: true }).fill('Synthetic-Phase021-7!');
      await form.getByLabel('Confirm password', { exact: true }).fill('Mismatch-7!');
    }
    if (endpoint === 'delivery-agents') {
      await form.getByLabel('Vehicle type').selectOption('TWO_WHEELER');
      await form.getByLabel('Vehicle number').fill('TEST-01');
      await form.getByLabel('Service area').fill('Test East');
    }
    if (endpoint === 'suppliers/onboard') {
      await form.getByLabel('Supplier name', { exact: true }).fill('Test Supplier');
      await form.getByLabel('Company name', { exact: true }).fill('Test Supplier Company');
      await form.getByLabel('Business address (optional)', { exact: true }).fill('Test Industrial Area');
    }
    if (endpoint === 'internal-staff') await form.getByLabel('Assigned role').selectOption('WAREHOUSE_STAFF');
    else {
      await form.getByRole('button', { name: 'Save', exact: true }).click();
      await expect(form.getByRole('alert')).toHaveText('Passwords do not match.');
      const previous = writes.length;
      await form.getByLabel('Confirm password', { exact: true }).fill('Synthetic-Phase021-7!');
      expect(writes).toHaveLength(previous);
    }
    await form.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(form).not.toBeVisible();
    await expect(page.getByText(/added\.$/)).toBeVisible();
    await expect(page.getByRole('table')).toBeVisible();
    const write = writes.at(-1);
    expect(write?.path).toBe('super-admin/' + endpoint);
    expect(write?.body).toMatchObject({ name: 'Phase 021 Fixture', email: 'phase021@example.invalid', mobile: '9000000073' });
    expect(write?.body).not.toHaveProperty('confirmPassword');
    if (endpoint === 'suppliers/onboard') {
      expect(write?.body).toMatchObject({ supplierName: 'Test Supplier', companyName: 'Test Supplier Company' });
      expect(write?.body).not.toHaveProperty('vehicleType');
    }
  }
  expect(writes).toHaveLength(4);
});

test('signed out visitors cannot open a Supplier Dashboard child URL', async ({ page }) => {
  await page.goto('/supplier-dashboard/suppliers/fixture/products');
  await expect(page).toHaveURL('/login');
});

for (const role of ['admin', 'vendor', 'delivery'] as const) {
  test(`${role} cannot open a Supplier Dashboard child URL`, async ({ page }) => {
    const { dashboardRoute } = await seedAuthenticatedSession(page, role);
    await mockNotifications(page);
    await page.goto('/supplier-dashboard/suppliers/fixture/products');
    await expect(page).toHaveURL(dashboardRoute);
  });
}
