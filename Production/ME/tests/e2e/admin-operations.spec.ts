import type { Page } from '@playwright/test';
import { test, expect, p2ApiOrigin } from './helpers/localBrowser';
import { mockNotifications, seedAuthenticatedSession } from './helpers/auth';

const api = p2ApiOrigin + '/api/v1';
const ids = ['507f191e810c19729de860e1', '507f191e810c19729de860e2'];
const products = ['Fixture rice', 'Fixture oil'].map((name, index) => ({
  _id: ids[index], name, sku: 'FIX-' + index, unit: 'kg', price: 100, stock: 3, gst: 5, moq: 1,
  category: { name: 'Grocery' }, catalogScope: 'CUSTOMER', stockStatus: 'low', eligibleSupplierCount: 1, supplierCount: 1, suppliers: [],
}));
const date = '2026-11-25T12:00:00Z';

async function setup(page: Page) {
  await seedAuthenticatedSession(page, 'admin');
  await mockNotifications(page);
  let saved: Record<string, unknown> | null = null;
  await page.route(api + '/**', (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname.slice('/api/v1/'.length);
    const send = (data: unknown) => route.fulfill({ json: { success: true, data } });
    if (path === 'promotions' && route.request().method() === 'POST') {
      saved = { ...route.request().postDataJSON(), _id: '507f191e810c19729de860e3', code: 'FIX-OFFER', effectiveStatus: 'ACTIVE' };
      return send(saved);
    }
    if (path === 'promotions') return send({ promotions: saved ? [saved] : [], pages: 1 });
    if (path === 'staff-catalog/products') return send({
      products: [products[url.searchParams.get('page') === '2' ? 1 : 0]], pages: 2,
      summary: { total: 2, available: 2, low: 2, out: 0 },
    });
    if (path === 'staff-catalog/products/' + ids[0]) return send(products[0]);
    if (path === 'categories/manage') return send([]);
    if (path === 'admin/operations-dashboard') return send({
      period: { start: '2026-11-19', end: '2026-11-25', today: '2026-11-25' }, updatedAt: date, today: 1,
      orderCount: 4, orderValue: 240, statuses: { PENDING: 4 }, methods: { COD: 4 }, payments: { PENDING: 4 },
      inventory: { low: 2 }, delivery: {}, returns: {}, recent: [], changes: [],
      trend: [{ date: '2026-11-25', orders: 4, value: 240 }], awaitingAllocation: 0,
    });
    return route.fallback();
  });
  return () => saved;
}

test('discount selection survives pagination and the saved offer survives reload', async ({ page }) => {
  const getSaved = await setup(page);
  await page.goto('/admin/discounts');
  await page.getByRole('button', { name: 'Create offer' }).click();
  const editor = page.getByRole('dialog');
  await editor.getByLabel('Offer name').fill('Fixture offer');
  await editor.getByLabel('Discount value').fill('5');
  await editor.getByRole('checkbox', { name: /Fixture rice/ }).check();
  await editor.getByRole('button', { name: 'Next' }).click();
  await editor.getByRole('button', { name: 'Select all on this page' }).click();
  await expect(editor.getByText('2 selected products')).toBeVisible();
  await editor.getByRole('button', { name: 'Previous' }).click();
  await expect(editor.getByRole('checkbox', { name: /Fixture rice/ })).toBeChecked();
  await editor.getByRole('button', { name: 'Save offer' }).click();
  await expect(page.getByText('Offer saved.')).toBeVisible();
  expect(getSaved()?.productIds).toEqual(ids);
  await page.reload();
  await expect(page.getByRole('cell', { name: /Fixture offer/ })).toBeVisible();
});

for (const width of [375, 1440]) {
  test('Home and inventory drill-down fit at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await setup(page);
    await page.goto('/admin/dashboard');
    await expect(page.getByRole('link', { name: 'Total orders' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Order trend' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByRole('link', { name: 'Low stock', exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/inventory\?stock=low$/);
    await page.getByRole('button', { name: 'View inventory for Fixture rice' }).click();
    const checkoutStock = page.getByRole('dialog').locator('dl > div').filter({ has: page.getByText('Checkout stock', { exact: true }) });
    await expect(checkoutStock.locator('dd')).toHaveText('3');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
