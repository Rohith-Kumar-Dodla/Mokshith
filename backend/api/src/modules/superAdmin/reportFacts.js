import Payment from '../payment/payment.model.js';
import Refund from '../payment/refund.model.js';
import Order from '../order/order.model.js';
import Logistics from '../logistics/logistics.model.js';
import SupplierOrder from '../procurement/supplierOrder.model.js';
import ReturnRequest from '../return/return.model.js';
import User from '../user/user.model.js';
import Product from '../product/product.model.js';
import Category from '../category/category.model.js';
import Inventory from '../inventory/inventory.model.js';
import Supplier from '../supplier/supplier.model.js';
import SupplierAllocation from '../procurement/supplierAllocation.model.js';
import { availableStockExpression } from '../inventory/inventory.service.js';
import { CUSTOMER_CATALOG_SCOPE_FILTER } from '../../constants/catalogScope.js';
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
      { $match: { paymentCollectedAt: dates, paymentMethod: 'COD', paymentStatus: { $in: ['PAID', 'REFUNDED'] }, ...scope('_id') } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } },
    ]),
    Refund.aggregate([
      { $match: { updatedAt: dates, status: 'SUCCESS', ...scope('orderId') } },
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
    successfulCount: sum(collectionsByMethod, 'count'),
    failedCount: sum(paymentRows.filter(({ _id }) => _id.status === 'FAILED'), 'count'),
    pending: sum(paymentRows.filter(({ _id }) => ['PENDING', 'INITIATED'].includes(_id.status)), 'amount'),
    failed: sum(paymentRows.filter(({ _id }) => _id.status === 'FAILED'), 'amount'),
    collectionsByMethod, returnsByStatus, returnReasons, deliveryStatuses, procurementStatuses, approvedReturns,
    vendorRegistrations, activeVendors: purchasing?.counts?.[0]?.active ?? 0, repeatVendors: purchasing?.counts?.[0]?.repeat ?? 0,
    topVendors: purchasing?.top ?? [], deliveryDuration: deliveryDuration ?? null,
    outstandingSupplierUnits: outstanding?.quantity ?? 0, partnerPerformance, returnCohort: returnCohort ?? null,
  };
}

const zone = 'Asia/Kolkata';
const price = { $ifNull: ['$items.itemSubtotal', { $multiply: [{ $ifNull: ['$items.finalPrice', '$items.price'] }, '$items.quantity'] }] };
const orderDate = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: zone } };
const orderGroup = {
  orders: { $sum: 1 }, grossRevenue: { $sum: '$totalAmount' }, grossSales: { $sum: { $ifNull: ['$subtotal', '$totalAmount'] } },
  discounts: { $sum: '$discountAmount' }, tax: { $sum: '$taxAmount' }, refunds: { $sum: '$refunds' },
  supplierCost: { $sum: '$supplierCost' }, ordersWithCost: { $sum: '$covered' },
  revenueCovered: { $sum: { $cond: ['$covered', { $subtract: ['$totalAmount', '$refunds'] }, 0] } },
  units: { $sum: { $sum: '$items.quantity' } },
};
const groupRank = (limit, sort) => [{ $sort: sort }, { $limit: limit }];

export async function aggregateOperationsReport({ orderMatch, dates, previousDates, product, supplier, factsScope }) {
  const byOrderLookup = (model, field, pipeline, as) => ({ $lookup: {
    from: model.collection.name, localField: '_id', foreignField: field, pipeline, as,
  } });
  const productLines = [{ $unwind: '$items' }, ...(product ? [{ $match: { 'items.productId': product } }] : [])];
  const productRanks = [...productLines,
    { $group: { _id: { product: '$items.productId', order: '$_id' }, name: { $first: '$items.name' },
      unitsSold: { $sum: '$items.quantity' }, revenue: { $sum: price }, discount: { $sum: '$items.discountAmount' } } },
    { $group: { _id: '$_id.product', name: { $first: '$name' }, unitsSold: { $sum: '$unitsSold' }, revenue: { $sum: '$revenue' },
      discount: { $sum: '$discount' }, orders: { $sum: 1 } } },
    { $project: { productId: '$_id', name: 1, unitsSold: 1, revenue: 1, discount: 1, orders: 1 } },
  ];
  const supplierScope = supplier ? { supplierId: supplier } : {};
  const activeSupplier = { status: 'ACTIVE', archivedAt: null, isDeleted: { $ne: true } };
  const collect = (period) => Payment.aggregate([
    { $match: { ...factsScope, status: 'SUCCESS', paymentMethod: { $ne: 'COD' }, createdAt: period } },
    { $project: { date: orderDate, collected: '$amount' } },
    { $unionWith: { coll: Order.collection.name, pipeline: [
      { $match: { ...(factsScope.orderId && { _id: factsScope.orderId }), paymentMethod: 'COD', paymentStatus: { $in: ['PAID', 'REFUNDED'] }, paymentCollectedAt: period } },
      { $project: { date: { $dateToString: { format: '%Y-%m-%d', date: '$paymentCollectedAt', timezone: zone } }, collected: '$totalAmount' } },
    ] } },
    { $unionWith: { coll: Refund.collection.name, pipeline: [
      { $match: { ...factsScope, status: 'SUCCESS', updatedAt: period } },
      { $project: { date: { $dateToString: { format: '%Y-%m-%d', date: '$updatedAt', timezone: zone } }, refunded: '$amount' } },
    ] } },
    { $group: { _id: '$date', collected: { $sum: '$collected' }, refunded: { $sum: '$refunded' } } },
    { $project: { _id: 0, date: '$_id', collected: 1, refunded: 1, net: { $subtract: ['$collected', '$refunded'] } } },
    { $sort: { date: 1 } },
  ]);
  const catalogueMatch = { isActive: true, catalogRemovedAt: null, ...CUSTOMER_CATALOG_SCOPE_FILTER };
  const [[orders], currentRevenue, previousRevenue, supplierCount, productCount, [stock], suppliers, [allocationTotals], [requests]] = await Promise.all([
    Order.aggregate([
      { $match: orderMatch },
      byOrderLookup(Refund, 'orderId', [{ $match: { status: 'SUCCESS', updatedAt: dates } }, { $group: { _id: null, amount: { $sum: '$amount' } } }], 'refundRows'),
      byOrderLookup(SupplierAllocation, 'customerOrderId', [
        { $match: { status: 'ACTIVE', ...supplierScope } },
        { $group: { _id: null, amount: { $sum: { $multiply: ['$quantity', '$unitSupplierPriceSnapshot'] } } } },
      ], 'costRows'),
      { $set: { refunds: { $sum: '$refundRows.amount' }, supplierCost: { $sum: '$costRows.amount' }, covered: { $size: '$costRows' } } },
      { $facet: {
        totals: [{ $group: { _id: null, ...orderGroup } }],
        customers: [{ $group: { _id: '$userId' } }, { $count: 'count' }],
        statuses: [{ $group: { _id: '$status', count: { $sum: 1 } } }, { $project: { _id: 0, status: '$_id', count: 1 } }],
        trend: [{ $group: { _id: orderDate, ...orderGroup } }, { $sort: { _id: 1 } }],
        highest: [...productRanks, ...groupRank(20, { revenue: -1, _id: 1 })],
        most: [...productRanks, ...groupRank(10, { unitsSold: -1, revenue: -1, _id: 1 })],
        least: [...productRanks, ...groupRank(10, { unitsSold: 1, revenue: 1, _id: 1 })],
        categories: [...productLines, { $lookup: { from: Product.collection.name, localField: 'items.productId', foreignField: '_id', as: 'catalogue' } },
          { $group: { _id: { $first: '$catalogue.categoryId' }, revenue: { $sum: price }, quantity: { $sum: '$items.quantity' } } },
          ...groupRank(12, { revenue: -1, _id: 1 }), { $lookup: { from: Category.collection.name, localField: '_id', foreignField: '_id', as: 'category' } },
          { $project: { name: { $ifNull: [{ $first: '$category.name' }, 'Uncategorized'] }, revenue: 1, quantity: 1 } }],
      } },
    ]).allowDiskUse(true),
    collect(dates), collect(previousDates), Supplier.countDocuments(activeSupplier), Product.countDocuments(catalogueMatch),
    Product.aggregate([
      { $match: catalogueMatch },
      byOrderLookup(Inventory, 'productId', [{ $project: { available: availableStockExpression(new Date()), reorderLevel: 1 } }], 'stockRows'),
      { $project: { name: 1, sku: 1, available: { $sum: '$stockRows.available' }, reorderLevel: { $max: '$stockRows.reorderLevel' } } },
      { $facet: { low: [{ $match: { available: { $gt: 0 }, $expr: { $lte: ['$available', '$reorderLevel'] } } }, ...groupRank(12, { available: 1, _id: 1 })],
        out: [{ $match: { available: 0 } }, ...groupRank(12, { name: 1, _id: 1 })] } },
    ]),
    SupplierOrder.aggregate([
      { $match: { createdAt: dates, ...supplierScope, ...(factsScope.orderId && { customerOrderId: factsScope.orderId }) } },
      { $project: { supplierId: 1, status: 1, totalSupplierCost: 1,
        received: { $sum: { $map: { input: '$items', in: { $ifNull: ['$$this.receivedQuantity', { $cond: [
          { $eq: ['$status', 'RECEIVED_AT_WAREHOUSE'] }, '$$this.quantity', 0,
        ] }] } } } } } },
      { $group: { _id: '$supplierId', requests: { $sum: 1 }, received: { $sum: '$received' },
        commitment: { $sum: { $cond: [{ $in: ['$status', ['CANCELLED', 'REJECTED']] }, 0, '$totalSupplierCost'] } },
        completed: { $sum: { $cond: [{ $eq: ['$status', 'RECEIVED_AT_WAREHOUSE'] }, 1, 0] } },
        pending: { $sum: { $cond: [{ $in: ['$status', ['RECEIVED_AT_WAREHOUSE', 'REJECTED', 'CANCELLED']] }, 0, 1] } } } },
      ...groupRank(20, { commitment: -1, _id: 1 }),
      { $lookup: { from: Supplier.collection.name, localField: '_id', foreignField: '_id', as: 'supplier' } },
      { $project: { name: { $ifNull: [{ $first: '$supplier.supplierName' }, 'Supplier unavailable'] },
        requests: 1, received: 1, commitment: 1, completed: 1, pending: 1 } },
    ]),
    SupplierAllocation.aggregate([
      { $match: { status: 'ACTIVE', ...supplierScope } },
      { $lookup: { from: Order.collection.name, localField: 'customerOrderId', foreignField: '_id', pipeline: [{ $match: orderMatch }, { $project: { _id: 1 } }], as: 'order' } },
      { $match: { 'order.0': { $exists: true } } },
      { $group: { _id: null, count: { $sum: 1 }, quantity: { $sum: '$quantity' } } },
    ]),
    SupplierOrder.aggregate([
      { $match: { ...supplierScope, createdAt: dates, ...(factsScope.orderId && { customerOrderId: factsScope.orderId }) } }, { $count: 'count' },
    ]),
  ]);
  return { orders, currentRevenue, previousRevenue, supplierCount, productCount, stock, suppliers, allocationTotals, requests };
}
