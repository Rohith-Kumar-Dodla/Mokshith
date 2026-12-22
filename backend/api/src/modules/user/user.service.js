import AppError from '../../errors/AppError.js';
import * as repo from './user.repository.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import User from './user.model.js';
import { ROLES } from '../../constants/roles.js';
import { USER_STATUS } from '../../constants/userStatus.js';
import { syncLegacyAddressFromVendorAddress } from '../../utils/vendorAddress.utils.js';
import { addressFingerprint, geocodeAddress, hasValidCoordinates } from '../../services/geocoding.service.js';

export const getActiveSessions = async (userId) => {
  const user = await repo.findById(userId);
  if (!user) throw new AppError('User not found', 404);

  return user.activeSessions || [];
};

export const logoutFromAllDevices = async (userId) => {
  const user = await repo.findById(userId);
  if (!user) throw new AppError('User not found', 404);

  // Clear refresh token and all active sessions
  await repo.updateUserById(userId, { 
    refreshToken: null,
    activeSessions: [] 
  });
};

// Allowed update fields (security)
const ALLOWED_PROFILE_FIELDS = [
  'name',
  'email',
  'mobile',
  'profileImage',
  'profileImagePublicId',
  'phone',
  'address',
  'companyName',
  'gstNumber',
  'businessName',
  'businessAddress',
  'ownerName',
  'vendorAddress',
  'upiId',
  'qrImage',
  'qrImagePublicId',
  'vehicleType',
  'vehicleNumber',
  'licenseNumber',
];

export const getProfile = async (userId) => {
  const user = await repo.findById(userId);

  if (!user) throw new AppError('User not found', 404);

  return user;
};

export const updateProfile = async (userId, data) => {
  const current = await repo.findById(userId);
  if (!current) throw new AppError('User not found', 404);
  const filteredData = {};
  const fields = current.role === ROLES.ADMIN ? ['name', 'profileImage', 'profileImagePublicId'] : ALLOWED_PROFILE_FIELDS;

  // 🔥 Prevent updating restricted fields
  for (const key of fields) {
    if (data[key] !== undefined) {
      filteredData[key] = data[key];
    }
  }

  if (filteredData.gstNumber) {
    const normalizedGst = filteredData.gstNumber.trim().toUpperCase();
    const existingGst = await User.findOne({
      gstNumber: normalizedGst,
      _id: { $ne: userId },
      isDeleted: { $ne: true },
    });
    if (existingGst) {
      throw new AppError('GST number already registered', 400);
    }
    filteredData.gstNumber = normalizedGst;
  }

  if (filteredData.vendorAddress) {
    const previousUser = await repo.findById(userId);
    const incomingAddress = { ...filteredData.vendorAddress };
    const incomingHash = addressFingerprint(incomingAddress);
    const previousLocation = previousUser?.vendorAddress?.location;
    if (hasValidCoordinates(previousLocation) && previousLocation.addressHash === incomingHash) {
      incomingAddress.location = previousLocation;
    } else if (process.env.NODE_ENV !== 'test') {
      const geocoded = await geocodeAddress(incomingAddress);
      incomingAddress.location = { ...geocoded, geocodedAt: new Date() };
    }
    filteredData.vendorAddress = incomingAddress;
    const legacyAddress = syncLegacyAddressFromVendorAddress(incomingAddress);
    filteredData.businessAddress = legacyAddress;
    filteredData.address = legacyAddress;
  }

  if ([ROLES.ADMIN, ROLES.VENDOR].includes(current.role) && ['email', 'mobile', 'phone'].some((field) =>
    Object.hasOwn(data, field) && String(data[field]) !== String(current[field] ?? ''))) {
    throw new AppError('Use verified account support to change a registered email or mobile number.', 403);
  }
  if (!Object.keys(filteredData).length) return current;
  const user = await repo.updateUserById(userId, filteredData);
  if (user && current.role === ROLES.ADMIN && fields.some((field) => Object.hasOwn(filteredData, field) && user[field] !== current[field])) {
    await publishSuperAdminEvent('PRIVILEGED_PROFILE_UPDATED', {
      entityType: 'USER', entityId: user._id, actorId: user._id, businessKey: user.updatedAt.getTime(),
      message: 'An Admin updated personal profile information.',
    });
  }

  if (!user) throw new AppError('User not found', 404);

  return user;
};

// ADMIN
export const getAllUsers = async (query) => {
  const { page = 1, limit = 10, search } = query;

  const skip = (page - 1) * limit;

  let filter = {};

  if (search) {
    // Sanitize search input to prevent ReDoS / regex injection
    const sanitized = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: sanitized, $options: 'i' } },
      { email: { $regex: sanitized, $options: 'i' } },
      { mobile: { $regex: sanitized, $options: 'i' } },
    ];
  }

  const users = await repo.findAll(filter, {
    skip,
    limit: Number(limit),
    sort: { createdAt: -1 },
  });

  const total = await repo.countUsers(filter);

  return {
    users,
    total,
    page: Number(page),
    pages: Math.ceil(total / limit),
  };
};

export const getUserById = async (id) => {
  const user = await repo.findById(id);

  if (!user) throw new AppError('User not found', 404);

  return user;
};

export const deleteUser = async (id, version) => {
  const existing = await User.findById(id).select('role');
  if (existing?.role === ROLES.SUPER_ADMIN) throw new AppError('A Super Admin account cannot be deleted through user management.', 403);
  const user = await repo.updateUserById(id, { isDeleted: true, status: USER_STATUS.INACTIVE, activeSessionId: null },
    { ...version, role: { $ne: ROLES.SUPER_ADMIN } });
  if (!user && version) throw new AppError('Account changed before deletion', 409, 'DELETE_TARGET_STALE');

  if (!user) throw new AppError('User not found', 404);

  return user;
};
