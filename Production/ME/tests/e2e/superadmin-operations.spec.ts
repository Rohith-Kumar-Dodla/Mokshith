import type { Page } from '@playwright/test';
import { test, expect as baseExpect, p2ApiOrigin } from './helpers/localBrowser';
import { mockNotifications, seedAuthenticatedSession } from './helpers/auth';

const expect = baseExpect.configure({ timeout: 12000 });
const api = p2ApiOrigin + '/api/v1';
const root = '/super-admin/';
const orderId = '507f1f77bcf86cd799439011';
const requestId = '507f1f77bcf86cd799439012';
const returnId = '507f1f77bcf86cd799439013';
const date = '2026-11-30T09:30:00Z';
const order = {
  _id: orderId, orderNumber: 'TEST-101', status: 'CONFIRMED', paymentMethod: 'COD', paymentStatus: 'PENDING',
  totalAmount: 600, subtotal: 600, createdAt: date,
  userId: { _id: 'customer-test', name: 'Test Buyer', businessName: 'Test Shop' },
  items: [{ _id: 'order-line', productId: 'flour', name: 'Test Flour', price: 120, quantity: 5 }],
};
const allocationItem = {
  productId: 'flour', productName: 'Test Flour', orderedQuantity: 5, allocatedQuantity: 5, remainingQuantity: 0,
  allocations: [{ _id: 'allocation-line', supplierRequestId: requestId, supplierId: { supplierName: 'Test Supplier' }, quantity: 5, unitSupplierPriceSnapshot: 80 }],
  suppliers: [],
};

async function fixture(page: Page, role: 'admin' | 'super-admin' = 'super-admin') {
  await seedAuthenticatedSession(page, role);
  await mockNotifications(page);
  let received = 2;
  let returnStatus = 'REQUESTED';
  const writes: unknown[] = [];
  const receiving = () => ({
    managed: true, fullyReceived: received === 5, eligible: received === 5,
    totalRequired: 5, totalReceived: received, lines: [{ productId: 'flour', required: 5, allocated: 5, received }],
  });
  const request = () => ({
    _id: requestId, supplierOrderNumber: 'TEST-SO-1', supplierId: { supplierName: 'Test Supplier' },
    status: received === 5 ? 'RECEIVED_AT_WAREHOUSE' : 'COLLECTED', totalSupplierCost: 400,
    items: [{ _id: 'supplier-line', productId: 'flour', productNameSnapshot: 'Test Flour', quantity: 5, receivedQuantity: received, unitSupplierPrice: 80, subtotal: 400 }],
  });
  const returnRecord = () => ({
    _id: returnId, orderId: { ...order, paymentStatus: 'PAID', status: 'DELIVERED' }, customerId: order.userId,
    status: returnStatus, requestedResolution: 'REFUND', reason: 'DAMAGED', reasonDetails: 'Fixture packaging damage', createdAt: date, updatedAt: date,
    items: [{ _id: 'return-line', name: 'Test Flour', orderedQuantity: 5, requestedQuantity: 1, approvedQuantity: 0, receivedQuantity: 0, acceptedQuantity: 0, unitRefundAmount: 120 }],
    evidence: [{ _id: 'fixture-image', name: 'Synthetic return photo', contentType: 'image/png' }],
    history: [{ status: 'REQUESTED', at: date, note: 'Return requested' }],
  });
  await page.route(api + '/**', async (route) => {
    const url = new URL(route.request().url());
    const endpoint = url.pathname.replace('/api/v1/', '');
    const send = (data: unknown) => route.fulfill({ json: { success: true, data } });
    const pagination = { page: 1, limit: 20, pages: 1, total: 1 };
    if (endpoint === 'orders') {
      const filtered = ['delivery', 'completed'].includes(url.searchParams.get('bucket') || '');
      return send({ orders: filtered ? [] : [{ ...order, receiving: receiving(), productCount: 1, receivedLines: Number(received === 5),
        allocatedLines: 1, deliveryStage: received === 5 ? 'READY_FOR_DELIVERY' : 'AWAITING_PROCUREMENT' }],
      summary: { total: 1, pending: Number(received < 5), delivery: 0, completed: 0 },
      pagination: { ...pagination, total: filtered ? 0 : 1 } });
    }
    if (endpoint === 'orders/' + orderId) return send({ ...order, receiving: receiving() });
    if (['logistics/delivery-queue', 'logistics/history', 'admin/users'].includes(endpoint)) return send([]);
    if (endpoint === 'supplier-allocations') return send({ orders: [{
      orderId, orderNumber: order.orderNumber, companyName: 'Test Shop', createdAt: date, status: 'REQUESTS_SENT',
      productCount: 1, receiving: receiving(), stage: 'FULLY_ALLOCATED', allocatedProducts: 1, pendingProducts: 0,
      productCards: [{ productId: 'flour', name: 'Test Flour', category: 'Baking supplies', quantity: 5, remaining: 0, supplierCount: 1 }],
      requestStates: [request().status], allocatedQuantity: 5, supplierCount: 1, dispatchedQuantity: 5,
      outstandingQuantity: 5 - received, receivingState: received === 5 ? 'FULLY_RECEIVED' : 'PARTIALLY_RECEIVED',
    }].filter(() => !url.searchParams.has('allocationStage') || url.searchParams.get('allocationStage') === 'FULLY_ALLOCATED'),
    pages: 1, summary: { unallocated: 0, partiallyAllocated: 0, allocated: 1 } });
    if (endpoint === 'supplier-allocations/order/' + orderId) return send({
      orderId, orderNumber: order.orderNumber, customer: order.userId, createdAt: date, canProcure: true,
      items: [allocationItem], status: 'REQUESTS_SENT', receiving: receiving(), requests: [request()],
    });
    if (endpoint === `supplier-orders/${requestId}/receipts`) {
      const body = route.request().postDataJSON();
      writes.push(body);
      received += body.items[0].quantity;
      return send(request());
    }
    if (endpoint === 'returns') {
      const status = url.searchParams.get('status');
      const filtered = status && status !== 'all' && status !== returnStatus;
      return send({ returns: filtered ? [] : [returnRecord()], pagination: { ...pagination, total: filtered ? 0 : 1 } });
    }
    if (endpoint === 'returns/' + returnId) return send(returnRecord());
    if (endpoint === `returns/${returnId}/evidence/fixture-image`) {
      return route.fulfill({ contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9WHn9K0AAAAASUVORK5CYII=', 'base64') });
    }
    if (endpoint === `returns/${returnId}/reject`) {
      writes.push(route.request().postDataJSON());
      returnStatus = 'REJECTED';
      return send(returnRecord());
    }
    if (endpoint === 'super-admin/transactions') {
      if (url.searchParams.get('type') === 'supplier') return send({
        transactions: [{ ...request(), order, supplier: { supplierName: 'Test Supplier' }, createdAt: date, amount: 400 }],
        summary: { totalAmount: 400, pendingAmount: 400, rejectedAmount: 0 }, pagination,
      });
      return send({
        transactions: [{ _id: 'synthetic-payment', transactionId: 'TEST-PAID-1', order, userId: order.userId, amount: 600, status: 'SUCCESS', paymentMethod: 'ONLINE', createdAt: date }],
        summary: { paidAmount: 600, pendingAmount: 0, refundedAmount: 0 }, pagination,
      });
    }
    if (endpoint === 'payments/bank-transfer/pending') return send([]);
    return route.fallback();
  });
  return writes;
}

const modules = [
  ['orders', 'Orders', 'Vendor orders'], ['returns', 'Returns', 'Return requests'],
  ['supplier-allocation', 'Supplier Allocation', null], ['payments', 'Payments', 'Customer payment transactions'],
] as const;

for (const width of [320, 375, 768, 1024, 1280, 1440, 1920]) {
  test(`all four operations routes at ${width}px`, async ({ page }, info) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width, height: width === 768 ? 520 : 900 });
    await fixture(page);
    for (const [route, heading, table] of modules) {
      await page.goto(root + route + (route === 'payments' ? '?startDate=2026-11-30' : ''));
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
      if (table) await expect(page.getByRole('table', { name: table })).toBeVisible();
      else await expect(page.getByRole('button', { name: /Test Flour.*TEST-101/ })).toBeVisible();
      expect(await page.evaluate(() => [
        document.documentElement.scrollWidth - innerWidth,
        document.querySelector('main')!.scrollWidth - document.querySelector('main')!.clientWidth,
      ])).toEqual([0, 0]);
      if (width === 375 || width === 1440) {
        await page.screenshot({ path: info.outputPath(`${route}-${width}.png`), animations: 'disabled', fullPage: true });
      }
    }
  });
}

test('partial receiving blocks assignment and complete receipt enables it after refetch', async ({ page }) => {
  const writes = await fixture(page);
  await page.goto(root + 'orders');
  await page.getByRole('button', { name: 'Manage TEST-101' }).press('Enter');
  const orderDialog = page.getByRole('dialog');
  await expect(orderDialog.getByText(/2 verified received/)).toBeVisible();
  await expect(orderDialog.getByRole('button', { name: 'Assign Delivery Partner' })).toBeDisabled();
  await orderDialog.getByRole('link', { name: 'Manage Supplier Procurement' }).click();
  await expect(page.getByRole('button', { name: 'Supplier Deliveries & Receiving' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('progressbar', { name: 'Order warehouse progress' })).toHaveAttribute('value', '2');
  await page.getByRole('button', { name: /Record receipt|Update Receiving Status/i }).click();
  const receipt = page.getByRole('dialog', { name: 'Record warehouse receipt' });
  await receipt.getByLabel('Delivered quantity').fill('3');
  await receipt.getByLabel('Accepted quantity').fill('3');
  await receipt.getByLabel('Damaged quantity').fill('1');
  await receipt.getByRole('button', { name: 'Record receipt' }).click();
  await expect(receipt.getByRole('alert')).toContainText('cannot exceed');
  await receipt.getByLabel('Damaged quantity').fill('0');
  await receipt.getByLabel('Delivery or invoice reference').fill('TEST-DELIVERY');
  await receipt.getByRole('button', { name: 'Record receipt' }).click();
  await expect(page.getByText('Procurement Received Successfully', { exact: true }).first()).toBeVisible();
  expect(writes).toEqual([expect.objectContaining({ operationId: expect.any(String), deliveryReference: 'TEST-DELIVERY',
    items: [{ itemId: 'supplier-line', delivered: 3, quantity: 3, damaged: 0, rejected: 0, shortage: 0 }] })]);
  await page.goto(root + 'orders');
  await page.getByRole('button', { name: 'Manage TEST-101' }).click();
  await expect(page.getByRole('dialog').getByRole('link', { name: 'Assign Delivery Partner' })).toHaveAttribute('href', root + 'delivery-assignment?orderId=' + orderId);
});

test('the allocation summaries and filter drawer drive the procurement queue', async ({ page }) => {
  await fixture(page);
  await page.goto(root + 'supplier-allocation');
  const totals = page.getByRole('region', { name: 'Supplier allocation totals' });
  await expect(totals.getByRole('button')).toHaveCount(3);
  await expect(totals.getByRole('button', { name: 'Allocated Orders 1', exact: true })).toBeVisible();
  await totals.getByRole('button', { name: 'Unallocated Orders 0' }).click();
  await expect(page.getByText('No orders match the current filters.')).toBeVisible();
  await page.getByRole('button', { name: 'Filters (1)' }).click();
  const filters = page.getByRole('dialog', { name: 'Filter orders' });
  await filters.getByLabel('Allocation status').selectOption('FULLY_ALLOCATED');
  await filters.getByLabel('Vendor name').fill('Test Shop');
  await filters.getByRole('button', { name: 'Apply filters' }).click();
  await expect(page.getByRole('button', { name: 'Remove Vendor name filter' })).toBeVisible();
  await page.getByRole('button', { name: /Test Flour.*Baking supplies.*TEST-101/ }).click();
  await expect(page.getByRole('heading', { name: /Product allocations/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send via Email' })).toBeEnabled();
});

test('Admin can split an allocation inline and inspect receiving for that order', async ({ page }) => {
  await fixture(page, 'admin');
  await page.setViewportSize({ width: 375, height: 800 });
  const rows: { _id: string; supplierProductId: string; supplierId: { supplierName: string }; quantity: number; unitSupplierPriceSnapshot: number }[] = [];
  let allocated = 0;
  const offers = [
    { mappingId: 'mapping-a', supplierId: 'supplier-a', supplierName: 'Supplier A', availableQuantity: 10, currentSupplierPrice: 75 },
    { mappingId: 'mapping-b', supplierId: 'supplier-b', supplierName: 'Supplier B', availableQuantity: 8, currentSupplierPrice: 80 },
    { mappingId: 'mapping-c', supplierId: 'supplier-c', supplierName: 'Supplier C', availableQuantity: 8, currentSupplierPrice: 85 },
  ].map((offer) => ({ ...offer, minimumOrderQuantity: 1, committedQuantity: 0 }));
  await page.route(api + '/supplier-allocations', async (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    const { quantity, supplierProductId, idempotencyKey } = route.request().postDataJSON();
    const offer = offers.find(({ mappingId }) => mappingId === supplierProductId)!;
    const row = { _id: idempotencyKey, supplierProductId, supplierId: { supplierName: offer.supplierName },
      quantity, unitSupplierPriceSnapshot: offer.currentSupplierPrice };
    rows.push(row);
    allocated += quantity;
    await route.fulfill({ json: { success: true, data: row } });
  });
  await page.route(api + '/supplier-allocations/order/' + orderId, (route) => route.fulfill({ json: { success: true, data: {
    orderId, orderNumber: order.orderNumber, customer: order.userId, createdAt: date, canProcure: true,
    items: [{ ...allocationItem, allocations: rows, suppliers: offers, allocatedQuantity: allocated, remainingQuantity: 5 - allocated }],
    status: 'PARTIALLY_ALLOCATED', receiving: { totalRequired: 5, totalReceived: 0, fullyReceived: false },
    requests: allocated === 5 ? [{
      _id: requestId, supplierOrderNumber: 'TEST-SO-1', status: 'COLLECTED', supplierId: { supplierName: 'Supplier A' },
      items: [{ _id: 'supplier-line', productId: 'flour', productNameSnapshot: 'Test Flour', quantity: 2 }],
    }] : [],
  } } }));
  await page.goto('/admin/supplier-allocation?orderId=' + orderId);
  await expect(page.getByRole('button', { name: 'Send via WhatsApp' })).toBeDisabled();
  for (const [name, value] of [['Supplier A', '2'], ['Supplier B', '2'], ['Supplier C', '1']]) {
    const supplier = page.locator('form').filter({ has: page.getByLabel(`Quantity for ${name}`) });
    await supplier.getByLabel(`Quantity for ${name}`).fill(value);
    await supplier.getByRole('button', { name: 'Allocate' }).click();
    await expect(supplier.getByLabel(`Quantity for ${name}`)).toHaveValue('');
  }
  await expect(page.getByRole('button', { name: 'Send via WhatsApp' })).toBeEnabled();
  expect(rows.map(({ quantity }) => quantity)).toEqual([2, 2, 1]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await page.getByRole('button', { name: 'Supplier Deliveries & Receiving' }).click();
  await expect(page.getByRole('heading', { name: /Warehouse receiving/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Record receipt for Supplier A' })).toBeEnabled();
});

test('order cards and the filter drawer share the server-paginated list', async ({ page }) => {
  await fixture(page);
  await page.goto(root + 'orders');
  const summary = page.getByRole('region', { name: 'Order totals' });
  await expect(summary.getByRole('button')).toHaveCount(4);
  const table = page.getByRole('table', { name: 'Vendor orders' });
  await expect(table.getByRole('columnheader')).toHaveText(['Order ID', 'Vendor Name', 'No. of Products', 'Amount', 'Payment', 'Delivery Status', 'Order Status', 'Procurement', 'Actions']);
  await summary.getByRole('button', { name: /In Delivery/ }).click();
  await expect(page.getByText('No orders match your filters.')).toBeVisible();
  await expect(summary.getByRole('button', { name: /In Delivery/ })).toHaveAttribute('aria-pressed', 'true');
  await summary.getByRole('button', { name: /Total Orders/ }).click();
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  const drawer = page.getByRole('dialog', { name: 'Filter Orders' });
  await drawer.getByLabel('Order status').selectOption('CONFIRMED');
  await drawer.getByLabel('Vendor', { exact: true }).fill('Test Shop');
  await drawer.getByLabel('Minimum amount').fill('500');
  const sent = page.waitForRequest((request) => {
    const url = new URL(request.url());
    return url.pathname.endsWith('/orders') && url.searchParams.get('vendor') === 'Test Shop';
  });
  await drawer.getByRole('button', { name: 'Apply Filters' }).click();
  const params = new URL((await sent).url()).searchParams;
  expect(params.get('status')).toBe('CONFIRMED');
  expect(params.get('minAmount')).toBe('500');
  expect(params.get('limit')).toBe('10');
  await expect(page.getByText('Vendor · Test Shop')).toBeVisible();
});

test('direct delivery assignment bookmarks retain the warehouse gate', async ({ page }) => {
  await fixture(page);
  await page.goto(root + 'delivery-assignment?orderId=' + orderId);
  await expect(page.getByText('Warehouse receiving incomplete')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Go to Supplier Allocation' })).toHaveAttribute('href', root + 'supplier-allocation?orderId=' + orderId);
  await expect(page.getByRole('button', { name: 'Assign Delivery Partner' })).toHaveCount(0);
});

test('protected return preview and explicit rejection confirmation', async ({ page }) => {
  const writes = await fixture(page);
  await page.goto(root + 'returns');
  await page.getByRole('button', { name: /Review .*439013/ }).click();
  await page.getByRole('button', { name: 'View image 1' }).click();
  await expect(page.getByRole('img', { name: 'Synthetic return photo' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Reject return' }).click();
  const dialog = page.getByRole('dialog', { name: 'Reject return' });
  await dialog.getByLabel('Customer-facing reason').fill('The submitted condition is outside the return request.');
  await dialog.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('Return updated.', { exact: true })).toBeVisible();
  expect(writes).toEqual([{ note: 'The submitted condition is outside the return request.' }]);
});

test('supplier procurement and customer payments use separate records and URLs', async ({ page }) => {
  await fixture(page);
  await page.goto(root + 'payments');
  await expect(page.getByRole('table', { name: 'Customer payment transactions' })).toContainText('TEST-PAID-1');
  await page.getByRole('button', { name: 'Supplier Payments' }).click();
  await expect(page).toHaveURL(/tab=supplier/);
  const table = page.getByRole('table', { name: 'Supplier procurement transactions' });
  await expect(table).toContainText('TEST-SO-1');
  await expect(table).toContainText('Partially received');
  await expect(table).toContainText('Awaiting verification');
  await table.getByRole('button', { name: 'View details' }).click();
  await expect(page.getByRole('dialog')).toContainText('2 of 5 received');
});
