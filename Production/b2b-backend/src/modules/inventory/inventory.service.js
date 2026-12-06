import { randomUUID } from 'node:crypto';
import { getTransactionSupport } from '../../config/db.js';
import mongoose from 'mongoose';
import * as repo from './inventory.repository.js';
import AppError from '../../errors/AppError.js';
import Warehouse from '../warehouse/warehouse.model.js';
import Product from '../product/product.model.js';
import { logger } from '../../config/logger.js';

const DEFAULT_REORDER_LEVEL = 10;

const syncInventoryTotalToProduct = async (productId, { session } = {}) => {
  for (let attempt = 0; attempt < (session ? 1 : 5); attempt++) {
    const product = await Product.findById(productId).select('__v').session(session || null).lean();
    const rows = await mongoose.model('Inventory').find({ productId }).select('stock').session(session || null).lean();
    const stock = rows.reduce((sum, row) => sum + Number(row.stock || 0), 0);
    if (!product) return stock;
    const updated = await Product.updateOne(
      { _id: productId, __v: product.__v ?? null },
      { $set: { stock }, $inc: { __v: 1 } },
      { session },
    );
    if (updated.matchedCount) return stock;
  }
  throw new AppError('Inventory totals changed during synchronization', 409, 'INVENTORY_PROJECTION_CONFLICT');
};

export async function getOrCreateDefaultWarehouse() {
  let warehouse = await Warehouse.findOne({ isActive: true, isDeliveryOrigin: true }).sort({ createdAt: 1 });
  if (!warehouse) warehouse = await Warehouse.findOne({ isActive: true }).sort({ createdAt: 1 });

  if (!warehouse) {
    warehouse = await Warehouse.create({
      name: 'Main Warehouse',
      location: {
        address: 'Default Distribution Center',
        city: 'Hyderabad',
        state: 'Telangana',
        country: 'India',
        pincode: '500001',
      },
      capacity: 10000,
      isActive: true,
    });
    logger.info('Created default warehouse for inventory provisioning', {
      warehouseId: warehouse._id,
    });
  }

  return warehouse;
}

/**
 * Ensure an inventory record exists for a product in the default warehouse.
 * Called automatically when products are created or stock is updated.
 */
export async function ensureProductInventory(product) {
  const productId = product?._id || product?.id;
  if (!productId) {
    return null;
  }

  const warehouse = await getOrCreateDefaultWarehouse();
  const stock = Number(product.stock ?? 0);

  let inventory = await repo.findInventory(productId, warehouse._id);
  if (inventory) {
    return inventory;
  }

  inventory = await repo.createInventory({
    productId,
    warehouseId: warehouse._id,
    stock,
    reservedStock: 0,
    reorderLevel: DEFAULT_REORDER_LEVEL,
  });

  logger.info('Provisioned inventory for product', {
    productId,
    warehouseId: warehouse._id,
    stock,
  });

  return inventory;
}

/**
 * Sync product.stock to the default warehouse inventory record.
 */
export async function syncProductStockToInventory(product) {
  const productId = product?._id || product?.id;
  if (!productId) {
    return null;
  }

  const warehouse = await getOrCreateDefaultWarehouse();
  const stock = Number(product.stock ?? 0);

  let inventory = await repo.findInventory(productId, warehouse._id);
  if (!inventory) {
    return ensureProductInventory(product);
  }

  if (inventory.stock !== stock) {
    inventory.stock = stock;
    await inventory.save();
    logger.info('Synced product stock to inventory', { productId, stock });
  }

  return inventory;
}

/**
 * Backfill inventory records for products created before auto-provisioning existed.
 */
export async function backfillMissingProductInventory() {
  const warehouse = await getOrCreateDefaultWarehouse();
  const products = await Product.find({}).select('_id name stock').lean();

  let created = 0;
  for (const product of products) {
    const existing = await repo.findInventory(product._id, warehouse._id);
    if (!existing) {
      await repo.createInventory({
        productId: product._id,
        warehouseId: warehouse._id,
        stock: Number(product.stock ?? 0),
        reservedStock: 0,
        reorderLevel: DEFAULT_REORDER_LEVEL,
      });
      created += 1;
    }
  }

  if (created > 0) {
    logger.info(`Backfilled inventory for ${created} product(s)`, {
      totalProducts: products.length,
    });
  }

  return { created, totalProducts: products.length };
}

// ➕ Add Stock
export const addStock = async ({ productId, warehouseId, stock }) => {
  if (stock <= 0) {
    throw new AppError('Stock must be greater than 0', 400);
  }

  const product = await Product.findById(productId).select('_id');
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const warehouse = await Warehouse.findById(warehouseId).select('_id');
  if (!warehouse) {
    throw new AppError('Warehouse not found', 404);
  }

  let inventory = await repo.findInventory(productId, warehouseId);

  if (!inventory) {
    const created = await repo.createInventory({
      productId,
      warehouseId,
      stock,
      reservedStock: 0,
      reorderLevel: DEFAULT_REORDER_LEVEL,
    });
    await syncInventoryTotalToProduct(productId);
    return created;
  }

  inventory.stock += stock;
  const updated = await inventory.save();
  await syncInventoryTotalToProduct(productId);
  return updated;
};

export const getLowStockItems = async () => {
  const rows = await repo.findLowStock();
  return rows.filter((row) => row.productId && row.productId.isActive !== false);
};

export const getInventoryStats = async () => {
  return repo.getStats();
};

// 📦 Get Inventory (bounded, newest-first — see repository.findAll)
export const getInventory = async (options = {}) => {
  const rows = await repo.findAll(options);
  return rows.filter((row) => row.productId && row.productId.isActive !== false);
};

// 🔄 Update Stock
export const updateStock = async ({ productId, warehouseId, stock, type = 'SET' }) => {
  if (!mongoose.Types.ObjectId.isValid(productId) || !mongoose.Types.ObjectId.isValid(warehouseId)) {
    throw new AppError('Invalid product or warehouse ID', 400);
  }
  if (stock < 0) throw new AppError('Stock cannot be negative', 400);
  let inventory = await repo.findInventory(productId, warehouseId);

  if (!inventory) {
    if (type === 'SET') {
      const created = await repo.createInventory({
        productId,
        warehouseId,
        stock,
        reservedStock: 0,
        reorderLevel: DEFAULT_REORDER_LEVEL,
      });
      await syncInventoryTotalToProduct(productId);
      return created;
    }
    throw new AppError('Inventory record not found', 404);
  }

  const filter = { _id: inventory._id, version: inventory.version };
  const update = type === 'ADD'
    ? { $inc: { stock, version: 1 } }
    : type === 'SUBTRACT'
      ? { $inc: { stock: -stock, version: 1 } }
      : { $set: { stock }, $inc: { version: 1 } };
  if (type === 'SUBTRACT') filter.stock = { $gte: stock };
  if (type === 'SET') filter.stock = { $gte: inventory.reservedStock || 0 };
  const updated = await repo.updateOneAtomic(filter, update);
  if (!updated) {
    if (type === 'SUBTRACT') {
      const latest = await repo.findInventory(productId, warehouseId);
      if (!latest || latest.stock < stock) throw new AppError('Insufficient stock', 400);
    }
    throw new AppError('Inventory changed concurrently; please retry', 409);
  }
  await syncInventoryTotalToProduct(productId);
  return updated;
};

// ✅ Check Stock Availability
export const checkStock = async (productId, quantity) => {
  if (quantity <= 0) {
    throw new AppError('Quantity must be greater than 0', 400);
  }

  const items = await repo.findByProduct(productId);

  // 🔒 PHASE 3 FIX: Remove dangerous auto-seeding that silently creates phantom inventory
  // In production, missing inventory records are DATA INTEGRITY ERRORS, not opportunities to fake data
  if (items.length === 0) {
    logger.error('🚨 INVENTORY MISSING: No inventory records found for product', { 
      productId,
      requestedQuantity: quantity,
      severity: 'CRITICAL',
      action: 'ORDER_REJECTED'
    });
    throw new AppError(`Product inventory not configured. Please contact support. Product ID: ${productId}`, 404);
  }

  const totalStock = items.reduce((sum, i) => sum + i.stock, 0);

  if (totalStock < quantity) {
    logger.warn('Insufficient stock for product', { 
      productId, 
      available: totalStock, 
      requested: quantity 
    });
    throw new AppError('Insufficient stock', 400);
  }

  return true;
};

// 🔥 Atomic Stock Deduction with Retry Logic and Global Timeout Protection
export const reduceStock = async (productId, quantity, options = {}) => {
  const { session, maxRetries = 3, globalTimeoutMs = 10000 } = options; // 🔒 PHASE 2: Add global timeout (10s)
  
  if (quantity <= 0) {
    throw new AppError('Quantity must be greater than 0', 400);
  }

  // 🔒 PHASE 2 FIX: Global timeout to prevent infinite retry loops
  const startTime = Date.now();
  const checkTimeout = () => {
    if (Date.now() - startTime > globalTimeoutMs) {
      throw new AppError('Inventory update timed out due to high concurrency. Please try again.', 408);
    }
  };

  // Retry logic for optimistic locking conflicts
  let attempt = 0;

  while (attempt < maxRetries) {
    checkTimeout(); // 🔒 Check timeout before each attempt
    
    const updates = [];
    try {
      const items = await repo.findByProduct(productId).session(session || null);

      if (items.length === 0) {
        throw new AppError(`No inventory found for product: ${productId}`, 404);
      }

      let remaining = quantity;

      // First, verify total stock is sufficient
      const totalStock = items.reduce((sum, i) => sum + i.stock, 0);
      if (totalStock < quantity) {
        throw new AppError(`Insufficient total stock for product: ${productId}. Available: ${totalStock}, Requested: ${quantity}`, 400);
      }

      // Plan deductions across warehouses
      for (const item of items) {
        if (remaining <= 0) break;

        const deductAmount = Math.min(item.stock, remaining);
        if (deductAmount <= 0) continue;

        // 🔒 Atomic Stock Deduction with optimistic locking
        // Includes both stock check AND version check for true optimistic locking
        const updated = await mongoose.model('Inventory').findOneAndUpdate(
          { 
            _id: item._id, 
            stock: { $gte: deductAmount },
            version: item.version // 🔥 Optimistic locking - ensures no concurrent modification
          },
          { 
            $inc: { stock: -deductAmount, version: 1 },
            $set: { updatedAt: new Date() }
          },
          { new: true, session }
        );

        if (!updated) {
          // Stock changed between read and write - retry
          throw new AppError('INVENTORY_CONFLICT', 409);
        }

        remaining -= deductAmount;
        updates.push({ item: item._id, deducted: deductAmount });
      }

      if (remaining > 0) {
        throw new AppError(`Failed to deduct full quantity for product: ${productId}`, 500);
      }

      await syncInventoryTotalToProduct(productId, { session });
      options.recordDeductions?.(updates.map((entry) => ({ ...entry, productId })));
      logger.info(`✅ Stock deducted for product ${productId}: ${quantity} units`, { updates });
      return true;

    } catch (error) {
      if (session) throw error;
      await compensateDeductions(updates.map((entry) => ({ ...entry, productId })));
      checkTimeout(); // 🔒 Check timeout after error
      
      if (error.message === 'INVENTORY_CONFLICT' && attempt < maxRetries - 1) {
        // Optimistic locking conflict - retry with exponential backoff
        attempt++;
        
        // 🔒 PHASE 2 FIX: Enhanced backoff with jitter for backpressure protection
        const baseDelay = 100 * Math.pow(2, attempt); // Exponential: 200ms, 400ms, 800ms
        const jitter = Math.random() * 50; // Add random jitter (0-50ms) to prevent thundering herd
        const delay = Math.min(baseDelay + jitter, 1500); // Cap at 1.5s
        
        logger.warn(`⚠️ Inventory conflict, retrying in ${delay.toFixed(0)}ms (attempt ${attempt}/${maxRetries})`, {
          productId,
          quantity,
          elapsedMs: Date.now() - startTime
        });
        
        // 🔒 PHASE 2 FIX: Check if request was aborted (for HTTP requests)
        if (options.signal && options.signal.aborted) {
          logger.warn('Request aborted during inventory retry', { productId, attempt });
          throw new AppError('Request cancelled by client', 499);
        }
        
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      
      // 🔒 PHASE 2 FIX: If timeout error, provide helpful message
      if (error.message.includes('timed out')) {
        logger.error('Inventory operation timed out', {
          productId,
          quantity,
          attempts: attempt + 1,
          elapsedMs: Date.now() - startTime
        });
      }
      
      throw error;
    }
  }

  // Max retries reached
  logger.error('Inventory update failed after max retries', {
    productId,
    quantity,
    attempts: maxRetries,
    elapsedMs: Date.now() - startTime
  });
  throw new AppError(`Inventory update failed after ${maxRetries} attempts due to high concurrency. Please try again.`, 409);
};

// 🔥 Restore Stock (for payment failures, order cancellations)
export const restoreStock = async (productId, quantity, options = {}) => {
  const { session } = options;
  
  if (quantity <= 0) {
    throw new AppError('Quantity must be greater than 0', 400);
  }

  // Find all inventory entries for this product
  const items = await repo.findByProduct(productId);

  if (items.length === 0) {
    console.warn(`No inventory found for product ${productId} to restore stock`);
    return false;
  }

  // Restore to the first warehouse (or you can implement more sophisticated logic)
  const firstWarehouse = items[0];
  
  const updated = await mongoose.model('Inventory').findOneAndUpdate(
    { _id: firstWarehouse._id },
    { $inc: { stock: quantity } },
    { new: true, session }
  );

  if (!updated) {
    throw new AppError('Failed to restore stock', 500);
  }

  await syncInventoryTotalToProduct(productId, { session });
  console.log(`Restored ${quantity} units of product ${productId}`);
  return true;
};

// 🔒 Inventory Reservation System - Prevents stock deduction before payment
/**
 * Reserve inventory for pending payment (with TTL)
 * @param {string} orderId - Order ID for reservation tracking
 * @param {Array} items - Array of {productId, quantity}
 * @param {number} ttlSeconds - Reservation TTL (default: 15 minutes)
 */
export const reserveInventory = async (orderId, items, ttlSeconds = 900) => {
  const { redisClient } = await import('../../config/redis.js');
  
  try {
    // 1. Check stock availability for all items
    for (const item of items) {
      await checkStock(item.productId, item.quantity);
    }
    
    // 2. Create reservation records in Redis with TTL
    const reservationKey = `inventory:reservation:${orderId}`;
    const reservationData = {
      orderId,
      items,
      createdAt: Date.now(),
      expiresAt: Date.now() + (ttlSeconds * 1000)
    };
    
    if (!await redisClient.setex(reservationKey, ttlSeconds, JSON.stringify(reservationData))) {
      throw new AppError('Inventory reservation is temporarily unavailable', 503);
    }
    
    logger.info('Inventory reserved', { orderId, items, ttlSeconds });
    return true;
  } catch (error) {
    logger.error('Inventory reservation failed', { orderId, error: error.message });
    throw error;
  }
};

/**
 * Finalize reservation - Actually deduct stock after successful payment
 * @param {string} orderId - Order ID
 * @param {Object} options - Transaction options
 */
async function compensateDeductions(updates) {
  try {
    for (const update of updates) {
      const result = await mongoose.model('Inventory').updateOne({ _id: update.item }, {
        $inc: { stock: update.deducted, version: 1 },
      });
      if (!result.modifiedCount) throw new Error('Inventory compensation target missing');
    }
    for (const productId of new Set(updates.map((update) => String(update.productId)))) {
      await syncInventoryTotalToProduct(productId);
    }
  } catch (error) {
    logger.error('Inventory compensation requires review', { error: error.message });
    throw new AppError('Inventory reconciliation required', 503, 'INVENTORY_COMPENSATION_FAILED');
  }
}

export const finalizeReservation = async (orderId, options = {}) => {
  const { redisClient } = await import('../../config/redis.js');
  const lockKey = `inventory:finalize:${orderId}`;
  const owner = randomUUID();
  if (!await redisClient.acquireLock(lockKey, owner, 120)) {
    throw new AppError('Inventory settlement is already in progress', 409);
  }
  const key = `inventory:reservation:${orderId}`;
  let session = options.session;
  let ownsTransaction = false;
  let completed = false;
  const updates = [];
  try {
    const stored = await redisClient.get(key);
    if (!stored) throw new AppError('Reservation not found or expired', 409, 'RESERVATION_UNAVAILABLE');
    const reservation = JSON.parse(stored);
    if (reservation.expiresAt <= Date.now()) throw new AppError('Reservation expired, please contact support', 409, 'RESERVATION_UNAVAILABLE');
    if (!session && getTransactionSupport()) {
      session = await mongoose.startSession();
      ownsTransaction = true;
      session.startTransaction();
    }
    for (const item of reservation.items) {
      await reduceStock(item.productId, item.quantity, {
        session,
        maxRetries: 5,
        recordDeductions: (entries) => updates.push(...entries),
      });
    }
    if (ownsTransaction) await session.commitTransaction();
    completed = true;
  } catch (error) {
    if (error.hasErrorLabel?.('UnknownTransactionCommitResult')) {
      throw new AppError('Inventory reconciliation required', 503, 'INVENTORY_COMPENSATION_FAILED');
    }
    if (ownsTransaction && session.inTransaction()) await session.abortTransaction();
    if (!session) await compensateDeductions(updates);
    throw error;
  } finally {
    if (ownsTransaction) await session.endSession();
    // Hold the lock through cache consumption on success.
    if (!completed) {
      await redisClient.releaseLock(lockKey, owner);
    }
  }
  try {
    if ((await redisClient.del(key)) === null) {
      throw new AppError('Inventory reconciliation required', 503, 'INVENTORY_COMPENSATION_FAILED');
    }
    return true;
  } finally {
    await redisClient.releaseLock(lockKey, owner);
  }
};

/**
 * Release reservation - Cancel reservation on payment failure/timeout
 * @param {string} orderId - Order ID
 */
export const releaseReservation = async (orderId) => {
  const { redisClient } = await import('../../config/redis.js');
  
  try {
    const reservationKey = `inventory:reservation:${orderId}`;
    const deleted = await redisClient.del(reservationKey);
    
    if (deleted) {
      logger.info('Inventory reservation released', { orderId });
    } else {
      logger.debug('Reservation already expired or not found', { orderId });
    }
    
    return true;
  } catch (error) {
    logger.error('Failed to release reservation', { orderId, error: error.message });
    // Non-blocking - reservation will auto-expire
    return false;
  }
};
