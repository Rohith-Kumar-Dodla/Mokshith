import mongoose from 'mongoose';
import * as repo from './inventory.repository.js';
import AppError from '../../errors/AppError.js';
import Warehouse from '../warehouse/warehouse.model.js';
import Product from '../product/product.model.js';
import { logger } from '../../config/logger.js';
import Inventory from './inventory.model.js';
import Order from '../order/order.model.js';

const DEFAULT_REORDER_LEVEL = 10;
let checkedDatabase;
let transactionCapability;

export async function withInventoryTransaction(operation, session) {
  if (session?.inTransaction()) return operation(session);
  const db = mongoose.connection.db;
  if (db && db !== checkedDatabase) {
    checkedDatabase = db;
    transactionCapability = db.admin().command({ hello: 1 }).then(topology => Boolean(topology.setName || topology.msg === 'isdbgrid'))
      .catch(error => {
        if (checkedDatabase === db) checkedDatabase = undefined;
        throw error;
      });
  }
  if (!db || !await transactionCapability) {
    throw new AppError('Stock allocation is temporarily unavailable.', 503, 'INVENTORY_TRANSACTIONS_REQUIRED');
  }
  const transaction = await mongoose.startSession();
  try {
    return await transaction.withTransaction(() => operation(transaction), {
      readConcern: { level: 'snapshot' }, writeConcern: { w: 'majority' }, maxCommitTimeMS: 5000,
    });
  } finally {
    await transaction.endSession();
  }
}

const activeHolds = (row, now) => (row.checkoutHolds ?? []).filter(hold => hold.expiresAt > now);
const heldQuantity = (row, now) => Number(row.reservedStock || 0) + activeHolds(row, now).reduce((sum, hold) => sum + hold.quantity, 0);
const availableQuantity = (row, now) => Math.max(0, row.stock - heldQuantity(row, now));
const readStockRows = (productId, session) =>
  repo.findByProduct(productId).select('+checkoutHolds').sort({ _id: 1 }).session(session ?? null);

export async function getAvailableStockByProduct(productIds) {
  const ids = [...new Set(productIds.map(String))].filter(id => mongoose.isValidObjectId(id));
  if (!ids.length) return new Map();
  const rows = await Inventory.aggregate([
    { $match: { productId: { $in: ids.map(id => new mongoose.Types.ObjectId(id)) } } },
    { $project: { productId: 1, free: availableStockExpression(new Date(Date.now())) } },
    { $group: { _id: '$productId', stock: { $sum: '$free' } } },
  ]);
  return new Map(rows.map(row => [String(row._id), row.stock]));
}

export const availableStockExpression = (now) => ({ $max: [0, { $subtract: [
  '$stock', { $add: [
    { $ifNull: ['$reservedStock', 0] },
    { $sum: { $map: {
      input: { $filter: { input: { $ifNull: ['$checkoutHolds', []] }, cond: { $gt: ['$$this.expiresAt', now] } } },
      in: '$$this.quantity',
    } } },
  ] },
] }] });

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
export async function syncProductStockToInventory(product, { session } = {}) {
  const productId = product?._id || product?.id;
  if (!productId) {
    return null;
  }

  const warehouse = await getOrCreateDefaultWarehouse();
  const stock = Number(product.stock ?? 0);

  let inventory = await repo.findInventory(productId, warehouse._id).session(session ?? null);

  if (!inventory || inventory.stock !== stock) {
    inventory = await updateStock({ productId, warehouseId: warehouse._id, stock }, { session });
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
export const addStock = async ({ productId, warehouseId, stock }, { session } = {}) => {
  if (stock <= 0) {
    throw new AppError('Stock must be greater than 0', 400);
  }

  const product = await Product.findById(productId).select('_id').session(session ?? null);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const warehouse = await Warehouse.findById(warehouseId).select('_id').session(session ?? null);
  if (!warehouse) {
    throw new AppError('Warehouse not found', 404);
  }

  const updated = await Inventory.findOneAndUpdate({ productId, warehouseId }, {
    $inc: { stock, version: 1 }, $setOnInsert: { reservedStock: 0, reorderLevel: DEFAULT_REORDER_LEVEL },
  }, { upsert: true, returnDocument: 'after', session });
  await syncInventoryTotalToProduct(productId, { session });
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

export const getInventoryPage = options => repo.findPage(options);

// 🔄 Update Stock
export const updateStock = async ({ productId, warehouseId, stock, type = 'SET' }, { session } = {}) => {
  if (!mongoose.Types.ObjectId.isValid(productId) || !mongoose.Types.ObjectId.isValid(warehouseId)) {
    throw new AppError('Invalid product or warehouse ID', 400);
  }
  if (stock < 0) throw new AppError('Stock cannot be negative', 400);
  const inventory = await repo.findInventory(productId, warehouseId).select('+checkoutHolds').session(session ?? null);

  if (!inventory) {
    if (type === 'SET') {
      const [created] = await Inventory.create([{
        productId,
        warehouseId,
        stock,
        reservedStock: 0,
        reorderLevel: DEFAULT_REORDER_LEVEL,
      }], { session });
      await syncInventoryTotalToProduct(productId, { session });
      return created;
    }
    throw new AppError('Inventory record not found', 404);
  }

  const filter = { _id: inventory._id, version: inventory.version };
  const held = heldQuantity(inventory, new Date(Date.now()));
  if (type === 'SUBTRACT' && stock > inventory.stock) {
    throw new AppError('Insufficient stock', 400);
  }
  const update = type === 'ADD'
    ? { $inc: { stock, version: 1 } }
    : type === 'SUBTRACT'
      ? { $inc: { stock: -stock, version: 1 } }
      : { $set: { stock }, $inc: { version: 1 } };
  if ((type === 'SET' && stock < held) || (type === 'SUBTRACT' && inventory.stock - stock < held)) {
    throw new AppError('Stock adjustment would affect an existing reservation.', 409, 'INVENTORY_STOCK_HELD');
  }
  const updated = await repo.updateOneAtomic(filter, update, { session });
  if (!updated) {
    if (type === 'SUBTRACT') {
      const latest = await repo.findInventory(productId, warehouseId).session(session ?? null);
      if (!latest || latest.stock < stock) throw new AppError('Insufficient stock', 400);
    }
    throw new AppError('Inventory changed concurrently; please retry', 409);
  }
  await syncInventoryTotalToProduct(productId, { session });
  return updated;
};

// ✅ Check Stock Availability
export const checkStock = async (productId, quantity) => {
  if (quantity <= 0) {
    throw new AppError('Quantity must be greater than 0', 400);
  }

  const items = await readStockRows(productId);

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

  const now = new Date(Date.now());
  const totalStock = items.reduce((sum, row) => sum + availableQuantity(row, now), 0);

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
      const items = await readStockRows(productId, session);

      if (items.length === 0) {
        throw new AppError(`No inventory found for product: ${productId}`, 404);
      }

      let remaining = quantity;

      // First, verify total stock is sufficient
      const now = new Date(Date.now());
      const totalStock = items.reduce((sum, row) => sum + availableQuantity(row, now), 0);
      if (totalStock < quantity) {
        throw new AppError(`Insufficient total stock for product: ${productId}. Available: ${totalStock}, Requested: ${quantity}`, 400);
      }

      // Plan deductions across warehouses
      for (const item of items) {
        if (remaining <= 0) break;

        const deductAmount = Math.min(availableQuantity(item, now), remaining);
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
    { $inc: { stock: quantity, version: 1 } },
    { new: true, session }
  );

  if (!updated) {
    throw new AppError('Failed to restore stock', 500);
  }

  await syncInventoryTotalToProduct(productId, { session });
  console.log(`Restored ${quantity} units of product ${productId}`);
  return true;
};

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

function reservationLines(items) {
  const quantities = new Map();
  for (const { productId, quantity } of items) {
    if (!mongoose.isValidObjectId(productId) || !Number.isSafeInteger(quantity) || quantity < 1) {
      throw new AppError('Reservation items must have a valid product and a positive whole quantity', 400);
    }
    const key = String(productId);
    const total = (quantities.get(key) ?? 0) + quantity;
    if (!Number.isSafeInteger(total)) throw new AppError('Reservation quantity is too large', 400);
    quantities.set(key, total);
  }
  if (!quantities.size) throw new AppError('A reservation requires at least one product', 400);
  return [...quantities].sort(([a], [b]) => a.localeCompare(b));
}

const unavailableReservation = () => new AppError(
  'Your stock hold is unavailable or expired. Check payment status or contact support.',
  409, 'RESERVATION_UNAVAILABLE',
);

const reservationOrder = (id, session) => Order.findById(id)
  .select('status paymentStatus +inventoryReservation').session(session ?? null).lean();

export async function reserveInventory(orderId, items, ttlSeconds = 900, { session } = {}) {
  if (!Number.isSafeInteger(ttlSeconds) || ttlSeconds < 1) throw new AppError('Invalid reservation duration', 400);
  const lines = reservationLines(items);
  const signature = JSON.stringify(lines);

  return withInventoryTransaction(async transaction => {
    const order = await reservationOrder(orderId, transaction);
    if (!order || order.status !== 'PENDING_PAYMENT' || order.paymentStatus !== 'PENDING') throw unavailableReservation();
    const now = new Date(Date.now());
    const existing = order.inventoryReservation;
    if (existing) {
      if (existing.state === 'HELD' && existing.expiresAt > now && existing.signature === signature) return true;
      throw unavailableReservation();
    }

    const expiresAt = new Date(now.getTime() + ttlSeconds * 1000);
    const allocations = [];
    for (const [productId, quantity] of lines) {
      const rows = await readStockRows(productId, transaction);
      if (!rows.length) throw new AppError('Product inventory is not configured. Contact support.', 404);
      let remaining = quantity;
      for (const row of rows) {
        if (!remaining) break;
        const reserved = Math.min(availableQuantity(row, now), remaining);
        if (!reserved) continue;
        const checkoutHolds = [...activeHolds(row, now), { orderId: order._id, quantity: reserved, expiresAt }];
        await Inventory.updateOne({ _id: row._id }, {
          $set: { checkoutHolds }, $inc: { version: 1 },
        }, { session: transaction });
        allocations.push({ inventoryId: row._id, productId, quantity: reserved });
        remaining -= reserved;
      }
      if (remaining) throw new AppError('Insufficient available stock for this order.', 409, 'INSUFFICIENT_AVAILABLE_STOCK');
    }

    await Order.updateOne({ _id: order._id }, {
      $set: { inventoryReservation: { state: 'HELD', signature, expiresAt, allocations } },
    }, { session: transaction, timestamps: false });
    return true;
  }, session);
}

export async function assertActiveInventoryReservation(orderId, { session } = {}) {
  const order = await reservationOrder(orderId, session);
  const hold = order?.inventoryReservation;
  if (order?.status !== 'PENDING_PAYMENT' || hold?.state !== 'HELD' || hold.expiresAt.getTime() <= Date.now()) {
    throw new AppError(
      'The stock hold has ended. Check payment status or contact support before trying again.',
      409, 'CHECKOUT_RESERVATION_EXPIRED',
    );
  }
}

export async function finalizeReservation(orderId, { session: transaction } = {}) {
  return withInventoryTransaction(async session => {
    const order = await reservationOrder(orderId, session);
    const hold = order?.inventoryReservation;
    if (hold?.state === 'CONSUMED') return true;
    const now = new Date(Date.now());
    if (hold?.state !== 'HELD' || hold.expiresAt <= now || order.status !== 'PENDING_PAYMENT') throw unavailableReservation();

    for (const allocation of hold.allocations) {
      const result = await Inventory.updateOne({
        _id: allocation.inventoryId,
        stock: { $gte: allocation.quantity },
        checkoutHolds: { $elemMatch: { orderId: order._id, quantity: allocation.quantity, expiresAt: { $gt: now } } },
      }, {
        $pull: { checkoutHolds: { orderId: order._id } },
        $inc: { stock: -allocation.quantity, version: 1 },
      }, { session });
      if (!result.modifiedCount) throw new AppError('Stock allocation requires reconciliation.', 409, 'INVENTORY_COMPENSATION_FAILED');
    }
    for (const productId of new Set(hold.allocations.map(row => String(row.productId)))) {
      await syncInventoryTotalToProduct(productId, { session });
    }
    await Order.updateOne({ _id: order._id }, {
      $set: { 'inventoryReservation.state': 'CONSUMED' },
    }, { session, timestamps: false });
    return true;
  }, transaction);
}

export async function restoreConsumedReservation(orderId, { session }) {
  const hold = (await reservationOrder(orderId, session))?.inventoryReservation;
  if (hold?.state !== 'CONSUMED' || !hold.allocations.length) return [];
  const allocations = hold.allocations;
  const inventoryIds = [...new Set(allocations.map(row => String(row.inventoryId)))];
  const existing = await Inventory.find({ _id: { $in: inventoryIds } }).select('_id productId').session(session).lean();
  const products = new Map(existing.map(row => [String(row._id), String(row.productId)]));
  if (allocations.some(row => products.get(String(row.inventoryId)) !== String(row.productId))) return [];

  for (const row of allocations) {
    await Inventory.updateOne({ _id: row.inventoryId }, { $inc: { stock: row.quantity, version: 1 } }, { session });
  }
  for (const productId of new Set(products.values())) await syncInventoryTotalToProduct(productId, { session });
  const restoredAt = new Date();
  return allocations.map(({ productId, quantity }) => ({ productId, quantity, restoredAt }));
}

export async function releaseReservation(orderId, { session: outerSession } = {}) {
  const current = await reservationOrder(orderId, outerSession);
  if (current?.inventoryReservation?.state !== 'HELD') return true;
  return withInventoryTransaction(async session => {
    const order = await reservationOrder(orderId, session);
    const hold = order?.inventoryReservation;
    if (hold?.state !== 'HELD') return true;
    for (const allocation of hold.allocations) {
      await Inventory.updateOne({ _id: allocation.inventoryId, 'checkoutHolds.orderId': order._id }, {
        $pull: { checkoutHolds: { orderId: order._id } }, $inc: { version: 1 },
      }, { session });
    }
    await Order.updateOne({ _id: order._id }, {
      $set: { 'inventoryReservation.state': hold.expiresAt.getTime() <= Date.now() ? 'EXPIRED' : 'RELEASED' },
    }, { session, timestamps: false });
    return true;
  }, outerSession);
}
