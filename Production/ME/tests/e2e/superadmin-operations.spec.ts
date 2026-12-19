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

async function fixture(page: Page) {
  await seedAuthenticatedSession(page, 'super-admin');
  await mockNotifications(page);
  let received = 2;
  let returnStatus = 'REQUESTED';
  const writes: unknown[] = [];
  const receiving = () => ({
    managed: true, fullyReceived: received === 5, eligible: received === 5,
    totalRequired: 5, totalReceived: received, lines: [{ productId: 'flour', required: 5, received }],
  });
  const request = () => ({
    _id: requestId, supplierOrderNumber: 'TEST-SO-1', supplierId: { supplierName: 'Test Supplier' },
    status: received === 5 ? 'RECEIVED_AT_WAREHOUSE' : 'COLLECTED', totalSupplierCost: 400,
    items: [{ _id: 'supplier-line', productNameSnapshot: 'Test Flour', quantity: 5, receivedQuantity: received, unitSupplierPrice: 80, subtotal: 400 }],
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
      const filtered = url.searchParams.get('deliveryFilter') === 'active' || ['COMPLETED', 'CANCELLED'].includes(url.searchParams.get('status') || '');
      return send({ orders: filtered ? [] : [{ ...order, receiving: receiving() }], pagination: { ...pagination, total: filtered ? 0 : 1 } });
    }
    if (endpoint === 'orders/' + orderId) return send({ ...order, receiving: receiving() });
    if (['logistics/delivery-queue', 'logistics/history', 'admin/users'].includes(endpoint)) return send([]);
    if (endpoint === 'supplier-allocations') return send({ orders: [{
      orderId, orderNumber: order.orderNumber, companyName: 'Test Shop', createdAt: date, status: 'REQUESTS_SENT',
      productCount: 1, receiving: receiving(), bucket: received === 5 ? 'fullyReceived' : 'partiallyReceived',
    }], pages: 1, summary: { pendingAllocation: 0, ordersAwaitingProducts: Number(received < 5), readyForDelivery: Number(received === 5), awaitingProducts: 0, partiallyReceived: Number(received < 5), fullyReceived: Number(received === 5) } });
    if (endpoint === 'supplier-allocations/order/' + orderId) return send({
      orderId, orderNumber: order.orderNumber, customer: order.userId, createdAt: date,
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
      else await expect(page.getByRole('button', { name: 'Manage allocation for TEST-101' })).toBeVisible();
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
  await expect(orderDialog.getByText('2 of 5 received', { exact: true })).toBeVisible();
  await expect(orderDialog.getByRole('link', { name: 'Assign delivery' })).toHaveCount(0);
  await orderDialog.getByRole('link', { name: 'Go to Supplier Allocation' }).click();
  const allocationDialog = page.getByRole('dialog');
  await expect(allocationDialog.getByText('2 of 5 units received', { exact: true })).toBeVisible();
  await allocationDialog.getByText(/TEST-SO-1 · Test Supplier · Collected/).click();
  await allocationDialog.getByRole('button', { name: 'Record receipt', exact: true }).click();
  const receipt = page.getByRole('dialog', { name: 'Record warehouse receipt' });
  await receipt.getByRole('spinbutton').fill('3');
  await receipt.getByRole('button', { name: 'Record warehouse receipt' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'fully received' })).toBeVisible();
  expect(writes).toEqual([{ operationId: expect.any(String), items: [{ itemId: 'supplier-line', quantity: 3 }] }]);
  await page.goto(root + 'orders');
  await page.getByRole('button', { name: 'Manage TEST-101' }).click();
  await expect(page.getByRole('dialog').getByRole('link', { name: 'Assign delivery' })).toHaveAttribute('href', root + 'delivery-assignment?orderId=' + orderId);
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
  await expect(table).toContainText('Unavailable');
  await table.getByRole('button', { name: 'View details' }).click();
  await expect(page.getByRole('dialog')).toContainText('2 of 5 received');
});
