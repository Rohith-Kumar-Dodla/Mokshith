import mongoose from 'mongoose';
import Order from './order.model.js';
import User from '../user/user.model.js';
import Logistics from '../logistics/logistics.model.js';
import SupplierOrder from '../procurement/supplierOrder.model.js';
import SupplierAllocation from '../procurement/supplierAllocation.model.js';
import { closedOrderStatuses } from '../procurement/orderReceiving.js';
import { idFromOrderReference, withOrderReference } from '../../utils/orderReference.js';
import AppError from '../../errors/AppError.js';

const completed = ['DELIVERED', 'COMPLETED'];
const transit = ['ASSIGNED', 'ACCEPTED', 'PICKED', 'PICKED_UP', 'OUT_FOR_PICKUP', 'OUT_FOR_DELIVERY'];
const invalidPayment = ['FAILED', 'REFUNDED', 'REJECTED'];
const regex = (value) => new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
const person = (term) => [{ name: term }, { businessName: term }, { companyName: term }, { mobile: term }, { email: term }];
const online = ['ONLINE', 'RAZORPAY', 'UPI', 'CARD'];
const objectId = (value) => new mongoose.Types.ObjectId(value);

function computeProgress() {
  return [
    { $lookup: { from: SupplierAllocation.collection.name, localField: '_id', foreignField: 'customerOrderId', pipeline: [
      { $match: { status: 'ACTIVE' } }, { $project: { productId: 1, quantity: 1 } },
    ], as: 'allocations' } },
    { $lookup: { from: SupplierOrder.collection.name, localField: '_id', foreignField: 'customerOrderId', pipeline: [
      { $match: { status: { $nin: ['REJECTED', 'CANCELLED'] } } }, { $project: { status: 1, items: 1 } },
    ], as: 'requests' } },
    { $set: {
      managed: { $or: ['$warehouseReceiptRequired', { $gt: [{ $size: '$allocations' }, 0] }, { $gt: [{ $size: '$requests' }, 0] }] },
      progressLines: { $map: { input: { $setUnion: ['$items.productId', []] }, as: 'productId', in: {
        productId: '$$productId',
        required: { $sum: { $map: { input: { $filter: { input: '$items', cond: { $eq: ['$$this.productId', '$$productId'] } } }, in: '$$this.quantity' } } },
        allocated: { $sum: { $map: { input: { $filter: { input: '$allocations', cond: { $eq: ['$$this.productId', '$$productId'] } } }, in: '$$this.quantity' } } },
        received: { $sum: { $map: { input: '$requests', as: 'request', in: {
          $sum: { $map: { input: { $filter: { input: '$$request.items', cond: { $eq: ['$$this.productId', '$$productId'] } } }, in: {
            $cond: [{ $eq: ['$$request.status', 'RECEIVED_AT_WAREHOUSE'] }, '$$this.quantity', { $ifNull: ['$$this.receivedQuantity', 0] }],
          } } },
        } } } },
      } } },
    } },
    { $set: {
      productCount: { $size: '$progressLines' },
      receivedLines: { $size: { $filter: { input: '$progressLines', cond: { $gte: ['$$this.received', '$$this.required'] } } } },
      allocatedLines: { $size: { $filter: { input: '$progressLines', cond: { $gte: ['$$this.allocated', '$$this.required'] } } } },
      allocationStarted: { $gt: [{ $size: '$allocations' }, 0] },
    } },
    { $set: {
      fullyReceived: { $and: [{ $gt: ['$productCount', 0] }, { $eq: ['$productCount', '$receivedLines'] }] },
      canProcure: { $and: [{ $not: [{ $in: ['$status', closedOrderStatuses] }] }, { $not: [{ $in: ['$paymentStatus', invalidPayment] }] },
        { $not: ['$metadata.inventoryNeedsReview'] }, { $not: ['$metadata.capturedPaymentNeedsReview'] },
        { $or: [{ $eq: ['$paymentMethod', 'COD'] }, { $eq: ['$paymentStatus', 'PAID'] }] }] },
    } },
    { $set: { procurementStatus: { $switch: { branches: [
      { case: '$fullyReceived', then: 'RECEIVED' },
      { case: { $gt: [{ $sum: '$progressLines.received' }, 0] }, then: 'PARTIALLY_RECEIVED' },
      { case: { $and: ['$allocationStarted', { $eq: ['$allocatedLines', '$productCount'] }] }, then: 'FULLY_ALLOCATED' },
      { case: '$allocationStarted', then: 'PARTIALLY_ALLOCATED' },
    ], default: 'UNASSIGNED' } } } },
    { $unset: ['allocations', 'requests', 'progressLines'] },
  ];
}

export async function listOrderOperations(query) {
  const { page = 1, limit = 10, search, vendor, partner, deliveryStatus, status, paymentMethod, paymentStatus,
    procurementStatus, startDate, endDate, minAmount, maxAmount, bucket, paymentCompleted, allocation, deliveryFilter, sort } = query;
  if (startDate && endDate && startDate > endDate) throw new AppError('The start date must come before the end date.', 400);
  if (minAmount != null && maxAmount != null && Number(minAmount) > Number(maxAmount)) {
    throw new AppError('The minimum amount cannot exceed the maximum amount.', 400);
  }
  const filter = {};
  if (status && status !== 'all') filter.status = status.toUpperCase();
  if (paymentMethod && paymentMethod !== 'ALL') filter.paymentMethod = paymentMethod === 'ONLINE' ? { $in: online } : paymentMethod;
  if (paymentStatus && paymentStatus !== 'ALL') filter.paymentStatus = paymentStatus;
  if (startDate || endDate) filter.createdAt = {
    ...(startDate && { $gte: new Date(`${startDate.slice(0, 10)}T00:00:00+05:30`) }),
    ...(endDate && { $lte: new Date(`${endDate.slice(0, 10)}T23:59:59.999+05:30`) }),
  };
  if (filter.createdAt && Object.values(filter.createdAt).some((date) => !Number.isFinite(date.getTime()))) {
    throw new AppError('Enter a valid order date range.', 400);
  }
  if (minAmount != null || maxAmount != null) filter.totalAmount = {
    ...(minAmount != null && { $gte: Number(minAmount) }), ...(maxAmount != null && { $lte: Number(maxAmount) }),
  };
  const conditions = [];
  if (search) {
    const text = regex(search);
    const exact = idFromOrderReference(search) || (/^[a-f0-9]{24}$/i.test(search) ? search : null);
    const owners = await User.find({ $or: person(text) }).distinct('_id');
    conditions.push({ $or: [{ userId: { $in: owners } }, { orderNumber: text }, { 'shippingAddress.name': text }, { 'shippingAddress.phone': text },
      ...(exact ? [{ _id: objectId(exact) }] : [])] });
  }
  if (vendor) conditions.push({ userId: { $in: await User.find({ $or: person(regex(vendor)) }).distinct('_id') } });
  if (partner) conditions.push({ 'shipment.deliveryPartnerId': { $in: await User.find({ role: 'DELIVERY_PARTNER', $or: person(regex(partner)) }).distinct('_id') } });
  const pending = { managed: true, canProcure: true, fullyReceived: false };
  const inDelivery = { 'shipment.deliveryPartnerId': { $ne: null }, logisticsStatus: { $in: transit }, status: { $nin: closedOrderStatuses } };
  const done = { status: { $in: completed } };
  if (bucket === 'pending') conditions.push(pending);
  if (bucket === 'delivery') conditions.push(inDelivery);
  if (bucket === 'completed') conditions.push(done);
  if (deliveryStatus) conditions.push({ deliveryStage: deliveryStatus });
  if (procurementStatus) conditions.push({ procurementStatus });
  if (allocation) conditions.push({ allocationStarted: allocation === 'assigned' });
  if (deliveryFilter === 'active') conditions.push(inDelivery);
  if (deliveryFilter === 'unassigned') conditions.push({ 'shipment.deliveryPartnerId': null });
  if (deliveryFilter === 'attention') conditions.push({ deliveryStage: 'FAILED' });
  if (String(paymentCompleted) === 'true') conditions.push({ paymentStatus: 'PAID' });
  const match = { $match: { $and: [filter, ...conditions] } };
  const orderBy = { oldest: { createdAt: 1, _id: 1 }, amountHigh: { totalAmount: -1, _id: -1 }, amountLow: { totalAmount: 1, _id: 1 } }[sort]
    || { createdAt: -1, _id: -1 };
  const [result] = await Order.aggregate([
    { $project: { userId: 1, orderNumber: 1, status: 1, paymentMethod: 1, paymentStatus: 1, totalAmount: 1,
      createdAt: 1, warehouseReceiptRequired: 1, 'metadata.inventoryNeedsReview': 1, 'metadata.capturedPaymentNeedsReview': 1,
      'shippingAddress.name': 1, 'shippingAddress.phone': 1, 'items.productId': 1, 'items.quantity': 1 } },
    ...computeProgress(),
    { $lookup: { from: Logistics.collection.name, localField: '_id', foreignField: 'orderId', pipeline: [
      { $match: { contextType: { $ne: 'RETURN_PICKUP' } } }, { $sort: { updatedAt: -1, _id: -1 } }, { $limit: 1 },
      { $project: { deliveryPartnerId: 1, status: 1 } },
    ], as: 'shipments' } },
    { $set: { shipment: { $first: '$shipments' }, logisticsStatus: { $first: '$shipments.status' } } },
    { $set: { deliveryStage: { $switch: { branches: [
      { case: { $or: [{ $in: ['$logisticsStatus', completed] }, { $in: ['$status', completed] }] }, then: 'DELIVERED' },
      { case: { $in: ['$logisticsStatus', ['FAILED', 'REJECTED', 'CANCELLED', 'DELIVERY_FAILED']] }, then: 'FAILED' },
      { case: { $eq: ['$logisticsStatus', 'OUT_FOR_DELIVERY'] }, then: 'OUT_FOR_DELIVERY' },
      { case: { $in: ['$logisticsStatus', ['PICKED', 'PICKED_UP']] }, then: 'PICKED_UP' },
      { case: { $eq: ['$logisticsStatus', 'ACCEPTED'] }, then: 'ACCEPTED' },
      { case: { $in: ['$logisticsStatus', transit] }, then: 'ASSIGNED' },
      { case: { $and: ['$managed', '$canProcure', { $not: ['$fullyReceived'] }] }, then: 'AWAITING_PROCUREMENT' },
      { case: { $and: ['$fullyReceived', '$canProcure'] }, then: 'READY_FOR_DELIVERY' },
    ], default: 'UNASSIGNED' } } } },
    { $facet: {
      rows: [match, { $sort: orderBy }, { $skip: (Number(page) - 1) * Number(limit) }, { $limit: Number(limit) }, { $unset: ['shipments', 'shippingAddress', 'metadata'] }],
      filtered: [match, { $count: 'total' }],
      total: [{ $count: 'total' }],
      pending: [{ $match: pending }, { $count: 'total' }],
      delivery: [{ $match: inDelivery }, { $count: 'total' }],
      completed: [{ $match: done }, { $count: 'total' }],
    } },
  ]);
  const count = (key) => result?.[key]?.[0]?.total ?? 0;
  const orders = await Order.populate(result?.rows ?? [], { path: 'userId', select: 'name businessName companyName' });
  return { orders: orders.map(withOrderReference), summary: Object.fromEntries(['total', 'pending', 'delivery', 'completed'].map((key) => [key, count(key)])),
    pagination: { page: Number(page), limit: Number(limit), total: count('filtered'), pages: Math.max(1, Math.ceil(count('filtered') / Number(limit))) } };
}
