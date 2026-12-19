import { createRequire } from 'node:module';
import type { Page } from '@playwright/test';
import { test, expect, p2ApiOrigin } from './helpers/localBrowser';
import { mockNotifications, seedAuthenticatedSession } from './helpers/auth';

const require = createRequire(import.meta.url);
const axe = require.resolve('axe-core/axe.min.js');
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function scan(page: Page) {
  await page.addScriptTag({ path: axe });
  return page.evaluate(async (values) => {
    const { violations } = await (window as Window & { axe: typeof import('axe-core') }).axe.run({
      runOnly: { type: 'tag', values },
    });
    return violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
  }, tags);
}

test('sign-in fields and error announcement pass the targeted axe scan', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route(p2ApiOrigin + '/api/v1/auth/login', (route) => route.fulfill({
    status: 401,
    json: { error: { code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' } },
  }));
  await page.goto('/login');
  await page.getByLabel('Mobile Number', { exact: true }).fill('9000000201');
  await page.getByLabel('Password', { exact: true }).fill('invalid-local-password');
  const toggle = page.getByRole('button', { name: 'Show password' });
  await toggle.focus();
  await expect(toggle).toBeFocused();
  await toggle.press('Space');
  await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'Sign In', exact: true }).press('Enter');
  await expect(page.getByRole('alert')).toContainText(/invalid|incorrect/i);
  expect(await scan(page)).toEqual([]);
});

test('mobile portal drawer traps keyboard focus and restores it on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { dashboardRoute } = await seedAuthenticatedSession(page, 'admin');
  await mockNotifications(page);
  await page.goto(dashboardRoute);
  const sidebar = page.getByRole('complementary', { name: 'Main navigation' });
  const open = page.getByRole('button', { name: 'Open menu' });
  await open.press('Enter');
  const close = sidebar.getByRole('button', { name: 'Close menu' });
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(sidebar.getByRole('button', { name: 'Logout', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  expect(await scan(page)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(sidebar).not.toBeVisible();
  await expect(open).toBeFocused();
});

test('confirmation dialog labels, tab order, Escape and focus restoration pass', async ({ page }) => {
  const { dashboardRoute } = await seedAuthenticatedSession(page, 'admin');
  await mockNotifications(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(dashboardRoute);
  const open = page.getByRole('button', { name: 'Open menu' });
  await open.press('Enter');
  await page.getByRole('complementary', { name: 'Main navigation' }).getByRole('button', { name: 'Logout' }).press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Confirm Logout' });
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Logout' })).toBeFocused();
  expect(await scan(page)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(open).toBeFocused();
});

const widths = [320, 360, 390, 768, 1024, 1440, 1920];
const routes = [
  { role: 'vendor', path: '/vendor/products', heading: 'Browse Products' },
  { role: 'vendor', path: '/vendor/cart', heading: 'Shopping Cart' },
  { role: 'vendor', path: '/vendor/invoices', heading: 'Invoices & billing' },
  { role: 'admin', path: '/admin/support', heading: 'Support' },
  { role: 'super-admin', path: '/super-admin/dashboard', heading: 'Business Overview' },
  { role: 'super-admin', path: '/supplier-dashboard', heading: 'Supplier Dashboard' },
  { role: 'delivery', path: '/delivery/assigned-orders', heading: 'Assigned Deliveries' },
] as const;

async function assertDocumentWidth(page: Page, width: number) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
}

for (const [index, width] of widths.entries()) {
  const route = routes[index];
  test(`public, sign-in and ${route.path} layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    await page.goto('/');
    await expect(page.getByRole('navigation', { name: 'Account and shopping' }).getByRole('link', { name: 'Sign in' })).toBeVisible();
    await assertDocumentWidth(page, width);
    await page.goto('/login');
    await expect(page.getByLabel('Mobile Number', { exact: true })).toBeVisible();
    await assertDocumentWidth(page, width);

    await seedAuthenticatedSession(page, route.role);
    await mockNotifications(page);
    if (route.path === '/vendor/products') {
      await page.route(
        (url) => url.origin === p2ApiOrigin && url.pathname === '/api/v1/products',
        (request) => request.fulfill({ json: { success: true, data: { products: [], total: 0 } } }),
      );
    }
    if (route.path === '/vendor/invoices') {
      await page.route(p2ApiOrigin + '/api/v1/invoices', (request) => request.fulfill({
        json: { success: true, data: [{
          invoiceNumber: 'P2-LONG-INVOICE-REFERENCE-0001',
          orderId: '507f1f77bcf86cd799439011',
          paymentStatus: 'PAID',
          totalAmount: 1892.25,
        }] },
      }));
    }
    await page.goto(route.path);
    const title = page.getByRole('heading', { name: route.heading, exact: true });
    await expect(title).toBeVisible();
    const bounds = await title.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    await assertDocumentWidth(page, width);
    if (route.path === '/vendor/invoices') {
      const invoice = page.getByRole('article').filter({
        has: page.getByRole('heading', { name: 'P2-LONG-INVOICE-REFERENCE-0001', exact: true }),
      });
      await expect(invoice.getByText('₹1,892.25', { exact: true })).toBeVisible();
      await expect(invoice.getByText('Paid', { exact: true })).toBeVisible();
      const download = invoice.getByRole('button', { name: 'Download PDF', exact: true });
      await invoice.getByRole('link', { name: 'View invoice', exact: true }).focus();
      await page.keyboard.press('Tab');
      await expect(download).toBeFocused();
      await expect(download).toBeInViewport();
      await assertDocumentWidth(page, width);
    }
  });
}
