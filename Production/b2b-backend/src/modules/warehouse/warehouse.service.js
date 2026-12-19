import * as repo from './warehouse.repository.js';
import { randomUUID } from 'node:crypto';
import { ROLES } from '../../constants/roles.js';
import { redisClient } from '../../config/redis.js';
import AppError from '../../errors/AppError.js';
import Inventory from '../inventory/inventory.model.js';
import Logistics from '../logistics/logistics.model.js';
import Audit from '../audit/audit.model.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';

async function withOriginWrite(work) {
  const key = 'lock:warehouse-delivery-origin';
  const token = randomUUID();
  if (!await redisClient.acquireLock(key, token, 30)) throw new AppError('Warehouse configuration is being updated. Try again shortly.', 409);
  try {
    return await work();
  } finally {
    await redisClient.releaseLock(key, token).catch(() => {});
  }
}

async function recordChange(warehouse, actor, ip, action) {
  if (!actor) return;
  await Audit.create({ userId: actor, action, entity: 'WAREHOUSE', entityId: warehouse._id, details: action, ip, severity: 'WARNING' });
  await publishSuperAdminEvent('WAREHOUSE_CHANGED', { entityType: 'WAREHOUSE', entityId: warehouse._id, actorId: actor,
    businessKey: String(warehouse.updatedAt?.getTime()), message: `Warehouse configuration changed for ${warehouse.name}.` });
}

export const createWarehouse = async (data, actor, ip, role) => {
  if (!data.name) {
    throw new AppError('Warehouse name is required', 400);
  }

  if (data.isDeliveryOrigin && role === ROLES.ADMIN) throw new AppError('Only Super Admin can designate the delivery origin.', 403);
  if (data.isDeliveryOrigin && data.isActive === false) throw new AppError('A delivery-origin warehouse must be active.', 400);
  const warehouse = data.isDeliveryOrigin ? await withOriginWrite(async () => {
    const created = await repo.createWarehouse(data);
    await repo.updateMany({ _id: { $ne: created._id }, isDeliveryOrigin: true }, { isDeliveryOrigin: false });
    return created;
  }) : await repo.createWarehouse(data);
  await recordChange(warehouse, actor, ip, 'WAREHOUSE_CREATED');
  return warehouse;
};

export const getWarehouses = async () => {
  const warehouses = await repo.findAll();
  
  // Calculate currentLoad dynamically for each warehouse
  const enhancedWarehouses = await Promise.all(warehouses.map(async (w) => {
    const inventory = await Inventory.find({ warehouseId: w._id });
    const currentLoad = inventory.reduce((sum, item) => sum + item.stock, 0);
    
    // We convert to plain object to add virtual field
    const warehouseObj = w.toObject();
    warehouseObj.currentLoad = currentLoad;
    return warehouseObj;
  }));

  return enhancedWarehouses;
};

export const getWarehouseById = async (id) => {
  const warehouse = await repo.findById(id);

  if (!warehouse) throw new AppError('Warehouse not found', 404);

  const inventory = await Inventory.find({ warehouseId: id });
  const currentLoad = inventory.reduce((sum, item) => sum + item.stock, 0);

  const warehouseObj = warehouse.toObject();
  warehouseObj.currentLoad = currentLoad;

  return warehouseObj;
};

export const updateWarehouse = async (id, data, actor, ip, role) => {
  const warehouse = await withOriginWrite(async () => {
    const previous = await repo.findById(id);
    if (!previous) throw new AppError('Warehouse not found', 404);
    if (role === ROLES.ADMIN && (data.isDeliveryOrigin === true
      || (previous.isDeliveryOrigin && ['location', 'name', 'isActive', 'isDeliveryOrigin'].some((key) => key in data)))) {
      throw new AppError('Only Super Admin can change the delivery origin.', 403);
    }
    if ((data.isDeliveryOrigin ?? previous.isDeliveryOrigin) && !(data.isActive ?? previous.isActive)) {
      throw new AppError('A delivery-origin warehouse must be active.', 400);
    }
    const updated = await repo.updateWarehouse(id, data);
    if (!updated) throw new AppError('Warehouse not found', 404);
    if (data.isDeliveryOrigin === true) await repo.updateMany({ _id: { $ne: id }, isDeliveryOrigin: true }, { isDeliveryOrigin: false });
    return updated;
  });
  await recordChange(warehouse, actor, ip, 'WAREHOUSE_UPDATED');
  return warehouse;
};

export const deleteWarehouse = (id, version) => withOriginWrite(async () => {
  const warehouse = await repo.findById(id);
  if (!warehouse) throw new AppError('Warehouse not found', 404);
  const [inventory, shipments] = await Promise.all([
    Inventory.exists({ warehouseId: id }),
    Logistics.exists({ $or: [{ warehouseId: id }, { pickupWarehouseId: id }] }),
  ]);
  if (warehouse.isDeliveryOrigin || inventory || shipments) throw new AppError('Warehouse is a delivery origin or has inventory or delivery references.', 409);
  const deleted = await repo.deleteWarehouse(id, version);
  if (!deleted && version) throw new AppError('Warehouse changed before deletion', 409, 'DELETE_TARGET_STALE');
  return deleted;
});

export const getDeliveryOrigin = async () => {
  const warehouse = await repo.findOne({ isActive: true, isDeliveryOrigin: true });
  if (!warehouse) throw new AppError('No active client delivery-origin warehouse is configured.', 422, 'WAREHOUSE_ORIGIN_REQUIRED');
  const coordinates = warehouse.location?.coordinates;
  if (!coordinates || !Number.isFinite(Number(coordinates.latitude)) || !Number.isFinite(Number(coordinates.longitude))) {
    throw new AppError('The active delivery-origin warehouse has no valid coordinates.', 422, 'WAREHOUSE_COORDINATES_REQUIRED');
  }
  return warehouse;
};
