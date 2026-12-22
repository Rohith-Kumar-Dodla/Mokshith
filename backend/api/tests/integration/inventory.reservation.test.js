import mongoose from 'mongoose';
import Order from '../../src/modules/order/order.model.js';
import Inventory from '../../src/modules/inventory/inventory.model.js';
import {
  assertActiveInventoryReservation,
  finalizeReservation,
  getAvailableStockByProduct,
  releaseReservation,
  reserveInventory,
  updateStock,
} from '../../src/modules/inventory/inventory.service.js';
import { updateStock as updateProductStock } from '../../src/modules/product/product.service.js';
import { clearDatabase } from '../helpers/testUtils.js';
import { seedCustomerCatalogFixture } from '../helpers/integrationFixtures.js';

const id = () => new mongoose.Types.ObjectId();
const ledger = orderId => Order.findById(orderId).select('+inventoryReservation').lean();

describe('Exclusive warehouse inventory holds', () => {
  let productId;
  let warehouseId;
  let inventoryId;
  const line = (quantity, product = productId) => ({ productId: product, quantity });
  const stock = () => Inventory.findById(inventoryId).select('+checkoutHolds').lean();
  const available = async () => (await getAvailableStockByProduct([productId])).get(String(productId));
  const createOrder = lines => Order.create({
    userId: id(),
    items: lines.map(item => ({ ...item, name: 'Fixture', price: 10 })),
    totalAmount: 100, paymentMethod: 'ONLINE', paymentStatus: 'PENDING', status: 'PENDING_PAYMENT',
    address: { name: 'Fixture', phone: '9999999999', addressLine: 'Fixture Road', city: 'City', state: 'State', pincode: '500001' },
  });

  beforeEach(async () => {
    await clearDatabase();
    const fixture = await seedCustomerCatalogFixture({ stock: 10, product: { stock: 10, moq: 1, minOrderQty: 1 } });
    productId = fixture.product._id;
    warehouseId = fixture.warehouse._id;
    inventoryId = (await Inventory.findOne({ productId, warehouseId }))._id;
  });

  it.each([[5, 5, 1, 5], [10, 4, 2, 8]])(
    'holds enough stock for only the eligible orders when three buyers compete for %i units',
    async (startingStock, quantity, winners, heldTotal) => {
      await Inventory.updateOne({ _id: inventoryId }, { stock: startingStock });
      const lines = [line(quantity)];
      const orders = await Promise.all(Array.from({ length: 3 }, () => createOrder(lines)));
      const results = await Promise.allSettled(orders.map(order => reserveInventory(order.id, lines)));
      expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(winners);
      for (const result of results.filter(result => result.status === 'rejected')) {
        expect(result.reason).toMatchObject({ code: 'INSUFFICIENT_AVAILABLE_STOCK' });
      }
      const row = await stock();
      expect(row.stock).toBe(startingStock);
      expect(row.checkoutHolds.reduce((total, hold) => total + hold.quantity, 0)).toBe(heldTotal);
      expect(await available()).toBe(startingStock - heldTotal);
    },
  );

  it('rolls back the available product when another product cannot be allocated', async () => {
    const unavailableProduct = new mongoose.Types.ObjectId('ffffffffffffffffffffffff');
    await Inventory.create({ productId: unavailableProduct, warehouseId, stock: 0 });
    const lines = [line(4), line(1, unavailableProduct)];
    const order = await createOrder(lines);
    await expect(reserveInventory(order.id, lines)).rejects.toMatchObject({ code: 'INSUFFICIENT_AVAILABLE_STOCK' });
    expect((await stock()).checkoutHolds ?? []).toHaveLength(0);
    expect((await ledger(order.id)).inventoryReservation).toBeUndefined();
    expect(await available()).toBe(10);
  });

  it('expires without a background worker, rejects stale finalization, and returns stock once', async () => {
    const lines = [line(10)];
    const original = await createOrder(lines);
    await reserveInventory(original.id, lines);
    const past = new Date(Date.now() - 1000);
    await Order.updateOne({ _id: original.id }, { 'inventoryReservation.expiresAt': past });
    await Inventory.updateOne({ _id: inventoryId }, { 'checkoutHolds.$[].expiresAt': past });
    expect(await available()).toBe(10);
    await expect(finalizeReservation(original.id)).rejects.toMatchObject({ code: 'RESERVATION_UNAVAILABLE' });
    await expect(reserveInventory(original.id, lines)).rejects.toMatchObject({ code: 'RESERVATION_UNAVAILABLE' });
    const replacement = await createOrder(lines);
    await reserveInventory(replacement.id, lines);
    await releaseReservation(original.id);
    await releaseReservation(original.id);
    expect((await ledger(original.id)).inventoryReservation.state).toBe('EXPIRED');
    expect((await stock()).checkoutHolds).toHaveLength(1);
    expect(await available()).toBe(0);
  });

  it('deduplicates reservation, finalization and release calls across warehouse rows', async () => {
    await Inventory.create({ productId, warehouseId: id(), stock: 5, reservedStock: 1 });
    const lines = [line(5), line(9)];
    const order = await createOrder(lines);
    await Promise.all([reserveInventory(order.id, lines), reserveInventory(order.id, [line(14)])]);
    await expect(assertActiveInventoryReservation(order.id)).resolves.toBeUndefined();
    const held = (await ledger(order.id)).inventoryReservation;
    expect(held.allocations).toHaveLength(2);
    expect(held.allocations.reduce((total, row) => total + row.quantity, 0)).toBe(14);
    expect(await available()).toBe(0);
    await Promise.all([finalizeReservation(order.id), finalizeReservation(order.id)]);
    await releaseReservation(order.id);
    expect((await ledger(order.id)).inventoryReservation.state).toBe('CONSUMED');
    const rows = await Inventory.find({ productId });
    expect(rows.reduce((total, row) => total + row.stock, 0)).toBe(1);
  });

  it('keeps stock consistent when release races with finalization', async () => {
    const lines = [line(6)];
    const order = await createOrder(lines);
    await reserveInventory(order.id, lines);
    await Promise.allSettled([finalizeReservation(order.id), releaseReservation(order.id)]);
    const { state } = (await ledger(order.id)).inventoryReservation;
    expect(['CONSUMED', 'RELEASED']).toContain(state);
    expect(await available()).toBe(state === 'CONSUMED' ? 4 : 10);
    expect((await stock()).checkoutHolds).toHaveLength(0);
  });

  it('blocks stock adjustments below existing holds and preserves the product projection', async () => {
    const lines = [line(7)];
    const order = await createOrder(lines);
    await reserveInventory(order.id, lines);
    await expect(updateStock({ productId, warehouseId, stock: 4, type: 'SUBTRACT' })).rejects.toMatchObject({ code: 'INVENTORY_STOCK_HELD' });
    await expect(updateProductStock(productId, 6)).rejects.toMatchObject({ code: 'INVENTORY_STOCK_HELD' });
    expect((await mongoose.model('Product').findById(productId)).stock).toBe(10);
    expect((await stock()).stock).toBe(10);
    await releaseReservation(order.id);
    await releaseReservation(order.id);
    expect(await available()).toBe(10);
  });

  it('rejects invalid reservations or products without configured inventory', async () => {
    const order = await createOrder([line(1)]);
    for (const lines of [[], [line(0)], [line(-1)], [line(0.5)], [line(1, 'invalid')]]) {
      await expect(reserveInventory(order.id, lines)).rejects.toMatchObject({ statusCode: 400 });
    }
    await expect(reserveInventory(order.id, [line(1, id())])).rejects.toMatchObject({ statusCode: 404 });
    expect(await available()).toBe(10);
  });
});
