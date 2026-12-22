import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './user.service.js';
import { successResponse } from '../../utils/responseHandler.js';
import { uploadFile } from '../../services/fileUpload.service.js';
import { logger } from '../../config/logger.js';
import { vendorApplicationDetails } from '../auth/vendorApplication.js';
import { logAction } from '../audit/audit.service.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';

export const getProfile = asyncHandler(async (req, res) => {
  logger.debug('User.getProfile - incoming', { userId: req.user?.id, ip: req.ip, path: req.path, origin: req.headers.origin });
  const user = await service.getProfile(req.user.id);
  res.set('Cache-Control', 'private, no-store');
  successResponse(res, user.role === 'VENDOR' ? {
    ...user.toJSON(), vendorReference: vendorApplicationDetails(user).reference,
  } : user);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const profile = { ...req.body };
  delete profile.profileImage;
  delete profile.profileImagePublicId;
  const user = await service.updateProfile(req.user.id, profile);
  successResponse(res, user, 'Profile updated');
});

// ADMIN
export const getAllUsers = asyncHandler(async (req, res) => {
  const data = await service.getAllUsers(req.query);
  successResponse(res, data);
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await service.getUserById(req.params.id);
  successResponse(res, user);
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await service.deleteUser(req.params.id);
  await logAction({ userId: req.user._id, action: 'DELETE_USER', entity: 'User', entityId: user._id,
    details: 'Account removed from active management', ip: req.ip }).catch(() => {});
  await publishSuperAdminEvent('USER_ACCOUNT_STATUS_CHANGED', { entityType: 'USER', entityId: user._id, actorId: req.user._id,
    businessKey: 'deleted', status: user.status, message: 'An account was removed from active management.' });
  successResponse(res, user, 'User deleted');
});

export const getActiveSessions = asyncHandler(async (req, res) => {
  const sessions = await service.getActiveSessions(req.user.id);
  successResponse(res, sessions);
});

export const updateProfileImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please upload a file' });
  }

  const uploadResult = await uploadFile(req.file, 'profiles');
  const user = await service.updateProfile(req.user.id, {
    profileImage: uploadResult.url,
    profileImagePublicId: uploadResult.publicId,
  });

  successResponse(res, user, 'Profile image updated');
});
