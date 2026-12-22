import AppError from '../../errors/AppError.js';
import { ORDER_STATUS } from '../../constants/orderStatus.js';
import { DELIVERY_STATUS } from '../../constants/deliveryStatus.js';
import { assertInventoryClearedForFulfilment, validateTransition } from './order.workflow.js';
import { logger } from '../../config/logger.js';
import Order from './order.model.js';
import { emitToSocketAudience } from '../../config/realtime.js';
import { sendNotification } from '../notification/notification.service.js';

const CUSTOMER_STATUS_NOTICES = {
  CONFIRMED: ['Order confirmed', 'Your order has been confirmed.'],
  PROCESSING: ['Order processing', 'Your order is being prepared.'],
  PACKED: ['Order packed', 'Your order has been packed.'],
  SHIPPED: ['Order shipped', 'Your order has been shipped.'],
  OUT_FOR_DELIVERY: ['Out for delivery', 'Your order is out for delivery.'],
  DELIVERED: ['Order delivered', 'Your order has been delivered.'],
  CANCELLED: ['Order cancelled', 'Your order was cancelled.'],
};

export const LOGISTICS_TO_ORDER_STATUS = {
  [DELIVERY_STATUS.PENDING]: ORDER_STATUS.ASSIGNED,
  [DELIVERY_STATUS.ASSIGNED]: ORDER_STATUS.ASSIGNED,
  [DELIVERY_STATUS.ACCEPTED]: ORDER_STATUS.ACCEPTED,
  [DELIVERY_STATUS.PICKED]: ORDER_STATUS.PICKED_UP,
  [DELIVERY_STATUS.OUT_FOR_DELIVERY]: ORDER_STATUS.OUT_FOR_DELIVERY,
  [DELIVERY_STATUS.DELIVERED]: ORDER_STATUS.DELIVERED,
  [DELIVERY_STATUS.COMPLETED]: ORDER_STATUS.COMPLETED,
  [DELIVERY_STATUS.FAILED]: ORDER_STATUS.DELIVERY_FAILED,
  [DELIVERY_STATUS.CANCELLED]: ORDER_STATUS.CANCELLED,
};

const DELIVERY_PHASE_STATUSES = new Set([
  ORDER_STATUS.ASSIGNED,
  ORDER_STATUS.ACCEPTED,
  ORDER_STATUS.OUT_FOR_PICKUP,
  ORDER_STATUS.PICKED_UP,
  ORDER_STATUS.OUT_FOR_DELIVERY,
  ORDER_STATUS.DELIVERED,
  ORDER_STATUS.COMPLETED,
  ORDER_STATUS.DELIVERY_FAILED,
  ORDER_STATUS.CUSTOMER_UNAVAILABLE,
]);

const ORDER_PROGRESS_RANK = {
  [ORDER_STATUS.CREATED]: 0,
  [ORDER_STATUS.PENDING_PAYMENT]: 0,
  [ORDER_STATUS.PENDING]: 0,
  [ORDER_STATUS.FAILED]: -1,
  [ORDER_STATUS.CANCELLED]: -1,
  [ORDER_STATUS.CONFIRMED]: 10,
  [ORDER_STATUS.PROCESSING]: 20,
  [ORDER_STATUS.PACKED]: 30,
  [ORDER_STATUS.READY_TO_DISPATCH]: 40,
  [ORDER_STATUS.SHIPPED]: 50,
  [ORDER_STATUS.ASSIGNED]: 60,
  [ORDER_STATUS.ACCEPTED]: 70,
  [ORDER_STATUS.OUT_FOR_PICKUP]: 75,
  [ORDER_STATUS.PICKED_UP]: 80,
  [ORDER_STATUS.OUT_FOR_DELIVERY]: 90,
  [ORDER_STATUS.DELIVERED]: 100,
  [ORDER_STATUS.COMPLETED]: 110,
  [ORDER_STATUS.RETURNED]: 120,
  [ORDER_STATUS.REFUNDED]: 130,
  [ORDER_STATUS.DELIVERY_FAILED]: -2,
  [ORDER_STATUS.CUSTOMER_UNAVAILABLE]: -2,
  [ORDER_STATUS.REJECTED]: -2,
};

export function mapLogisticsStatusToOrderStatus(logisticsStatus) {
  return LOGISTICS_TO_ORDER_STATUS[logisticsStatus] || null;
}

export function shouldApplyDeliveryOrderStatus(currentStatus, nextStatus) {
  if (!nextStatus || currentStatus === nextStatus) {
    return false;
  }

  const currentRank = ORDER_PROGRESS_RANK[currentStatus] ?? 0;
  const nextRank = ORDER_PROGRESS_RANK[nextStatus] ?? 0;

  if (nextRank < 0) {
    return true;
  }

  if (DELIVERY_PHASE_STATUSES.has(nextStatus) && !DELIVERY_PHASE_STATUSES.has(currentStatus)) {
    return true;
  }

  return nextRank > currentRank;
}

export function emitOrderStatusUpdate(order, previousStatus, meta = {}) {
  const payload = {
    orderId: order._id,
    status: order.status,
    previousStatus,
    statusHistory: order.statusHistory,
    updatedAt: order.updatedAt,
    logisticsStatus: meta.logisticsStatus || null,
    deliveryPartnerId: meta.deliveryPartnerId?._id || meta.deliveryPartnerId || null,
  };

  emitToSocketAudience('order:statusUpdated', payload, [order.userId], { operators: true });
  emitToSocketAudience('delivery:statusUpdated', {
    ...payload,
    shipmentId: meta.shipmentId || null,
    orderStatus: order.status,
    logisticsStatus: meta.logisticsStatus || null,
  }, [order.userId, meta.deliveryPartnerId], { operators: true });
}

export async function applyOrderStatusUpdate(
  orderId,
  newStatus,
  actor = {},
  { note = '', source = 'admin', logisticsStatus = null, shipmentId = null, deliveryPartnerId = null, expectedStatus } = {}
) {
  let order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  const previousStatus = order.status;
  if (source === 'admin' && (DELIVERY_PHASE_STATUSES.has(newStatus) || DELIVERY_PHASE_STATUSES.has(previousStatus) || newStatus === ORDER_STATUS.SHIPPED)) {
    throw new AppError('Delivery progress is controlled by the assigned delivery partner.', 403);
  }
  if (expectedStatus && expectedStatus !== previousStatus) throw new AppError('Order status changed. Refresh and try again.', 409);
  if (previousStatus === newStatus) {
    return order;
  }
  if (![ORDER_STATUS.FAILED, ORDER_STATUS.CANCELLED].includes(newStatus)) {
    assertInventoryClearedForFulfilment(order);
  }

  if (source === 'delivery') {
    if (!shouldApplyDeliveryOrderStatus(previousStatus, newStatus)) {
      return order;
    }
  } else {
    validateTransition(previousStatus, newStatus);
  }

  const historyNote =
    note ||
    (source === 'delivery' && logisticsStatus
      ? `Delivery status ${logisticsStatus} → ${newStatus}`
      : `Status changed from ${previousStatus} to ${newStatus}`);

  const history = {
    status: newStatus, changedBy: actor.id || actor._id || null, changedAt: new Date(), note: historyNote,
  };
  if (source === 'admin') {
    order = await Order.findOneAndUpdate({ _id: orderId, status: previousStatus }, {
      $set: { status: newStatus }, $push: { statusHistory: history },
    }, { returnDocument: 'after', runValidators: true });
    if (!order) throw new AppError('Order status changed. Refresh and try again.', 409);
  } else {
    order.status = newStatus;
    order.statusHistory.push(history);
    await order.save();
  }

  try {
    const Audit = (await import('../audit/audit.model.js')).default;
    await Audit.create({
      userId: actor.id || actor._id,
      role: actor.role,
      action: source === 'delivery' ? 'ORDER_STATUS_SYNCED_FROM_DELIVERY' : 'ORDER_STATUS_UPDATED',
      entity: 'ORDER',
      entityId: order._id,
      details: `Order ${order._id} status: ${previousStatus} → ${newStatus}`,
      data: { previousStatus, status: newStatus },
      severity: 'INFO',
    });
  } catch (auditError) {
    logger.warn('Failed to create order status audit log', { error: auditError.message });
  }

  emitOrderStatusUpdate(order, previousStatus, {
    logisticsStatus,
    shipmentId,
    deliveryPartnerId,
  });

  const notice = source === 'admin' && CUSTOMER_STATUS_NOTICES[newStatus];
  if (notice) {
    await sendNotification({ userId: order.userId, type: 'ORDER', category: 'ORDER', eventType: 'ORDER_' + newStatus,
      title: notice[0], message: notice[1], entityType: 'ORDER', entityId: order._id,
      actionUrl: '/vendor/orders/' + order._id, eventKey: 'order:' + order._id + ':' + newStatus.toLowerCase() }).catch(() => {});
  }
  return order;
}

export async function syncOrderStatusFromLogistics(orderId, logisticsStatus, actor = {}, options = {}) {
  const mappedStatus = mapLogisticsStatusToOrderStatus(logisticsStatus);
  if (!mappedStatus) {
    return null;
  }

  return applyOrderStatusUpdate(orderId, mappedStatus, actor, {
    source: 'delivery',
    logisticsStatus,
    note: options.note,
    shipmentId: options.shipmentId,
    deliveryPartnerId: options.deliveryPartnerId,
  });
}
