import mongoose from 'mongoose';
import * as repo from './superAdmin.repository.js';
import AppError from '../../errors/AppError.js';
import User from '../user/user.model.js';
import { ROLES } from '../../constants/roles.js';
import { USER_STATUS } from '../../constants/userStatus.js';
import { hashPassword } from '../../utils/hashPassword.js';
import { updateSetting, getAllSettings } from '../settings/settings.service.js';
import {
  getPlatformSettings,
  updatePlatformSettings,
} from '../platformSettings/platformSettings.service.js';
import Category from '../category/category.model.js';
import Audit from '../audit/audit.model.js';
import Order from '../order/order.model.js';
import { createCreditAccount } from '../credit/credit.service.js';
import { validatePassword } from '../../utils/passwordPolicy.js';
import { sendNotification } from '../notification/notification.service.js';
import { sendEmail } from '../../services/email.service.js';
import Supplier from '../supplier/supplier.model.js';
import { SUPPLIER_STATUS } from '../../constants/supplierStatus.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import * as categoryService from '../category/category.service.js';

export const getAllUsers = async () => {
  return repo.getAllUsers();
};

export const getAdmins = async (query = {}) => {
  return listStaffByRole(ROLES.ADMIN, query);
};

const listStaffByRole = async (role, { page = 1, limit = 10, search = '', status = 'all' } = {}) => {
  const filter = { role, isDeleted: { $ne: true } };

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (search) {
    const sanitized = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: sanitized, $options: 'i' } },
      { email: { $regex: sanitized, $options: 'i' } },
      { mobile: { $regex: sanitized, $options: 'i' } },
      { employeeId: { $regex: sanitized, $options: 'i' } },
      { serviceArea: { $regex: sanitized, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(filter),
  ]);

  return {
    users,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)) || 1,
  };
};

const ensureUniqueUserFields = async ({ email, mobile, excludeUserId = null }) => {
  const baseQuery = excludeUserId ? { _id: { $ne: excludeUserId } } : {};

  const existingEmail = await User.findOne({ email, ...baseQuery, isDeleted: { $ne: true } });
  if (existingEmail) {
    throw new AppError('User with this email already exists', 400);
  }

  const existingMobile = await User.findOne({ mobile, ...baseQuery, isDeleted: { $ne: true } });
  if (existingMobile) {
    throw new AppError('User with this mobile number already exists', 400);
  }
};

const sendStaffWelcome = async (user, roleLabel) => {
  try {
    await sendNotification({
      userId: user._id,
      title: 'Welcome to Mokshith Enterprises',
      message: `Your ${roleLabel} account has been created. You can sign in using your registered email.`,
      type: 'ACCOUNT',
    });
  } catch (err) {
    console.error('Failed to queue welcome notification:', err.message);
  }

  try {
    await sendEmail({
      to: user.email,
      subject: `Welcome — ${roleLabel} account created`,
      message: `Hello ${user.name},\n\nYour ${roleLabel} account has been created. Please sign in with your registered credentials.`,
    });
  } catch (err) {
    console.error('Failed to send welcome email:', err.message);
  }
};

export const createAdmin = async (data, creatorId, ip) => {
  const { name, email, password, mobile, employeeId, status = USER_STATUS.ACTIVE } = data;

  await ensureUniqueUserFields({ email, mobile });
  validatePassword(password, { name, email, mobile });

  const hashedPassword = await hashPassword(password);

  const admin = await User.create({
    name,
    email,
    mobile,
    phone: mobile,
    password: hashedPassword,
    role: ROLES.ADMIN,
    status,
    employeeId: employeeId || undefined,
    isVerified: true,
    lastPasswordChange: new Date(),
    passwordHistory: [{ hash: hashedPassword, changedAt: new Date() }],
  });

  // Log action
  await Audit.create({
    userId: creatorId,
    action: 'CREATE_ADMIN',
    entity: 'USER',
    entityId: admin._id,
    details: `Created admin: ${email}`,
    ip,
    severity: 'INFO'
  });

  // Create credit account for admin as well (optional, but consistent)
  try {
    await createCreditAccount(admin._id, 50000);
  } catch (err) {
    console.error('Failed to create credit account for admin:', err.message);
  }

  await sendStaffWelcome(admin, 'Admin');
  await publishSuperAdminEvent('ADMIN_CREATED', { entityType: 'USER', entityId: admin._id, actorId: creatorId, businessKey: 'created', message: `Admin “${admin.name}” was created.` });

  return admin;
};

const removeManagedAccount = (id, role, label, action, deleterId, ip) =>
  mongoose.connection.transaction(async session => {
    const user = await User.findOneAndUpdate({ _id: id, role },
      { isDeleted: true, status: USER_STATUS.INACTIVE, activeSessionId: null }, { session });
    if (!user) throw new AppError(`${label} not found`, 404);
    await new Audit({
      userId: deleterId, action, entity: 'USER', entityId: id,
      details: `Removed ${label.toLowerCase()}: ${user.email}`, ip, severity: 'WARNING',
    }).save({ session });
    return user;
  });

export const deleteAdmin = async (id, deleterId, ip) => {
  const user = await removeManagedAccount(id, ROLES.ADMIN, 'Admin', 'DELETE_ADMIN', deleterId, ip);
  await publishSuperAdminEvent('ADMIN_UPDATED', { entityType: 'USER', entityId: user._id, actorId: deleterId, businessKey: 'deleted', status: 'DEACTIVATED', message: `Admin “${user.name}” was disabled.` });

  return { message: 'Admin deleted successfully' };
};

export const updateAdmin = async (id, data, updaterId, ip) => {
  const user = await User.findById(id);
  if (!user || user.role !== ROLES.ADMIN) {
    throw new AppError('Admin not found', 404);
  }

  if (data.password) {
    validatePassword(data.password, {
      name: data.name || user.name,
      email: data.email || user.email,
      mobile: data.mobile || user.mobile,
    });
    data.password = await hashPassword(data.password);
  } else {
    delete data.password;
  }

  if (data.email || data.mobile) {
    await ensureUniqueUserFields({
      email: data.email || user.email,
      mobile: data.mobile || user.mobile,
      excludeUserId: id,
    });
  }

  const updatedAdmin = await User.findByIdAndUpdate(id, data, { new: true });

  // Log action
  await Audit.create({
    userId: updaterId,
    action: 'UPDATE_ADMIN',
    entity: 'USER',
    entityId: id,
    details: `Updated admin: ${user.email}`,
    ip,
    severity: 'INFO'
  });

  await publishSuperAdminEvent('ADMIN_UPDATED', { entityType: 'USER', entityId: updatedAdmin._id, actorId: updaterId, businessKey: String(updatedAdmin.updatedAt?.getTime?.() || Date.now()), status: updatedAdmin.status, message: `Admin “${updatedAdmin.name}” was updated.` });

  return updatedAdmin;
};

export const getDeliveryAgents = async (query = {}) => {
  return listStaffByRole(ROLES.DELIVERY_PARTNER, query);
};

export const createDeliveryAgent = async (data, creatorId, ip) => {
  const {
    name,
    email,
    password,
    mobile,
    vehicleType,
    vehicleNumber,
    serviceArea,
    status = USER_STATUS.ACTIVE,
  } = data;

  await ensureUniqueUserFields({ email, mobile });
  validatePassword(password, { name, email, mobile });

  const hashedPassword = await hashPassword(password);

  const agent = await User.create({
    name,
    email,
    mobile,
    phone: mobile,
    password: hashedPassword,
    role: ROLES.DELIVERY_PARTNER,
    status,
    vehicleType,
    vehicleNumber,
    serviceArea,
    isVerified: true,
    lastPasswordChange: new Date(),
    passwordHistory: [{ hash: hashedPassword, changedAt: new Date() }],
  });

  await Audit.create({
    userId: creatorId,
    action: 'CREATE_DELIVERY_AGENT',
    entity: 'USER',
    entityId: agent._id,
    details: `Created delivery agent: ${email}`,
    ip,
    severity: 'INFO',
  });

  await sendStaffWelcome(agent, 'Delivery Agent');
  await publishSuperAdminEvent('DELIVERY_PARTNER_CREATED', { entityType: 'USER', entityId: agent._id, actorId: creatorId, businessKey: 'created', message: `Delivery partner “${agent.name}” was created.` });

  return agent;
};

export const updateDeliveryAgent = async (id, data, updaterId, ip) => {
  const user = await User.findById(id);
  if (!user || user.role !== ROLES.DELIVERY_PARTNER) {
    throw new AppError('Delivery agent not found', 404);
  }

  if (data.password) {
    validatePassword(data.password, {
      name: data.name || user.name,
      email: data.email || user.email,
      mobile: data.mobile || user.mobile,
    });
    data.password = await hashPassword(data.password);
  } else {
    delete data.password;
  }

  if (data.email || data.mobile) {
    await ensureUniqueUserFields({
      email: data.email || user.email,
      mobile: data.mobile || user.mobile,
      excludeUserId: id,
    });
  }

  const updatedAgent = await User.findByIdAndUpdate(id, data, { new: true });

  await Audit.create({
    userId: updaterId,
    action: 'UPDATE_DELIVERY_AGENT',
    entity: 'USER',
    entityId: id,
    details: `Updated delivery agent: ${user.email}`,
    ip,
    severity: 'INFO',
  });

  await publishSuperAdminEvent('DELIVERY_PARTNER_UPDATED', { entityType: 'USER', entityId: updatedAgent._id, actorId: updaterId, businessKey: String(updatedAgent.updatedAt?.getTime?.() || Date.now()), status: updatedAgent.status, message: `Delivery partner “${updatedAgent.name}” was updated.` });

  return updatedAgent;
};

export const deleteDeliveryAgent = async (id, deleterId, ip) => {
  const user = await removeManagedAccount(id, ROLES.DELIVERY_PARTNER, 'Delivery agent', 'DELETE_DELIVERY_AGENT', deleterId, ip);
  await publishSuperAdminEvent('DELIVERY_PARTNER_UPDATED', { entityType: 'USER', entityId: user._id, actorId: deleterId,
    businessKey: 'deleted', status: USER_STATUS.INACTIVE, message: 'A delivery partner was removed from active management.' });
  return { message: 'Delivery agent deleted successfully' };
};

export const changeUserRole = async (userId, role, actorId, ip) => {
  if (!userId || !role) {
    throw new AppError('UserId and role required', 400);
  }

  const previous = await User.findById(userId).select('role isDeleted');
  if (!previous || previous.isDeleted) throw new AppError('User not found', 404);
  if (previous.role === ROLES.SUPER_ADMIN && role !== ROLES.SUPER_ADMIN) {
    throw new AppError('A Super Admin account cannot be demoted through user management.', 403);
  }
  const user = await User.findOneAndUpdate({ _id: userId, role: previous.role, isDeleted: { $ne: true } }, { role },
    { new: true, runValidators: true });
  if (!user) throw new AppError('The account role changed. Refresh and retry.', 409);
  if (user.role !== previous.role && actorId) {
    await Audit.create({ userId: actorId, action: 'USER_ROLE_CHANGED', entity: 'USER', entityId: user._id,
      details: `Account role changed from ${previous.role} to ${user.role}`, ip, severity: 'WARNING' });
    await publishSuperAdminEvent('USER_ROLE_CHANGED', { entityType: 'USER', entityId: user._id, actorId,
      businessKey: String(user.updatedAt.getTime()), message: 'An account role changed.' });
  }

  return user;
};

export const getSystemStats = async () => {
  return repo.getSystemStats();
};

export const getMetrics = async () => {
  const totalUsers = await User.countDocuments({ isDeleted: { $ne: true } });
  const activeVendors = await User.countDocuments({
    role: { $in: [ROLES.VENDOR, ROLES.B2B_CUSTOMER] },
    status: USER_STATUS.ACTIVE,
    isDeleted: { $ne: true },
  });
  
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  
  const ordersToday = await Order.countDocuments({
    createdAt: { $gte: startOfToday }
  });
  
  const revenueResult = await Order.aggregate([
    { $match: { createdAt: { $gte: startOfToday }, paymentStatus: 'PAID' } },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } }
  ]);
  const revenueToday = revenueResult[0]?.total || 0;
  
  const pendingApprovals = await User.countDocuments({
    status: USER_STATUS.PENDING,
    role: { $ne: ROLES.SUPER_ADMIN },
    isDeleted: { $ne: true }
  });

  return {
    totalUsers,
    activeVendors,
    ordersToday,
    revenueToday,
    pendingApprovals
  };
};

export const getAuditLogs = async (filters = {}) => {
  const query = {};
  
  if (filters.action) query.action = filters.action;
  if (filters.severity) query.severity = filters.severity;
  if (filters.userId) query.userId = filters.userId;
  
  return Audit.find(query)
    .sort({ createdAt: -1 })
    .limit(filters.limit || 100)
    .populate('userId', 'name email');
};

export const exportAuditLogs = async (filters = {}) => {
  const logs = await getAuditLogs({ ...filters, limit: 5000 });
  
  // Create CSV content
  const header = 'Timestamp,User,Email,Role,Action,Entity,Details,IP,Severity\n';
  const rows = logs.map(log => {
    return [
      log.createdAt.toISOString(),
      log.userId?.name || 'System',
      log.userId?.email || 'N/A',
      log.role || 'N/A',
      log.action,
      log.entity,
      `"${(log.details || '').replace(/"/g, '""')}"`,
      log.ip || 'N/A',
      log.severity
    ].join(',');
  }).join('\n');
  
  return header + rows;
};

export const getConfig = async () => {
  const settings = await getAllSettings();
  const platform = await getPlatformSettings();
  const config = settings.reduce((acc, s) => {
    acc[s.key] = s.value;
    return acc;
  }, {});

  return {
    ...config,
    maintenanceMode: platform.maintenanceMode,
    maintenanceMessage: platform.maintenanceMessage,
    supportPhone: platform.supportPhone,
    supportEmail: platform.supportEmail,
    platformUpdatedAt: platform.updatedAt,
    platformUpdatedBy: platform.updatedBy,
  };
};

export const updateConfig = async (config, userId, ip) => {
  const platformUpdates = {};

  if (typeof config.maintenanceMode === 'boolean') {
    platformUpdates.maintenanceMode = config.maintenanceMode;
  }
  if (typeof config.maintenanceMessage === 'string') {
    platformUpdates.maintenanceMessage = config.maintenanceMessage;
  }
  if (typeof config.supportPhone === 'string') {
    platformUpdates.supportPhone = config.supportPhone;
  }
  if (typeof config.supportEmail === 'string') {
    platformUpdates.supportEmail = config.supportEmail;
  }

  if (Object.keys(platformUpdates).length > 0) {
    await updatePlatformSettings(platformUpdates, userId);
    await Audit.create({
      userId,
      action: 'UPDATE_PLATFORM_SETTINGS',
      entity: 'PLATFORM_SETTINGS',
      details: `Updated platform settings: ${JSON.stringify(platformUpdates)}`,
      data: platformUpdates,
      ip,
      severity: 'WARNING',
    });
  }

  for (const [key, value] of Object.entries(config)) {
    if (
      key === 'maintenanceMode' ||
      key === 'maintenanceMessage' ||
      key === 'supportPhone' ||
      key === 'supportEmail'
    ) {
      continue;
    }

    await updateSetting(key, value);
    
    await Audit.create({
      userId,
      action: 'UPDATE_CONFIG',
      entity: 'SYSTEM_SETTINGS',
      details: `Updated ${key} to ${JSON.stringify(value)}`,
      data: { key, value },
      ip,
      severity: 'WARNING'
    });
  }
  if (Object.keys(config).length) await publishSuperAdminEvent('SETTINGS_CHANGED', { entityType: 'SYSTEM_SETTINGS', actorId: userId,
    entityKey: 'platform', businessKey: String(Date.now()), message: 'Platform configuration was updated.' });
  return getConfig();
};

export const getCategories = async () => {
  return Category.find();
};

export const createCategory = async (data, actorId) => {
  const category = await Category.create(data);
  await publishSuperAdminEvent('CATEGORY_CREATED', { entityType: 'CATEGORY', entityId: category._id, actorId, businessKey: 'created', message: `Category “${category.name}” was created.` });
  return category;
};

export const deleteCategory = async (id, actorId) => {
  await categoryService.deleteCategory(id, undefined, actorId);
  return { message: 'Category deleted successfully' };
};

export const updateCategory = async (id, data, actorId) => {
  const category = await Category.findByIdAndUpdate(id, data, { new: true });
  if (!category) throw new AppError('Category not found', 404);
  await publishSuperAdminEvent('CATEGORY_UPDATED', { entityType: 'CATEGORY', entityId: category._id, actorId, businessKey: String(category.updatedAt?.getTime?.() || Date.now()), message: `Category “${category.name}” was updated.` });
  return category;
};

export const createSupplierAccount = async (data, creatorId, ip) => {
  const { name, email, password, mobile, supplierName, companyName, contactPerson = '', businessAddress = '', gstNumber, status = USER_STATUS.ACTIVE } = data;
  await ensureUniqueUserFields({ email, mobile });
  validatePassword(password, { name, email, mobile });
  const hashedPassword = await hashPassword(password);
  const user = await User.create({ name, email, mobile, phone: mobile, password: hashedPassword, role: ROLES.SUPPLIER, status, isVerified: true, lastPasswordChange: new Date(), passwordHistory: [{ hash: hashedPassword, changedAt: new Date() }] });
  try {
    const supplier = await Supplier.create({ supplierName, companyName, contactPerson, phone: mobile, email, businessAddress, gstNumber: gstNumber || undefined, status: SUPPLIER_STATUS.ACTIVE, role: ROLES.SUPPLIER, userId: user._id, createdBy: creatorId || null });
    await Audit.create({ userId: creatorId, action: 'CREATE_SUPPLIER_ACCOUNT', entity: 'SUPPLIER', entityId: supplier._id, details: `Created supplier account: ${email}`, ip, severity: 'INFO' });
    await publishSuperAdminEvent('SUPPLIER_ACCOUNT_CREATED', { entityType: 'USER', entityId: supplier._id, actorId: creatorId,
      message: 'A supplier account was created.' });
    await sendStaffWelcome(user, 'Supplier');
    return { ...supplier.toObject(), userId: user._id };
  } catch (error) {
    await User.deleteOne({ _id: user._id });
    throw error;
  }
};
