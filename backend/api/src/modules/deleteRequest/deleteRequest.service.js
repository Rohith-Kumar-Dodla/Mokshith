import mongoose from 'mongoose';
import DeleteRequest from './deleteRequest.model.js';
import Product from '../product/product.model.js';
import Category from '../category/category.model.js';
import Warehouse from '../warehouse/warehouse.model.js';
import User from '../user/user.model.js';
import * as productService from '../product/product.service.js';
import { removeCatalogueProduct } from '../product/productRemoval.service.js';
import * as categoryService from '../category/category.service.js';
import * as warehouseService from '../warehouse/warehouse.service.js';
import * as userService from '../user/user.service.js';
import Audit from '../audit/audit.model.js';
import AppError from '../../errors/AppError.js';
import { hasPermission, PERMISSIONS } from '../../constants/permissions.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { sendNotification } from '../notification/notification.service.js';
import Inventory from '../inventory/inventory.model.js';
import Logistics from '../logistics/logistics.model.js';

const targets = {
  PRODUCT: { model: Product, select: 'name sku updatedAt isActive catalogRemovedAt', display: (row) => row.name, execute: (id, version, actor) => productService.deleteProduct(id, { userId: actor._id, role: actor.role }, version) },
  CATEGORY: { model: Category, select: 'name updatedAt', display: (row) => row.name, execute: (id, version, actor) => categoryService.deleteCategory(id, version, actor._id) },
  WAREHOUSE: { model: Warehouse, select: 'name code updatedAt isDeliveryOrigin', display: (row) => `${row.name}${row.code ? ` (${row.code})` : ''}`, execute: warehouseService.deleteWarehouse },
  USER: { model: User, select: 'updatedAt isDeleted role name', display: (row) => row.name || 'User account', execute: userService.deleteUser },
};

const audit = (userId, action, request, details, severity = 'INFO') => Audit.create({ userId, action, entity: 'DELETE_REQUEST', entityId: request._id, details, data: { entityType: request.entityType, targetEntityId: request.entityId }, severity });

export async function createDeleteRequest(data, requester) {
  if (!mongoose.Types.ObjectId.isValid(data.entityId)) throw new AppError('Invalid entity ID', 400);
  if (requester.role === 'SUPER_ADMIN') throw new AppError('Super Admin must use the authorized destructive operation directly', 400);
  if (requester.role !== 'ADMIN') throw new AppError('Only an Admin may request administrative deletion.', 403);
  const config = targets[data.entityType];
  if (!config) throw new AppError('Invalid entity type', 400);
  if (data.entityType === 'USER' && !hasPermission(requester.role, PERMISSIONS.USERS_READ)) {
    throw new AppError('Access denied', 403);
  }
  const entity = await config.model.findById(data.entityId).select(config.select).lean();
  if (!entity || entity.isDeleted || entity.catalogRemovedAt || (!data.permanentCatalogueRemoval && entity.isActive === false)) throw new AppError('Entity not found', 404);
  if (data.entityType === 'USER' && (entity.role === 'SUPER_ADMIN' || String(entity._id) === String(requester._id))) {
    throw new AppError('This account cannot be submitted for deletion.', 403);
  }
  const duplicate = await DeleteRequest.findOne({ entityType: data.entityType, entityId: data.entityId,
    $or: [{ status: 'PENDING' }, { status: 'FAILED', 'executionResult.reconciliationRequired': true }] });
  if (duplicate) throw new AppError('A pending delete request already exists for this entity', 409);
  let request;
  try { request = await DeleteRequest.create({ requester: requester._id, requesterRole: requester.role, entityType: data.entityType, entityId: data.entityId, entityDisplay: config.display(entity), entityVersion: entity.updatedAt || null, reason: data.reason || '', permanentCatalogueRemoval: data.permanentCatalogueRemoval || false }); }
  catch (error) { if (error?.code === 11000) throw new AppError('A pending delete request already exists for this entity', 409); throw error; }
  await audit(requester._id, 'DELETE_REQUEST_CREATED', request, `Requested deletion of ${request.entityDisplay}`);
  await publishSuperAdminEvent('DELETE_REQUEST_CREATED', { entityType: 'DELETE_REQUEST', entityId: request._id, actorId: requester._id, businessKey: 'created', actionUrl: '/super-admin/delete-requests', message: `${requester.name} requested deletion of ${request.entityDisplay}.` }).catch(() => {});
  return request;
}

export async function listDeleteRequests(query = {}) {
  const page = Number(query.page || 1), limit = Number(query.limit || 20);
  const criteria = {};
  if (query.entityType) criteria.entityType = query.entityType;
  if (query.search?.trim()) {
    const search = query.search.trim();
    const term = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const requesters = await User.find({ name: term }).distinct('_id');
    criteria.$or = [{ entityDisplay: term }, { reason: term }, { requester: { $in: requesters } }];
    if (mongoose.isValidObjectId(search)) criteria.$or.push({ _id: new mongoose.Types.ObjectId(search) }, { entityId: new mongoose.Types.ObjectId(search) });
  }
  const match = query.status ? { ...criteria, status: query.status } : criteria;
  const [requests, total, grouped] = await Promise.all([DeleteRequest.find(match).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).populate('requester', 'name email role').populate('reviewedBy', 'name email').lean(), DeleteRequest.countDocuments(match),
    DeleteRequest.aggregate([{ $match: criteria }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);
  return { requests, counts: { PENDING: 0, APPROVED: 0, REJECTED: 0, ...Object.fromEntries(grouped.map((row) => [row._id, row.count])) }, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

async function dependencies(request, entity) {
  if (request.entityType === 'USER' && entity.role === 'SUPER_ADMIN') return 'Super Admin accounts cannot be deleted through requests.';
  if (request.entityType === 'WAREHOUSE') {
    const [stock, shipments] = await Promise.all([
      Inventory.exists({ warehouseId: entity._id }),
      Logistics.exists({ $or: [{ warehouseId: entity._id }, { pickupWarehouseId: entity._id }] }),
    ]);
    if (entity.isDeliveryOrigin || stock || shipments) return 'This warehouse is a delivery origin or is referenced by inventory or delivery history.';
  }
  if (request.entityType === 'CATEGORY') return categoryService.getCategoryDeletionBlocker(entity._id);
  return null;
}

export async function getDeleteRequest(id) {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid delete request ID', 400);
  const request = await DeleteRequest.findById(id).populate('requester', 'name email role').populate('reviewedBy', 'name').lean();
  if (!request) throw new AppError('Delete request not found', 404);
  const target = targets[request.entityType];
  const entity = await target.model.findById(request.entityId).select(target.select).lean();
  const dependency = entity ? await dependencies(request, entity) : 'The resource is no longer available.';
  return { ...request, dependency };
}

async function notifyDecision(request, reviewer) {
  const status = request.status;
  const outcome = request.executionResult?.message || request.rejectionReason || status;
  const message = `Deletion request for ${request.entityDisplay}: ${outcome}.`;
  await sendNotification({ force: true, userId: request.requester, type: 'SYSTEM', category: 'SYSTEM',
    title: 'Deletion request decision', message, eventKey: `delete-request:${request._id}:${status}`,
  }).catch(() => {});
  await publishSuperAdminEvent(`DELETE_REQUEST_${status}`, { entityType: 'DELETE_REQUEST', entityId: request._id, actorId: reviewer._id, businessKey: status, message });
}

async function claimDecision(id, reviewer) {
  if (reviewer?.role !== 'SUPER_ADMIN') throw new AppError('Access denied', 403);
  if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError('Invalid delete request ID', 400);
  const request = await DeleteRequest.findOneAndUpdate({
    _id: id,
    status: 'PENDING',
    decisionClaimedAt: null,
    requester: { $ne: reviewer._id },
  }, { $set: { decisionClaimedAt: new Date(), reviewedBy: reviewer._id } }, { new: true });
  if (request) return request;
  const existing = await DeleteRequest.findById(id).select('requester').lean();
  if (!existing) throw new AppError('Delete request not found', 404);
  if (String(existing.requester) === String(reviewer._id)) throw new AppError('A requester cannot review their own request', 403);
  throw new AppError('Delete request has already been claimed or reviewed', 409);
}

export async function approveDeleteRequest(id, reviewer) {
  const request = await claimDecision(id, reviewer);
  let attempted = false;
  try {
    const config = targets[request.entityType];
    const entity = await config.model.findById(request.entityId).select(config.select).lean();
    if (!entity || entity.isDeleted || entity.catalogRemovedAt || (!request.permanentCatalogueRemoval && entity.isActive === false)
      || (request.entityVersion && new Date(entity.updatedAt).getTime() !== new Date(request.entityVersion).getTime())) return markStale(request, reviewer);
    const blocker = await dependencies(request, entity);
    if (blocker) throw new AppError(blocker, 409, 'DELETE_DEPENDENCIES');
    await audit(reviewer._id, 'DELETE_REQUEST_EXECUTION_STARTED', request, 'Deletion execution started', 'WARNING');
    attempted = true;
    if (request.permanentCatalogueRemoval && request.entityType === 'PRODUCT') {
      request.executionResult = await removeCatalogueProduct(request.entityId, reviewer._id, entity.updatedAt);
    } else {
      await config.execute(request.entityId, { updatedAt: entity.updatedAt ?? null }, reviewer);
      request.executionResult = { message: 'Deletion executed' };
    }
    request.status = 'APPROVED';
  } catch (error) {
    if (error.code === 'DELETE_TARGET_STALE') return markStale(request, reviewer);
    request.status = 'FAILED';
    request.reviewedAt = new Date();
    const reconciliationRequired = attempted && error.statusCode !== 409;
    request.executionResult = { message: error.code === 'DELETE_DEPENDENCIES' || error.statusCode === 409 ? error.message : 'Deletion execution failed; review the audit history', reconciliationRequired };
    await request.save();
    await audit(reviewer._id, reconciliationRequired ? 'DELETE_REQUEST_RECONCILIATION_REQUIRED' : 'DELETE_REQUEST_FAILED', request, request.executionResult.message, 'ERROR');
    await notifyDecision(request, reviewer);
    return request;
  }
  request.reviewedBy = reviewer._id; request.reviewedAt = new Date(); await request.save(); await audit(reviewer._id, 'DELETE_REQUEST_APPROVED', request, `Approved and executed deletion of ${request.entityDisplay}`, 'WARNING');
  await notifyDecision(request, reviewer);
  return request;
}

async function markStale(request, reviewer) {
  request.status = 'STALE';
  request.reviewedBy = reviewer._id;
  request.reviewedAt = new Date();
  request.executionResult = { message: 'Entity was removed or changed after the request was created' };
  await request.save();
  await audit(reviewer._id, 'DELETE_REQUEST_STALE', request, request.executionResult.message, 'WARNING');
  await notifyDecision(request, reviewer);
  throw new AppError('Delete request is stale; create a new request after reviewing the entity', 409, 'DELETE_TARGET_STALE');
}

export async function rejectDeleteRequest(id, rejectionReason, reviewer) {
  const request = await claimDecision(id, reviewer);
  request.status = 'REJECTED'; request.rejectionReason = rejectionReason; request.reviewedBy = reviewer._id; request.reviewedAt = new Date(); await request.save(); await audit(reviewer._id, 'DELETE_REQUEST_REJECTED', request, `Rejected deletion of ${request.entityDisplay}: ${rejectionReason}`, 'WARNING');
  await notifyDecision(request, reviewer);
  return request;
}
