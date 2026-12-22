import mongoose from 'mongoose';
import Supplier from './supplier.model.js';
import SupplierCategory from './supplierCategory.model.js';
import SupplierProduct from './supplierProduct.model.js';
import SupplierProductPriceHistory from './supplierProductPriceHistory.model.js';
import SupplierAllocation from '../procurement/supplierAllocation.model.js';
import SupplierOrder from '../procurement/supplierOrder.model.js';
import ProcurementPlan from '../procurement/procurementPlan.model.js';
import PurchaseRequest from '../procurement/purchaseRequest.model.js';
import User from '../user/user.model.js';
import Audit from '../audit/audit.model.js';
import AppError from '../../errors/AppError.js';
import { ROLES } from '../../constants/roles.js';
import { USER_STATUS } from '../../constants/userStatus.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { aggregateSupplierCatalogSummaries } from './supplierProduct.service.js';
import {
  aggregateProductLinkedCategoryCounts,
  aggregateSupplierCategoryCounts,
  getSupplierCategorySummaries,
} from './supplierCategory.service.js';
import {
  SUPPLIER_STATUS,
  SUPPLIER_STATUS_TRANSITIONS,
} from '../../constants/supplierStatus.js';

const UPDATABLE_FIELDS = [
  'supplierName',
  'companyName',
  'contactPerson',
  'phone',
  'email',
  'businessAddress',
  'gstNumber',
  'notes',
];

const escapeRegex = (value) => String(value).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const blankToUndefined = (value) => {
  if (value === undefined || value === null) return undefined;
  const trimmed = String(value).trim();
  return trimmed === '' ? undefined : trimmed;
};

const normalizeOptionalEmail = (value) => {
  const normalized = blankToUndefined(value);
  return normalized ? normalized.toLowerCase() : undefined;
};

const normalizeOptionalGst = (value) => {
  const normalized = blankToUndefined(value);
  return normalized ? normalized.toUpperCase() : undefined;
};

const assertValidId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid supplier ID', 400);
  }
};

const pickCreateFields = (data) => ({
  supplierName: String(data.supplierName || '').trim(),
  companyName: String(data.companyName || '').trim(),
  contactPerson: String(data.contactPerson || '').trim(),
  phone: String(data.phone || '').trim(),
  email: normalizeOptionalEmail(data.email),
  businessAddress: String(data.businessAddress || '').trim(),
  gstNumber: normalizeOptionalGst(data.gstNumber),
  notes: String(data.notes || '').trim(),
});

const pickUpdateFields = (data) => {
  const updates = {};
  for (const field of UPDATABLE_FIELDS) {
    if (data[field] === undefined) continue;
    if (field === 'email') {
      updates.email = normalizeOptionalEmail(data.email);
    } else if (field === 'gstNumber') {
      updates.gstNumber = normalizeOptionalGst(data.gstNumber);
    } else {
      updates[field] = typeof data[field] === 'string' ? data[field].trim() : data[field];
    }
  }
  return updates;
};

export const assertSupplierStatusTransition = (currentStatus, nextStatus) => {
  const allowed = SUPPLIER_STATUS_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    throw new AppError(
      `Invalid supplier status transition from ${currentStatus} to ${nextStatus}`,
      400
    );
  }
};

const ensureUniqueSupplierFields = async ({
  supplierName,
  companyName,
  email,
  gstNumber,
  excludeSupplierId = null,
}) => {
  const exclude = excludeSupplierId ? { _id: { $ne: excludeSupplierId } } : {};

  if (supplierName) {
    const existingName = await Supplier.findOne({
      ...exclude,
      supplierName: { $regex: `^${escapeRegex(supplierName)}$`, $options: 'i' },
    });
    if (existingName) {
      throw new AppError('A supplier with this name already exists', 400);
    }
  }

  if (companyName) {
    const existingCompany = await Supplier.findOne({
      ...exclude,
      companyName: { $regex: `^${escapeRegex(companyName)}$`, $options: 'i' },
    });
    if (existingCompany) {
      throw new AppError('A supplier with this company name already exists', 400);
    }
  }

  if (email) {
    const existingEmail = await Supplier.findOne({ ...exclude, email });
    if (existingEmail) {
      throw new AppError('A supplier with this email already exists', 400);
    }
  }

  if (gstNumber) {
    const existingGst = await Supplier.findOne({ ...exclude, gstNumber });
    if (existingGst) {
      throw new AppError('A supplier with this GST number already exists', 400);
    }
  }
};

const attachCatalogSummaries = async (suppliers) => {
  const supplierList = Array.isArray(suppliers) ? suppliers : [suppliers];
  if (supplierList.length === 0) return suppliers;

  const summaries = await aggregateSupplierCatalogSummaries(
    supplierList.map((supplier) => supplier._id)
  );
  const categorySummaries = await aggregateSupplierCategoryCounts(
    supplierList.map((supplier) => supplier._id)
  );

  return supplierList.map((supplier) => {
    const plain = supplier?.toObject ? supplier.toObject() : supplier;
    const productSummary = summaries.get(String(plain._id)) || {};
    const categorySummary = categorySummaries.get(String(plain._id)) || {};
    return {
      ...plain,
      catalogSummary: {
        productCount: productSummary.productCount || 0,
        activeProductCount: productSummary.activeProductCount || 0,
        categoryCount: categorySummary.categoryCount || 0,
        activeCategoryCount: categorySummary.activeCategoryCount || 0,
        pricesConfigured: productSummary.pricesConfigured || 0,
        pricesNotSet: productSummary.pricesNotSet || 0,
      },
    };
  });
};

async function attachOperationalSummaries(suppliers) {
  const ids = suppliers.map((supplier) => supplier._id);
  if (!ids.length) return suppliers;
  const [categoryCounts, requestCounts] = await Promise.all([
    aggregateProductLinkedCategoryCounts(ids),
    SupplierOrder.aggregate([
      { $match: { supplierId: { $in: ids } } },
      { $group: {
        _id: '$supplierId',
        pending: { $sum: { $cond: [{ $in: ['$status', ['PENDING', 'ASSIGNED', 'SENT', 'ACKNOWLEDGED']] }, 1, 0] } },
        completed: { $sum: { $cond: [{ $eq: ['$status', 'RECEIVED_AT_WAREHOUSE'] }, 1, 0] } },
      } },
    ]),
  ]);
  const requestsBySupplier = new Map(requestCounts.map((row) => [String(row._id), row]));
  return suppliers.map((supplier) => {
    const id = String(supplier._id);
    const requests = requestsBySupplier.get(id);
    return {
      ...supplier,
      operationalSummary: {
        categoryCount: categoryCounts.get(id) ?? 0,
        pendingRequests: requests?.pending ?? 0,
        completedRequests: requests?.completed ?? 0,
      },
    };
  });
}

async function recentSupplierActivity(supplierId) {
  const [products, prices, requests] = await Promise.all([
    SupplierProduct.find({ supplierId }).select('productId createdAt').populate('productId', 'name')
      .sort({ createdAt: -1, _id: -1 }).limit(6).lean(),
    SupplierProductPriceHistory.find({ supplierId, previousPrice: { $type: 'number' } })
      .select('productId changedAt price').populate('productId', 'name')
      .sort({ changedAt: -1, _id: -1 }).limit(6).lean(),
    SupplierOrder.find({ supplierId }).select('supplierOrderNumber createdAt statusHistory receiptHistory')
      .sort({ updatedAt: -1, _id: -1 }).limit(6).lean(),
  ]);
  return [
    ...products.filter((row) => row.productId).map((row) => ({
      kind: 'product', name: row.productId.name, at: row.createdAt,
    })),
    ...prices.filter((row) => row.productId).map((row) => ({
      kind: 'price', name: row.productId.name, at: row.changedAt, amount: row.price,
    })),
    ...requests.flatMap((row) => [
      { kind: 'request', name: row.supplierOrderNumber, at: row.createdAt, requestId: row._id },
      ...(row.statusHistory || []).filter(({ status }) => ['ACKNOWLEDGED', 'CONFIRMED', 'REJECTED'].includes(status))
        .map(({ status, at }) => ({ kind: 'response', name: row.supplierOrderNumber, at, status, requestId: row._id })),
      ...(row.receiptHistory || []).map(({ receivedAt }) => ({
        kind: 'receiving', name: row.supplierOrderNumber, at: receivedAt, requestId: row._id,
      })),
    ]),
  ].filter(({ at }) => at).sort((a, b) => b.at - a.at).slice(0, 6);
}

const writeAudit = async ({
  actorId,
  ip,
  action,
  entityId,
  details,
  severity = 'INFO',
  session,
}) => {
  await new Audit({
    userId: actorId,
    action,
    entity: 'SUPPLIER',
    entityId,
    details,
    ip,
    severity,
  }).save({ session });
};

export const listSuppliers = async ({ page = 1, limit = 10, search = '', status = 'all' } = {}) => {
  const filter = { isDeleted: { $ne: true } };

  filter.archivedAt = status === 'ARCHIVED' ? { $ne: null } : null;
  if (status && status !== 'all' && status !== 'ARCHIVED') {
    filter.status = status;
  }

  if (search) {
    const sanitized = escapeRegex(search);
    filter.$or = [
      { supplierName: { $regex: sanitized, $options: 'i' } },
      { companyName: { $regex: sanitized, $options: 'i' } },
      { contactPerson: { $regex: sanitized, $options: 'i' } },
      { phone: { $regex: sanitized, $options: 'i' } },
      { email: { $regex: sanitized, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [suppliers, total] = await Promise.all([
    Supplier.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(Number(limit)),
    Supplier.countDocuments(filter),
  ]);

  const suppliersWithSummary = await attachOperationalSummaries(await attachCatalogSummaries(suppliers));

  return {
    suppliers: suppliersWithSummary,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)) || 1,
  };
};

export const getSupplierById = async (id) => {
  assertValidId(id);
  const supplier = await Supplier.findById(id);
  if (!supplier) {
    throw new AppError('Supplier not found', 404);
  }
  const [[withSummary], categories, recentActivity] = await Promise.all([
    attachCatalogSummaries([supplier]).then(attachOperationalSummaries),
    getSupplierCategorySummaries(id),
    recentSupplierActivity(supplier._id),
  ]);
  return { ...withSummary, categories, recentActivity };
};

export const createSupplier = async (data, actorId, ip) => {
  const fields = pickCreateFields(data);

  if (!fields.supplierName) {
    throw new AppError('Supplier name is required', 400);
  }
  if (!fields.companyName) {
    throw new AppError('Company name is required', 400);
  }

  await ensureUniqueSupplierFields(fields);

  let supplier;
  try {
    supplier = await Supplier.create({
      ...fields,
      role: ROLES.SUPPLIER,
      status: SUPPLIER_STATUS.PENDING,
      createdBy: actorId || null,
      userId: null,
    });
  } catch (err) {
    if (err?.code === 11000) {
      throw new AppError('A supplier with these details already exists', 400);
    }
    throw err;
  }

  await writeAudit({
    actorId,
    ip,
    action: 'CREATE_SUPPLIER',
    entityId: supplier._id,
    details: `Created supplier: ${supplier.supplierName}`,
  });

  await publishSuperAdminEvent('SUPPLIER_CREATED', { entityType: 'SUPPLIER', entityId: supplier._id, actorId, businessKey: 'created', message: `Supplier “${supplier.supplierName}” was created.` });

  return supplier;
};

export const updateSupplier = async (id, data, actorId, ip) => {
  assertValidId(id);
  const supplier = await Supplier.findById(id);
  if (!supplier) {
    throw new AppError('Supplier not found', 404);
  }
  if (supplier.archivedAt) throw new AppError('Archived suppliers cannot be edited.', 409);

  const updates = pickUpdateFields(data);
  if (Object.keys(updates).length === 0) {
    throw new AppError('No supplier fields to update', 400);
  }

  await ensureUniqueSupplierFields({
    supplierName: updates.supplierName,
    companyName: updates.companyName,
    email: updates.email,
    gstNumber: updates.gstNumber,
    excludeSupplierId: id,
  });

  const unset = {};
  if (Object.prototype.hasOwnProperty.call(updates, 'email') && updates.email === undefined) {
    unset.email = 1;
    delete updates.email;
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'gstNumber') && updates.gstNumber === undefined) {
    unset.gstNumber = 1;
    delete updates.gstNumber;
  }

  const updateQuery = { $set: updates };
  if (Object.keys(unset).length > 0) {
    updateQuery.$unset = unset;
  }

  const updated = await Supplier.findOneAndUpdate({ _id: id, archivedAt: null }, updateQuery, { new: true });
  if (!updated) throw new AppError('This supplier is no longer available for editing.', 409);

  await writeAudit({
    actorId,
    ip,
    action: 'UPDATE_SUPPLIER',
    entityId: id,
    details: `Updated supplier: ${supplier.supplierName}`,
  });

  await publishSuperAdminEvent('SUPPLIER_UPDATED', { entityType: 'SUPPLIER', entityId: updated._id, actorId, businessKey: String(updated.updatedAt?.getTime?.() || Date.now()), message: `Supplier “${updated.supplierName}” was updated.` });

  return updated;
};

export const updateSupplierStatus = async (id, nextStatus, actorId, ip) => {
  assertValidId(id);
  const supplier = await mongoose.connection.transaction(async session => {
    const record = await Supplier.findById(id).select('+linkedAccessPaused').session(session);
    if (!record) throw new AppError('Supplier not found', 404);
    if (record.archivedAt) throw new AppError('Archived suppliers cannot change status.', 409);
    assertSupplierStatusTransition(record.status, nextStatus);
    if (record.userId) {
      const account = { _id: record.userId, role: ROLES.SUPPLIER, isDeleted: { $ne: true } };
      if (nextStatus === SUPPLIER_STATUS.INACTIVE) {
        const paused = await User.updateOne({ ...account, status: USER_STATUS.ACTIVE },
          { $set: { status: USER_STATUS.INACTIVE, activeSessionId: null } }, { session });
        record.linkedAccessPaused = paused.modifiedCount > 0;
      } else if (nextStatus === SUPPLIER_STATUS.ACTIVE && record.linkedAccessPaused) {
        await User.updateOne({ ...account, status: USER_STATUS.INACTIVE }, { $set: { status: USER_STATUS.ACTIVE } }, { session });
        record.linkedAccessPaused = false;
      }
    }
    record.status = nextStatus;
    await record.save({ session });
    const publicRecord = record.toObject();
    delete publicRecord.linkedAccessPaused;
    return publicRecord;
  });

  const actionByStatus = {
    [SUPPLIER_STATUS.APPROVED]: 'APPROVE_SUPPLIER',
    [SUPPLIER_STATUS.ACTIVE]: 'ACTIVATE_SUPPLIER',
    [SUPPLIER_STATUS.INACTIVE]: 'DEACTIVATE_SUPPLIER',
  };

  await writeAudit({
    actorId,
    ip,
    action: actionByStatus[nextStatus] || 'UPDATE_SUPPLIER_STATUS',
    entityId: id,
    details: `Updated supplier status to ${nextStatus}: ${supplier.supplierName}`,
  });

  await publishSuperAdminEvent('SUPPLIER_STATUS_CHANGED', { entityType: 'SUPPLIER', entityId: supplier._id, actorId, businessKey: `status:${nextStatus}`, status: nextStatus, message: `Supplier “${supplier.supplierName}” changed to ${nextStatus}.` });

  return supplier;
};

export async function removeSupplier(id, actorId, ip) {
  assertValidId(id);
  const result = await mongoose.connection.transaction(async session => {
    const supplier = await Supplier.findById(id).session(session);
    if (!supplier) throw new AppError('Supplier not found', 404);
    const references = [
      [SupplierCategory, { supplierId: id }], [SupplierProduct, { supplierId: id }],
      [SupplierProductPriceHistory, { supplierId: id }], [SupplierAllocation, { supplierId: id }],
      [SupplierOrder, { $or: [{ supplierId: id }, { recommendedSupplierId: id }] }],
      [ProcurementPlan, { 'items.supplierId': id }], [PurchaseRequest, { supplierId: id }],
    ];
    let retainedHistory = false;
    for (const [model, filter] of references) {
      if (await model.exists(filter).session(session)) {
        retainedHistory = true;
        break;
      }
    }
    if (supplier.archivedAt) return { outcome: 'archived', retainedHistory, changed: false };
    supplier.archivedAt = new Date();
    supplier.status = SUPPLIER_STATUS.INACTIVE;
    supplier.linkedAccessPaused = false;
    await supplier.save({ session });
    if (supplier.userId) await User.updateOne({ _id: supplier.userId, role: ROLES.SUPPLIER },
      { $set: { isDeleted: true, status: USER_STATUS.INACTIVE, activeSessionId: null } }, { session });
    await writeAudit({ actorId, ip, session, action: 'ARCHIVE_SUPPLIER', entityId: id,
      details: retainedHistory ? 'Supplier archived with related catalogue or procurement records' : 'Supplier archived without related catalogue or procurement records' });
    return { outcome: 'archived', retainedHistory, changed: true };
  });
  if (result.changed) await publishSuperAdminEvent('SUPPLIER_ARCHIVED', {
    entityType: 'SUPPLIER', entityId: id, actorId, businessKey: 'archived',
  });
  return { outcome: result.outcome, retainedHistory: result.retainedHistory };
}
