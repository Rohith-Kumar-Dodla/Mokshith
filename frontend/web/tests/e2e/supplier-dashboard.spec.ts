import type { Page } from '@playwright/test';
import { test, expect, p2ApiOrigin } from './helpers/localBrowser';
import { mockNotifications, seedAuthenticatedSession } from './helpers/auth';

const root = '/supplier-dashboard';
const api = p2ApiOrigin + '/api/v1';
const ids = ['507f191e810c19729de860e1', '507f191e810c19729de860e2', '507f191e810c19729de860e3', '507f191e810c19729de860e4'];
const [categoryId, productId, supplierId, requestId] = ids;
const date = '2026-11-25T10:30:00Z';
const category = { _id: categoryId, name: 'Fixture grains', supplierCount: 1, productCount: 1, isActive: true };
const supplier = { _id: supplierId, supplierName: 'Fixture Supplier', companyName: 'Fixture Network', status: 'ACTIVE',
  phone: '9876501234', email: 'procurement@example.invalid',
  catalogSummary: { categoryCount: 1, productCount: 1, activeProductCount: 1 },
  operationalSummary: { categoryCount: 1, pendingRequests: 1, completedRequests: 0 } };
const firstProduct = { _id: productId, name: 'Fixture rice', sku: 'FIX-RICE', unit: 'kg', category, categoryId, supplierCount: 1,
  associations: [{ _id: 'association-1', supplierId, supplier, quantity: 24, minimumOrderQuantity: 1, currentSupplierPrice: 35, availabilityStatus: 'ACTIVE' }] };

async function fixtures(page: Page, role: 'super-admin' | 'admin' = 'super-admin', currentQuote = () => 35, awaitingSupplier = false) {
  await seedAuthenticatedSession(page, role);
  await mockNotifications(page);
  const writes: { path: string; payload: Record<string, unknown> }[] = [];
  let received = 1;
  let payment;
  let refreshSeconds = 60;
  let catalogProducts = [firstProduct];
  let customerListing = { ...firstProduct, sku: 'MASTER-INTERNAL-FIXTURE', imageUrl: api + '/fixture-rice.png', price: 0, categoryId: category, gst: 0, moq: 1, catalogScope: 'SUPPLIER_ONLY',
    eligibleSupplierCount: 1, updatedAt: date, suppliers: [{ ...firstProduct.associations[0], supplierId: supplier, eligible: true, updatedAt: date }] };
  const requests = () => [{
    _id: requestId, supplierOrderNumber: 'SO-FIX-0001', supplier, supplierId, order: { _id: ids[0], orderNumber: 'ORDER-FIX-1' },
    status: awaitingSupplier ? 'ASSIGNED' : received === 3 ? 'RECEIVED_AT_WAREHOUSE' : 'COLLECTED', amount: 105, verifiedReceiptValue: received * 35,
    payable: { eligible: received === 3, amountMinor: received * 3500, items: [{ itemId: 'test-line', unitPrice: 35, acceptedQuantity: received, amountMinor: received * 3500 }] }, payment,
    createdAt: date, items: [{ _id: 'test-line', quantity: 3, productNameSnapshot: 'Fixture rice', unitSupplierPrice: 35, receivedQuantity: received, unitSnapshot: 'kg', subtotal: 105 }],
  }];
  await page.route(api + '/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace('/api/v1/', '');
    const method = request.method();
    const send = (data: unknown) => route.fulfill({ json: { success: true, data } });
    if (method !== 'GET') {
      if (path === 'supplier-catalog/categories' || path === 'supplier-catalog/products') {
        const raw = request.postData() || '';
        writes.push({ path, payload: { raw } });
        if (path.endsWith('/products')) {
          catalogProducts = [...catalogProducts, { ...firstProduct, name: 'Fixture pack', _id: '507f191e810c19729de860ef' }];
        }
        return send({});
      }
      const payload = request.postDataJSON() || {};
      writes.push({ path, payload });
      if (path === 'procurement-catalog/products') {
        const created = { ...firstProduct, ...payload, _id: '507f191e810c19729de860ef', supplierCount: 0, associations: [] };
        catalogProducts = [...catalogProducts, created];
        return send(created);
      }
      if (path === 'super-admin/suppliers/' + supplierId + '/products') return send({ _id: 'created-association' });
      if (path === 'super-admin/suppliers') return send({ ...payload, status: 'PENDING', userId: null });
      if (path === 'supplier-catalog/offers') return send({ _id: 'created-association' });
      if (path === 'supplier-orders/' + requestId + '/send-whatsapp') {
        return send({ whatsappUrl: 'https://wa.me/919876501234?text=SO-FIX-0001%20Fixture%20rice%203%20kg' });
      }
      if (path === 'supplier-orders/' + requestId + '/compose-email') {
        return send({ emailUrl: 'mailto:procurement@example.invalid?body=Fixture%20rice%203%20kg' });
      }
      if (path === 'supplier-orders/' + requestId + '/receipts') { received += payload.items[0].quantity; return send(requests()[0]); }
      if (path === 'supplier-orders/' + requestId + '/payment') {
        payment = { reference: 'SP-FIXTURE', amountMinor: 10500, method: payload.method, status: 'PENDING_EXTERNAL', initiatedAt: date };
        return send(payment);
      }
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
    if (path === 'super-admin/suppliers/' + supplierId + '/categories') return send({ categories: [
      { ...category, categoryId, status: 'ACTIVE' },
    ], pages: 1 });
    if (path === 'super-admin/suppliers/' + supplierId + '/products') return send({ mappings: [], pages: 1 });
    if (path === 'supplier-catalog/categories') return send({ categories: [category] });
    if (path === 'supplier-catalog/products') return send({ products: [{ ...firstProduct, categoryId: category, imageUrl: api + '/fixture-rice.png' }] });
    if (path === 'procurement-catalog/categories/' + categoryId) return send(category);
    if (path === 'procurement-catalog/products') return send({ products: url.searchParams.has('productId')
      ? catalogProducts.filter((row) => row._id === url.searchParams.get('productId')) : catalogProducts, pages: 1 });
    if (path === 'staff-catalog/products') return send({ products: url.searchParams.get('status') === 'awaiting-configuration' && customerListing.price > 0 ? [] : [customerListing], pages: 1 });
    if (path === 'staff-catalog/products/' + productId) return send({
      ...customerListing, suppliers: customerListing.suppliers.map(row => ({ ...row, currentSupplierPrice: currentQuote() })),
    });
    if (path === 'fixture-rice.png') return route.fulfill({ contentType: 'image/png', body: fixtureImage });
    if (path === 'categories/manage') return send([category]);
    if (path === 'products') return send({ products: [], pagination: { pages: 1 } });
    if (['settings', 'settings/public/config'].includes(path)) return send({});
    if (['categories', 'auth/sessions'].includes(path)) return send([]);
    if (path === 'super-admin/transactions' && url.searchParams.get('groupSuppliers')) return send({ supplierGroups: [
      { _id: supplierId, name: supplier.supplierName, total: 1, pending: awaitingSupplier ? 1 : 0, accepted: 1, completed: received === 3 ? 1 : 0 },
    ], pagination: { pages: 1 } });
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
  await page.getByRole('link', { name: 'View Supplier Fixture Supplier' }).click();
  for (const tab of ['Categories', 'Products', 'Requests', 'Payments', 'Overview']) {
    const link = page.getByRole('navigation', { name: 'Supplier details' }).getByRole('link', { name: tab, exact: true });
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('heading', { name: 'Fixture Supplier', exact: true })).toBeVisible();
  }
  await page.getByRole('button', { name: 'Profile menu' }).click();
  await page.getByRole('link', { name: 'Settings', exact: true }).click();
  await expect(page).toHaveURL('/super-admin/settings?tab=preferences');
  await page.getByRole('spinbutton', { name: 'Refresh interval (seconds)' }).fill('120');
  await page.getByRole('button', { name: 'Save preference' }).click();
  await expect(page.getByText('Supplier dashboard preference saved.')).toBeVisible();
});

test('Super Admin Supplier Dashboard opens the direct category and product forms and can add a scoped offer', async ({ page }) => {
  const writes = await fixtures(page);
  await page.goto(root + '/categories');
  await page.getByRole('button', { name: 'Add Category', exact: true }).click();
  const addCategory = page.getByRole('form', { name: 'Add Category' });
  await expect(addCategory.locator('input,select,textarea')).toHaveCount(4);
  await addCategory.getByLabel('Category Name').fill('Fixture legumes');
  await addCategory.getByLabel('Category Image').setInputFiles({ name: 'rice.png', mimeType: 'image/png', buffer: fixtureImage });
  await addCategory.getByRole('button', { name: 'Submit Category' }).click();
  await expect(page.getByText('Category created.')).toBeVisible();
  await page.goto(root + '/products');
  await page.getByRole('button', { name: 'Add Product' }).click();
  const master = page.getByRole('form', { name: 'Add Product' });
  await expect(master.locator('input,select,textarea')).toHaveCount(3);
  await master.getByLabel('Product Name').fill('Fixture pack');
  await master.getByRole('combobox', { name: 'Product Category' }).fill('Grain');
  await master.getByRole('option', { name: 'Fixture grains' }).click();
  await master.getByLabel('Product Image').setInputFiles({ name: 'rice.png', mimeType: 'image/png', buffer: fixtureImage });
  await master.getByRole('button', { name: 'Submit Product' }).click();
  await expect(page.getByText('Master product created.')).toBeVisible();
  await page.goto(root + '/suppliers/' + supplierId + '/products');
  await page.getByRole('button', { name: 'Add Product' }).click();
  const offer = page.getByRole('form', { name: 'Add Product' });
  await expect(offer.getByLabel('Minimum Order Quantity')).toHaveValue('1');
  await offer.getByRole('combobox', { name: 'Product Name' }).fill('rice');
  await offer.getByRole('option', { name: /Fixture rice/ }).click();
  await expect(offer.getByLabel('Product Category')).toHaveValue('Fixture grains');
  await expect(offer.getByRole('img', { name: 'Fixture rice' })).toBeVisible();
  await offer.getByLabel('Supplier Price (₹)').fill('38');
  await offer.getByLabel('Available Quantity').fill('12');
  await offer.getByLabel('Minimum Order Quantity').fill('4');
  await offer.getByRole('button', { name: 'Submit Product' }).click();
  await expect(page.getByText('Supplier product saved.')).toBeVisible();
  expect(writes.find(write => write.path === 'supplier-catalog/offers')?.payload).toEqual({
    productId, supplierId, supplierPrice: 38, quantity: 12, minimumOrderQuantity: 4,
  });
});

test('uses the warehouse receipt endpoint and shows its value in supplier finance', async ({ page }) => {
  const browserErrors: string[] = [];
  page.on('pageerror', (error) => browserErrors.push(error.message));
  const writes = await fixtures(page);
  await page.goto(root + '/receiving');
  await page.getByRole('button', { name: 'Verify receipt for SO-FIX-0001' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Verify Fixture rice' }).click();
  await dialog.getByRole('spinbutton', { name: 'Delivered quantity' }).fill('2');
  await dialog.getByRole('spinbutton', { name: 'Accepted quantity' }).fill('2');
  await dialog.getByRole('button', { name: 'Record receipt', exact: true }).click();
  await expect(dialog.getByText('Warehouse receipt recorded.')).toBeVisible();
  expect(writes.find(({ path }) => path.endsWith('/receipts'))?.payload.items).toEqual([{ itemId: 'test-line', delivered: 2, quantity: 2, damaged: 0, rejected: 0, shortage: 0 }]);
  await page.goto(root + '/payments');
  await expect(page.getByRole('region', { name: 'Supplier financial figures' }).getByText('₹105.00').first()).toBeVisible();
  await page.getByRole('button', { name: 'View details for SO-FIX-0001' }).click();
  await dialog.getByRole('button', { name: 'Initiate payment' }).click();
  await dialog.getByLabel('Payment method').selectOption('BANK_TRANSFER');
  await dialog.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(dialog.getByText('SP-FIXTURE')).toBeVisible();
  await expect(dialog.getByText('Pending external settlement', { exact: true })).toBeVisible();
  expect(writes.find(({ path }) => path.endsWith('/payment'))?.payload).toEqual({ method: 'BANK_TRANSFER' });
  expect(browserErrors).toEqual([]);
});

test('can prepare a supplier request using registered WhatsApp and email contacts', async ({ page }) => {
  const writes = await fixtures(page, 'super-admin', undefined, true);
  await page.goto(root + '/suppliers/' + supplierId + '?tab=requests');
  const card = page.getByRole('article').filter({ hasText: 'SO-FIX-0001' });
  await expect(card.getByText('3 kg', { exact: true })).toBeVisible();
  await card.getByRole('button', { name: /Send Order Request/ }).click();
  const modal = page.getByRole('dialog', { name: 'Send Order Request' });
  await expect(modal.getByText('9876501234')).toBeVisible();
  await modal.getByRole('button', { name: 'Prepare email draft' }).click();
  await expect(modal.getByRole('link', { name: 'Compose email' })).toHaveAttribute('href', /mailto:procurement@example\.invalid.*Fixture%20rice/);
  await modal.getByRole('button', { name: 'Prepare WhatsApp draft' }).click();
  await expect(modal.getByRole('link', { name: 'Open WhatsApp draft' })).toHaveAttribute('href', /wa\.me\/919876501234\?text=/);
  await expect(modal.getByRole('status')).toHaveText('WhatsApp draft prepared.');
  expect(writes.filter(({ path }) => path.startsWith('supplier-orders/')).map(({ path }) => path)).toEqual([
    'supplier-orders/' + requestId + '/compose-email', 'supplier-orders/' + requestId + '/send-whatsapp',
  ]);
});

test('opens individual procurement batches from a supplier summary card', async ({ page }) => {
  await fixtures(page, 'super-admin', undefined, true);
  await page.goto(root + '/requests');
  const supplierCard = page.getByRole('article').filter({ hasText: 'Fixture Supplier' });
  await expect(supplierCard.getByText('Total requests')).toBeVisible();
  await supplierCard.getByRole('button', { name: 'View requests for Fixture Supplier' }).click();
  const batch = page.getByRole('article').filter({ hasText: 'SO-FIX-0001' });
  await expect(batch.getByText('Fixture rice')).toBeVisible();
  await batch.getByRole('button', { name: 'View details for SO-FIX-0001' }).click();
  await expect(page.getByRole('dialog', { name: 'SO-FIX-0001' })).toContainText('Fixture rice');
});

test('opens the password-free supplier form directly from the network', async ({ page }) => {
  const writes = await fixtures(page);
  await page.goto(root + '/suppliers');
  await page.getByRole('link', { name: 'Add Supplier' }).click();
  const modal = page.getByRole('dialog', { name: 'Add Supplier' });
  await expect(modal).toBeVisible();
  await expect(modal.getByLabel(/password/i)).toHaveCount(0);
  await modal.getByLabel('Supplier name').fill('New rice supplier');
  await modal.getByLabel('Company name').fill('Rice Traders');
  await modal.getByLabel('Email').fill('rice@example.com');
  await modal.getByLabel('Phone (10 digits)').fill('9876543210');
  await modal.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Supplier added.')).toBeVisible();
  expect(writes.find(({ path }) => path === 'super-admin/suppliers')?.payload).toEqual({
    supplierName: 'New rice supplier', companyName: 'Rice Traders', email: 'rice@example.com', phone: '9876543210',
    contactPerson: '', businessAddress: '', gstNumber: '',
  });
});

const fixtureImage = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9WHn9K0AAAAASUVORK5CYII=', 'base64');

test('Admin selects a draft, sees live supplier prices and configures customer pricing', async ({ page }) => {
  let quote = 35;
  const writes = await fixtures(page, 'admin', () => quote);
  await page.goto('/admin/products');
  await expect(page.getByRole('cell', { name: 'Fixture rice', exact: true })).toBeVisible();
  await expect(page.getByText('MASTER-INTERNAL-FIXTURE')).toHaveCount(0);
  await page.getByRole('button', { name: 'Add Product', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Add Product' });
  await dialog.getByRole('combobox', { name: 'Product Name' }).fill('rice');
  await dialog.getByRole('option', { name: /Fixture rice/ }).click();
  await expect(dialog.getByRole('img', { name: 'Fixture rice' })).toBeVisible();
  await expect(dialog.getByLabel('Product Category')).toHaveValue('Fixture grains');
  const quotes = dialog.getByRole('region', { name: 'Supplier price comparison' });
  await expect(quotes.getByRole('rowheader', { name: 'Fixture Supplier' })).toBeVisible();
  await expect(quotes.getByRole('cell', { name: '₹35.00' })).toBeVisible();
  await dialog.getByLabel('Customer-Facing Price (before GST)').fill('60');
  quote = 39;
  await expect(quotes.getByRole('cell', { name: '₹39.00' })).toBeVisible({ timeout: 14000 });
  await expect(dialog.getByLabel('Customer-Facing Price (before GST)')).toHaveValue('60');
  await dialog.getByRole('combobox', { name: 'Status' }).selectOption('publish');
  await dialog.getByLabel('GST percent (optional)').fill('5');
  await dialog.getByRole('button', { name: 'Add tier', exact: true }).click();
  await dialog.getByLabel('Minimum quantity', { exact: true }).fill('5');
  await dialog.getByLabel('Unit price before GST', { exact: true }).fill('55');
  await dialog.getByRole('button', { name: 'Submit Product' }).click();
  await expect(page.getByText('Customer listing saved.')).toBeVisible();
  expect(writes.find(({ path }) => path === 'staff-catalog/products/' + productId)?.payload).toMatchObject({
    price: 60, gst: 5, bulkPricing: [{ minQuantity: 5, price: 55 }], publication: 'publish',
  });
  expect(writes.every(({ path }) => path === 'staff-catalog/products/' + productId)).toBe(true);
  await page.reload();
  await expect(page.getByRole('cell', { name: /60\.00/ })).toBeVisible();
  await page.goto('/admin/categories');
  await expect(page.getByRole('button', { name: 'View Fixture grains' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Add Category|Edit Fixture grains|Request deletion|Deactivate/ })).toHaveCount(0);
});

test('supplier creates a category and three-field master, then adds pricing through its own catalogue', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seedAuthenticatedSession(page, 'supplier');
  let categories = Array.from({ length: 120 }, (_, index) => ({
    ...category, _id: 'fixture-category-' + index, name: 'Category ' + index,
  }));
  let products: typeof firstProduct[] = [];
  let offer: Record<string, unknown> | undefined;
  await page.route(api + '/supplier-catalog/**', route => {
    const url = new URL(route.request().url());
    const path = url.pathname.split('/').at(-1);
    const method = route.request().method();
    const send = (data: unknown) => route.fulfill({ json: { success: true, data } });
    if (path === 'profile') return send(supplier);
    if (path === 'categories') {
      if (method === 'POST') {
        expect(route.request().postData()).toContain('Fixture grains');
        expect(route.request().postData()).toMatch(/name="isActive"\r\n\r\ntrue/);
        expect(route.request().postData()).toContain('Category for rice');
        categories = [category, ...categories];
      }
      const search = url.searchParams.get('search')?.toLowerCase() || '';
      const matches = categories.filter(row => row.name.toLowerCase().includes(search));
      return send({ categories: matches.slice(0, Number(url.searchParams.get('limit') || 10)),
        pagination: { totalPages: Math.max(1, Math.ceil(matches.length / 8)), totalItems: matches.length } });
    }
    if (path === 'products') {
      if (method === 'POST') {
        expect(route.request().postData()).toContain('Fixture rice');
        expect(route.request().postData()).not.toContain('name="price"');
        expect(route.request().postData()).not.toContain('name="description"');
        expect(route.request().postData()).not.toContain('name="isActive"');
        products = [firstProduct];
      }
      return send({ products: products.map(row => ({ ...row, categoryId: category })), pages: 1, total: products.length });
    }
    if (path === 'offers') {
      if (method === 'POST') {
        if (route.request().headers()['content-type']?.startsWith('multipart/form-data')) {
          const body = route.request().postData();
          expect(body).toContain('New rice pack');
          expect(body).toContain(categoryId);
          expect(body).toMatch(/name="supplierPrice"\r\n\r\n365/);
          expect(body).toMatch(/name="quantity"\r\n\r\n100/);
          offer = { _id: requestId, product: { ...firstProduct, name: 'New rice pack' },
            quantity: 100, currentSupplierPrice: 365, availabilityStatus: 'ACTIVE' };
        } else {
          const submitted = route.request().postDataJSON();
          expect(submitted).toEqual({ productId, supplierPrice: 350, quantity: 20 });
          offer = { ...submitted, _id: requestId, product: firstProduct, currentSupplierPrice: 350, availabilityStatus: 'ACTIVE' };
        }
      }
      return send({ mappings: offer ? [offer] : [], pages: 1, total: offer ? 1 : 0 });
    }
    return route.fallback();
  });

  await page.goto(root + '/my?section=categories');
  await page.getByRole('button', { name: 'Add Category' }).click();
  const categoryForm = page.getByRole('form', { name: 'Add Category' });
  await expect(categoryForm.locator('input,select,textarea')).toHaveCount(4);
  await categoryForm.getByLabel('Category Name').fill('Fixture grains');
  await categoryForm.getByLabel('Category Image').setInputFiles({ name: 'rice.png', mimeType: 'image/png', buffer: fixtureImage });
  await expect(categoryForm.getByRole('img', { name: 'Image preview' })).toHaveAttribute('src', /^blob:/);
  await categoryForm.getByLabel('Description').fill('Category for rice');
  await categoryForm.getByRole('combobox', { name: 'Status' }).selectOption('true');
  await categoryForm.getByRole('button', { name: 'Submit Category' }).click();
  await expect(page.getByText('Category created.')).toBeVisible();
  await page.goto(root + '/my');
  await page.getByRole('button', { name: 'Add Product' }).click();
  const master = page.getByRole('form', { name: 'Add Product' });
  await expect(master.locator('input,select,textarea')).toHaveCount(3);
  await master.getByLabel('Product Name').fill('Fixture rice');
  const categorySearch = master.getByRole('combobox', { name: 'Product Category' });
  await categorySearch.fill('missing category');
  await expect(master.getByText('No active categories match your search.')).toBeVisible();
  await categorySearch.fill('Fixture');
  await expect(master.getByRole('option', { name: 'Fixture grains' })).toBeVisible();
  await categorySearch.press('ArrowDown');
  await categorySearch.press('Enter');
  await expect(categorySearch).toHaveValue('Fixture grains');
  await master.getByLabel('Product Image').setInputFiles({
    name: 'rice.png', mimeType: 'image/png',
    buffer: fixtureImage,
  });
  await expect(master.getByRole('img', { name: 'Image preview' })).toHaveAttribute('src', /^blob:/);
  await master.getByRole('button', { name: 'Submit Product' }).click();
  await expect(page.getByText('Master product created.')).toBeVisible();
  await page.goto(root + '/my?section=offers');
  await page.getByRole('button', { name: 'Add Product' }).click();
  const pricing = page.getByRole('form', { name: 'Add Product' });
  await expect(pricing.locator('input,select,textarea')).toHaveCount(5);
  await pricing.getByRole('combobox', { name: 'Product Name' }).fill('rice');
  await pricing.getByRole('option', { name: /Fixture rice/ }).click();
  await pricing.getByLabel('Supplier Price (₹)').fill('350');
  await pricing.getByLabel('Available Quantity').fill('20');
  await pricing.getByRole('button', { name: 'Submit Product' }).click();
  await expect(page.getByText('Supplier product saved.')).toBeVisible();
  await page.goto(root + '/my?section=offers');
  await expect(page.getByRole('cell', { name: '₹350.00' })).toBeVisible();
  await page.getByRole('button', { name: 'Add Product', exact: true }).click();
  await pricing.getByRole('combobox', { name: 'Product Name' }).fill('New rice pack');
  await pricing.getByRole('combobox', { name: 'Product Category' }).fill('Fixture');
  await pricing.getByRole('option', { name: 'Fixture grains' }).click();
  await pricing.getByLabel('Product Image').setInputFiles({ name: 'rice.png', mimeType: 'image/png', buffer: fixtureImage });
  await pricing.getByLabel('Supplier Price (₹)').fill('365');
  await pricing.getByLabel('Available Quantity').fill('100');
  await pricing.getByRole('button', { name: 'Submit Product' }).click();
  await expect(page.getByRole('cell', { name: '₹365.00' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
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
    if (width <= 768) {
      await page.goto(root + '/suppliers/' + supplierId + '?tab=requests');
      await expect(page.getByRole('heading', { name: 'Procurement Request #SO-FIX-0001' })).toBeVisible();
      await page.getByRole('navigation', { name: 'Supplier details' }).getByRole('link', { name: 'Payments' }).click();
      await expect(page.getByText('Receiving in progress', { exact: false })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  });
}
