import type { Page } from '@playwright/test';
import { test, expect as baseExpect, p2ApiOrigin } from './helpers/localBrowser';
import { mockNotifications, seedAuthenticatedSession } from './helpers/auth';

const expect = baseExpect.configure({ timeout: 15000 });
const api = p2ApiOrigin + '/api/v1';
const root = '/super-admin/';
const id = '507f191e810c19729de860ea';
const date = '2026-10-02T10:00:00.000Z';
const range = { page: 1, pages: 1, total: 1 };
const report = {
  sales: { orders: 3, grossRevenue: 681.86 },
  salesTrend: [{ date: '2026-10-02', orders: 3 }],
  orderStatuses: [{ status: 'DELIVERED', count: 2 }, { status: 'CANCELLED', count: 1 }],
  facts: { collections: 471.86, pending: 50, netCollections: 460, refunded: 11.86, activeVendors: 1,
    collectionsByMethod: [{ method: 'ONLINE', amount: 471.86, count: 2 }], returnsByStatus: [{ key: 'APPROVED', count: 1 }] },
};
const paths = [
  ['company-documents', 'Company Documents'], ['delete-requests', 'Delete Requests'], ['notifications', 'Notifications'],
  ['analytics', 'Reports & Analytics'], ['payments', 'Payments'], ['system-settings', 'System Settings'], ['settings', 'Settings'],
] as const;

async function fixture(page: Page) {
  await seedAuthenticatedSession(page, 'super-admin');
  await mockNotifications(page);
  const log: { method: string; path: string; query: URLSearchParams; body: string | null }[] = [];
  let doc = null as null | { _id: string; name: string; description: string; originalName: string; mimeType: string };
  let read = false;
  let requestStatus = 'PENDING';
  let config = { maintenanceMode: false, maintenanceMessage: 'Scheduled work', supportPhone: '', supportEmail: '' };
  const review = () => ({ _id: id, entityDisplay: 'Fixture flour', entityType: 'PRODUCT', reason: 'Duplicate catalog item',
    status: requestStatus, requester: { name: 'Fixture Admin' }, createdAt: date });
  await page.route(api + '/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname.replace('/api/v1/', '');
    const method = route.request().method();
    const body = route.request().postData();
    const send = (data: unknown) => route.fulfill({ json: { success: true, data } });
    log.push({ method, path, query: url.searchParams, body });
    if (path === 'super-admin/company-documents') {
      if (method === 'POST') doc = { _id: id, name: 'Fixture agreement', description: 'Synthetic paperwork', originalName: 'agreement.pdf', mimeType: 'application/pdf' };
      if (method === 'POST') return send(doc);
      return send({ documents: doc ? [doc] : [], pagination: range });
    }
    if (path === `super-admin/company-documents/${id}` && method === 'PATCH') {
      if (doc) doc = { ...doc, name: 'Updated fixture agreement' };
      return send(doc);
    }
    if (path === `super-admin/company-documents/${id}` && method === 'DELETE') {
      doc = null;
      return send({ message: 'Document archived' });
    }
    if (path === 'delete-requests') return send({ requests: !url.searchParams.get('status') || url.searchParams.get('status') === requestStatus ? [review()] : [],
      counts: { PENDING: Number(requestStatus === 'PENDING'), APPROVED: 0, REJECTED: Number(requestStatus === 'REJECTED') }, pagination: range });
    if (path === `delete-requests/${id}`) return send(review());
    if (path === `delete-requests/${id}/reject`) { requestStatus = 'REJECTED'; return send(review()); }
    if (path === 'notifications/unread-count') return send({ unreadCount: Number(!read) });
    if (path === 'notifications') return send({ notifications: read && url.searchParams.get('read') === 'false' ? [] : [{
      _id: id, title: 'Deletion Requested', message: 'Fixture Admin submitted a catalog request.', severity: 'WARNING', category: 'SYSTEM',
      actionUrl: root + 'delete-requests?requestId=' + id, createdAt: date, isRead: read,
    }], pagination: range });
    if (path === `notifications/${id}/read` || path === 'notifications/read-all') { read = true; return send({}); }
    if (path === 'super-admin/transactions') return send({ transactions: url.searchParams.get('scope') !== 'all' ? []
      : url.searchParams.get('type') === 'supplier'
        ? [{ _id: id, supplierOrderNumber: 'FIXTURE-SO-001', status: 'ASSIGNED', createdAt: date, amount: 132 }]
        : [{ _id: id, transactionId: 'FIXTURE-TX-001', status: 'SUCCESS', paymentMethod: 'ONLINE', createdAt: date, amount: 471.86 }],
      pagination: range, summary: { totalCollections: 471.86, pendingAmount: 50, refundedAmount: 11.86 } });
    if (path === 'super-admin/report-analysis') return send(report);
    if (path === 'payments/bank-transfer/pending') return send([]);
    if (path === 'super-admin/config') return send(config);
    if (path === 'super-admin/config/platform') { config = { ...config, ...JSON.parse(body || '{}') }; return send(config); }
    if (path === 'settings') return send({});
    if (path === 'auth/sessions') return send([]);
    if (path === 'warehouses') return send([{ _id: id, name: 'Fixture origin', isDeliveryOrigin: true, isActive: true,
      location: { address: 'Fixture street', city: 'Hyderabad', coordinates: { latitude: 17.38, longitude: 78.48 } } }]);
    if (path === `warehouses/${id}`) return send({ ...JSON.parse(body || '{}'), _id: id });
    return route.fallback();
  });
  return log;
}

for (const width of [320, 375, 768, 1024, 1280, 1440, 1920]) {
  test(`Phase 3 pages fit at ${width}px`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 900 });
    await fixture(page);
    for (const [path, heading] of paths) {
      await page.goto(root + path);
      await expect(page.getByRole('heading', { name: heading, exact: true, level: 1 })).toHaveCount(1);
      await expect(page.locator('main').getByRole('status', { name: /loading/i })).toHaveCount(0);
      const size = await page.locator('main').evaluate((main) => ({
        document: document.documentElement.scrollWidth, viewport: document.documentElement.clientWidth, mainOverflow: main.scrollWidth - main.clientWidth,
      }));
      expect(size.document, path).toBeLessThanOrEqual(size.viewport + 1);
      expect(size.mainOverflow, path).toBeLessThanOrEqual(1);
    }
  });
}

test('opens the dedicated inbox, changes unread count, and reviews a specific request', async ({ page }) => {
  await fixture(page);
  await page.goto(root + 'delete-requests');
  const bell = page.getByRole('banner').getByRole('link', { name: /^Notifications/ });
  await expect(bell).toHaveAccessibleName('Notifications, 1 unread');
  await bell.press('Enter');
  await expect(page).toHaveURL(root + 'notifications');
  await page.getByRole('button', { name: 'Open Deletion Requested' }).click();
  await expect(page).toHaveURL(root + 'delete-requests?requestId=' + id);
  await expect(bell).toHaveAccessibleName('Notifications');
  const dialog = page.getByRole('dialog', { name: 'Review deletion request' });
  await expect(dialog.getByText('Duplicate catalog item')).toBeVisible();
  await dialog.getByRole('button', { name: 'Reject', exact: true }).click();
  await dialog.getByLabel('Rejection reason').fill('Still in use');
  await dialog.getByRole('button', { name: 'Confirm rejection' }).click();
  await expect(dialog.getByText('Deletion request rejected.')).toBeVisible();
});

test('creates and edits a document with the compact cabinet form', async ({ page }) => {
  const writes = await fixture(page);
  await page.goto(root + 'company-documents');
  await page.getByRole('button', { name: 'Add Document' }).click();
  const form = page.getByRole('dialog', { name: 'Add Document' });
  await expect(form.locator('input, textarea')).toHaveCount(3);
  await form.getByLabel('Document Name').fill('Fixture agreement');
  await form.getByLabel('Upload Document').setInputFiles({ name: 'agreement.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF') });
  await form.getByLabel('Description (optional)').fill('Synthetic paperwork');
  await form.getByRole('button', { name: 'Save Document' }).click();
  await expect(page.getByText('Document saved.')).toBeVisible();
  await expect(page.getByRole('cell', { name: /Fixture agreement/ }).first()).toBeVisible();
  await page.getByRole('row', { name: /Fixture agreement/ }).getByRole('button', { name: 'More' }).click();
  await page.getByRole('button', { name: 'Edit Fixture agreement' }).click();
  await page.getByRole('dialog', { name: 'Edit Document' }).getByLabel('Document Name').fill('Updated fixture agreement');
  await page.getByRole('button', { name: 'Save Document' }).click();
  await expect(page.getByText('Document updated.')).toBeVisible();
  expect(writes.some((entry) => entry.method === 'PATCH' && entry.body?.includes('Updated fixture agreement'))).toBeTruthy();
});

test('defaults both payment views to all-time and clears an optional date', async ({ page }) => {
  const requests = await fixture(page);
  await page.goto(root + 'payments');
  await expect(page.getByText('FIXTURE-TX-001')).toBeVisible();
  await page.getByLabel('From (IST)').fill('2026-10-02');
  await page.getByLabel('To (IST)').fill('2026-10-03');
  await expect(page.getByText('No records match these filters.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear date' }).click();
  await expect(page.getByText('FIXTURE-TX-001')).toBeVisible();
  await page.getByRole('button', { name: 'Supplier Payments' }).click();
  await expect(page.getByText('FIXTURE-SO-001')).toBeVisible();
  const scopes = requests.filter(({ path }) => path === 'super-admin/transactions').map(({ query }) => query.get('scope') || query.get('startDate'));
  expect(scopes).toEqual(expect.arrayContaining(['all', '2026-10-02']));
});

test('opens six personal sections and confirms only the selected platform setting group', async ({ page }) => {
  const writes = await fixture(page);
  await page.goto(root + 'settings?tab=security');
  await expect(page.getByRole('heading', { name: 'Change Password' })).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Settings sections' });
  await expect(nav.getByRole('button')).toHaveCount(6);
  await nav.getByRole('button', { name: 'Warehouse Pickup Location' }).click();
  await expect(page.getByLabel('Warehouse name')).toHaveValue('Fixture origin');
  await page.goto(root + 'system-settings');
  await page.getByLabel('Support email').fill('fixture@example.com');
  await page.getByRole('button', { name: 'Save support contact' }).click();
  await expect(page.getByText('Support contact saved.')).toBeVisible();
  await page.getByRole('combobox', { name: /Maintenance mode/i }).selectOption('true');
  await page.getByRole('button', { name: 'Save maintenance settings' }).click();
  await expect(page.getByRole('dialog', { name: 'Enable maintenance mode?' })).toBeVisible();
  await page.getByRole('button', { name: 'Confirm change' }).click();
  await expect(page.getByText('Maintenance settings saved.')).toBeVisible();
  expect(writes.filter(({ path }) => path === 'super-admin/config/platform').map(({ body }) => JSON.parse(body || '{}'))).toEqual([
    { supportEmail: 'fixture@example.com', supportPhone: '' }, { maintenanceMode: true, maintenanceMessage: 'Scheduled work' },
  ]);
});

test('Admin requests catalog deletion without removing the visible product', async ({ page }) => {
  await seedAuthenticatedSession(page, 'admin');
  let submitted: Record<string, unknown> | null = null;
  await page.route(api + '/**', async (route) => {
    const path = new URL(route.request().url()).pathname.replace('/api/v1/', '');
    const send = (data: unknown) => route.fulfill({ json: { success: true, data } });
    if (path === 'staff-catalog/products') return send({ products: [{ _id: id, name: 'Fixture flour', price: 100, stock: 50, isActive: true }] });
    if (path === 'categories/manage') return send([]);
    if (path === 'delete-requests' && route.request().method() === 'POST') {
      submitted = route.request().postDataJSON();
      return send({ _id: 'fixture-request', status: 'PENDING' });
    }
    return route.fallback();
  });
  await page.goto('/admin/products');
  const request = page.getByRole('button', { name: 'Delete Fixture flour' });
  await request.click();
  const dialog = page.getByRole('dialog', { name: 'Request deletion' });
  await dialog.getByLabel('Reason', { exact: true }).fill('Duplicate fixture');
  await dialog.getByRole('button', { name: 'Send request' }).click();
  await expect(page.getByText('Deletion request sent to Super Admin for approval.')).toBeVisible();
  await expect(request).toBeVisible();
  expect(submitted).toEqual({ entityType: 'PRODUCT', entityId: id, reason: 'Duplicate fixture', permanentCatalogueRemoval: true });
});

test('reports use bounded periods and expose underlying chart data', async ({ page }) => {
  const requests = await fixture(page);
  await page.goto(root + 'analytics');
  await expect(page.getByRole('region', { name: 'Business overview' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Reporting period' }).selectOption('7');
  await page.getByRole('button', { name: 'Financials' }).click();
  await page.locator('summary').filter({ hasText: 'View chart data' }).click();
  await expect(page.getByRole('table', { name: 'Collections by payment method' })).toBeVisible();
  const days = requests.filter(({ path }) => path === 'super-admin/report-analysis').map(({ query }) => (
    (Date.parse(query.get('endDate') || '') - Date.parse(query.get('startDate') || '')) / 86400000 + 1
  ));
  expect(days).toEqual(expect.arrayContaining([30, 7]));
});
