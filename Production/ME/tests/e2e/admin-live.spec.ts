import { expect, test, type Page } from '@playwright/test';

async function login(page: Page, mobile: string, expected: RegExp) {
  await page.goto('/login');
  await page.getByLabel('Mobile Number', { exact: true }).fill(mobile);
  await page.getByLabel('Password', { exact: true }).fill('Test@1234');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await expect(page).toHaveURL(expected);
}

test('persists a profile edit and a support reply across real sessions', async ({ page, browser }) => {
  test.setTimeout(150000);
  await login(page, '9000000211', /\/admin\/dashboard/);
  await page.goto('/admin/profile');
  await expect(page).toHaveURL(/\/admin\/settings\?tab=profile/);
  const name = page.getByText('Full Name', { exact: true }).locator('..').getByRole('textbox');
  await expect(name).toHaveValue('Test User');
  await name.fill('Isolated Admin Account');
  const response = page.waitForResponse((entry) => entry.url().endsWith('/users/me') && entry.request().method() === 'PUT');
  await page.getByRole('button', { name: 'Save Profile' }).click();
  expect((await (await response).json()).data.name).toBe('Isolated Admin Account');
  await expect(page.getByText('Profile updated successfully')).toBeVisible();
  await page.reload();
  await expect(name).toHaveValue('Isolated Admin Account');

  const buyerContext = await browser.newContext();
  try {
    const buyer = await buyerContext.newPage();
    await login(buyer, '9000000212', /\/vendor\/dashboard/);
    const created = await buyer.evaluate(async () => {
      const tokenKey = 'auth_session_' + sessionStorage.getItem('tabSessionId');
      const session = JSON.parse(localStorage.getItem(tokenKey) || '{}');
      const response = await fetch('http://127.0.0.1:45192/api/v1/support', {
        method: 'POST', credentials: 'include',
        headers: { Authorization: 'Bearer ' + session.accessToken, 'x-csrf-token': session.csrfToken, 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: 'Real backend support fixture', message: 'Please review this synthetic request.' }),
      });
      return { status: response.status, data: (await response.json()).data };
    });
    expect(created.status).toBe(201);
    await page.goto('/admin/support?ticketId=' + created.data._id);
    await expect(page.getByRole('heading', { name: 'Real backend support fixture' })).toBeVisible();
    await page.getByPlaceholder('Type your reply...').fill('Reply saved through the real backend.');
    await page.getByRole('button', { name: 'Reply', exact: true }).click();
    await expect(page.locator('p.whitespace-pre-wrap').filter({ hasText: 'Reply saved through the real backend.' })).toBeVisible();
    await page.reload();
    await expect(page.locator('p.whitespace-pre-wrap').filter({ hasText: 'Reply saved through the real backend.' })).toBeVisible();
    await buyer.goto('/vendor/support');
    await buyer.getByRole('button', { name: /Real backend support fixture/ }).click();
    await expect(buyer.getByText('Reply saved through the real backend.', { exact: true })).toBeVisible();
  } finally {
    await buyerContext.close();
  }
});

test('staff catalog updates reach Vendor search and protected product visibility', async ({ page, browser }) => {
  test.setTimeout(90000);
  await login(page, '9000000213', /\/super-admin\/dashboard/);
  const staffRequest = (method: string, endpoint: string, body: Record<string, unknown>) =>
    page.evaluate(async ({ method, endpoint, body }) => {
      const tokenKey = 'auth_session_' + sessionStorage.getItem('tabSessionId');
      const session = JSON.parse(localStorage.getItem(tokenKey) || '{}');
      const response = await fetch('http://127.0.0.1:45192/api/v1/' + endpoint, {
        method, credentials: 'include',
        headers: { Authorization: 'Bearer ' + session.accessToken, 'x-csrf-token': session.csrfToken, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      return { ok: response.ok, body: await response.json() };
    }, { method, endpoint, body });
  const category = await staffRequest('POST', 'categories', { name: 'Vendor storefront live fixture' });
  expect(category.ok, JSON.stringify(category.body)).toBe(true);
  const name = 'Browser verified wholesale rice';
  const product = await staffRequest('POST', 'products', { name, price: 120, stock: 30, moq: 2, categoryId: category.body.data._id });
  expect(product.ok, JSON.stringify(product.body)).toBe(true);
  const id = product.body.data._id;
  const buyerContext = await browser.newContext();
  try {
    const buyer = await buyerContext.newPage();
    await login(buyer, '9000000212', /\/vendor\/dashboard/);
    const search = buyer.getByRole('combobox', { name: 'Search the catalog' });
    await search.fill(name);
    await expect(buyer.getByRole('option', { name: new RegExp(name) })).toBeVisible();
    await search.press('Enter');
    const entry = buyer.getByRole('link', { name, exact: true });
    await expect(entry).toBeVisible();
    await entry.click();
    await expect(buyer.getByRole('heading', { name })).toBeVisible();
    await expect(buyer.getByRole('main')).toContainText('₹120.00');
    const status = await staffRequest('PATCH', 'products/' + id + '/status', { isActive: false });
    expect(status.ok, JSON.stringify(status.body)).toBe(true);
    await buyer.reload();
    await expect(buyer.getByRole('heading', { name: 'Product not found' })).toBeVisible();
    await buyer.goto('/vendor/products?q=' + encodeURIComponent(name));
    await expect(buyer.getByRole('heading', { name: 'No products found' })).toBeVisible();
    await expect(entry).toHaveCount(0);
  } finally {
    await buyerContext.close();
  }
});

test('pending Vendor registration cannot access the authenticated storefront', async ({ page }) => {
  const mobile = '9000000214';
  await page.goto('/login');
  const registration = await page.evaluate(async (mobile) => {
    const response = await fetch('http://127.0.0.1:45192/api/v1/auth/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Pending Fixture', businessName: 'Pending Fixture Store', ownerName: 'Pending Fixture',
        email: 'pending-vendor@example.com', mobile, password: 'Test@1234',
        address: { line1: '102 Test Street', area: 'Test area', city: 'Hyderabad', district: 'Hyderabad',
          state: 'Telangana', pincode: '500001' },
      }),
    });
    return { ok: response.ok, body: await response.json() };
  }, mobile);
  expect(registration.ok, JSON.stringify(registration.body)).toBe(true);
  await page.getByLabel('Mobile Number', { exact: true }).fill(mobile);
  await page.getByLabel('Password', { exact: true }).fill('Test@1234');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText(/approval/i);
  await page.goto('/vendor/wishlist');
  await expect(page).toHaveURL(/\/login$/);
});
