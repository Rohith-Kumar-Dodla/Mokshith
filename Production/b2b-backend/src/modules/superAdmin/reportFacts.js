import Payment from '../payment/payment.model.js';
import Refund from '../payment/refund.model.js';
import Order from '../order/order.model.js';
import Logistics from '../logistics/logistics.model.js';
import SupplierOrder from '../procurement/supplierOrder.model.js';
import ReturnRequest from '../return/return.model.js';
import User from '../user/user.model.js';
import { ROLES } from '../../constants/roles.js';

const grouped = (model, match, field) => model.aggregate([
  { $match: match },
  { $group: { _id: '$' + field, count: { $sum: 1 } } },
  { $sort: { count: -1, _id: 1 } },
]).then((rows) => rows.map(({ _id, count }) => ({ key: _id, count })));

export async function reportFacts({ start, end, orderIds, restrictOrders }) {
  const dates = { $gte: start, $lte: end };
  const scope = (field) => restrictOrders ? { [field]: { $in: orderIds } } : {};
  const deliveryMatch = { createdAt: dates, contextType: { $nin: ['RETURN_PICKUP', 'SUPPLIER_PICKUP'] }, ...scope('orderId') };
  const vendorFilter = { role: { $in: [ROLES.VENDOR, ROLES.B2B_CUSTOMER] } };
  const [paymentRows, [cod], [refunds], returnsByStatus, returnReasons, deliveryStatuses, procurementStatuses, vendorRegistrations, [purchasing], [deliveryDuration], approvedReturns,
    [outstanding], partnerPerformance, [returnCohort]] = await Promise.all([
    Payment.aggregate([
      { $match: { createdAt: dates, paymentMethod: { $ne: 'COD' }, ...scope('orderId') } },
      { $group: { _id: { method: '$paymentMethod', status: '$status' }, count: { $sum: 1 }, amount: { $sum: '$amount' } } },
      { $sort: { '_id.method': 1, '_id.status': 1 } },
    ]),
    Order.aggregate([
      { $match: { paymentCollectedAt: dates, paymentMethod: 'COD', paymentStatus: 'PAID', ...scope('_id') } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } },
    ]),
    Refund.aggregate([
      { $match: { createdAt: dates, status: 'SUCCESS', ...scope('orderId') } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$amount' } } },
    ]),
    grouped(ReturnRequest, { createdAt: dates, ...scope('orderId') }, 'status'),
    grouped(ReturnRequest, { createdAt: dates, ...scope('orderId') }, 'reason'),
    grouped(Logistics, deliveryMatch, 'status'),
    grouped(SupplierOrder, { createdAt: dates, ...scope('customerOrderId') }, 'status'),
    User.countDocuments({ ...vendorFilter, createdAt: dates }),
    Order.aggregate([
      { $match: { createdAt: dates, status: { $in: ['DELIVERED', 'COMPLETED'] }, ...scope('_id') } },
      { $group: { _id: '$userId', orders: { $sum: 1 }, amount: { $sum: '$totalAmount' } } },
      { $lookup: { from: User.collection.name, localField: '_id', foreignField: '_id', as: 'vendor' } },
      { $unwind: '$vendor' },
      { $match: { 'vendor.role': vendorFilter.role } },
      { $facet: {
        counts: [{ $group: { _id: null, active: { $sum: 1 }, repeat: { $sum: { $cond: [{ $gte: ['$orders', 2] }, 1, 0] } } } }],
        top: [{ $sort: { amount: -1, _id: 1 } }, { $limit: 10 }, { $project: {
          orders: 1, amount: 1, name: { $ifNull: ['$vendor.businessName', { $ifNull: ['$vendor.companyName', 'Vendor'] }] },
        } }],
      } },
    ]),
    Logistics.aggregate([
      { $match: { ...deliveryMatch, deliveredAt: { $type: 'date' }, $expr: { $gte: ['$deliveredAt', '$createdAt'] } } },
      { $group: { _id: null, minutes: { $avg: { $divide: [{ $subtract: ['$deliveredAt', '$createdAt'] }, 60000] } }, count: { $sum: 1 } } },
    ]),
    ReturnRequest.countDocuments({ createdAt: dates, $or: [{ status: 'APPROVED' }, { 'history.status': 'APPROVED' }], ...scope('orderId') }),
    SupplierOrder.aggregate([
      { $match: { createdAt: dates, status: { $nin: ['REJECTED', 'CANCELLED', 'RECEIVED_AT_WAREHOUSE'] }, ...scope('customerOrderId') } },
      { $unwind: '$items' },
      { $group: { _id: null, quantity: { $sum: { $max: [0, { $subtract: ['$items.quantity', { $ifNull: ['$items.receivedQuantity', 0] }] }] } } } },
    ]),
    Logistics.aggregate([
      { $match: { ...deliveryMatch, deliveryPartnerId: { $type: 'objectId' }, status: { $in: ['DELIVERED', 'COMPLETED', 'FAILED'] } } },
      { $group: { _id: '$deliveryPartnerId',
        delivered: { $sum: { $cond: [{ $in: ['$status', ['DELIVERED', 'COMPLETED']] }, 1, 0] } },
        failed: { $sum: { $cond: [{ $eq: ['$status', 'FAILED'] }, 1, 0] } },
      } },
      { $sort: { delivered: -1, failed: 1, _id: 1 } }, { $limit: 10 },
      { $lookup: { from: User.collection.name, localField: '_id', foreignField: '_id', as: 'partner' } },
      { $project: { delivered: 1, failed: 1, name: { $ifNull: [{ $arrayElemAt: ['$partner.name', 0] }, 'Partner unavailable'] } } },
    ]),
    Order.aggregate([
      { $match: { createdAt: dates, ...scope('_id'), $or: [
        { status: { $in: ['DELIVERED', 'COMPLETED', 'RETURNED'] } },
        { 'statusHistory.status': { $in: ['DELIVERED', 'COMPLETED'] } },
      ] } },
      { $lookup: { from: ReturnRequest.collection.name, localField: '_id', foreignField: 'orderId', pipeline: [
        { $limit: 1 }, { $project: { _id: 1 } },
      ], as: 'requests' } },
      { $group: { _id: null, delivered: { $sum: 1 }, withReturn: { $sum: { $cond: [{ $gt: [{ $size: '$requests' }, 0] }, 1, 0] } } } },
    ]),
  ]);
  const collectionsByMethod = paymentRows.filter(({ _id }) => _id.status === 'SUCCESS')
    .map(({ _id, count, amount }) => ({ method: _id.method || 'OTHER', count, amount }));
  if (cod) collectionsByMethod.push({ method: 'COD', count: cod.count, amount: cod.amount });
  const sum = (rows, field) => rows.reduce((total, row) => total + row[field], 0);
  const collections = sum(collectionsByMethod, 'amount');
  const refunded = refunds?.amount ?? 0;
  return {
    collections, refunded, refundCount: refunds?.count ?? 0, netCollections: collections - refunded,
    pending: sum(paymentRows.filter(({ _id }) => ['PENDING', 'INITIATED'].includes(_id.status)), 'amount'),
    failed: sum(paymentRows.filter(({ _id }) => _id.status === 'FAILED'), 'amount'),
    collectionsByMethod, returnsByStatus, returnReasons, deliveryStatuses, procurementStatuses, approvedReturns,
    vendorRegistrations, activeVendors: purchasing?.counts?.[0]?.active ?? 0, repeatVendors: purchasing?.counts?.[0]?.repeat ?? 0,
    topVendors: purchasing?.top ?? [], deliveryDuration: deliveryDuration ?? null,
    outstandingSupplierUnits: outstanding?.quantity ?? 0, partnerPerformance, returnCohort: returnCohort ?? null,
  };
}
