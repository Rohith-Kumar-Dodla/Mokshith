import Order from '../order/order.model.js';
import Logistics from '../logistics/logistics.model.js';
import ReturnRequest from '../return/return.model.js';
import SupplierOrder from '../procurement/supplierOrder.model.js';
import SupplierAllocation from '../procurement/supplierAllocation.model.js';
import Audit from '../audit/audit.model.js';
import { closedOrderStatuses } from '../procurement/orderReceiving.js';
import { list as listCatalogue } from '../supplier/staffCatalog.service.js';
import AppError from '../../errors/AppError.js';

const timezone = 'Asia/Kolkata';
const oneDay = 86400000;
const businessDate = (date) => new Intl.DateTimeFormat('en-CA', { timeZone: timezone }).format(date);
const midnight = (date) => new Date(date + 'T00:00:00+05:30');
const groupCount = (field) => ({ $group: { _id: '$' + field, count: { $sum: 1 } } });
const distribution = (rows) => Object.fromEntries(rows.map(({ _id, count }) => [_id, count]));

export function dashboardPeriod({ period = 'last7', start, end }, now = new Date()) {
  const today = businessDate(now);
  const todayStart = midnight(today);
  if (period === 'custom') {
    const startDate = midnight(start);
    const endDate = midnight(end);
    const duration = endDate - startDate;
    if (!Number.isFinite(duration) || businessDate(startDate) !== start || businessDate(endDate) !== end || duration < 0 || duration >= 366 * oneDay) {
      throw new AppError('Choose a valid date range of up to 366 days.', 400);
    }
  } else {
    end = period === 'yesterday' ? businessDate(new Date(todayStart - oneDay)) : today;
    const days = { today: 0, yesterday: 1, last7: 6, last30: 29 };
    start = period === 'month' ? today.slice(0, 8) + '01' : businessDate(new Date(todayStart - days[period] * oneDay));
  }
  return { start, end, today, timezone, range: { $gte: midnight(start), $lt: new Date(midnight(end).getTime() + oneDay) } };
}

const eligibleOrder = {
  warehouseReceiptRequired: true, status: { $nin: closedOrderStatuses },
  $or: [{ paymentMethod: 'COD', paymentStatus: { $nin: ['FAILED', 'REFUNDED', 'REJECTED'] } }, { paymentStatus: 'PAID' }],
};
const activityActions = [
  'SUPPLIER_ALLOCATION_CREATED', 'SUPPLIER_REQUEST_CREATED', 'ORDER_STATUS_UPDATED', 'DELIVERY_ASSIGNED',
  'CUSTOMER_LISTING_UPDATED', 'PRODUCT_STOCK_CHANGED', 'INVENTORY_ADJUSTED', 'CATEGORY_UPDATED',
  'ORDER_STATUS_SYNCED_FROM_DELIVERY', 'RETURN_REQUESTED',
];

export async function loadOperationsDashboard(query) {
  const { range, ...period } = dashboardPeriod(query);
  const [orderRows, today, deliveryRows, returnRows, catalogue, allocation, rejections, changes] = await Promise.all([
    Order.aggregate([{ $match: { createdAt: range } }, { $facet: {
      totals: [{ $group: { _id: null, count: { $sum: 1 }, value: { $sum: '$totalAmount' } } }],
      statuses: [groupCount('status')], methods: [groupCount('paymentMethod')], payments: [groupCount('paymentStatus')],
      onlinePaid: [{ $match: { paymentStatus: 'PAID', paymentMethod: { $in: ['ONLINE', 'RAZORPAY', 'UPI', 'CARD'] } } }, { $count: 'count' }],
      trend: [{ $group: { _id: { $dateToString: { date: '$createdAt', timezone, format: '%Y-%m-%d' } },
        orders: { $sum: 1 }, value: { $sum: '$totalAmount' } } }, { $sort: { _id: 1 } }],
      recent: [{ $sort: { createdAt: -1 } }, { $limit: 6 }, { $project: { orderNumber: 1, createdAt: 1, status: 1 } }],
    } }]),
    Order.countDocuments({ createdAt: { $gte: midnight(period.today), $lt: new Date(midnight(period.today).getTime() + oneDay) } }),
    Logistics.aggregate([{ $match: { contextType: { $ne: 'RETURN_PICKUP' } } }, { $facet: {
      statuses: [groupCount('status')],
      unassigned: [{ $match: { deliveryPartnerId: null, status: { $in: ['PENDING', 'REJECTED'] } } }, { $count: 'count' }],
    } }]),
    ReturnRequest.aggregate([{ $facet: {
      period: [{ $match: { createdAt: range } }, { $count: 'count' }], statuses: [groupCount('status')],
    } }]),
    listCatalogue({ page: 1, limit: 1 }),
    Order.aggregate([{ $match: eligibleOrder }, { $lookup: {
      from: SupplierAllocation.collection.name, localField: '_id', foreignField: 'customerOrderId',
      pipeline: [{ $match: { status: 'ACTIVE' } }, { $group: { _id: null, quantity: { $sum: '$quantity' } } }], as: 'allocated',
    } }, { $match: { $expr: { $gt: [{ $sum: '$items.quantity' }, { $sum: '$allocated.quantity' }] } } }, { $count: 'count' }]),
    SupplierOrder.countDocuments({ status: 'REJECTED' }),
    Audit.find({ action: { $in: activityActions } }).select('action entity entityId createdAt').sort({ createdAt: -1 }).limit(8).lean(),
  ]);
  const orders = orderRows[0];
  const delivery = deliveryRows[0];
  const returns = returnRows[0];
  return {
    period, updatedAt: new Date(), today, orderCount: orders.totals[0]?.count || 0, orderValue: orders.totals[0]?.value || 0,
    statuses: distribution(orders.statuses), methods: distribution(orders.methods), payments: distribution(orders.payments),
    onlinePaid: orders.onlinePaid[0]?.count || 0, trend: orders.trend.map(({ _id: date, ...row }) => ({ date, ...row })),
    recent: orders.recent, changes, inventory: catalogue.summary,
    delivery: distribution(delivery.statuses), unassigned: delivery.unassigned[0]?.count || 0,
    returns: distribution(returns.statuses), returnCount: returns.period[0]?.count || 0,
    awaitingAllocation: allocation[0]?.count || 0, rejectedRequests: rejections,
  };
}
