import { asyncHandler } from '../../utils/asyncHandler.js';
import * as adminService from './admin.service.js';
import { successResponse } from '../../utils/responseHandler.js';

export const getUsers = asyncHandler(async (req, res) => {
  const { role } = req.query;
  const users = await adminService.getAllUsers(role, req.query);
  successResponse(res, users);
});

export const updateVendorContact = asyncHandler(async (req, res) => {
  successResponse(res, await adminService.updateVendorContact(req.params.id, req.body), 'Vendor updated');
});

export const createB2BCustomer = asyncHandler(async (req, res) => {
  const user = await adminService.createB2BCustomer(req.body);
  successResponse(res, user, 'B2B Customer created successfully', 201);
});

export const createDeliveryPartner = asyncHandler(async (req, res) => {
  const user = await adminService.createDeliveryPartner(req.body);
  successResponse(res, user, 'Delivery Partner created successfully', 201);
});

export const getApprovals = asyncHandler(async (req, res) => {
  const users = await adminService.getPendingUsers({ includeVendors: req.user?.role === 'SUPER_ADMIN' });
  successResponse(res, users);
});

export const approveUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = await adminService.changeUserStatus(id, 'ACTIVE', req.user);
  successResponse(res, user, 'User approved successfully');
});

export const rejectUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = await adminService.changeUserStatus(id, 'REJECTED', req.user, req.body?.rejectionReason);
  successResponse(res, user, 'User rejected successfully');
});

export const getStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getStats();
  successResponse(res, stats);
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const user = await adminService.changeUserStatus(id, status, req.user);

  successResponse(res, user, 'User updated successfully');
});

export const updateUserCredit = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { creditLimit } = req.body;

  const user = await adminService.updateUserCredit(id, creditLimit);

  successResponse(res, user, 'User credit updated successfully');
});
