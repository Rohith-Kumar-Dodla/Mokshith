import { asyncHandler } from '../../utils/asyncHandler.js';
import AppError from '../../errors/AppError.js';
import * as service from './notification.service.js';
import { successResponse } from '../../utils/responseHandler.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const data = await service.getNotifications(req.user.id, req.query);
  successResponse(res, data);
});

export const markAsRead = asyncHandler(async (req, res) => {
  const data = await service.markAsRead(req.params.id, req.user.id);
  if (!data) throw new AppError('Notification not found', 404);
  successResponse(res, data, 'Notification marked as read');
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  const data = await service.markAllAsRead(req.user.id);
  successResponse(res, data, 'All notifications marked as read');
});

export const getUnreadCount = asyncHandler(async (req, res) => {
  successResponse(res, await service.getUnreadCount(req.user.id));
});
