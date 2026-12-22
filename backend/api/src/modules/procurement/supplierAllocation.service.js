import mongoose from 'mongoose';
import { createHash } from 'node:crypto';
import SupplierAllocation from './supplierAllocation.model.js';
import SupplierOrder from './supplierOrder.model.js';
import Order from '../order/order.model.js';
import User from '../user/user.model.js';
import Product from '../product/product.model.js';
import Category from '../category/category.model.js';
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
import { withInventoryTransaction } from '../inventory/inventory.service.js';
import { emitToSocketAudience } from '../../config/realtime.js';
import { withOrderReference, idFromOrderReference } from '../../utils/orderReference.js';

const validId = (id, label) => { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError(`Invalid ${label} ID`, 400); };
const money = (value) => Math.round(Number(value) * 100) / 100;
const announce = (orderId) => emitToSocketAudience('order:operationsUpdated', { orderId: String(orderId) }, [], { operators: true });
const requiredFor = (items) => {
  const quantities = new Map();
  for (const item of items) quantities.set(String(item.productId), (quantities.get(String(item.productId)) || 0) + item.quantity);
  return quantities;
};
function assertFullCoverage(order, rows) {
  const required = requiredFor(order.items);
  const allocated = requiredFor(rows);
  if (!required.size || required.size !== allocated.size || [...required].some(([product, quantity]) => allocated.get(product) !== quantity)) {
    throw new AppError('Fully allocate every order product before preparing or dispatching requests.', 409, 'ALLOCATION_INCOMPLETE');
  }
}

export async function requireDispatchableOrder(orderId, session) {
  const order = await Order.findOneAndUpdate({ _id: orderId, supplierAllocationLock: { $ne: true } },
    { $inc: { __v: 1 } }, { session, timestamps: false }).lean();
  if (!order || !orderCanBeProcured(order)) throw new AppError('This order cannot be procured.', 409);
  const allocations = await SupplierAllocation.find({ customerOrderId: orderId, status: 'ACTIVE' }).session(session ?? null).lean();
  assertFullCoverage(order, allocations);
  return order;
}

async function reservedByMapping(ids, session) {
  if (!ids.length) return new Map();
  const rows = await SupplierAllocation.aggregate([
    { $match: { supplierProductId: { $in: ids }, status: 'ACTIVE' } },
    { $lookup: { from: Order.collection.name, localField: 'customerOrderId', foreignField: '_id', as: 'order' } },
    { $unwind: '$order' },
    { $match: { 'order.status': { $nin: closedOrderStatuses }, 'order.paymentStatus': { $nin: ['FAILED', 'REFUNDED', 'REJECTED'] } } },
    { $group: { _id: '$supplierProductId', reserved: { $sum: '$quantity' } } },
  ]).session(session ?? null);
  return new Map(rows.map((row) => [String(row._id), row.reserved]));
}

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
  const order = await Order.findById(orderId).select('items status paymentStatus paymentMethod warehouseReceiptRequired userId orderNumber createdAt shippingAddress metadata').populate('userId', 'name companyName businessName').lean();
  if (!order) throw new AppError('Order not found', 404);
  const allocations = await SupplierAllocation.find({ customerOrderId: orderId, status: 'ACTIVE' }).populate('supplierId', 'supplierName companyName status').sort({ createdAt: 1 }).lean();
  const productIds = [...new Set(order.items.map((item) => String(item.productId)))];
  const canProcure = orderCanBeProcured(order);
  const [products, mappings] = await Promise.all([
    Product.find({ _id: { $in: productIds } }).select('_id name sku unit image imageUrl categoryId').populate('categoryId', 'name').lean(),
    canProcure ? SupplierProduct.find({ productId: { $in: productIds }, catalogRemovedAt: null })
      .select('productId supplierId quantity currentSupplierPrice minimumOrderQuantity availabilityStatus')
      .populate('supplierId', 'supplierName companyName status isDeleted').lean() : [],
  ]);
  const productsById = new Map(products.map((row) => [String(row._id), row]));
  const reservations = await reservedByMapping(mappings.map((row) => row._id));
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
    const suppliers = (comparison?.suppliers || []).filter((row) => row.currentSupplierPrice > 0).map((row) => {
      const committedQuantity = reservations.get(String(row.mappingId)) || 0;
      return { ...row, committedQuantity, availableQuantity: Math.max(0, Number(row.quotedQuantity || 0) - committedQuantity) };
    });
    return { productId, productName: item.name || product?.name, image: product?.image || product?.imageUrl, category: product?.categoryId?.name,
      sku: product?.sku, unit: item.unit || product?.unit, orderedQuantity: ordered, allocatedQuantity: allocated, remainingQuantity: Math.max(0, ordered - allocated), allocations: rows, suppliers };
  });
  const cleanItems = items.filter(Boolean);
  const allocatedProducts = cleanItems.filter((item) => item.remainingQuantity === 0).length;
  const requests = await SupplierOrder.find({ customerOrderId: orderId }).populate('supplierId', 'supplierName companyName phone email contactPerson status').populate('receiptHistory.receivedBy', 'name').sort({ createdAt: -1 }).lean();
  const receiving = summarizeReceiving(order, requests, allocations.length > 0);
  const requestStatus = receiving.fullyReceived ? 'AWAITING_DELIVERY' : requests.some((request) => request.status === 'SENT' || request.status === 'ACKNOWLEDGED') ? 'REQUESTS_SENT' : null;
  return { orderId, orderNumber: withOrderReference(order).orderNumber, customer: order.userId, area: { city: order.shippingAddress?.city, pincode: order.shippingAddress?.pincode }, createdAt: order.createdAt, orderStatus: order.status, closed: closedOrderStatuses.includes(order.status), canProcure, receiving,
    status: requestStatus || (allocatedProducts === cleanItems.length && cleanItems.length ? 'FULLY_ALLOCATED' : allocations.length ? 'PARTIALLY_ALLOCATED' : 'NOT_ALLOCATED'), items: cleanItems, requests };
};

async function readAllocationBatch(orders, view) {
  const orderIds = orders.map((order) => order._id);
  const userIds = orders.map((order) => order.userId).filter((id) => mongoose.Types.ObjectId.isValid(id));
  const requestsQuery = SupplierOrder.find({ customerOrderId: { $in: orderIds } }).sort({ createdAt: -1 });
  if (view) requestsQuery.select('customerOrderId supplierId status createdAt deliveryFailure.at items.productId items.quantity items.receivedQuantity');
  const [allocationRows, requestRows, users] = await Promise.all([
    SupplierAllocation.find({ customerOrderId: { $in: orderIds }, status: 'ACTIVE' }).lean(),
    requestsQuery.lean(),
    User.find({ _id: { $in: userIds } }).select('name companyName businessName email').lean(),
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
  return { usersById, allocationsByOrder: groupByOrder(allocationRows), requestsByOrder: groupByOrder(requestRows) };
}

async function* allocationBatches(cursor, size = 100) {
  let batch = [];
  for await (const order of cursor) {
    batch.push(order);
    if (batch.length >= size) {
      yield batch;
      batch = [];
    }
  }
  if (batch.length) yield batch;
}

const confirmed = ['CONFIRMED', 'PROCESSING', 'READY', 'COLLECTED', 'RECEIVED_AT_WAREHOUSE'];
const dispatched = ['COLLECTED', 'RECEIVED_AT_WAREHOUSE'];
const requestDisplayStatus = (row) => row.deliveryFailure?.at ? 'DELIVERY_FAILED'
  : row.status === 'COLLECTED' && row.items.some((item) => item.receivedQuantity > 0) ? 'PARTIALLY_FULFILLED' : row.status;
const contains = (value, term) => String(value || '').toLowerCase().includes(term.toLowerCase());
const dateRange = (start, end) => ({
  ...(start && { $gte: new Date(`${start.slice(0, 10)}T00:00:00+05:30`) }),
  ...(end && { $lte: new Date(`${end.slice(0, 10)}T23:59:59.999+05:30`) }),
});

export const listQueue = async ({ orderId, orderReference, vendor, product, category, supplier, allocationStage, responseStatus,
  requestStatus, dispatchStatus, receivingStatus, requestStartDate, requestEndDate, rejected, partialReceiving,
  status, supplierId, outstanding, search, startDate, endDate, view, page = 1, limit = 10 } = {}) => {
  if (orderId) validId(orderId, 'order');
  const createdAt = dateRange(startDate, endDate);
  const requestRange = dateRange(requestStartDate, requestEndDate);
  const filter = { ...(orderId ? { _id: orderId } : {}), ...(Object.keys(createdAt).length ? { createdAt } : {}) };
  const matchingIds = async (model, names, term) => {
    const escaped = Array.from(term, (char) => '\\^$.*+?()[]{}|'.includes(char) ? `\\${char}` : char).join('');
    return model.distinct('_id', { $or: names.map((name) => ({ [name]: { $regex: escaped, $options: 'i' } })) });
  };
  const [categoryIds, supplierIds] = await Promise.all([
    category ? matchingIds(Category, ['name'], category) : [],
    supplier ? matchingIds(Supplier, ['supplierName', 'companyName'], supplier) : [],
  ]);
  const categoryProducts = category ? await Product.distinct('_id', { categoryId: { $in: categoryIds } }) : [];
  const categoryMatches = new Set(categoryProducts.map(String));
  if (category) filter['items.productId'] = { $in: categoryProducts };
  const supplierMatches = new Set(supplierIds.map(String));
  const cursor = Order.find(filter).select('userId orderNumber items.productId items.name items.unit items.quantity totalAmount createdAt status paymentMethod paymentStatus warehouseReceiptRequired metadata')
    .sort({ createdAt: -1, _id: -1 }).lean().cursor({ batchSize: 100 });
  const currentPage = Math.max(1, Number.parseInt(page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 10));
  const start = (currentPage - 1) * pageSize;
  const rows = [];
  let total = 0;
  const summary = { unallocated: 0, partiallyAllocated: 0, allocated: 0, pendingAllocation: 0, awaitingProducts: 0, partiallyReceived: 0, fullyReceived: 0, ordersAwaitingProducts: 0, readyForDelivery: 0 };
  try {
    for await (const orders of allocationBatches(cursor)) {
      const { usersById, allocationsByOrder, requestsByOrder } = await readAllocationBatch(orders, view);
      for (const order of orders) {
        const customerRecord = usersById.get(String(order.userId));
        const customer = customerRecord?.name || customerRecord?.companyName || customerRecord?.email || 'Customer';
        const orderNumber = withOrderReference(order).orderNumber;
        const vendorName = `${customer} ${customerRecord?.businessName || customerRecord?.companyName || ''}`;
        const matchesReference = (term) => idFromOrderReference(term) === String(order._id) || contains(orderNumber, term);
        if ((orderReference && !matchesReference(orderReference)) || (vendor && !contains(vendorName, vendor))) continue;
        if (search && !matchesReference(search) && !contains(vendorName, search) && !order.items.some((item) => contains(item.name, search))) continue;
        if (product && !order.items.some((item) => contains(item.name, product) && (!category || categoryMatches.has(String(item.productId))))) continue;
        const allocations = allocationsByOrder.get(String(order._id)) || [];
        const requests = requestsByOrder.get(String(order._id)) || [];
        const supplierFilter = (row) => (!supplier || supplierMatches.has(String(row.supplierId)))
          && (!supplierId || String(row.supplierId) === String(supplierId));
        const response = (row) => confirmed.includes(row.status) ? 'ACCEPTED'
          : row.status === 'REJECTED' ? 'REJECTED' : ['SENT', 'ACKNOWLEDGED'].includes(row.status) ? 'AWAITING' : null;
        const requestMatches = (row) => supplierFilter(row)
          && (!requestStatus || row.status === requestStatus || requestDisplayStatus(row) === requestStatus)
          && (!responseStatus || response(row) === responseStatus)
          && (!dispatchStatus || (dispatchStatus === 'DISPATCHED' ? dispatched.includes(row.status) : confirmed.includes(row.status) && !dispatched.includes(row.status)))
          && (!requestRange.$gte || row.createdAt >= requestRange.$gte) && (!requestRange.$lte || row.createdAt <= requestRange.$lte)
          && (!rejected || row.status === 'REJECTED');
        if (requestStatus || responseStatus || dispatchStatus || requestStartDate || requestEndDate || rejected) {
          if (!requests.some(requestMatches)) continue;
        } else if ((supplier || supplierId) && ![...allocations, ...requests].some(supplierFilter)) continue;
        const items = Array.isArray(order.items) ? order.items : [];
        const required = requiredFor(items);
        const allocated = requiredFor(allocations);
        const allocatedProducts = [...required].filter(([id, quantity]) => (allocated.get(id) || 0) >= quantity).length;
        const stage = !allocated.size ? 'NOT_ALLOCATED' : allocatedProducts === required.size ? 'FULLY_ALLOCATED' : 'PARTIALLY_ALLOCATED';
        const receiving = summarizeReceiving(order, requests, allocations.length > 0);
        const outstandingQuantity = receiving.totalRequired - receiving.totalReceived;
        if (outstanding && (view === 'receiving' ? !outstandingQuantity : stage === 'FULLY_ALLOCATED' || !orderCanBeProcured(order)
          || (view !== 'allocation' && !allocationStage && !order.warehouseReceiptRequired))) continue;
        const receivingState = receiving.fullyReceived ? 'FULLY_RECEIVED' : receiving.totalReceived ? 'PARTIALLY_RECEIVED' : 'AWAITING_PRODUCTS';
        if ((receivingStatus && receivingState !== receivingStatus) || (partialReceiving && receivingState !== 'PARTIALLY_RECEIVED')) continue;
        const requestStage = receiving.fullyReceived ? 'AWAITING_DELIVERY' : requests.some((request) => ['SENT', 'ACKNOWLEDGED', 'CONFIRMED', 'PROCESSING', 'READY', 'COLLECTED'].includes(request.status)) ? 'REQUESTS_SENT' : null;
        const allocationStatus = requestStage || stage;
        if (status && allocationStatus !== status) continue;
        const closed = closedOrderStatuses.includes(order.status);
        const bucket = receiving.fullyReceived ? 'fullyReceived' : receiving.totalReceived > 0 ? 'partiallyReceived' : requests.some((row) => !['REJECTED', 'CANCELLED'].includes(row.status)) ? 'awaitingProducts' : 'pendingAllocation';
        if (!closed || receiving.fullyReceived) summary[bucket] += 1;
        if (receiving.managed && !closed && !['ASSIGNED', 'ACCEPTED', 'OUT_FOR_PICKUP', 'PICKED_UP', 'SHIPPED', 'OUT_FOR_DELIVERY'].includes(order.status)) {
          if (!receiving.fullyReceived) summary.ordersAwaitingProducts += 1;
          else if (receiving.eligible) summary.readyForDelivery += 1;
        }
        if ((view === 'active' && (closed || receiving.fullyReceived)) || (view === 'received' && !receiving.fullyReceived)) continue;
        if (view === 'allocation' && !orderId && closed && !allocated.size && !requests.length) continue;
        if (view === 'receiving' && !requests.length && !allocated.size) continue;
        summary[stage === 'NOT_ALLOCATED' ? 'unallocated' : stage === 'PARTIALLY_ALLOCATED' ? 'partiallyAllocated' : 'allocated'] += 1;
        if (allocationStage && stage !== allocationStage) continue;
        if (total >= start && rows.length < pageSize) {
          const allocatedQuantity = allocations.reduce((sum, row) => sum + row.quantity, 0);
          const dispatchedQuantity = requests.filter((row) => dispatched.includes(row.status))
            .flatMap((row) => row.items).reduce((sum, item) => sum + item.quantity, 0);
          rows.push({ orderId: order._id, orderNumber, customer, companyName: customerRecord?.businessName || customerRecord?.companyName,
            totalAmount: order.totalAmount, createdAt: order.createdAt, status: allocationStatus, productCount: receiving.lines.length,
            products: items.map(({ productId, name, unit, quantity }) => ({ productId, name, unit, quantity })),
            ...(view === 'allocation' && { productCards: [...required].map(([productId, quantity]) => ({
              productId, name: items.find((item) => String(item.productId) === productId)?.name,
              unit: items.find((item) => String(item.productId) === productId)?.unit,
              quantity, remaining: Math.max(0, quantity - (allocated.get(productId) || 0)),
            })) }), allocatedProducts,
            stage, pendingProducts: required.size - allocatedProducts, allocatedQuantity, dispatchedQuantity, outstandingQuantity, receivingState,
            supplierCount: new Set(allocations.map((row) => String(row.supplierId))).size, requestStates: [...new Set(requests.map(requestDisplayStatus))],
            ...(!view && { requests }), receiving, closed, bucket });
        }
        total += 1;
      }
    }
  } finally {
    await cursor.close();
  }
  if (view === 'allocation' && rows.length) {
    const ids = [...new Set(rows.flatMap((row) => row.productCards.map((item) => item.productId)))];
    const [products, offers] = await Promise.all([
      Product.find({ _id: { $in: ids } }).select('image imageUrl categoryId unit').populate('categoryId', 'name').lean(),
      SupplierProduct.find({ productId: { $in: ids }, catalogRemovedAt: null, availabilityStatus: SUPPLIER_PRODUCT_STATUS.ACTIVE, currentSupplierPrice: { $gt: 0 } })
        .select('productId supplierId quantity minimumOrderQuantity').populate({ path: 'supplierId', select: '_id', match: {
          status: SUPPLIER_STATUS.ACTIVE, archivedAt: null, isDeleted: { $ne: true },
        } }).lean(),
    ]);
    const byProduct = new Map(products.map((record) => [String(record._id), record]));
    const reservations = await reservedByMapping(offers.map((record) => record._id));
    const offersByProduct = new Map();
    for (const offer of offers.filter((record) => record.supplierId)) {
      const key = String(offer.productId);
      offersByProduct.set(key, [...(offersByProduct.get(key) || []), offer]);
    }
    for (const row of rows) for (const item of row.productCards) {
      const productRecord = byProduct.get(item.productId);
      item.image = productRecord?.image || productRecord?.imageUrl;
      item.category = productRecord?.categoryId?.name;
      item.unit ||= productRecord?.unit;
      const suppliers = (offersByProduct.get(item.productId) || []).filter((offer) =>
        (offer.minimumOrderQuantity || 1) <= Math.min(item.remaining, offer.quantity - (reservations.get(String(offer._id)) || 0)));
      item.supplierCount = new Set(suppliers.map((offer) => String(offer.supplierId._id))).size;
    }
  }
  return { orders: rows, total, page: currentPage, pages: Math.max(1, Math.ceil(total / pageSize)), summary };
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
  if (!Number.isInteger(quantity) || quantity <= 0) throw new AppError('Enter a positive whole quantity.', 400);
  const allocation = await withInventoryTransaction(async (session) => {
    const duplicate = await SupplierAllocation.findOne({ idempotencyKey }).session(session).lean();
    if (duplicate) {
      if (String(duplicate.customerOrderId) !== customerOrderId || String(duplicate.productId) !== productId
        || String(duplicate.supplierId) !== supplierId || String(duplicate.supplierProductId) !== supplierProductId
        || (duplicate.changes?.[0]?.from ?? duplicate.quantity) !== quantity) throw new AppError('This allocation key is already in use for a different operation.', 409);
      return duplicate;
    }
    const lock = await Order.findOneAndUpdate({ _id: customerOrderId, supplierAllocationLock: { $ne: true } },
      { $inc: { __v: 1 } }, { new: true, session, timestamps: false });
    if (!lock) throw new AppError('This order is being updated or is unavailable. Please retry.', 409);
    if (!orderCanBeProcured(lock)) throw new AppError('The customer order is closed or its payment does not permit procurement.', 409);
    const ordered = lock.items.filter((row) => String(row.productId) === String(productId)).reduce((sum, item) => sum + Number(item.quantity), 0);
    if (!ordered) throw new AppError('Product is not part of the customer order.', 400);
    const supplier = await Supplier.findById(supplierId).session(session).lean();
    if (!supplier || supplier.status !== SUPPLIER_STATUS.ACTIVE || supplier.isDeleted || supplier.archivedAt) throw new AppError('Supplier is not active.', 400);
    const mapping = await SupplierProduct.findOneAndUpdate({ _id: supplierProductId, supplierId, productId,
      availabilityStatus: SUPPLIER_PRODUCT_STATUS.ACTIVE, catalogRemovedAt: null }, { $inc: { __v: 1 } },
    { new: true, session, timestamps: false }).lean();
    if (!mapping) throw new AppError('Supplier product mapping is invalid or inactive.', 400);
    const price = Number(mapping.currentSupplierPrice);
    if (!Number.isFinite(price) || price <= 0) throw new AppError('Supplier price is not configured.', 400);
    if (quantity < Number(mapping.minimumOrderQuantity || 1)) throw new AppError('Quantity is below the supplier minimum.', 400);
    const current = await totalsFor(customerOrderId, productId, session);
    if (current + Number(quantity) > ordered) throw new AppError(`Allocation exceeds ordered quantity. Remaining: ${Math.max(0, ordered - current)}.`, 400);
    const reservations = await reservedByMapping([mapping._id], session);
    const available = Math.max(0, Number(mapping.quantity || 0) - (reservations.get(String(mapping._id)) || 0));
    if (quantity > available) throw new AppError(`Only ${available} units are available from this supplier after existing allocations.`, 409);
    const [created] = await SupplierAllocation.create([{ customerOrderId, productId, supplierId, supplierProductId, quantity,
      orderItemIds: lock.items.filter((item) => String(item.productId) === String(productId)).map((item) => item._id),
      unitSupplierPriceSnapshot: money(price), idempotencyKey, createdBy: actorId, updatedBy: actorId }], { session });
    await Audit.create([{ userId: actorId, action: 'SUPPLIER_ALLOCATION_CREATED', entity: 'SUPPLIER_ALLOCATION', entityId: created._id,
      details: `Allocated ${quantity} of product ${productId} to supplier ${supplierId}`, ip, severity: 'INFO' }], { session });
    return created.toObject();
  });
  announce(customerOrderId);
  await publishSuperAdminEvent('SUPPLIER_ALLOCATION_CREATED', { entityType: 'SUPPLIER_ALLOCATION', entityId: allocation._id,
    actorId, orderId: customerOrderId, businessKey: 'allocated', message: 'A customer order line was allocated for supplier fulfillment.' });
  return allocation;
};

export async function changeAllocation(id, { quantity, expectedQuantity, operationId, actorId, ip }) {
  validId(id, 'allocation');
  const updated = await withInventoryTransaction(async (session) => {
    const row = await SupplierAllocation.findById(id).session(session);
    if (!row) throw new AppError('Allocation not found.', 404);
    const prior = row.changes.find((change) => change.operationId === operationId);
    if (prior) {
      if (prior.to !== quantity || prior.from !== expectedQuantity) throw new AppError('This operation key was used with different quantities.', 409);
      return row;
    }
    const order = await Order.findOneAndUpdate({ _id: row.customerOrderId, supplierAllocationLock: { $ne: true } },
      { $inc: { __v: 1 } }, { session, timestamps: false });
    if (!order || !orderCanBeProcured(order) || row.supplierRequestId || row.status !== 'ACTIVE' || row.quantity !== expectedQuantity) {
      throw new AppError('This allocation changed or has already been committed to a supplier request.', 409);
    }
    const mapping = await SupplierProduct.findOneAndUpdate({ _id: row.supplierProductId,
      ...(quantity && { availabilityStatus: 'ACTIVE', catalogRemovedAt: null }) }, { $inc: { __v: 1 } }, { session, timestamps: false });
    if (quantity) {
      const supplier = await Supplier.exists({ _id: row.supplierId, status: 'ACTIVE', archivedAt: null }).session(session);
      if (!mapping || !supplier || quantity < mapping.minimumOrderQuantity) throw new AppError('Use an eligible supplier and respect its minimum order quantity.', 400);
      const current = await totalsFor(row.customerOrderId, row.productId, session);
      const reserved = (await reservedByMapping([mapping._id], session)).get(String(mapping._id)) || 0;
      if (current - row.quantity + quantity > requiredFor(order.items).get(String(row.productId))) throw new AppError('Quantity exceeds the order requirement.', 400);
      if (reserved - row.quantity + quantity > mapping.quantity) throw new AppError('Supplier stock is insufficient for this change.', 409);
      row.quantity = quantity;
    } else {
      row.status = 'CANCELLED';
    }
    row.changes.push({ operationId, from: expectedQuantity, to: quantity, actorId, at: new Date() });
    row.updatedBy = actorId;
    await row.save({ session });
    await Audit.create([{ userId: actorId, action: 'SUPPLIER_ALLOCATION_CHANGED', entity: 'SUPPLIER_ALLOCATION',
      entityId: id, details: `Quantity changed from ${expectedQuantity} to ${quantity}.`, ip, severity: 'INFO' }], { session });
    return row;
  });
  announce(updated.customerOrderId);
  return updated;
}

export const createRequests = async ({ customerOrderId, actorId, ip }) => {
  validId(customerOrderId, 'order');
  const { requests, created } = await withInventoryTransaction(async (session) => {
    const lock = await Order.findOneAndUpdate({ _id: customerOrderId, supplierAllocationLock: { $ne: true } },
      { $inc: { __v: 1 } }, { new: true, session, timestamps: false });
    if (!lock) throw new AppError('This order is being updated. Please retry.', 409);
    if (!orderCanBeProcured(lock)) throw new AppError('The customer order is closed or its payment does not permit procurement.', 409);
    const rows = await SupplierAllocation.find({ customerOrderId, status: 'ACTIVE' }).session(session).lean();
    assertFullCoverage(lock, rows);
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
    const warehouse = await Warehouse.findOne({ isActive: true, isDeliveryOrigin: true }).select('name location.address').session(session).lean();
    const products = await Product.find({ _id: { $in: rows.map((row) => row.productId) } }).select('unit packSize').session(session).lean();
    const activeSuppliers = await Supplier.find({ _id: { $in: [...groups.keys()] }, status: SUPPLIER_STATUS.ACTIVE,
      isDeleted: { $ne: true }, archivedAt: null }).distinct('_id').session(session);
    const activeMappings = await SupplierProduct.find({ _id: { $in: rows.filter((row) => !row.supplierRequestId).map((row) => row.supplierProductId) },
      catalogRemovedAt: null, availabilityStatus: SUPPLIER_PRODUCT_STATUS.ACTIVE }).distinct('_id').session(session);
    const units = new Map(products.map((product) => [String(product._id), [product.unit, product.packSize].filter(Boolean).join(' · ')]));
    const available = new Set(activeMappings.map(String));
    const eligibleSuppliers = new Set(activeSuppliers.map(String));
    if ([...groups].some(([supplierId, items]) => !eligibleSuppliers.has(supplierId) || items.some((row) => !available.has(String(row.supplierProductId))))) {
      throw new AppError('An allocation references a supplier or association that is no longer active.', 409);
    }
    const created = [];
    for (const [supplierId, group] of groups) {
      const ids = group.map((row) => String(row._id)).sort();
      const hash = createHash('sha256').update(ids.join(',')).digest('hex');
      const allocationRequestKey = `${customerOrderId}:${supplierId}:${hash}`;
      const items = group.map((row) => ({
        productId: row.productId, supplierProductId: row.supplierProductId,
        allocationId: row._id,
        productNameSnapshot: lock.items.find((item) => String(item.productId) === String(row.productId))?.name || 'Product',
        unitSnapshot: units.get(String(row.productId)) || '',
        quantity: row.quantity, unitSupplierPrice: row.unitSupplierPriceSnapshot, subtotal: money(row.quantity * row.unitSupplierPriceSnapshot),
      }));
      const request = await SupplierOrder.findOneAndUpdate({ allocationRequestKey }, { $setOnInsert: {
        supplierOrderNumber: `SO-${new Date().getFullYear()}-${hash.slice(0, 16).toUpperCase()}`, customerOrderId, supplierId,
        assignedBy: actorId, items, selectedSupplierPrice: items[0].unitSupplierPrice,
        totalSupplierCost: money(items.reduce((sum, item) => sum + item.subtotal, 0)),
        status: SUPPLIER_ORDER_STATUS.ASSIGNED, receivingWarehouseId: warehouse?._id, warehouseDestination: warehouse?.location?.address || warehouse?.name || '',
        statusHistory: [{ status: SUPPLIER_ORDER_STATUS.ASSIGNED, actorId, at: new Date(), note: 'Request prepared from supplier allocations.' }],
      } }, { upsert: true, new: true, setDefaultsOnInsert: true, session });
      await SupplierAllocation.updateMany({ _id: { $in: ids }, supplierRequestId: null }, { $set: { supplierRequestId: request._id, updatedBy: actorId } }, { session });
      await Audit.create([{ userId: actorId, action: 'SUPPLIER_REQUEST_CREATED', entity: 'SUPPLIER_ORDER', entityId: request._id,
        details: `Consolidated supplier request for order ${customerOrderId}`, ip, severity: 'INFO' }], { session });
      created.push(request);
      existingIds.add(String(request._id));
    }
    return { requests: await SupplierOrder.find({ _id: { $in: [...existingIds] } }).session(session).lean(), created };
  });
  announce(customerOrderId);
  for (const request of created) {
    await publishSuperAdminEvent('SUPPLIER_REQUEST_CREATED', { entityId: request._id, entityType: 'SUPPLIER_ORDER', orderId: customerOrderId,
      actorId, message: `Supplier request ${request.supplierOrderNumber} was created.` });
  }
  return requests;
};
