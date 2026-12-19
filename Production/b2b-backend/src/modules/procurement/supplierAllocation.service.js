import mongoose from 'mongoose';
import { createHash } from 'node:crypto';
import SupplierAllocation from './supplierAllocation.model.js';
import SupplierOrder from './supplierOrder.model.js';
import Order from '../order/order.model.js';
import User from '../user/user.model.js';
import Product from '../product/product.model.js';
import Supplier from '../supplier/supplier.model.js';
import SupplierProduct from '../supplier/supplierProduct.model.js';
import Audit from '../audit/audit.model.js';
import AppError from '../../errors/AppError.js';
import { SUPPLIER_STATUS } from '../../constants/supplierStatus.js';
import { SUPPLIER_PRODUCT_STATUS } from '../../constants/supplierProductStatus.js';
import { compareSupplierMappings } from '../supplier/supplierProduct.service.js';
import { SUPPLIER_ORDER_STATUS } from '../../constants/supplierOrderStatus.js';
import { closedOrderStatuses, orderCanBeProcured, summarizeReceiving } from './orderReceiving.js';
import Warehouse from '../warehouse/warehouse.model.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';

const validId = (id, label) => { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError(`Invalid ${label} ID`, 400); };
const money = (value) => Math.round(Number(value) * 100) / 100;

const totalsFor = async (orderId, productId, session) => {
  const aggregate = SupplierAllocation.aggregate([
    { $match: { customerOrderId: new mongoose.Types.ObjectId(orderId), productId: new mongoose.Types.ObjectId(productId), status: 'ACTIVE' } },
    { $group: { _id: null, allocated: { $sum: '$quantity' } } },
  ]);
  if (session) aggregate.session(session);
  const rows = await aggregate;
  return Number(rows[0]?.allocated || 0);
};

export const getForOrder = async (orderId) => {
  validId(orderId, 'order');
  const order = await Order.findById(orderId).select('items status paymentStatus paymentMethod warehouseReceiptRequired userId orderNumber createdAt shippingAddress').populate('userId', 'name companyName businessName').lean();
  if (!order) throw new AppError('Order not found', 404);
  const allocations = await SupplierAllocation.find({ customerOrderId: orderId, status: 'ACTIVE' }).populate('supplierId', 'supplierName companyName status').sort({ createdAt: 1 }).lean();
  const productIds = [...new Set(order.items.map((item) => String(item.productId)))];
  const canProcure = orderCanBeProcured(order);
  const [products, mappings] = await Promise.all([
    Product.find({ _id: { $in: productIds } }).select('_id name sku unit').lean(),
    canProcure ? SupplierProduct.find({ productId: { $in: productIds } })
      .select('productId supplierId quantity currentSupplierPrice minimumOrderQuantity availabilityStatus')
      .populate('supplierId', 'supplierName companyName status isDeleted').lean() : [],
  ]);
  const productsById = new Map(products.map((row) => [String(row._id), row]));
  const mappingsByProduct = new Map();
  for (const mapping of mappings) {
    const key = String(mapping.productId);
    if (!mappingsByProduct.has(key)) mappingsByProduct.set(key, []);
    mappingsByProduct.get(key).push(mapping);
  }
  const items = productIds.map((productId) => {
    const lines = order.items.filter((item) => String(item.productId) === productId);
    const item = lines[0];
    const product = productsById.get(productId);
    const rows = allocations.filter((row) => String(row.productId) === String(item.productId));
    const allocated = rows.reduce((sum, row) => sum + Number(row.quantity), 0);
    const ordered = lines.reduce((sum, line) => sum + Number(line.quantity), 0);
    const comparison = product && canProcure ? compareSupplierMappings(product, mappingsByProduct.get(productId) || []) : null;
    return { productId, productName: product?.name || item.name, sku: product?.sku, unit: item.unit || product?.unit, orderedQuantity: ordered, allocatedQuantity: allocated, remainingQuantity: Math.max(0, ordered - allocated), allocations: rows, suppliers: comparison?.suppliers.filter((row) => row.currentSupplierPrice > 0) || [] };
  });
  const cleanItems = items.filter(Boolean);
  const allocatedProducts = cleanItems.filter((item) => item.remainingQuantity === 0).length;
  const requests = await SupplierOrder.find({ customerOrderId: orderId }).populate('supplierId', 'supplierName companyName phone status').sort({ createdAt: -1 }).lean();
  const receiving = summarizeReceiving(order, requests, allocations.length > 0);
  const requestStatus = receiving.fullyReceived ? 'AWAITING_DELIVERY' : requests.some((request) => request.status === 'SENT' || request.status === 'ACKNOWLEDGED') ? 'REQUESTS_SENT' : null;
  return { orderId, orderNumber: order.orderNumber, customer: order.userId, area: { city: order.shippingAddress?.city, pincode: order.shippingAddress?.pincode }, createdAt: order.createdAt, orderStatus: order.status, closed: closedOrderStatuses.includes(order.status), receiving, status: requestStatus || (allocatedProducts === cleanItems.length && cleanItems.length ? 'FULLY_ALLOCATED' : allocations.length ? 'PARTIALLY_ALLOCATED' : 'NOT_ALLOCATED'), items: cleanItems, requests };
};

export const listQueue = async ({ orderId, status, supplierId, requestStatus, outstanding, search, startDate, endDate, view, page = 1, limit = 25 } = {}) => {
  if (orderId) validId(orderId, 'order');
  const createdAt = {};
  if (startDate) createdAt.$gte = new Date(startDate);
  if (endDate) createdAt.$lte = new Date(`${String(endDate).slice(0, 10)}T23:59:59.999Z`);
  const orders = await Order.find({ ...(orderId ? { _id: orderId } : {}), ...(Object.keys(createdAt).length ? { createdAt } : {}) }).select('userId orderNumber items.productId items.quantity totalAmount createdAt status paymentMethod paymentStatus warehouseReceiptRequired').sort({ createdAt: -1 }).lean();
  const orderIds = orders.map((order) => order._id);
  if (orderIds.length === 0) {
    return { orders: [], total: 0, page: Number(page), pages: 1 };
  }
  const userIds = orders.map((order) => order.userId).filter((id) => mongoose.Types.ObjectId.isValid(id));
  const requestsQuery = SupplierOrder.find({ customerOrderId: { $in: orderIds } }).sort({ createdAt: -1 });
  if (view) requestsQuery.select('customerOrderId status items.productId items.quantity items.receivedQuantity');
  const [allocationRows, requestRows, users] = await Promise.all([
    SupplierAllocation.find({ customerOrderId: { $in: orderIds }, status: 'ACTIVE' }).lean(),
    requestsQuery.lean(),
    User.find({ _id: { $in: userIds } }).select('name companyName email').lean(),
  ]);
  const usersById = new Map(users.map((user) => [String(user._id), user]));
  const groupByOrder = (rows) => {
    const groups = new Map();
    for (const row of rows) {
      const key = String(row.customerOrderId);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
    return groups;
  };
  const allocationsByOrder = groupByOrder(allocationRows);
  const requestsByOrder = groupByOrder(requestRows);
  const filtered = [];
  const summary = { pendingAllocation: 0, awaitingProducts: 0, partiallyReceived: 0, fullyReceived: 0, ordersAwaitingProducts: 0, readyForDelivery: 0 };
  for (const order of orders) {
    const customerRecord = usersById.get(String(order.userId));
    const customer = customerRecord?.name || customerRecord?.companyName || customerRecord?.email || 'Customer';
    if (search && !`${order._id} ${order.orderNumber || ''} ${customer} ${customerRecord?.companyName || ''}`.toLowerCase().includes(String(search).toLowerCase())) continue;
    const allocations = allocationsByOrder.get(String(order._id)) || [];
    const requests = requestsByOrder.get(String(order._id)) || [];
    if (requestStatus && !requests.some((row) => row.status === requestStatus)) continue;
    if (supplierId && !allocations.some((row) => String(row.supplierId?._id || row.supplierId) === String(supplierId))) continue;
    const items = Array.isArray(order.items) ? order.items : [];
    const allocatedProducts = items.filter((item) => allocations.some((row) => String(row.productId) === String(item.productId))).length;
    const fullyAllocatedProducts = items.filter((item) => allocations.filter((row) => String(row.productId) === String(item.productId)).reduce((sum, row) => sum + Number(row.quantity || 0), 0) >= Number(item.quantity || 0)).length;
    if ((outstanding === true || outstanding === 'true') && (!order.warehouseReceiptRequired || !orderCanBeProcured(order)
      || items.reduce((sum, row) => sum + row.quantity, 0) <= allocations.reduce((sum, row) => sum + row.quantity, 0))) continue;
    const receiving = summarizeReceiving(order, requests, allocations.length > 0);
    const requestStage = receiving.fullyReceived ? 'AWAITING_DELIVERY' : requests.some((request) => ['SENT', 'ACKNOWLEDGED', 'CONFIRMED', 'PROCESSING', 'READY', 'COLLECTED'].includes(request.status)) ? 'REQUESTS_SENT' : null;
    const allocationStatus = requestStage || (allocatedProducts === 0 ? 'NOT_ALLOCATED' : fullyAllocatedProducts === items.length ? 'FULLY_ALLOCATED' : 'PARTIALLY_ALLOCATED');
    if (status && allocationStatus !== status) continue;
    const closed = closedOrderStatuses.includes(order.status);
    const bucket = receiving.fullyReceived ? 'fullyReceived' : receiving.totalReceived > 0 ? 'partiallyReceived' : requests.some((row) => !['REJECTED', 'CANCELLED'].includes(row.status)) ? 'awaitingProducts' : 'pendingAllocation';
    if (!closed || receiving.fullyReceived) summary[bucket] += 1;
    if (receiving.managed && !closed && !['ASSIGNED', 'ACCEPTED', 'OUT_FOR_PICKUP', 'PICKED_UP', 'SHIPPED', 'OUT_FOR_DELIVERY'].includes(order.status)) {
      if (!receiving.fullyReceived) summary.ordersAwaitingProducts += 1;
      else if (receiving.eligible) summary.readyForDelivery += 1;
    }
    if ((view === 'active' && (closed || receiving.fullyReceived)) || (view === 'received' && !receiving.fullyReceived)) continue;
    filtered.push({ orderId: order._id, orderNumber: order.orderNumber || String(order._id).slice(-8), customer, companyName: customerRecord?.companyName, totalAmount: order.totalAmount, createdAt: order.createdAt, status: allocationStatus, productCount: items.length, allocatedProducts, ...(!view && { requests }), receiving, closed, bucket });
  }
  const start = (Number(page) - 1) * Number(limit);
  return { orders: filtered.slice(start, start + Number(limit)), total: filtered.length, page: Number(page), pages: Math.ceil(filtered.length / Number(limit)) || 1, summary };
};

export const getMetrics = async () => {
  const [orders, allocationTotals, requests] = await Promise.all([
    Order.find({}).select('items').lean(),
    SupplierAllocation.aggregate([
      { $match: { status: 'ACTIVE' } },
      { $group: { _id: { orderId: '$customerOrderId', productId: '$productId' }, quantity: { $sum: '$quantity' } } },
    ]),
    SupplierOrder.find({}).select('status').lean(),
  ]);
  const allocatedByItem = new Map(allocationTotals.map((row) => [`${String(row._id.orderId)}:${String(row._id.productId)}`, Number(row.quantity || 0)]));
  let pendingAllocation = 0;
  let partiallyAllocated = 0;
  let fullyAllocated = 0;
  for (const order of orders) {
    const items = Array.isArray(order.items) ? order.items : [];
    if (!items.length) continue;
    const allocatedItems = items.filter((item) => (allocatedByItem.get(`${String(order._id)}:${String(item.productId)}`) || 0) >= Number(item.quantity || 0)).length;
    if (allocatedItems === 0) pendingAllocation += 1;
    else if (allocatedItems === items.length) fullyAllocated += 1;
    else partiallyAllocated += 1;
  }
  return { totalOrders: orders.length, pendingAllocation, partiallyAllocated, fullyAllocated, requestsPending: requests.filter((row) => row.status === 'ASSIGNED').length, requestsSent: requests.filter((row) => ['SENT', 'ACKNOWLEDGED', 'CONFIRMED', 'PROCESSING', 'READY'].includes(row.status)).length, awaitingWarehouse: requests.filter((row) => row.status === 'READY').length, readyForDelivery: requests.filter((row) => row.status === 'RECEIVED_AT_WAREHOUSE').length };
};

export const allocate = async ({ customerOrderId, productId, supplierId, supplierProductId, quantity, idempotencyKey, actorId, ip }) => {
  [customerOrderId, productId, supplierId, supplierProductId].forEach((id, index) => validId(id, ['order', 'product', 'supplier', 'supplier product'][index]));
  const duplicate = await SupplierAllocation.findOne({ idempotencyKey });
  if (duplicate) {
    if (String(duplicate.customerOrderId) !== customerOrderId || String(duplicate.productId) !== productId
      || String(duplicate.supplierId) !== supplierId || String(duplicate.supplierProductId) !== supplierProductId
      || duplicate.quantity !== Number(quantity)) throw new AppError('This allocation key is already in use for a different operation.', 409);
    return duplicate.toObject();
  }
  if (!Number.isInteger(quantity) || quantity <= 0) throw new AppError('Enter a positive whole quantity.', 400);
  const lock = await Order.findOneAndUpdate({ _id: customerOrderId, supplierAllocationLock: { $ne: true } }, { $set: { supplierAllocationLock: true } }, { new: true });
  if (!lock) throw new AppError('This order is being updated. Please retry.', 409);
  try {
    if (!orderCanBeProcured(lock)) throw new AppError('The customer order is closed or its payment does not permit procurement.', 409);
    const ordered = lock.items.filter((row) => String(row.productId) === String(productId)).reduce((sum, item) => sum + Number(item.quantity), 0);
    if (!ordered) throw new AppError('Product is not part of the customer order.', 400);
    const [supplier, mapping] = await Promise.all([Supplier.findById(supplierId).lean(), SupplierProduct.findById(supplierProductId).lean()]);
    if (!supplier || supplier.status !== SUPPLIER_STATUS.ACTIVE || supplier.isDeleted) throw new AppError('Supplier is not active.', 400);
    if (!mapping || String(mapping.supplierId) !== String(supplierId) || String(mapping.productId) !== String(productId) || mapping.availabilityStatus !== SUPPLIER_PRODUCT_STATUS.ACTIVE) throw new AppError('Supplier product mapping is invalid or inactive.', 400);
    const price = Number(mapping.currentSupplierPrice);
    if (!Number.isFinite(price) || price <= 0) throw new AppError('Supplier price is not configured.', 400);
    if (quantity < Number(mapping.minimumOrderQuantity || 1)) throw new AppError('Quantity is below the supplier minimum.', 400);
    const current = await totalsFor(customerOrderId, productId);
    if (current + Number(quantity) > ordered) throw new AppError(`Allocation exceeds ordered quantity. Remaining: ${Math.max(0, ordered - current)}.`, 400);
    const allocation = await SupplierAllocation.create({ customerOrderId, productId, supplierId, supplierProductId, quantity: Number(quantity), unitSupplierPriceSnapshot: money(price), idempotencyKey, createdBy: actorId, updatedBy: actorId });
    await Audit.create({ userId: actorId, action: 'SUPPLIER_ALLOCATION_CREATED', entity: 'SUPPLIER_ALLOCATION', entityId: allocation._id, details: `Allocated ${quantity} of product ${productId} to supplier ${supplierId}`, ip, severity: 'INFO' });
    await publishSuperAdminEvent('SUPPLIER_ALLOCATION_CREATED', { entityType: 'SUPPLIER_ALLOCATION', entityId: allocation._id,
      actorId, orderId: customerOrderId, businessKey: 'allocated', message: 'A customer order line was allocated for supplier fulfillment.' });
    return allocation.toObject();
  } finally { await Order.updateOne({ _id: customerOrderId }, { $set: { supplierAllocationLock: false } }); }
};

export const createRequests = async ({ customerOrderId, actorId, ip }) => {
  validId(customerOrderId, 'order');
  const lock = await Order.findOneAndUpdate({ _id: customerOrderId, supplierAllocationLock: { $ne: true } }, { $set: { supplierAllocationLock: true } }, { new: true });
  if (!lock) throw new AppError('This order is being updated. Please retry.', 409);
  try {
    if (!orderCanBeProcured(lock)) throw new AppError('The customer order is closed or its payment does not permit procurement.', 409);
    const rows = await SupplierAllocation.find({ customerOrderId, status: 'ACTIVE' }).lean();
    if (!rows.length) throw new AppError('Allocate at least one product before creating supplier requests.', 400);
    const groups = new Map();
    const existingIds = new Set();
    for (const row of rows) {
      if (row.supplierRequestId) {
        existingIds.add(String(row.supplierRequestId));
        continue;
      }
      const key = String(row.supplierId);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
    const [warehouse, products, activeSuppliers, activeMappings] = await Promise.all([
      Warehouse.findOne({ isActive: true, isDeliveryOrigin: true }).select('name location.address').lean(),
      Product.find({ _id: { $in: rows.map((row) => row.productId) } }).select('unit packSize').lean(),
      Supplier.find({ _id: { $in: [...groups.keys()] }, status: SUPPLIER_STATUS.ACTIVE, isDeleted: { $ne: true } }).distinct('_id'),
      SupplierProduct.find({ _id: { $in: rows.filter((row) => !row.supplierRequestId).map((row) => row.supplierProductId) },
        availabilityStatus: SUPPLIER_PRODUCT_STATUS.ACTIVE }).distinct('_id'),
    ]);
    const units = new Map(products.map((product) => [String(product._id), [product.unit, product.packSize].filter(Boolean).join(' · ')]));
    const available = new Set(activeMappings.map(String));
    const eligibleSuppliers = new Set(activeSuppliers.map(String));
    if ([...groups].some(([supplierId, items]) => !eligibleSuppliers.has(supplierId) || items.some((row) => !available.has(String(row.supplierProductId))))) {
      throw new AppError('An allocation references a supplier or association that is no longer active.', 409);
    }
    for (const [supplierId, group] of groups) {
      const ids = group.map((row) => String(row._id)).sort();
      const hash = createHash('sha256').update(ids.join(',')).digest('hex');
      const allocationRequestKey = `${customerOrderId}:${supplierId}:${hash}`;
      const items = group.map((row) => ({
        productId: row.productId, supplierProductId: row.supplierProductId,
        productNameSnapshot: lock.items.find((item) => String(item.productId) === String(row.productId))?.name || 'Product',
        unitSnapshot: units.get(String(row.productId)) || '',
        quantity: row.quantity, unitSupplierPrice: row.unitSupplierPriceSnapshot, subtotal: money(row.quantity * row.unitSupplierPriceSnapshot),
      }));
      const request = await SupplierOrder.findOneAndUpdate({ allocationRequestKey }, { $setOnInsert: {
        supplierOrderNumber: `SO-${new Date().getFullYear()}-${hash.slice(0, 16).toUpperCase()}`, customerOrderId, supplierId,
        assignedBy: actorId, items, selectedSupplierPrice: items[0].unitSupplierPrice,
        totalSupplierCost: money(items.reduce((sum, item) => sum + item.subtotal, 0)),
        status: SUPPLIER_ORDER_STATUS.ASSIGNED, warehouseDestination: warehouse?.location?.address || warehouse?.name || '',
        statusHistory: [{ status: SUPPLIER_ORDER_STATUS.ASSIGNED, actorId, at: new Date(), note: 'Request prepared from supplier allocations.' }],
      } }, { upsert: true, new: true, setDefaultsOnInsert: true });
      await SupplierAllocation.updateMany({ _id: { $in: ids }, supplierRequestId: null }, { $set: { supplierRequestId: request._id, updatedBy: actorId } });
      await Audit.create({ userId: actorId, action: 'SUPPLIER_REQUEST_CREATED', entity: 'SUPPLIER_ORDER', entityId: request._id, details: `Consolidated supplier request for order ${customerOrderId}`, ip, severity: 'INFO' });
      await publishSuperAdminEvent('SUPPLIER_REQUEST_CREATED', { entityId: request._id, entityType: 'SUPPLIER_ORDER', orderId: customerOrderId,
        actorId, message: `Supplier request ${request.supplierOrderNumber} was created.` });
      existingIds.add(String(request._id));
    }
    return SupplierOrder.find({ _id: { $in: [...existingIds] } }).lean();
  } finally {
    await Order.updateOne({ _id: customerOrderId }, { $set: { supplierAllocationLock: false } });
  }
};
