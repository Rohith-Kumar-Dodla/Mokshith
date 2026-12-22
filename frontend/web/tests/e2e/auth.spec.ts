import { test, expect, p2ApiOrigin, p2WebOrigin } from './helpers/localBrowser';

test.describe('Authentication Flow E2E', () => {
  test('should show validation errors on login', async ({ page }) => {
    await page.goto('/login');
    const mobileInput = page.getByLabel('Mobile Number', { exact: true });
    await expect(mobileInput).toHaveAttribute('required', '');
    await page.click('button[type="submit"]');
    await expect(mobileInput).toBeFocused();
  });

  test('should redirect to login when accessing protected route without auth', async ({ page }) => {
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/.*login/);
  });
});

test.describe('DailyDropp account pages', () => {
  test.skip(({ baseURL }) => baseURL !== p2WebOrigin, 'Uses the isolated browser API origin.');

  for (const width of [320, 390, 768, 1440]) {
    test(`keeps login and registration usable at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.route(`${p2ApiOrigin}/api/v1/settings/public/config`, route => route.fulfill({ json: { data: { maintenanceMode: false } } }));
      await page.goto('/login');
      await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
      await expect(page.getByText('DailyDropp business accounts')).toHaveCount(0);
      await page.getByRole('button', { name: 'Use email address' }).click();
      await expect(page.getByLabel('Email address')).toHaveAttribute('type', 'email');
      await expect(page.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute('href', '/forgot-password');
      expect(await page.locator('main').evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
      await page.getByRole('link', { name: 'Register here' }).click();
      await expect(page.getByRole('heading', { name: 'Vendor registration' })).toBeVisible();
      await expect(page.getByText('Business account approval')).toHaveCount(0);
      await page.getByLabel('Password', { exact: true }).fill('DailyFixture!9Mixed89');
      await expect(page.getByLabel('Password strength')).toBeVisible();
      await page.getByRole('button', { name: 'Show password', exact: true }).click();
      await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('type', 'text');
      expect(await page.locator('main').evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    });
  }

  test('removes the recovery token from browser history and submits it in the request body', async ({ page }) => {
    const token = 'a'.repeat(64);
    await page.route(`${p2ApiOrigin}/api/v1/auth/reset-password`, route => {
      expect(route.request().postDataJSON()).toMatchObject({ token });
      return route.fulfill({ json: { success: true, data: { success: true } } });
    });
    await page.goto(`/reset-password#token=${token}`);
    await expect(page).toHaveURL(/\/reset-password$/);
    await page.getByLabel('New Password', { exact: true }).fill('DailyFixture!9Mixed89');
    await page.getByLabel('Confirm Password', { exact: true }).fill('DailyFixture!9Mixed89');
    await page.getByRole('button', { name: 'Reset Password' }).click();
    await expect(page.getByRole('status')).toContainText('Password changed');
  });
});

// Full-stack login/logout flows require a running API.
// UI-level logout confirmation and navigation are covered in navigation.spec.ts.
