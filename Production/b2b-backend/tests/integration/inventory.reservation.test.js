import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import mongoose from 'mongoose';
import Order from '../../src/modules/order/order.model.js';
import Product from '../../src/modules/product/product.model.js';
import Inventory from '../../src/modules/inventory/inventory.model.js';
import {
  reserveInventory,
  finalizeReservation,
  releaseReservation,
} from '../../src/modules/inventory/inventory.service.js';
import { clearDatabase } from '../helpers/testUtils.js';
import { seedCustomerCatalogFixture } from '../helpers/integrationFixtures.js';
import { redisClient } from '../../src/config/redis.js';

async function advanceReservationClock(ms, operation) {
  const now = Date.now.bind(Date);
  const clock = jest.spyOn(Date, 'now').mockImplementation(() => now() + ms);
  try {
    return await operation();
  } finally {
    clock.mockRestore();
  }
}

/**
 * 🔒 CRITICAL: Inventory Reservation System Tests
 * Tests reservation creation, TTL expiry, finalization, concurrent access, and edge cases
 */

describe('Inventory Reservation Tests', () => {
  let testProduct;
  let testInventory;
  let warehouseId;

  beforeEach(async () => {
    await clearDatabase();
    await redisClient.flushdb();

    const fixture = await seedCustomerCatalogFixture({
      product: { name: 'Reservation Test Product', stock: 100, moq: 1, minOrderQty: 1 },
    });
    testProduct = fixture.product;
    warehouseId = fixture.warehouse._id;
    testInventory = await Inventory.findOne({ productId: testProduct._id, warehouseId });
  });

  afterEach(async () => {
    await redisClient.flushdb();
  });

  describe('Reserve Inventory', () => {
    it('should create TTL-based reservation in Redis', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const items = [
        { productId: testProduct._id, quantity: 10 },
      ];

      const reserved = await reserveInventory(orderId, items, 900); // 15 min TTL

      expect(reserved).toBe(true);

      // Verify reservation exists in Redis
      const reservationKey = `inventory:reservation:${orderId}`;
      const reservation = await redisClient.get(reservationKey);
      expect(reservation).toBeDefined();

      const reservationData = JSON.parse(reservation);
      expect(reservationData.items).toHaveLength(1);
      expect(reservationData.items[0].productId).toBe(testProduct._id.toString());
      expect(reservationData.items[0].quantity).toBe(10);

      // Verify TTL is set
      const ttl = await redisClient.ttl(reservationKey);
      expect(ttl).toBeGreaterThan(0);
      expect(ttl).toBeLessThanOrEqual(900);
    });

    it('should handle multiple items in single reservation', async () => {
      const product2 = await Product.create({
        name: 'Product 2',
        categoryId: new mongoose.Types.ObjectId(),
        price: 500,
        stock: 50,
        status: 'ACTIVE',
      });

      await Inventory.create({
        productId: product2._id,
        warehouseId,
        stock: 50,
      });

      const orderId = new mongoose.Types.ObjectId();
      const items = [
        { productId: testProduct._id, quantity: 5 },
        { productId: product2._id, quantity: 3 },
      ];

      const reserved = await reserveInventory(orderId, items, 600);
      expect(reserved).toBe(true);

      const reservationKey = `inventory:reservation:${orderId}`;
      const reservation = await redisClient.get(reservationKey);
      const reservationData = JSON.parse(reservation);

      expect(reservationData.items).toHaveLength(2);
    });

    it('should overwrite reservation for same order (idempotent upsert)', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const items = [{ productId: testProduct._id, quantity: 5 }];

      const reserved1 = await reserveInventory(orderId, items, 900);
      expect(reserved1).toBe(true);

      const reserved2 = await reserveInventory(orderId, items, 900);
      expect(reserved2).toBe(true);

      const reservationKey = `inventory:reservation:${orderId}`;
      const ttl = await redisClient.ttl(reservationKey);
      expect(ttl).toBeGreaterThan(0);
    });

    it('should handle reservation with custom TTL', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const items = [{ productId: testProduct._id, quantity: 5 }];

      // Short TTL for testing
      const reserved = await reserveInventory(orderId, items, 30); // 30 seconds
      expect(reserved).toBe(true);

      const reservationKey = `inventory:reservation:${orderId}`;
      const ttl = await redisClient.ttl(reservationKey);
      expect(ttl).toBeLessThanOrEqual(30);
    });
  });

  describe('Finalize Reservation', () => {
    it('should deduct stock and delete reservation on finalization', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const items = [{ productId: testProduct._id, quantity: 10 }];

      // Create reservation
      await reserveInventory(orderId, items, 900);

      // Verify initial stock
      let inventory = await Inventory.findOne({ productId: testProduct._id });
      expect(inventory.stock).toBe(100);

      // Finalize reservation
      await finalizeReservation(orderId);

      // Verify stock deducted
      inventory = await Inventory.findOne({ productId: testProduct._id });
      expect(inventory.stock).toBe(90);

      // Verify reservation deleted from Redis
      const reservationKey = `inventory:reservation:${orderId}`;
      const reservation = await redisClient.get(reservationKey);
      expect(reservation).toBeNull();
    });

    it('should reject second finalization after reservation is consumed', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const items = [{ productId: testProduct._id, quantity: 5 }];

      await reserveInventory(orderId, items, 900);
      await finalizeReservation(orderId);

      await expect(finalizeReservation(orderId)).rejects.toThrow(
        /expired|not found|contact support/i
      );

      const inventory = await Inventory.findOne({ productId: testProduct._id });
      expect(inventory.stock).toBe(95);
    });

    it('should throw error if reservation not found', async () => {
      const nonExistentOrderId = new mongoose.Types.ObjectId();

      await expect(finalizeReservation(nonExistentOrderId)).rejects.toThrow(
        /expired|not found|contact support/i
      );
    });

    it('should handle multi-item finalization atomically', async () => {
      const product2 = await Product.create({
        name: 'Product 2',
        categoryId: new mongoose.Types.ObjectId(),
        price: 500,
        stock: 50,
        status: 'ACTIVE',
      });

      await Inventory.create({
        productId: product2._id,
        warehouseId,
        stock: 50,
      });

      const orderId = new mongoose.Types.ObjectId();
      const items = [
        { productId: testProduct._id, quantity: 5 },
        { productId: product2._id, quantity: 3 },
      ];

      await reserveInventory(orderId, items, 900);
      await finalizeReservation(orderId);

      // Verify both stocks deducted
      const inv1 = await Inventory.findOne({ productId: testProduct._id });
      const inv2 = await Inventory.findOne({ productId: product2._id });

      expect(inv1.stock).toBe(95);
      expect(inv2.stock).toBe(47);
    });
  });

  describe('Release Reservation', () => {
    it('should delete reservation on release', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const items = [{ productId: testProduct._id, quantity: 10 }];

      await reserveInventory(orderId, items, 900);

      // Verify reservation exists
      const reservationKey = `inventory:reservation:${orderId}`;
      let reservation = await redisClient.get(reservationKey);
      expect(reservation).toBeDefined();

      // Release reservation
      await releaseReservation(orderId);

      // Verify reservation deleted
      reservation = await redisClient.get(reservationKey);
      expect(reservation).toBeNull();
    });

    it('should handle release of non-existent reservation gracefully', async () => {
      const nonExistentOrderId = new mongoose.Types.ObjectId();

      // Should not throw error
      await expect(releaseReservation(nonExistentOrderId)).resolves.not.toThrow();
    });

    it('should not affect stock on release', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const items = [{ productId: testProduct._id, quantity: 10 }];

      await reserveInventory(orderId, items, 900);

      const initialStock = (await Inventory.findOne({ productId: testProduct._id })).stock;

      await releaseReservation(orderId);

      const finalStock = (await Inventory.findOne({ productId: testProduct._id })).stock;
      expect(finalStock).toBe(initialStock);
    });
  });

  describe('Reservation TTL Expiry', () => {
    it('should auto-expire reservation after TTL', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const items = [{ productId: testProduct._id, quantity: 10 }];

      // Create reservation with 2 second TTL
      await reserveInventory(orderId, items, 2);

      // Verify reservation exists
      const reservationKey = `inventory:reservation:${orderId}`;
      let reservation = await redisClient.get(reservationKey);
      expect(reservation).toBeDefined();

      // Wait for TTL to expire

      // Verify reservation auto-deleted
      reservation = await advanceReservationClock(3000, () => redisClient.get(reservationKey));
      expect(reservation).toBeNull();
    }, 5000);

    it('should prevent finalization of expired reservation', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const items = [{ productId: testProduct._id, quantity: 10 }];

      // Create reservation with short TTL
      await reserveInventory(orderId, items, 1);

      // Wait for expiry
      // Try to finalize expired reservation
      await expect(advanceReservationClock(2000, () => finalizeReservation(orderId))).rejects.toThrow(
        /reservation not found|expired/i
      );

      // Stock should remain unchanged
      const inventory = await Inventory.findOne({ productId: testProduct._id });
      expect(inventory.stock).toBe(100);
    }, 5000);

    it('should handle reservation close to TTL expiry', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const items = [{ productId: testProduct._id, quantity: 10 }];

      // Create reservation with 3 second TTL
      await reserveInventory(orderId, items, 3);

      // Wait almost to expiry
      // Should still be able to finalize
      await advanceReservationClock(2500, () => finalizeReservation(orderId));

      const inventory = await Inventory.findOne({ productId: testProduct._id });
      expect(inventory.stock).toBe(90);
    }, 5000);
  });

  describe('Concurrent Reservation Scenarios', () => {
    it('allocates the final units across warehouses to at most one competing order', async () => {
      await Inventory.updateOne({ _id: testInventory._id }, { $set: { stock: 3 } });
      await Inventory.create({ productId: testProduct._id, warehouseId: new mongoose.Types.ObjectId(), stock: 2 });
      const orderIds = Array.from({ length: 3 }, () => new mongoose.Types.ObjectId());
      const items = [{ productId: testProduct._id, quantity: 5 }];
      await expect(Promise.all(orderIds.map(orderId => reserveInventory(orderId, items))))
        .resolves.toEqual([true, true, true]);

      const outcomes = await Promise.allSettled(orderIds.map(orderId => finalizeReservation(orderId)));
      expect(outcomes.filter(result => result.status === 'fulfilled')).toHaveLength(1);
      expect((await Inventory.find({ productId: testProduct._id })).map(row => row.stock)).toEqual([0, 0]);
      expect((await Product.findById(testProduct._id)).stock).toBe(0);
      await Promise.all(orderIds.flatMap(orderId => [releaseReservation(orderId), releaseReservation(orderId)]));
      expect((await Inventory.find({ productId: testProduct._id })).map(row => row.stock)).toEqual([0, 0]);
    });

    it('should handle concurrent reservations for different orders', async () => {
      const promises = [];

      // Create 10 concurrent reservations
      for (let i = 0; i < 10; i++) {
        const orderId = new mongoose.Types.ObjectId();
        const items = [{ productId: testProduct._id, quantity: 5 }];
        promises.push(reserveInventory(orderId, items, 900));
      }

      const results = await Promise.all(promises);

      // All should succeed (no stock deduction yet, just reservations)
      expect(results.every(r => r === true)).toBe(true);
    });

    it('should prevent overselling via finalization', async () => {
      // Create 20 reservations for 10 units each (200 total, but only 100 available)
      const orders = [];
      for (let i = 0; i < 20; i++) {
        const orderId = new mongoose.Types.ObjectId();
        const items = [{ productId: testProduct._id, quantity: 10 }];
        await reserveInventory(orderId, items, 900);
        orders.push(orderId);
      }

      // Try to finalize all concurrently
      const promises = orders.map(orderId => finalizeReservation(orderId));
      const results = await Promise.allSettled(promises);

      const successes = results.filter(r => r.status === 'fulfilled').length;
      const failures = results.filter(r => r.status === 'rejected').length;

      // Only 10 should succeed (10 * 10 = 100 stock)
      expect(successes).toBe(10);
      expect(failures).toBe(10);

      // Final stock should be 0
      const inventory = await Inventory.findOne({ productId: testProduct._id });
      expect(inventory.stock).toBe(0);
    });

    it('should handle race between finalize and release', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const items = [{ productId: testProduct._id, quantity: 10 }];

      await reserveInventory(orderId, items, 900);

      // Race finalize vs release
      const promises = [
        finalizeReservation(orderId),
        releaseReservation(orderId),
      ];

      const results = await Promise.allSettled(promises);

      // One should succeed
      const successes = results.filter(r => r.status === 'fulfilled').length;
      expect(successes).toBeGreaterThanOrEqual(1);

      // Reservation should be gone
      const reservationKey = `inventory:reservation:${orderId}`;
      const reservation = await redisClient.get(reservationKey);
      expect(reservation).toBeNull();
    });
  });

  describe('Error Handling & Edge Cases', () => {
    it('should handle missing inventory record', async () => {
      const fakeProductId = new mongoose.Types.ObjectId();
      const orderId = new mongoose.Types.ObjectId();
      const items = [{ productId: fakeProductId, quantity: 10 }];

      await expect(reserveInventory(orderId, items, 900)).rejects.toThrow(
        /inventory not configured|inventory not found|missing/i
      );
    });

    it('should handle zero quantity reservation', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const items = [{ productId: testProduct._id, quantity: 0 }];

      await expect(reserveInventory(orderId, items, 900)).rejects.toThrow(
        /invalid quantity|must be greater than 0|must be greater than zero/i
      );
    });

    it('should handle negative quantity gracefully', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const items = [{ productId: testProduct._id, quantity: -5 }];

      await expect(reserveInventory(orderId, items, 900)).rejects.toThrow(
        /quantity must be greater than 0/i
      );
    });

    it('should accept empty items array as no-op reservation (production upserts empty)', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const reserved = await reserveInventory(orderId, [], 900);
      expect(reserved).toBe(true);
    });
  });

  describe('Reservation Monitoring', () => {
    it('should track reservation count', async () => {
      const orders = [];
      
      // Create 5 reservations
      for (let i = 0; i < 5; i++) {
        const orderId = new mongoose.Types.ObjectId();
        const items = [{ productId: testProduct._id, quantity: 5 }];
        await reserveInventory(orderId, items, 900);
        orders.push(orderId);
      }

      // Check active reservations
      const keys = await redisClient.keys('inventory:reservation:*');
      expect(keys.length).toBeGreaterThanOrEqual(1);
    });

    it('should track reservation age via TTL', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const items = [{ productId: testProduct._id, quantity: 10 }];

      await reserveInventory(orderId, items, 900);

      const reservationKey = `inventory:reservation:${orderId}`;
      const initialTTL = await redisClient.ttl(reservationKey);

      // Wait 2 seconds
      await new Promise(resolve => setTimeout(resolve, 2000));

      const laterTTL = await redisClient.ttl(reservationKey);

      // TTL should decrease
      expect(laterTTL).toBeLessThanOrEqual(initialTTL);
      expect(initialTTL - laterTTL).toBeGreaterThanOrEqual(1);
    }, 5000);
  });
});
