import mongoose from 'mongoose';
import Support, { SUPPORT_STATUS } from './support.model.js';
import AppError from '../../errors/AppError.js';
import User from '../user/user.model.js';
import Order from '../order/order.model.js';
import { ROLES } from '../../constants/roles.js';
import { USER_STATUS } from '../../constants/userStatus.js';
import { sendNotification } from '../notification/notification.service.js';
import { notifyAssignedAdmin, publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { logger } from '../../config/logger.js';
import { logAction } from '../audit/audit.service.js';
import { emitToSocketAudience } from '../../config/realtime.js';

const idOf = (user) => user?._id || user?.id || user;
const isStaff = (user) => [ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(user.role);
const closed = [SUPPORT_STATUS.CLOSED, SUPPORT_STATUS.RESOLVED];
const activeStaff = { role: { $in: [ROLES.ADMIN, ROLES.SUPER_ADMIN] }, status: USER_STATUS.ACTIVE, isDeleted: { $ne: true } };
const ticketUrl = (ticket) => '/admin/support?ticketId=' + ticket._id;
const audit = (actor, ticket, action, details) => logAction({
  userId: idOf(actor), role: actor.role, action, entity: 'Support', entityId: ticket._id, details,
}).catch(() => {});

function emitSupportUpdate(ticket, event = 'support:updated', previousAssignee) {
  const actor = idOf(ticket.assignedAdmin);
  const payload = { ticketId: ticket._id, publicTicketId: ticket.ticketId, status: ticket.status, updatedAt: ticket.updatedAt };
  emitToSocketAudience(event, payload, [idOf(ticket.userId), actor, previousAssignee], { superAdmins: true });
}

function assertTicketAccess(ticket, user) {
  if (!ticket) throw new AppError('Ticket not found', 404);
  if (!isStaff(user) && String(idOf(ticket.userId)) !== String(idOf(user))) {
    throw new AppError('You do not have access to this ticket', 403);
  }
}

function monitor(ticket, event, actor, key, message) {
  return publishSuperAdminEvent(event, { entityType: 'SUPPORT', entityId: ticket._id, actorId: idOf(actor),
    businessKey: key, reference: ticket.ticketId, status: ticket.status, message });
}

function notifyAssignee(ticket, eventType, title, key) {
  return notifyAssignedAdmin(idOf(ticket.assignedAdmin), {
    type: 'SYSTEM', category: 'SYSTEM', eventType, entityType: 'SUPPORT', entityId: ticket._id,
    title, message: 'Support ticket ' + ticket.ticketId + ' needs your attention.', actionUrl: ticketUrl(ticket),
    eventKey: eventType + ':' + ticket._id + ':' + key,
  });
}

function notifyCustomer(ticket, title, message, key) {
  return sendNotification({
    userId: idOf(ticket.userId), title, message, type: 'SYSTEM', category: 'SUPPORT',
    actionUrl: '/vendor/support?ticketId=' + ticket._id, eventKey: 'support:' + ticket._id + ':' + key,
  }).catch((err) => logger.warn('Support customer notification failed', { errorName: err.name }));
}

export const createTicket = async (user, data) => {
  const userId = idOf(user);
  if (data.relatedOrder && !await Order.exists({ _id: data.relatedOrder, userId })) {
    throw new AppError('Select an order belonging to your account.', 403);
  }
  const message = data.message?.trim();
  if (!message) throw new AppError('Message is required', 400);
  const now = new Date();
  const ticket = await Support.create({
    userId, subject: data.subject?.trim() || 'Support Request', category: data.category || 'GENERAL',
    description: message, message, messages: [{ sender: userId, senderRole: user.role, message,
      attachments: data.attachments || [], createdAt: now }],
    lastMessage: message, lastMessageAt: now, lastCustomerMessageAt: now, priority: data.priority || 'MEDIUM',
    status: SUPPORT_STATUS.OPEN,
    relatedOrder: data.relatedOrder || null, relatedPayment: data.relatedPayment || null,
    relatedDelivery: data.relatedDelivery || null, relatedProduct: data.relatedProduct || null,
  });
  await audit(user, ticket, 'SUPPORT_TICKET_CREATED', 'Support ticket created');
  await monitor(ticket, 'SUPPORT_TICKET_CREATED', user, 'created', 'A customer opened a support ticket.');
  emitSupportUpdate(ticket, 'support:created');
  return ticket;
};

export const getMyTickets = async (userId, query = {}) => {
  const match = { userId };
  const tickets = Support.find(match).select('-staffRead').sort({ updatedAt: -1, _id: -1 });
  if (query.page === undefined && query.limit === undefined) return tickets;
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const [rows, total] = await Promise.all([tickets.skip((page - 1) * limit).limit(limit), Support.countDocuments(match)]);
  return { tickets: rows, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } };
};

export const getTicketById = async (ticketId, user) => {
  const ticket = await Support.findById(ticketId).select('-staffRead')
    .populate('userId', 'name email mobile businessName')
    .populate('assignedAdmin', 'name')
    .populate('messages.sender', 'name role');
  assertTicketAccess(ticket, user);
  return ticket;
};

export const getAllTickets = async (filters = {}, user) => {
  const { status = 'all', priority = 'all', search = '', assignee, page = 1, limit = 20 } = filters;
  const query = {};
  if (status !== 'all') query.status = status;
  if (priority !== 'all') query.priority = priority;
  if (assignee === 'unassigned') query.assignedAdmin = null;
  else if (assignee) query.assignedAdmin = new mongoose.Types.ObjectId(assignee);
  if (search.trim()) {
    const term = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const matchingUsers = await User.find({ $or: [{ name: term }, { email: term }, { businessName: term }] }).distinct('_id');
    query.$or = [{ subject: term }, { ticketId: term }, { lastMessage: term }, { userId: { $in: matchingUsers } }];
  }

  const staffId = String(idOf(user));
  const unreadExpression = { $gt: ['$lastCustomerMessageAt', { $ifNull: ['$staffRead.' + staffId, new Date(0)] }] };
  const skip = (Number(page) - 1) * Number(limit);
  const [tickets, total, summary] = await Promise.all([
    Support.aggregate([
      { $match: query }, { $sort: { updatedAt: -1, _id: -1 } }, { $skip: skip }, { $limit: Number(limit) },
      { $set: { isUnread: unreadExpression } }, { $unset: ['messages', 'staffRead'] },
    ]),
    Support.countDocuments(query),
    Support.aggregate([{ $group: {
      _id: null, total: { $sum: 1 },
      open: { $sum: { $cond: [{ $eq: ['$status', 'OPEN'] }, 1, 0] } },
      inProgress: { $sum: { $cond: [{ $eq: ['$status', 'IN_PROGRESS'] }, 1, 0] } },
      waiting: { $sum: { $cond: [{ $eq: ['$status', 'WAITING_FOR_VENDOR'] }, 1, 0] } },
      resolved: { $sum: { $cond: [{ $in: ['$status', closed] }, 1, 0] } },
      highPriority: { $sum: { $cond: [{ $in: ['$priority', ['HIGH', 'URGENT']] }, 1, 0] } },
      unreadTickets: { $sum: { $cond: [unreadExpression, 1, 0] } },
    } }]),
  ]);
  await Support.populate(tickets, [
    { path: 'userId', select: 'name businessName' }, { path: 'assignedAdmin', select: 'name' },
  ]);
  return { tickets, summary: summary[0] || {}, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) || 1 } };
};

export async function markTicketRead(ticketId, user, through) {
  const ticket = await Support.findById(ticketId).select('lastCustomerMessageAt');
  if (!ticket) throw new AppError('Ticket not found', 404);
  if (ticket.lastCustomerMessageAt) {
    await Support.updateOne({ _id: ticket._id }, { $max: { ['staffRead.' + idOf(user)]: new Date(Math.min(ticket.lastCustomerMessageAt, through)) } }, { timestamps: false });
  }
  return { read: true };
}

export const replyToTicket = async (ticketId, user, data) => {
  const ticket = await Support.findById(ticketId).select('-staffRead');
  assertTicketAccess(ticket, user);
  const actor = idOf(user);
  const staff = isStaff(user);
  if (data.messageKey && ticket.messages.some((entry) => entry.messageKey === data.messageKey && String(entry.sender) === String(actor))) {
    return getTicketById(ticket._id, user);
  }
  if (closed.includes(ticket.status)) throw new AppError('Reopen this ticket before adding a reply.', 409);
  const message = data.message?.trim();
  if (!message) throw new AppError('Message is required', 400);

  const now = new Date();
  const nextStatus = staff ? SUPPORT_STATUS.WAITING_FOR_VENDOR : SUPPORT_STATUS.IN_PROGRESS;
  const filter = { _id: ticket._id, __v: ticket.__v, status: ticket.status };
  const patch = { lastMessage: message, message, lastMessageAt: now, status: nextStatus };
  if (staff && !ticket.assignedAdmin) patch.assignedAdmin = actor;
  if (!staff) patch.lastCustomerMessageAt = now;
  const updated = await Support.findOneAndUpdate(filter, {
    $push: { messages: { sender: actor, senderRole: user.role, message, messageKey: data.messageKey, attachments: data.attachments || [], createdAt: now } },
    $set: patch, $inc: { __v: 1 },
  }, { returnDocument: 'after', runValidators: true });
  if (!updated) {
    if (data.messageKey && await Support.exists({ _id: ticketId, messages: { $elemMatch: { sender: actor, messageKey: data.messageKey } } })) {
      return getTicketById(ticketId, user);
    }
    throw new AppError('The conversation changed. Refresh and retry your reply.', 409);
  }

  await audit(user, updated, staff ? 'SUPPORT_ADMIN_REPLIED' : 'SUPPORT_TICKET_REPLIED', 'Support ticket reply added');
  const key = String(updated.messages.at(-1)._id);
  if (staff) await notifyCustomer(updated, 'Support replied', 'There is a new reply to your support ticket.', key);
  else {
    await notifyAssignee(updated, 'SUPPORT_CUSTOMER_REPLIED', 'Customer replied', key);
    await monitor(updated, 'SUPPORT_CUSTOMER_REPLIED', user, key, 'A customer replied to a support ticket.');
  }
  emitSupportUpdate(updated, 'support:message');
  return getTicketById(updated._id, user);
};

export const updateTicketStatus = async (ticketId, status, admin, priority, resolutionNote) => {
  const ticket = await Support.findById(ticketId);
  assertTicketAccess(ticket, admin);
  const next = { status, closedAt: closed.includes(status) ? ticket.closedAt || new Date() : null };
  if (priority) next.priority = priority;
  if (!ticket.assignedAdmin) next.assignedAdmin = idOf(admin);
  if (resolutionNote) next.resolutionNote = resolutionNote;
  if (ticket.status === status && (!priority || priority === ticket.priority) && !resolutionNote) return getTicketById(ticketId, admin);

  const updated = await Support.findOneAndUpdate({ _id: ticketId, __v: ticket.__v }, { $set: next, $inc: { __v: 1 } }, { returnDocument: 'after' });
  if (!updated) throw new AppError('The ticket changed. Refresh and try again.', 409);
  const event = status === SUPPORT_STATUS.RESOLVED ? 'SUPPORT_TICKET_RESOLVED'
    : closed.includes(ticket.status) && !closed.includes(status) ? 'SUPPORT_TICKET_REOPENED' : 'SUPPORT_TICKET_STATUS_CHANGED';
  await audit(admin, updated, event, 'Ticket status changed from ' + ticket.status + ' to ' + status);
  await monitor(updated, event, admin, String(updated.__v), 'Support ticket moved to ' + status.toLowerCase().replaceAll('_', ' ') + '.');
  if (ticket.status !== status) await notifyCustomer(updated, 'Support ticket status updated', 'Your ticket is now ' + status.toLowerCase().replaceAll('_', ' ') + '.', 'status:' + updated.__v);
  emitSupportUpdate(updated);
  return getTicketById(ticketId, admin);
};

export const getAssignableAdmins = async () => User.find(activeStaff).select('_id name email role').sort({ name: 1 }).lean();

export const assignTicket = async (ticketId, assigneeId, admin) => {
  const [assignee, ticket] = await Promise.all([
    User.findOne({ _id: assigneeId, ...activeStaff }).select('_id role').lean(),
    Support.findById(ticketId),
  ]);
  if (!assignee) throw new AppError('Assignee must be an active Admin or Super Admin', 400);
  assertTicketAccess(ticket, admin);
  if (String(ticket.assignedAdmin) === String(assignee._id)) return getTicketById(ticketId, admin);
  const updated = await Support.findOneAndUpdate({ _id: ticketId, __v: ticket.__v }, {
    $set: { assignedAdmin: assignee._id, ...(ticket.status === SUPPORT_STATUS.OPEN && { status: SUPPORT_STATUS.IN_PROGRESS }) },
    $inc: { __v: 1 },
  }, { returnDocument: 'after' });
  if (!updated) throw new AppError('The ticket changed. Refresh and try again.', 409);
  const event = assignee.role === ROLES.SUPER_ADMIN ? 'SUPPORT_TICKET_ESCALATED'
    : ticket.assignedAdmin ? 'SUPPORT_TICKET_REASSIGNED' : 'SUPPORT_TICKET_ASSIGNED';
  await audit(admin, updated, event, 'Ticket assigned to operator ' + assignee._id);
  await notifyAssignee(updated, event, 'Support ticket assigned', updated.__v);
  await monitor(updated, event, admin, String(updated.__v), 'A support ticket was assigned to an operator.');
  emitSupportUpdate(updated, 'support:updated', ticket.assignedAdmin);
  return getTicketById(ticketId, admin);
};
