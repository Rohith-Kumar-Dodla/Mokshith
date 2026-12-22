import * as adminRepo from './admin.repository.js';
import NotFoundError from '../../errors/NotFoundError.js';
import { USER_STATUS } from '../../constants/userStatus.js';
import { ROLES } from '../../constants/roles.js';
import User from '../user/user.model.js';
import Order from '../order/order.model.js';
import Logistics from '../logistics/logistics.model.js';
import Inventory from '../inventory/inventory.model.js';
import { DELIVERY_STATUS } from '../../constants/deliveryStatus.js';
import { hashPassword } from '../../utils/hashPassword.js';
import AppError from '../../errors/AppError.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { sendNotification } from '../notification/notification.service.js';
import { vendorApplicationDetails } from '../auth/vendorApplication.js';
import Audit from '../audit/audit.model.js';
import { buildPaginationMeta, parsePaginationParams } from '../../utils/pagination.js';

const hasPage = options => options.page !== undefined || options.limit !== undefined;
const searchUsers = search => {
  const term = String(search || '').trim().slice(0, 100);
  if (!term) return {};
  const expression = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const fields = ['name', 'ownerName', 'businessName', 'email', 'mobile', 'phone', 'vendorAddress.area'];
  const matches = fields.map(field => ({ [field]: expression }));
  if (/^[a-f\d]{24}$/i.test(term)) matches.push({ _id: term });
  return { $or: matches };
};

export const getAllUsers = async (role, options = {}) => {
  const query = { isDeleted: { $ne: true } };
  if (role) {
    const normalized = String(role).toUpperCase();
    // Vendor portal users may be stored as VENDOR (registration) or legacy B2B_CUSTOMER
    if (normalized === ROLES.VENDOR || normalized === ROLES.B2B_CUSTOMER) {
      query.role = { $in: [ROLES.VENDOR, ROLES.B2B_CUSTOMER] };
    } else {
      query.role = normalized;
    }
  }
  if (hasPage(options)) {
    const roleScope = { ...query };
    Object.assign(query, searchUsers(options.search));
    if (Object.values(USER_STATUS).includes(options.status)) query.status = options.status;
    if (options.status === 'restricted') query.status = { $in: ['REJECTED', 'SUSPENDED'] };
    const { page, limit, skip } = parsePaginationParams({ ...options, limit: options.limit ?? 10 });
    const [users, total, statuses] = await Promise.all([
      User.find(query).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(query),
      options.summary === 'true' ? User.aggregate([{ $match: roleScope }, { $group: { _id: '$status', count: { $sum: 1 } } }]) : null,
    ]);
    return { users, pagination: buildPaginationMeta(page, limit, total),
      ...(statuses && { summary: Object.fromEntries(statuses.map(row => [row._id, row.count])) }) };
  }
  if (query.role === ROLES.DELIVERY_PARTNER) {
    const [partners, workload] = await Promise.all([
      User.find(query).select('name mobile status profileImage serviceArea vehicleType').sort({ name: 1 }).lean(),
      Logistics.aggregate([
        { $match: { deliveryPartnerId: { $ne: null }, status: { $in: ['ASSIGNED', 'ACCEPTED', 'PICKED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'COMPLETED', 'FAILED'] } } },
        { $group: { _id: '$deliveryPartnerId',
          currentDeliveries: { $sum: { $cond: [{ $in: ['$status', ['ASSIGNED', 'ACCEPTED', 'PICKED', 'OUT_FOR_DELIVERY']] }, 1, 0] } },
          completedDeliveries: { $sum: { $cond: [{ $in: ['$status', ['DELIVERED', 'COMPLETED']] }, 1, 0] } },
          failedDeliveries: { $sum: { $cond: [{ $eq: ['$status', 'FAILED'] }, 1, 0] } },
        } },
      ]),
    ]);
    const counts = new Map(workload.map(({ _id, ...values }) => [String(_id), values]));
    return partners.map((partner) => ({ ...partner, currentDeliveries: 0, completedDeliveries: 0, failedDeliveries: 0, ...counts.get(String(partner._id)) }));
  }
  return User.find(query).sort({ createdAt: -1 }).lean();
};

export const createB2BCustomer = async (data) => {
  const hashedPassword = await hashPassword(data.password);
  const user = await User.create({
    ...data,
    password: hashedPassword,
    role: ROLES.B2B_CUSTOMER,
    status: USER_STATUS.ACTIVE,
    availableCredit: data.creditLimit || 50000,
    isVerified: true
  });
  return user;
};

export const createDeliveryPartner = async (data) => {
  const hashedPassword = await hashPassword(data.password);
  const user = await User.create({
    ...data,
    password: hashedPassword,
    role: ROLES.DELIVERY_PARTNER,
    status: USER_STATUS.ACTIVE,
    isVerified: true
  });
  return user;
};

const mapPendingUser = (user) => ({
  id: user._id,
  name: user.name || 'Unknown',
  email: user.email || 'N/A',
  mobile: user.mobile || 'N/A',
  role: user.role || 'N/A',
  status: user.status,
  createdAt: user.createdAt || new Date(),
});

export const getPendingUsers = async ({ includeVendors = true, ...options } = {}) => {
  const match = {
    status: USER_STATUS.PENDING,
    role: { $nin: includeVendors ? [ROLES.SUPER_ADMIN] : [ROLES.SUPER_ADMIN, ROLES.VENDOR] },
    isDeleted: { $ne: true },
  };
  const paginated = hasPage(options);
  const { page, limit, skip } = parsePaginationParams({ ...options, limit: options.limit ?? 10 });
  if (paginated) {
    Object.assign(match, searchUsers(options.search));
    if (Object.values(ROLES).includes(options.role)) {
      match.role.$in = options.role === ROLES.VENDOR ? [ROLES.VENDOR, ROLES.B2B_CUSTOMER] : [options.role];
    }
  }
  const search = User.find(match).sort({ createdAt: -1, _id: -1 });
  const [users, total] = await Promise.all([
    paginated ? search.skip(skip).limit(limit) : search,
    paginated ? User.countDocuments(match) : null,
  ]);

  const rows = users.map((user) => ({
    ...mapPendingUser(user),
    type: 'REGISTRATION',
    title: `${user.name || 'Unknown'} (${user.role || 'User'})`,
    addresses: user.addresses || [],
    creditLimit: user.creditLimit || 0,
    availableCredit: user.availableCredit || 0,
    ...(user.role === ROLES.VENDOR && {
      businessName: user.businessName,
      ownerName: user.ownerName,
      gstNumber: user.gstNumber,
      vendorAddress: user.vendorAddress,
      applicationReference: vendorApplicationDetails(user).reference,
    }),
  }));
  return paginated ? { users: rows, pagination: buildPaginationMeta(page, limit, total) } : rows;
};

export async function updateVendorContact(id, data) {
  const changes = { ...data, ...(data.mobile && { phone: data.mobile }) };
  try {
    const user = await User.findOneAndUpdate({ _id: id, role: { $in: [ROLES.VENDOR, ROLES.B2B_CUSTOMER] } },
      { $set: changes }, { returnDocument: 'after', runValidators: true });
    if (!user) throw new NotFoundError('Vendor account not found');
    return user;
  } catch (error) {
    if (error.code === 11000) throw new AppError('Email or mobile already exists', 409);
    throw error;
  }
}

export const getPendingAdmins = async () => {
  const users = await User.find({
    status: USER_STATUS.PENDING,
    role: ROLES.ADMIN,
    isDeleted: { $ne: true },
  }).sort({ createdAt: -1 });

  return users.map(mapPendingUser);
};

export const getAdminApprovals = async () => {
  const users = await User.find({
    role: ROLES.ADMIN,
    isDeleted: { $ne: true },
  }).sort({ createdAt: -1 });

  return users.map(mapPendingUser);
};

export const changeUserStatus = async (userId, status, actor, rejectionReason) => {
  const actorId = actor?._id;
  const previous = await User.findOne({ _id: userId, isDeleted: { $ne: true } }).select('role status');
  if (!previous) throw new NotFoundError('User not found');
  if (previous?.role === ROLES.SUPER_ADMIN) throw new AppError('A Super Admin account cannot be changed through this endpoint.', 403);
  if (previous.role === ROLES.VENDOR) {
    if (actor?.role !== ROLES.SUPER_ADMIN) throw new AppError('Only Super Admin may change a Vendor account status.', 403);
    const transitions = { PENDING: ['ACTIVE', 'REJECTED'], ACTIVE: ['SUSPENDED'], SUSPENDED: ['ACTIVE'], INACTIVE: ['ACTIVE'] };
    if (previous.status === status) return User.findById(userId);
    if (!transitions[previous.status]?.includes(status)) throw new AppError('This account cannot move to the requested status.', 409);
    const reason = typeof rejectionReason === 'string' ? rejectionReason.trim() : '';
    if (status === 'REJECTED' && (reason.length < 3 || reason.length > 500)) {
      throw new AppError('Enter a customer-facing rejection reason between 3 and 500 characters.', 400);
    }
    const user = await User.findOneAndUpdate({ _id: userId, status: previous.status, role: ROLES.VENDOR, isDeleted: { $ne: true } },
      { $set: { status, activeSessionId: null, ...(status === 'REJECTED' && { vendorRejectionReason: reason }) } },
      { returnDocument: 'after', runValidators: true });
    if (!user) throw new AppError('The account status changed. Refresh and review it again.', 409);
    const eventType = status === 'REJECTED' ? 'USER_REJECTED' : previous.status === 'PENDING' ? 'USER_APPROVED' : 'USER_ACCOUNT_STATUS_CHANGED';
    const title = status === 'REJECTED' ? 'Application declined' : status === 'SUSPENDED' ? 'Account suspended'
      : previous.status === 'PENDING' ? 'Application approved' : 'Account reactivated';
    await Promise.allSettled([
      Audit.create({ userId: actorId, role: actor.role, action: eventType, entity: 'USER', entityId: user._id,
        details: title, data: { from: previous.status, to: status } }),
      publishSuperAdminEvent(eventType, { entityType: 'USER', entityId: user._id, actorId, status,
        businessKey: `vendor-status:${user.updatedAt.getTime()}`, message: title }),
      sendNotification({ force: true, userId: user._id, type: 'SYSTEM', category: 'SYSTEM', eventType,
        title, message: status === 'REJECTED' ? reason : title, actionUrl: '/vendor/profile', eventKey: `vendor-status:${user._id}:${user.updatedAt.getTime()}` }),
    ]);
    return user;
  }
  const user = await adminRepo.updateUserStatus(userId, status);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  if (previous?.status !== user.status) {
    const event = user.status === USER_STATUS.ACTIVE ? 'USER_APPROVED'
      : user.status === USER_STATUS.REJECTED ? 'USER_REJECTED' : 'USER_ACCOUNT_STATUS_CHANGED';
    await publishSuperAdminEvent(event, { entityType: 'USER', entityId: user._id, actorId, status: user.status,
      businessKey: `status:${user.updatedAt.getTime()}`, message: `An account moved to ${user.status.toLowerCase()}.` });
  }
  return user;
};

export const getStats = async () => {
  const activeDeliveryStatuses = [
    DELIVERY_STATUS.ASSIGNED,
    DELIVERY_STATUS.ACCEPTED,
    DELIVERY_STATUS.PICKED,
    DELIVERY_STATUS.OUT_FOR_DELIVERY,
  ];

  const [
    totalUsers,
    totalOrders,
    totalAdmins,
    totalVendors,
    totalDeliveryPartners,
    pendingApprovals,
    pendingOrders,
    codOrders,
    paidOrders,
    unassignedDeliveries,
    activeDeliveries,
    deliveryRejections,
    lowStock,
  ] = await Promise.all([
    User.countDocuments({ isDeleted: { $ne: true } }),
    Order.countDocuments(),
    User.countDocuments({ role: ROLES.ADMIN, isDeleted: { $ne: true } }),
    User.countDocuments({
      role: { $in: [ROLES.VENDOR, ROLES.B2B_CUSTOMER] },
      isDeleted: { $ne: true },
    }),
    User.countDocuments({ role: ROLES.DELIVERY_PARTNER, isDeleted: { $ne: true } }),
    User.countDocuments({
      status: USER_STATUS.PENDING,
      role: { $ne: ROLES.SUPER_ADMIN },
      isDeleted: { $ne: true },
    }),
    Order.countDocuments({ status: { $in: ['CREATED', 'PENDING', 'PENDING_PAYMENT'] } }),
    Order.countDocuments({ paymentMethod: 'COD' }),
    Order.countDocuments({ paymentStatus: 'PAID' }),
    Logistics.countDocuments({
      status: { $in: [DELIVERY_STATUS.PENDING, DELIVERY_STATUS.REJECTED] },
      $or: [{ deliveryPartnerId: { $exists: false } }, { deliveryPartnerId: null }],
    }),
    Logistics.countDocuments({ status: { $in: activeDeliveryStatuses } }),
    Logistics.countDocuments({ status: DELIVERY_STATUS.REJECTED }),
    Inventory.countDocuments({ $expr: { $lte: ['$stock', '$reorderLevel'] } }),
  ]);

  return {
    totalUsers,
    totalAdmins,
    totalOrders,
    totalVendors,
    totalDeliveryPartners,
    pendingApprovals,
    pendingOrders,
    codOrders,
    paidOrders,
    unassignedDeliveries,
    activeDeliveries,
    deliveryRejections,
    lowStock,
    // revenue intentionally omitted for Admins; financials are Super Admin-only
  };
};

export const updateUserCredit = async (userId, creditLimit) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Calculate the difference to adjust available credit
  const diff = creditLimit - user.creditLimit;
  user.creditLimit = creditLimit;
  user.availableCredit = (user.availableCredit || 0) + diff;

  await user.save();

  return user;
};
