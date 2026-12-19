import type { Page } from '@playwright/test';
import { test, expect, p2ApiOrigin } from './helpers/localBrowser';
import { mockNotifications, seedAuthenticatedSession } from './helpers/auth';

const root = '/supplier-dashboard';
const api = p2ApiOrigin + '/api/v1';
const ids = ['507f191e810c19729de860e1', '507f191e810c19729de860e2', '507f191e810c19729de860e3', '507f191e810c19729de860e4'];
const [categoryId, productId, supplierId, requestId] = ids;
const date = '2026-11-25T10:30:00Z';
const category = { _id: categoryId, name: 'Fixture grains', supplierCount: 1, productCount: 1, isActive: true };
const supplier = { _id: supplierId, supplierName: 'Fixture Supplier', companyName: 'Fixture Network', status: 'ACTIVE', categoryCount: 1, productCount: 1 };
const firstProduct = { _id: productId, name: 'Fixture rice', sku: 'FIX-RICE', unit: 'kg', category, categoryId, supplierCount: 1,
  associations: [{ _id: 'association-1', supplierId, supplier, quantity: 24, minimumOrderQuantity: 1, currentSupplierPrice: 35, availabilityStatus: 'ACTIVE' }] };

async function fixtures(page: Page, role: 'super-admin' | 'admin' = 'super-admin') {
  await seedAuthenticatedSession(page, role);
  await mockNotifications(page);
  const writes: { path: string; payload: Record<string, unknown> }[] = [];
  let received = 1;
  let refreshSeconds = 60;
  let catalogProducts = [firstProduct];
  let customerListing = { ...firstProduct, price: 0, categoryId: category, gst: 0, moq: 1, catalogScope: 'SUPPLIER_ONLY',
    eligibleSupplierCount: 1, updatedAt: date, suppliers: [{ ...firstProduct.associations[0], supplierId: supplier, eligible: true, updatedAt: date }] };
  const requests = () => [{
    _id: requestId, supplierOrderNumber: 'SO-FIX-0001', supplier, supplierId, order: { _id: ids[0], orderNumber: 'ORDER-FIX-1' },
    status: received === 3 ? 'RECEIVED_AT_WAREHOUSE' : 'COLLECTED', amount: 105, verifiedReceiptValue: received * 35,
    createdAt: date, items: [{ _id: 'test-line', quantity: 3, productNameSnapshot: 'Fixture rice', unitSupplierPrice: 35, receivedQuantity: received, unitSnapshot: 'kg', subtotal: 105 }],
  }];
  await page.route(api + '/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace('/api/v1/', '');
    const method = request.method();
    const send = (data: unknown) => route.fulfill({ json: { success: true, data } });
    if (method !== 'GET') {
      const payload = request.postDataJSON() || {};
      writes.push({ path, payload });
      if (path === 'procurement-catalog/products') {
        const created = { ...firstProduct, ...payload, _id: '507f191e810c19729de860ef', supplierCount: 0, associations: [] };
        catalogProducts = [...catalogProducts, created];
        return send(created);
      }
      if (path === 'super-admin/suppliers/' + supplierId + '/products') return send({ _id: 'created-association' });
      if (path === 'supplier-orders/' + requestId + '/receipts') { received += payload.items[0].quantity; return send(requests()[0]); }
      if (path === 'super-admin/supplier-network/settings') { refreshSeconds = payload.refreshSeconds; return send({ refreshSeconds }); }
      if (path === 'staff-catalog/products/' + productId) {
        customerListing = { ...customerListing, ...payload };
        return send(customerListing);
      }
      return route.fallback();
    }
    if (path === 'notifications/unread-count') return send({ unreadCount: 1 });
    if (path === 'notifications') return send({ notifications: ['INVENTORY', null].includes(url.searchParams.get('category'))
      ? [{ _id: 'read-1', title: 'Warehouse receipt recorded', eventType: 'SUPPLIER_WAREHOUSE_RECEIPT', createdAt: date,
        message: 'Fixture receipt accepted', actionUrl: root + '/receiving?requestId=' + requestId }] : [] });
    if (path === 'super-admin/supplier-network/dashboard') return send({ totalSuppliers: 1, activeSuppliers: 1, uniqueProcurementCategories: 1, uniqueProcurementProducts: 1 });
    if (path === 'super-admin/supplier-network/categories') return send({ categories: [category], pages: 1 });
    if (path === 'super-admin/supplier-network/settings') return send({ refreshSeconds });
    if (path === 'super-admin/suppliers') return send({ suppliers: [supplier], pages: 1 });
    if (path === 'super-admin/suppliers/' + supplierId) return send(supplier);
    if (path === 'procurement-catalog/categories/' + categoryId) return send(category);
    if (path === 'procurement-catalog/products') return send({ products: url.searchParams.has('productId')
      ? catalogProducts.filter((row) => row._id === url.searchParams.get('productId')) : catalogProducts, pages: 1 });
    if (path === 'staff-catalog/products') return send({ products: [customerListing], pages: 1 });
    if (path === 'staff-catalog/products/' + productId) return send(customerListing);
    if (path === 'categories/manage') return send([category]);
    if (path === 'products') return send({ products: [], pagination: { pages: 1 } });
    if (['settings', 'settings/public/config'].includes(path)) return send({});
    if (['categories', 'auth/sessions'].includes(path)) return send([]);
    if (path === 'super-admin/transactions') return send({ transactions: requests(), pagination: { pages: 1 }, summary: {
      totalTransactions: 1, totalAmount: 105, rejectedAmount: 0, verifiedReceiptValue: received * 35, partial: received < 3 ? 1 : 0,
      statuses: received === 3 ? { RECEIVED_AT_WAREHOUSE: 1 } : { COLLECTED: 1 },
    } });
    return route.fallback();
  });
  return writes;
}

test('connects all seven supplier modules and opens the same session settings', async ({ page }) => {
  test.setTimeout(90000);
  await fixtures(page);
  await page.goto(root);
  await expect(page.getByRole('link', { name: 'View record for Warehouse receipt recorded' })).toHaveAttribute('href', root + '/receiving?requestId=' + requestId);
  const sidebar = page.getByRole('complementary', { name: 'Main navigation' });
  for (const name of ['Dashboard', 'Suppliers', 'Categories', 'Products', 'Procurement Requests', 'Warehouse Receiving', 'Supplier Payments']) {
    await sidebar.getByRole('link', { name, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: name === 'Dashboard' ? 'Supplier Dashboard' : name, exact: true })).toBeVisible();
  }
  await sidebar.getByRole('link', { name: 'Suppliers', exact: true }).click();
  await page.getByRole('link', { name: 'View Supplier' }).click();
  for (const tab of ['Categories & Products', 'Requests', 'Payments', 'Overview']) {
    await page.getByRole('navigation', { name: 'Supplier details' }).getByRole('button', { name: tab, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Profile menu' }).click();
  await page.getByRole('link', { name: 'Settings', exact: true }).click();
  await expect(page).toHaveURL('/super-admin/settings?tab=preferences');
  await page.getByRole('spinbutton', { name: 'Refresh interval (seconds)' }).fill('120');
  await page.getByRole('button', { name: 'Save preference' }).click();
  await expect(page.getByText('Supplier dashboard preference saved.')).toBeVisible();
});

test('creates a shared product and associates an independently priced supplier', async ({ page }) => {
  const writes = await fixtures(page);
  await page.goto(root + '/categories');
  await page.getByRole('link', { name: 'View Category Fixture grains' }).click();
  await page.getByRole('button', { name: 'Add Product' }).click();
  await page.getByRole('button', { name: 'Create new product' }).click();
  const modal = page.getByRole('dialog');
  await modal.getByLabel('Product name').fill('Fixture pack');
  await modal.getByLabel('SKU').fill('FIX-PACK');
  await modal.getByRole('combobox', { name: 'Ordering unit' }).selectOption('pack');
  await modal.getByLabel('Pack size').fill('25 kg');
  await modal.getByRole('button', { name: 'Create and continue' }).click();
  await expect(modal.getByRole('heading', { name: 'Associate suppliers' })).toBeVisible();
  await modal.getByRole('combobox', { name: 'Supplier', exact: true }).selectOption(supplierId);
  await modal.getByLabel('Procurement price (INR)').fill('38');
  await modal.getByLabel('Recorded quantity').fill('12');
  await modal.getByRole('button', { name: 'Save associations' }).click();
  await expect(modal).toHaveCount(0);
  expect(writes.map(({ payload }) => payload)).toEqual(expect.arrayContaining([
    { name: 'Fixture pack', sku: 'FIX-PACK', categoryId, unit: 'pack', packSize: '25 kg' },
    { productId: '507f191e810c19729de860ef', supplierPrice: 38, quantity: 12, minimumOrderQuantity: 1, linkCategory: true },
  ]));
});

test('uses the warehouse receipt endpoint and shows its value in supplier finance', async ({ page }) => {
  const writes = await fixtures(page);
  await page.goto(root + '/receiving');
  await page.getByRole('button', { name: 'Receive Products SO-FIX-0001' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Enter received quantities' }).click();
  await dialog.getByRole('spinbutton', { name: 'Fixture rice received now' }).fill('2');
  await dialog.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(dialog.getByText('Warehouse receipt recorded.')).toBeVisible();
  expect(writes.find(({ path }) => path.endsWith('/receipts'))?.payload.items).toEqual([{ itemId: 'test-line', quantity: 2 }]);
  await page.goto(root + '/payments');
  await expect(page.getByRole('region', { name: 'Supplier financial figures' }).getByText('₹105.00').first()).toBeVisible();
  await expect(page.getByText('Supplier settlement records are unavailable.', { exact: false })).toBeVisible();
});

test('Admin configures an existing draft without a new product creation call', async ({ page }) => {
  const writes = await fixtures(page, 'admin');
  await page.goto('/admin/products');
  await page.getByRole('button', { name: 'Add Product to Store' }).click();
  await page.getByRole('button', { name: 'Configure listing for Fixture rice' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Selling price before GST').fill('60');
  await dialog.getByRole('button', { name: 'Save customer listing' }).click();
  await expect(page.getByText('Customer listing saved.')).toBeVisible();
  expect(writes.find(({ path }) => path === 'staff-catalog/products/' + productId)?.payload).toMatchObject({ price: 60, publication: 'draft' });
  await page.reload();
  await expect(page.getByRole('cell', { name: /60\.00/ })).toBeVisible();
});

for (const width of [320, 375, 768, 1024, 1280, 1440, 1920]) {
  test(`supplier workspace fits at ${width}px`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 860 });
    await fixtures(page);
    for (const [path, title] of [['', 'Supplier Dashboard'], ['/suppliers', 'Suppliers'], ['/categories', 'Categories'], ['/products', 'Products'], ['/requests', 'Procurement Requests'], ['/receiving', 'Warehouse Receiving'], ['/payments', 'Supplier Payments']]) {
      await page.goto(root + path);
      await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
      expect(await page.locator('main').evaluate((node) => Math.max(node.scrollWidth - node.clientWidth,
        document.documentElement.scrollWidth - document.documentElement.clientWidth))).toBeLessThanOrEqual(1);
    }
  });
}
