import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './support.service.js';
import { successResponse } from '../../utils/responseHandler.js';
import { getPlatformSettings } from '../platformSettings/platformSettings.service.js';

export const getContactInfo = asyncHandler(async (req, res) => {
  const settings = await getPlatformSettings();
  successResponse(res, {
    supportPhone: settings.supportPhone || '',
    supportEmail: settings.supportEmail || '',
  });
});

export const createTicket = asyncHandler(async (req, res) => {
  const ticket = await service.createTicket(req.user, req.body);
  successResponse(res, ticket, 'Support ticket created successfully', 201);
});

export const getMyTickets = asyncHandler(async (req, res) => {
  const tickets = await service.getMyTickets(req.user._id, req.query);
  successResponse(res, tickets);
});

export const getTicketById = asyncHandler(async (req, res) => {
  const ticket = await service.getTicketById(req.params.id, req.user);
  successResponse(res, ticket);
});

export const getAllTickets = asyncHandler(async (req, res) => {
  const data = await service.getAllTickets(req.query, req.user);
  successResponse(res, data);
});

export const replyToTicket = asyncHandler(async (req, res) => {
  const ticket = await service.replyToTicket(req.params.id, req.user, req.body);
  successResponse(res, ticket, 'Reply sent');
});

export const updateTicketStatus = asyncHandler(async (req, res) => {
  const ticket = await service.updateTicketStatus(
    req.params.id,
    req.body.status,
    req.user,
    req.body.priority,
    req.body.resolutionNote
  );
  successResponse(res, ticket, 'Ticket status updated');
});

export const markTicketRead = asyncHandler(async (req, res) => {
  successResponse(res, await service.markTicketRead(req.params.id, req.user, req.body.through));
});

export const getAssignableAdmins = asyncHandler(async (req, res) => {
  successResponse(res, await service.getAssignableAdmins());
});

export const assignTicket = asyncHandler(async (req, res) => {
  const ticket = await service.assignTicket(req.params.id, req.body.assigneeId, req.user);
  successResponse(res, ticket, 'Ticket assigned');
});
