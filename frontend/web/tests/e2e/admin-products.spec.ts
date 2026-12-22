import { test, expect, p2ApiOrigin } from './helpers/localBrowser';
import { mockNotifications, seedAuthenticatedSession } from './helpers/auth';

const api = p2ApiOrigin + '/api/v1';
const id = '507f191e810c19729de860e1';
const category = { _id: '507f191e810c19729de860e2', name: 'Grains', isActive: true };

test('manages a catalogue product with distinct supplier, warehouse and sellable stock', async ({ page }) => {
  await seedAuthenticatedSession(page, 'super-admin');
  await mockNotifications(page);
  let product = {
    _id: id, sku: 'MASTER-INTERNAL', name: 'Warehouse rice', category, categoryId: category,
    price: 80, gst: 5, moq: 2, minOrderQty: 2, isActive: true, catalogScope: 'CUSTOMER', unit: 'kg',
    currentStock: 125, checkoutStock: 35, remainingStock: 90, updatedAt: '2026-07-03T15:00:00.000Z',
    bulkPricing: [], suppliers: [{ _id: 'offer-1', supplierId: { _id: 'supplier-1', supplierName: 'Rice Partners', status: 'ACTIVE' },
      currentSupplierPrice: 45, quantity: 125, minimumOrderQuantity: 1, availabilityStatus: 'ACTIVE', eligible: true }],
  };
  let removed = false;
  const publications: string[] = [];
  let listQuery = new URLSearchParams();
  await page.route(api + '/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname.slice('/api/v1'.length);
    const send = (data: unknown) => route.fulfill({ json: { success: true, data } });
    if (path === '/categories/manage') return send([category]);
    if (path === '/staff-catalog/products') {
      listQuery = url.searchParams;
      return send({ products: removed ? [] : [product], total: removed ? 0 : 11, pages: removed ? 1 : 2 });
    }
    if (path === '/staff-catalog/products/' + id + '/identity' && req.method() === 'PATCH') {
      const { name, moq } = req.postDataJSON();
      product = { ...product, name, moq, minOrderQty: moq };
      return send(product);
    }
    if (path === '/staff-catalog/products/' + id) {
      if (req.method() === 'PATCH') {
        const { publication, price, gst, bulkPricing } = req.postDataJSON();
        publications.push(publication);
        product = { ...product, price, gst, bulkPricing, catalogScope: publication === 'draft' ? 'SUPPLIER_ONLY' : 'CUSTOMER' };
      }
      return send(product);
    }
    if (path === '/products/' + id && req.method() === 'DELETE') {
      expect(url.searchParams.get('permanent')).toBe('true');
      expect(url.searchParams.get('version')).toBe(product.updatedAt);
      removed = true;
      return send({ message: 'Product permanently removed from the catalogue.' });
    }
    return route.fallback();
  });

  await page.setViewportSize({ width: 1440, height: 950 });
  const loadedCatalogue = page.waitForResponse(response =>
    new URL(response.url()).pathname === '/api/v1/staff-catalog/products' && response.request().method() === 'GET');
  await page.goto('/super-admin/catalog/products');
  expect((await loadedCatalogue).ok()).toBe(true);
  const table = page.getByRole('table', { name: 'Catalogue products' });
  await expect(table.getByRole('columnheader')).toHaveText([
    'Product Name', 'Category', 'Selling Price', 'GST', 'MOQ', 'Status', 'Supplier Stock', 'Warehouse Stock', 'Fulfilled Sales', 'Available to Sell', 'Actions',
  ]);
  await expect(table.getByText('MASTER-INTERNAL')).toHaveCount(0);
  for (const value of ['125 kg', '35 kg', '90 kg']) await expect(table.getByRole('cell', { name: value })).toBeVisible();
  expect(listQuery.get('limit')).toBe('10');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect.poll(() => listQuery.get('page')).toBe('2');
  await page.getByLabel('Stock Availability').selectOption('healthy');
  await page.getByLabel('Search products').fill('Warehouse');
  await expect.poll(() => listQuery.get('search')).toBe('Warehouse');
  expect(listQuery.get('page')).toBe('1');
  expect(listQuery.get('stock')).toBe('healthy');
  await table.getByRole('button', { name: 'Edit Warehouse rice' }).click();
  const edit = page.getByRole('dialog', { name: 'Edit Product' });
  await edit.getByLabel('Product Name').fill('Warehouse brown rice');
  await edit.getByLabel('Minimum Order Quantity').fill('3');
  await edit.getByRole('button', { name: 'Save Changes' }).click();
  await expect(table.getByRole('cell', { name: 'Warehouse brown rice', exact: true })).toBeVisible();
  const configure = page.getByRole('dialog', { name: 'Configure customer listing' });
  await table.getByRole('button', { name: 'Configure Warehouse brown rice' }).click();
  await expect(configure.getByText('Rice Partners')).toBeVisible();
  await configure.getByLabel('Selling price before GST').fill('85');
  await configure.getByLabel('GST percent (optional)').fill('');
  await configure.getByRole('button', { name: 'Add tier' }).click();
  await configure.getByLabel('Minimum quantity').fill('10');
  await configure.getByLabel('Unit price before GST').fill('82');
  await configure.getByRole('button', { name: 'Save as Draft' }).click();
  await expect(table.getByText(/^draft$/i)).toBeVisible();
  await table.getByRole('button', { name: 'Configure Warehouse brown rice' }).click();
  await configure.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(table.getByText('Published')).toBeVisible();
  expect(publications).toEqual(['draft', 'publish']);
  await page.setViewportSize({ width: 390, height: 844 });
  const remove = table.getByRole('button', { name: 'Delete Warehouse brown rice' });
  await remove.click();
  const confirmation = page.getByRole('dialog', { name: 'Permanently delete product?' });
  await confirmation.getByRole('button', { name: 'Cancel' }).click();
  await expect(remove).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await remove.click();
  await confirmation.getByRole('button', { name: 'Permanently Delete' }).click();
  await expect(page.getByText('Product permanently removed from the catalogue.')).toBeVisible();
  await expect(page.getByText('No products match these filters.')).toBeVisible();
});
