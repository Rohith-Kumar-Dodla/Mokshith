import { test, expect, p2ApiOrigin } from './helpers/localBrowser';
import { mockNotifications, seedAuthenticatedSession } from './helpers/auth';

const api = p2ApiOrigin + '/api/v1';
const orderId = '507f1f77bcf86cd799439011';

test('the public homepage links to web sign-in during maintenance', async ({ page }) => {
  await page.route(api + '/settings/public/config', (route) => route.fulfill({
    json: { success: true, data: { maintenanceMode: true } },
  }));
  await page.goto('/');
  await expect(page.getByText('The platform is currently under maintenance.', { exact: true })).toBeVisible();
  await page.getByRole('navigation', { name: 'Account and shopping' }).getByRole('link', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Welcome Back' })).toBeVisible();
});

test('sign-in completes a synthetic two-factor challenge', async ({ page }) => {
  const user = { _id: 'p2-buyer', role: 'B2B_CUSTOMER', name: 'P2 Fixture' };
  await page.route(api + '/auth/login', (route) => route.fulfill({
    json: { data: { requires2FA: true, userId: user._id, challengeToken: 'p2-challenge' } },
  }));
  await page.route(api + '/auth/csrf-token', (route) => route.fulfill({
    json: { data: { csrfToken: 'p2-csrf' } },
  }));
  await page.route(api + '/auth/2fa/verify', (route) => {
    expect(route.request().postDataJSON()).toMatchObject({
      userId: user._id, challengeToken: 'p2-challenge', code: '123456',
    });
    return route.fulfill({ json: { data: { user, accessToken: 'p2-access', refreshToken: 'p2-refresh' } } });
  });
  await page.goto('/login');
  await page.getByLabel('Mobile Number', { exact: true }).fill('9000000201');
  await page.getByLabel('Password', { exact: true }).fill('synthetic-password');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Two-Factor Authentication' })).toBeVisible();
  await page.getByLabel('Verification Code').fill('123456');
  await page.getByRole('button', { name: 'Verify & Sign In' }).click();
  await expect(page).toHaveURL('/vendor/dashboard');
});

test('recovery accepts a synthetic emailed reset link and announces successful reset', async ({ page }) => {
  const resetUrl = '/reset-password?token=p2-local-recovery';
  await page.route(api + '/auth/forgot-password', (route) => route.fulfill({
    json: { data: { message: 'If an account exists, a reset link has been sent.' } },
  }));
  await page.route(api + '/auth/reset-password', (route) => {
    expect(route.request().postDataJSON()).toMatchObject({ token: 'p2-local-recovery' });
    return route.fulfill({ json: { success: true } });
  });
  await page.goto('/forgot-password');
  await page.getByLabel('Email or Mobile').fill('p2-buyer@example.invalid');
  await page.getByRole('button', { name: 'Send Reset Link' }).click();
  await expect(page.getByRole('status')).toContainText('If the details match an account');
  await page.goto(resetUrl);
  await expect(page).toHaveURL('/reset-password');
  await page.getByLabel('New Password', { exact: true }).fill('Local-P2-Recovery-22!');
  await page.getByLabel('Confirm Password', { exact: true }).fill('Local-P2-Recovery-22!');
  await page.getByRole('button', { name: 'Reset Password', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Password changed');
  await page.getByRole('main').getByRole('link', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL('/login');
});

test('customer can reload an invoice and download its PDF with authorization', async ({ page }) => {
  await seedAuthenticatedSession(page, 'vendor');
  await mockNotifications(page);
  await page.route(api + '/invoices/' + orderId, (route) => route.fulfill({
    json: { success: true, data: {
      orderId, invoiceNumber: 'P2-FIXTURE', paymentStatus: 'REFUNDED', amount: 100,
      gst: 18, taxAmount: 18, totalAmount: 118,
    } },
  }));
  await page.route(api + '/orders/' + orderId + '/invoice', (route) => {
    expect(route.request().headers().authorization).toBe('Bearer test-access');
    return route.fulfill({ contentType: 'application/pdf', body: '%PDF-1.4 synthetic fixture' });
  });
  await page.goto('/vendor/invoices/' + orderId);
  const heading = page.getByRole('heading', { name: 'Invoice P2-FIXTURE' });
  await expect(heading).toBeVisible();
  await page.reload();
  await expect(heading).toBeVisible();
  await expect(page.getByText('Refunded', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Get invoice PDF' }).press('Enter');
  await expect(page.getByRole('link', { name: 'Preview PDF' })).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download PDF' }).click();
  expect((await download).suggestedFilename()).toBe('invoice-P2-FIXTURE.pdf');
});

test('customer cannot enter the internal supplier workspace', async ({ page }) => {
  const { dashboardRoute } = await seedAuthenticatedSession(page, 'vendor');
  await mockNotifications(page);
  await page.goto('/supplier-dashboard');
  await expect(page).toHaveURL(dashboardRoute);
});

test('Super Admin can enter the internal supplier workspace', async ({ page }) => {
  await seedAuthenticatedSession(page, 'super-admin');
  await mockNotifications(page);
  await page.goto('/supplier-dashboard');
  await expect(page).toHaveURL(/\/supplier-dashboard\/?$/);
  await expect(page.getByRole('link', { name: 'Suppliers', exact: true })).toHaveAttribute('href', '/supplier-dashboard/suppliers');
});

test('delivery partner is denied the Admin route and can enter assigned orders', async ({ page }) => {
  const { dashboardRoute } = await seedAuthenticatedSession(page, 'delivery');
  await page.goto('/admin/orders');
  await expect(page).toHaveURL(dashboardRoute);
  await page.goto('/delivery/assigned-orders');
  await expect(page.getByRole('heading', { name: 'Assigned Deliveries', exact: true })).toBeVisible();
});
