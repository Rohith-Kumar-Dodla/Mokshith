import { withPaymentOperation } from './paymentOperation.js';
import { findPrivateMedia } from '../../utils/privateMedia.js';
import * as cartRepo from '../cart/cart.repository.js';
import * as orderRepo from './order.repository.js';
import Product from '../product/product.model.js';
import Payment from '../payment/payment.model.js';
import { listOrderOperations } from './orderOperations.service.js';
import { emitToSocketAudience } from '../../config/realtime.js';
import Order from './order.model.js';
import User from '../user/user.model.js';
import Logistics from '../logistics/logistics.model.js';

import AppError from '../../errors/AppError.js';
import { applyOrderStatusUpdate } from './orderStatusSync.js';

import { generateInvoice, getInvoiceByOrderId } from '../invoice/invoice.service.js';
import { sendNotification } from '../notification/notification.service.js';

import { onOrderCreated } from './order.events.js';
import { trackOrder } from '../analytics/analytics.events.js';

import { checkStock, reduceStock, reserveInventory, releaseReservation, withInventoryTransaction } from '../inventory/inventory.service.js';
import { deductCredit } from '../credit/credit.service.js';
import { fetchSetting } from '../settings/settings.service.js';
import { vendorAddressToShippingAddress } from '../../utils/vendorAddress.utils.js';
import Invoice from '../invoice/invoice.model.js';
import ReturnRequest from '../return/return.model.js';
import Refund from '../payment/refund.model.js';
import { idFromOrderReference, withOrderReference } from '../../utils/orderReference.js';

import { ORDER_STATUS } from '../../constants/orderStatus.js';
import { PAYMENT_STATUS } from '../../constants/paymentStatus.js';
import { logger } from '../../config/logger.js';
import { calculateLinePricing } from '../../utils/bulkPricing.utils.js';

import Category from '../category/category.model.js';
import SupplierAllocation from '../procurement/supplierAllocation.model.js';
import { applyBestProductPromotion } from '../../utils/bulkPricing.utils.js';
import { getEligiblePromotions } from '../promotion/promotion.service.js';
import { notifyAssignedAdmin, publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { calculateLineTax, money, normalizeGstRate } from '../../utils/tax.utils.js';

import mongoose from 'mongoose';
import path from 'path';
import { receivingForOrders } from '../procurement/orderReceiving.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const createOrder = async (userId, data) => {
  const { paymentMethod = 'COD', shippingAddress, addressId, items: requestItems, idempotencyKey, expectedTotalMinor } = data;
  const start = Date.now();
  logger.debug('START createOrder', { userId, idempotencyKey, paymentMethod, items: Array.isArray(requestItems) ? requestItems.length : undefined });

  // 🔥 0. Idempotency Check
  if (idempotencyKey) {
    const existingOrder = await Order.findOne({ idempotencyKey, userId }).lean();
    if (existingOrder) {
      if ((addressId || null) !== (existingOrder.metadata?.checkoutAddressId || null) || (expectedTotalMinor != null && (existingOrder.paymentMethod !== paymentMethod.toUpperCase() || Math.round(existingOrder.totalAmount * 100) !== expectedTotalMinor))) {
        throw new AppError('This cart already has an order. Open My Orders to continue.', 409, 'CHECKOUT_ALREADY_CREATED');
      }
      return existingOrder;
    }
  }

  // 🔥 0. Validation
  if (!mongoose.Types.ObjectId.isValid(userId)) throw new AppError('Invalid user ID', 400);
  const buyer = await User.findById(userId).lean();
  if (!buyer) throw new AppError('User not found', 404);
  let resolvedShippingAddress = shippingAddress;
  if (addressId) {
    const saved = buyer.addresses?.find(address => String(address._id) === addressId);
    if (!saved) throw new AppError('Saved delivery address is unavailable.', 404);
    const { name, phone, addressLine, city, state, pincode } = saved;
    const contact = String(phone || '').replace(/\D/g, '').slice(-10);
    if (!name?.trim() || !/^\d{10}$/.test(contact) || !/^\d{6}$/.test(pincode) || addressLine?.trim().length < 5 || !city?.trim() || !state?.trim()) {
      throw new AppError('Update your saved delivery address before placing an order.', 400);
    }
    resolvedShippingAddress = { name, phone: contact, addressLine, city, state, pincode };
  }
  if (!resolvedShippingAddress) {
    resolvedShippingAddress = vendorAddressToShippingAddress(buyer);
    if (!resolvedShippingAddress) {
      throw new AppError(
        'Delivery address not found. Please complete your business address in vendor settings.',
        400
      );
    }
  }


  // 🔥 Check Order Cutoff Time
  const cutoffSetting = await fetchSetting('orderCutoffTime');
  if (cutoffSetting && cutoffSetting.value && cutoffSetting.value !== '00:00') {
    const [hours, minutes] = cutoffSetting.value.split(':').map(Number);
    const now = new Date();
    const cutoffDate = new Date();
    cutoffDate.setHours(hours, minutes, 0, 0);

    if (now > cutoffDate) {
      throw new AppError('Orders are closed for today after cutoff time.', 403);
    }
  }

  // 🔥 Check COD availability
  if (paymentMethod.toUpperCase() === 'COD') {
    const codSetting = await fetchSetting('enableCOD');
    const codFlag = await fetchSetting('cod');
    if (codSetting?.value === false || codFlag?.value === false) {
      throw new AppError('Cash on Delivery is currently unavailable.', 403);
    }
  }

  // 🔥 Check Credit System availability
  if (['CREDIT', 'HYBRID'].includes(paymentMethod.toUpperCase())) {
    const creditFlag = await fetchSetting('creditSystem');
    if (creditFlag?.value === false) {
      throw new AppError('Credit system is currently disabled.', 403);
    }
  }

  let finalItems = [];
  let cartRevision;
  if (requestItems && requestItems.length > 0) {
    finalItems = requestItems;
  } else {
    const cart = await cartRepo.findCartByUser(userId);
    if (!cart || cart.items.length === 0) throw new AppError('Cart is empty', 400);
    finalItems = cart.items;
    cartRevision = { id: cart._id, updatedAt: cart.updatedAt };
  }

  if (finalItems.length === 0) {
    throw new AppError('No items to order', 400);
  }

  // 🔥 1. Bulk fetch all products at once (Performance optimization)
  const productIds = finalItems.map(item => item.productId || item.id || item.productId?._id);
  const products = await Product.find({ _id: { $in: productIds } })
    .select('_id name sku price basePrice weight unit packSize minOrderQty moq gst isActive catalogScope bulkPricing categoryId')
    .lean();
  
  if (products.length !== productIds.length) {
    throw new AppError('Some products in your order no longer exist', 404);
  }

  // Create a map for quick lookup
  const productMap = new Map(products.map(p => [p._id.toString(), p]));
  const [promotions, hiddenCategoryIds] = await Promise.all([
    getEligiblePromotions(products.map((product) => product._id)),
    Category.distinct('_id', { _id: { $in: products.map((product) => product.categoryId).filter(Boolean) },
      $or: [{ isActive: false }, { procurementOnly: true }] }),
  ]);
  const hiddenCategories = new Set(hiddenCategoryIds.map(String));

  let totalAmount = 0;
  let totalDiscountAmount = 0;
  let totalSpecialDiscountAmount = 0;
  let totalBulkDiscountAmount = 0;
  let totalWeight = 0;
  let totalTaxAmount = 0;
  const items = [];

  // 🔥 2. Validate + Prepare Items + Check Stock
  for (const item of finalItems) {
    const productId = (item.productId?._id || item.productId || item.id).toString();
    const product = productMap.get(productId);
    
    if (!product) throw new AppError(`Product not found`, 404);

    if (product.isActive === false || hiddenCategories.has(String(product.categoryId))) {
      throw new AppError(`Product ${product.name} is not available`, 400);
    }

    if (product.catalogScope === 'SUPPLIER_ONLY') {
      throw new AppError(`Product ${product.name} is not available`, 400);
    }

    // Input validation
    if (!item.quantity || item.quantity < 1) {
      throw new AppError(`Invalid quantity for ${product.name}`, 400);
    }

    // 🔥 Wholesale MOQ validation
    const minQty = product.minOrderQty || product.moq || 1;
    if (item.quantity < minQty) {
      throw new AppError(`Minimum order quantity for ${product.name} is ${minQty}`, 400);
    }

    await checkStock(product._id, item.quantity);

    const productPrice = product.price || product.basePrice || 0;
    const linePricing = applyBestProductPromotion(
      product,
      item.quantity,
      calculateLinePricing(product, item.quantity),
      promotions
    );

    const gstRate = normalizeGstRate(product.gst);
    const gstAmount = calculateLineTax(linePricing.itemTotal, gstRate);
    totalAmount = money(totalAmount + linePricing.itemTotal);
    totalTaxAmount = money(totalTaxAmount + gstAmount);
    totalDiscountAmount += Number(linePricing.discountAmount || 0);
    totalSpecialDiscountAmount += Number(linePricing.specialDiscountAmount || 0);
    totalBulkDiscountAmount += Number(linePricing.bulkDiscountAmount || 0);
    totalWeight += (product.weight || 0) * item.quantity;

    items.push({
      productId: product._id,
      name: product.name,
      sku: product.sku,
      unit: product.unit,
      packSize: product.packSize,
      price: productPrice,
      quantity: item.quantity,
      discountPercent: linePricing.discountPercent,
      discountAmount: linePricing.discountAmount,
      specialDiscountAmount: linePricing.specialDiscountAmount || 0,
      bulkDiscountAmount: linePricing.bulkDiscountAmount || 0,
      finalPrice: linePricing.unitPrice,
      itemSubtotal: linePricing.itemTotal,
      gstRate,
      gstAmount,
      promotionId: linePricing.promotion?._id,
      promotionName: linePricing.promotion?.name,
      promotionCode: linePricing.promotion?.code,
    });
  }

  const tax = totalTaxAmount;
  const finalTotal = money(totalAmount + tax);
  if (expectedTotalMinor != null && expectedTotalMinor !== Math.round(finalTotal * 100)) {
    throw new AppError('Your order total changed. Review the updated cart before confirming again.', 409, 'CHECKOUT_TOTAL_CHANGED');
  }

  // 🔥 Calculate Commission
  const commissionSetting = await fetchSetting('commissionRate');
  const commissionRate = commissionSetting?.value || 0;
  const commissionAmount = totalAmount * (commissionRate / 100);

  // 🔥 3. Prepare Order Data
  const orderData = {
    userId,
    items,
    totalAmount: finalTotal,
    subtotal: totalAmount,
    discountAmount: totalDiscountAmount,
    specialDiscountAmount: totalSpecialDiscountAmount,
    bulkDiscountAmount: totalBulkDiscountAmount,
    taxAmount: tax,
    totalWeight,
    commissionRate,
    commissionAmount,
    paymentMethod: paymentMethod.toUpperCase(),
    address: resolvedShippingAddress,
    shippingAddress: resolvedShippingAddress,
    status: ORDER_STATUS.CREATED,
    paymentStatus: PAYMENT_STATUS.PENDING,
    requiresHeavyVehicle: totalWeight > 100,
    idempotencyKey,
    metadata: { inventoryReservationRequired: !['COD', 'CREDIT'].includes(paymentMethod.toUpperCase()), cartRevision, ...(addressId && { checkoutAddressId: addressId }) },
    warehouseReceiptRequired: ['VENDOR', 'B2B_CUSTOMER'].includes(buyer.role),
  };

  // 🔥 4. Status Mapping based on Payment Method
  if (paymentMethod.toUpperCase() === 'COD' || paymentMethod.toUpperCase() === 'CREDIT') {
    orderData.status = ORDER_STATUS.CONFIRMED;
    if (paymentMethod.toUpperCase() === 'CREDIT') {
      orderData.paymentStatus = PAYMENT_STATUS.PAID;
    }
  } else {
    orderData.paymentStatus = PAYMENT_STATUS.PENDING;
    orderData.status = ORDER_STATUS.PENDING_PAYMENT;
  }

  // 🔥 5. Atomic Order Creation + Stock Deduction using Transactions
  const order = await withInventoryTransaction(async session => {
    const removed = await Product.exists({ _id: { $in: items.map((item) => item.productId) },
      $or: [{ catalogRemovedAt: { $ne: null } }, { catalogScope: 'SUPPLIER_ONLY' }, { isActive: false }] }).session(session);
    if (removed) throw new AppError('A product is no longer available for checkout.', 409);
    if (paymentMethod === 'CREDIT') await deductCredit(userId, finalTotal, { session });
    const created = await orderRepo.createOrder(orderData, { session });
    if (orderData.metadata.inventoryReservationRequired) {
      await reserveInventory(created._id, items, 900, { session });
    } else {
      for (const item of items) await reduceStock(item.productId, item.quantity, { session });
    }
    return created;
  });

  // 🔥 6. Post-Order Processing
  try {
    // Clear Cart ONLY for COD/CREDIT immediately, others after payment
    const isAutoConfirmed = ['COD', 'CREDIT'].includes(paymentMethod.toUpperCase());
    
    if (isAutoConfirmed) {
      if (cartRevision?.updatedAt) {
        await mongoose.model('Cart').updateOne({ _id: cartRevision.id, userId, updatedAt: cartRevision.updatedAt }, { $set: { items: [] } });
      }
      
      // Generate Invoice & Notification
      await generateInvoice(order._id);
      await sendNotification({
        userId,
        type: 'ORDER', category: 'ORDER', eventType: 'ORDER_CONFIRMED', entityType: 'ORDER', entityId: order._id,
        actionUrl: '/vendor/orders/' + order._id, eventKey: 'order:' + order._id + ':confirmed',
        title: 'Order Confirmed',
        message: `Your order #${order._id} for ₹${finalTotal.toLocaleString()} has been placed successfully via ${paymentMethod}.`,
      });
      
      await onOrderCreated(order);
      trackOrder(order);

      // 🔒 PHASE 4: Queue-based post-order processing
      const { queuePostOrderJobs } = await import('../../services/queueManager.service.js');
      await queuePostOrderJobs({
        orderId: order._id.toString(),
        userId,
        paymentMethod: paymentMethod.toUpperCase(),
      });
    } else {
      // For non-COD, just notify about pending order
      await sendNotification({
        userId,
        type: 'PAYMENT', category: 'PAYMENT', eventType: 'PAYMENT_INITIATED', entityType: 'ORDER', entityId: order._id,
        actionUrl: '/vendor/orders/' + order._id, eventKey: 'order:' + order._id + ':payment-pending',
        title: 'Order Initiated',
        message: `Your order #${order._id} has been initiated. Please complete the payment to finalize it.`,
      });
    }
  } catch (err) {
    logger.error('Non-critical post-order error', { orderId: order?._id, userId, error: err.message, stack: err.stack });
  }

  const totalDuration = Date.now() - start;
  logger.debug('END createOrder', { userId, orderId: order?._id, durationMs: totalDuration });
  if (totalDuration > 1000) {
    logger.warn('Slow operation: createOrder overall took >1s', { userId, orderId: order?._id, durationMs: totalDuration });
  }
  await publishSuperAdminEvent('ORDER_CREATED', { entityType: 'ORDER', entityId: order._id, actorId: userId, businessKey: String(order.createdAt?.getTime?.() || order._id), status: order.status, message: `Order #${order._id} was created for ${finalTotal.toLocaleString('en-IN')} via ${paymentMethod.toUpperCase()}.` });
  emitToSocketAudience('order:operationsUpdated', { orderId: String(order._id) }, [], { operators: true });
  return order;
};

async function enrichOrdersWithDeliveryPartner(orders) {
  if (!orders?.length) return orders;

  const orderIds = orders.map((order) => order._id);
  const shipments = await Logistics.find({ orderId: { $in: orderIds }, contextType: { $ne: 'RETURN_PICKUP' } })
    .populate('deliveryPartnerId', 'name email mobile')
    .lean();

  const shipmentByOrderId = new Map(
    shipments.map((shipment) => [String(shipment.orderId), shipment])
  );

  const collectorIds = [
    ...new Set(
      orders
        .map((order) => order.paymentCollectedBy)
        .filter(Boolean)
        .map((id) => String(id._id || id))
    ),
  ];

  const collectors = collectorIds.length
    ? await mongoose.model('User').find({ _id: { $in: collectorIds } }).select('name email mobile').lean()
    : [];
  const collectorsById = new Map(collectors.map((user) => [String(user._id), user]));

  return orders.map((order) => {
    const shipment =
      shipmentByOrderId.get(String(order._id)) ||
      (typeof order.shipmentId === 'object' ? order.shipmentId : null);

    const partner =
      (typeof shipment?.deliveryPartnerId === 'object' && shipment.deliveryPartnerId) ||
      (typeof order.shipmentId === 'object' &&
      typeof order.shipmentId.deliveryPartnerId === 'object'
        ? order.shipmentId.deliveryPartnerId
        : null);

    const collector =
      collectorsById.get(String(order.paymentCollectedBy)) ||
      (typeof order.paymentCollectedBy === 'object' ? order.paymentCollectedBy : null);

    return {
      ...order,
      deliveryPartner: partner || null,
      logisticsStatus: shipment?.status || order.shipmentId?.status || null,
      paymentCollector: collector || null,
    };
  });
}

/**
 * Payment-completed orders for Super Admin "Completed" KPI:
 * - Any order with paymentStatus PAID (online / credit / bank-transfer approved / etc.)
 * - COD orders that reached DELIVERED or COMPLETED (cash collected on delivery;
 *   COD paymentStatus remains PENDING in this codebase by design)
 */
export const buildPaymentCompletedFilter = () => ({
  $or: [
    { paymentStatus: PAYMENT_STATUS.PAID },
    {
      paymentMethod: 'COD',
      status: { $in: [ORDER_STATUS.DELIVERED, ORDER_STATUS.COMPLETED] },
    },
  ],
});

export const getOrders = async (user, query = {}) => {
  if (String(query.operations) === 'true' && ['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return listOrderOperations(query);
  }
  const {
    page = 1,
    limit = 20,
    search = '',
    status,
    startDate,
    endDate,
    paymentMethod,
    paymentStatus,
    paymentCompleted,
    deliveryStatus,
    deliveryFilter,
    allocation,
    sort,
  } = query;

  const filter = {};
  const andConditions = [];
  const customerView = query.customerView;
  const customerRequest = user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN';

  if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
    filter.userId = user.id;
    filter.status = {
      $nin: [ORDER_STATUS.FAILED, ORDER_STATUS.CREATED, ORDER_STATUS.PENDING_PAYMENT],
    };
  }

  if (status && status !== 'all') {
    filter.status = status.toUpperCase();
  }
  if (customerRequest && customerView) {
    if (customerView === 'all') {
      if (!status || status === 'all') delete filter.status;
    } else if (customerView === 'active') {
      filter.status = { $in: CUSTOMER_ACTIVE_STATUSES };
    } else if (customerView === 'cancelled') {
      filter.status = { $in: ['CANCELLED', 'FAILED', 'REJECTED', 'DELIVERY_FAILED'] };
    } else {
      filter.status = { $in: ['DELIVERED', 'COMPLETED'] };
      if (customerView === 'eligible') filter.paymentStatus = PAYMENT_STATUS.PAID;
    }
  }

  const isAdmin = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN';

  if (isAdmin && paymentMethod && String(paymentMethod).toLowerCase() !== 'all') {
    filter.paymentMethod = String(paymentMethod).toUpperCase();
  }

  if (isAdmin && paymentStatus && String(paymentStatus).toLowerCase() !== 'all') {
    filter.paymentStatus = String(paymentStatus).toUpperCase();
  }

  if (isAdmin && (paymentCompleted === true || paymentCompleted === 'true' || paymentCompleted === '1')) {
    andConditions.push(buildPaymentCompletedFilter());
  }

  if (isAdmin && allocation) {
    const assignedIds = await SupplierAllocation.distinct('customerOrderId', { status: 'ACTIVE' });
    andConditions.push({ _id: allocation === 'assigned' ? { $in: assignedIds } : { $nin: assignedIds } });
  }

  if (isAdmin && (deliveryStatus || deliveryFilter)) {
    const deliveryFilterQuery = { contextType: { $ne: 'RETURN_PICKUP' } };
    if (deliveryStatus) {
      deliveryFilterQuery.status = String(deliveryStatus).toUpperCase();
    } else if (deliveryFilter === 'active') {
      deliveryFilterQuery.status = {
        $in: ['ASSIGNED', 'ACCEPTED', 'PICKED', 'OUT_FOR_DELIVERY'],
      };
    } else if (deliveryFilter === 'attention') {
      deliveryFilterQuery.status = { $in: ['REJECTED', 'FAILED'] };
    } else if (deliveryFilter === 'unassigned') {
      deliveryFilterQuery.$or = [
        { deliveryPartnerId: { $exists: false } },
        { deliveryPartnerId: null },
      ];
      deliveryFilterQuery.status = { $in: ['PENDING', 'REJECTED'] };
    }

    const matchingLogistics = await Logistics.find(deliveryFilterQuery).select('orderId').lean();
    const matchingOrderIds = matchingLogistics.map((shipment) => shipment.orderId);

    if (deliveryFilter === 'unassigned') {
      const linkedOrderIds = await Logistics.distinct('orderId', { contextType: { $ne: 'RETURN_PICKUP' } });
      andConditions.push({
        $or: [
          { _id: { $in: matchingOrderIds } },
          { _id: { $nin: linkedOrderIds } },
        ],
      });
    } else {
      andConditions.push({ _id: { $in: matchingOrderIds } });
    }
  }

  if (search && customerRequest && customerView) {
    const exact = idFromOrderReference(search) || (/^[a-f0-9]{24}$/i.test(search) ? search : null);
    const literal = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [{ orderNumber: { $regex: literal, $options: 'i' } }, { 'items.name': { $regex: literal, $options: 'i' } }];
    if (exact) filter.$or.push({ _id: exact });
  } else if (search) {
    // Sanitize search input to prevent ReDoS / regex injection
    const sanitized = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [{ _id: search.match(/^[0-9a-fA-F]{24}$/) ? search : undefined }].filter(Boolean);
    if (!filter.$or.length) {
      delete filter.$or;
    }
  }

  if (startDate || endDate) {
    filter.createdAt = {};
    const dateOnly = /^\d{4}-\d{2}-\d{2}$/;
    if (startDate) filter.createdAt.$gte = new Date(dateOnly.test(startDate) ? startDate + 'T00:00:00+05:30' : startDate);
    if (endDate) {
      const end = new Date(dateOnly.test(endDate) ? endDate + 'T23:59:59.999+05:30' : endDate);
      if (!dateOnly.test(endDate)) end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  if (isAdmin && search && !filter.$or) {
    const User = (await import('../user/user.model.js')).default;
    const matchingProducts = await Product.find({
      name: { $regex: String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' },
    }).select('_id').lean();
    const sanitizedSearch = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const matchingUsers = await User.find({
      $or: [
        { name: { $regex: sanitizedSearch, $options: 'i' } },
        { email: { $regex: sanitizedSearch, $options: 'i' } },
        { mobile: { $regex: sanitizedSearch, $options: 'i' } },
        { companyName: { $regex: sanitizedSearch, $options: 'i' } },
      ],
    })
      .select('_id')
      .lean();
    const userIds = matchingUsers.map((u) => u._id);
    filter.$or = [{ userId: { $in: userIds } }, { orderNumber: { $regex: sanitizedSearch, $options: 'i' } }];
    if (matchingProducts.length) {
      filter.$or.push({ 'items.productId': { $in: matchingProducts.map((product) => product._id) } });
    }
    if (search.match(/^[0-9a-fA-F]{24}$/)) {
      filter.$or.push({ _id: search });
    }
  }

  const finalFilter = andConditions.length
    ? { $and: [filter, ...andConditions] }
    : filter;

  const [orders, total] = await Promise.all([
    orderRepo.findOrders(finalFilter, { skip, limit: limitNum, sort: {
      oldest: { createdAt: 1, _id: 1 },
      amountHigh: { totalAmount: -1, _id: -1 },
      amountLow: { totalAmount: 1, _id: 1 },
    }[sort] || { createdAt: -1, _id: -1 } }),
    orderRepo.countOrders(finalFilter),
  ]);

  const enriched = await enrichOrdersWithDeliveryPartner(orders);

  if (isAdmin) {
    const receiving = query.receiving === 'true' || query.receiving === true ? await receivingForOrders(enriched) : null;
    return {
      orders: receiving ? enriched.map((order) => ({ ...order, receiving: receiving.get(String(order._id)) })) : enriched,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum) || 1,
      },
    };
  }

  const customerOrders = enriched.map(withOrderReference);
  if (customerView) {
    let summary;
    if (String(query.customerSummary) === 'true') {
      const owner = new mongoose.Types.ObjectId(user.id || user._id);
      const [statuses, returns, invoices] = await Promise.all([
        Order.aggregate([{ $match: { userId: owner } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
        ReturnRequest.countDocuments({ customerId: owner }), Invoice.countDocuments({ userId: owner }),
      ]);
      const all = statuses.reduce((sum, row) => sum + row.count, 0);
      const delivered = statuses.filter(row => ['DELIVERED', 'COMPLETED'].includes(row._id)).reduce((sum, row) => sum + row.count, 0);
      const cancelled = statuses.filter(row => ['CANCELLED', 'FAILED', 'REJECTED', 'DELIVERY_FAILED'].includes(row._id)).reduce((sum, row) => sum + row.count, 0);
      const active = statuses.filter(row => CUSTOMER_ACTIVE_STATUSES.includes(row._id)).reduce((sum, row) => sum + row.count, 0);
      summary = { all, active, delivered, cancelled, returns, invoices };
      const cancellationCandidates = customerOrders.filter(customerCanCancel).map(order => order._id);
      const [generated, attempted] = await Promise.all([
        Invoice.find({ userId: owner, orderId: { $in: customerOrders.map(order => order._id) } }).select('orderId invoiceNumber').lean(),
        cancellationCandidates.length ? Payment.distinct('orderId', { orderId: { $in: cancellationCandidates } }) : [],
      ]);
      const byOrder = new Map(generated.map(invoice => [String(invoice.orderId), invoice.invoiceNumber]));
      const attemptedIds = new Set(attempted.map(String));
      customerOrders.forEach(order => {
        order.invoiceNumber = byOrder.get(String(order._id));
        order.canCancel = Boolean(customerCanCancel(order) && !attemptedIds.has(String(order._id)));
      });
    }
    return { orders: customerOrders, pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) || 1 }, ...(summary && { summary }) };
  }
  return customerOrders;
};

export const getOrderById = async (id) => {
  throw new AppError('Use getOrderByIdWithUser for ownership-checked lookup', 400);
};

const CUSTOMER_ACTIVE_STATUSES = ['CONFIRMED', 'PROCESSING', 'PACKED', 'READY_TO_DISPATCH', 'SHIPPED',
  'ASSIGNED', 'ACCEPTED', 'OUT_FOR_PICKUP', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'CUSTOMER_UNAVAILABLE'];

const customerCanCancel = order => ['CREATED', 'PENDING_PAYMENT', 'PENDING'].includes(order.status)
  && order.paymentStatus === 'PENDING' && order.metadata?.inventoryReservationRequired
  && ['ONLINE', 'RAZORPAY', 'CARD', 'UPI'].includes(order.paymentMethod);

export const cancelCustomerOrder = async (id, user) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Order not found.', 404);
  const owner = user.id || user._id;
  if (!await Order.exists({ _id: id, userId: owner })) throw new AppError('Order not found.', 404);
  const result = await withPaymentOperation(id, async order => {
    if (order.status === ORDER_STATUS.CANCELLED) return order;
    if (!customerCanCancel(order) || await Payment.exists({ orderId: id })) throw new AppError('This order can no longer be cancelled online. Contact support.', 409);
    return withInventoryTransaction(async session => {
      const updated = await Order.findOneAndUpdate({ _id: id, userId: owner, status: order.status, paymentStatus: 'PENDING' }, {
        $set: { status: ORDER_STATUS.CANCELLED }, $push: { statusHistory: {
          status: ORDER_STATUS.CANCELLED, changedBy: owner, changedAt: new Date(), note: 'Cancelled by customer',
        } },
      }, { session, returnDocument: 'after' });
      if (!updated) throw new AppError('This order has changed.', 409);
      await releaseReservation(id, { session });
      return updated;
    });
  });
  await sendNotification({ userId: owner, type: 'ORDER', category: 'ORDER', eventType: 'ORDER_CANCELLED', title: 'Order cancelled',
    message: 'Your order was cancelled.', entityType: 'ORDER', entityId: result._id, actionUrl: '/vendor/orders/' + id,
    eventKey: 'order:' + id + ':cancelled' }).catch(() => {});
  emitToSocketAudience('order:statusUpdated', { orderId: id, status: 'CANCELLED' }, [owner], { operators: true });
  return withOrderReference(result.toObject());
};

export const getOrderByIdWithUser = async (id, user) => {
  if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError('Invalid order ID', 400);

  const order = await orderRepo.findById(id);
  if (!order) throw new AppError('Order not found', 404);

  const orderUserId = order.userId?._id ?? order.userId;
  const userId = typeof user === 'string' ? user : (user?.id || user?._id);
  const role = user?.role || null;
  if (!(role === 'ADMIN' || role === 'SUPER_ADMIN') && (!userId || String(orderUserId) !== String(userId))) {
    throw new AppError('Access denied', 403);
  }

  const [enriched] = await enrichOrdersWithDeliveryPartner([order]);
  if (role === 'SUPER_ADMIN' || role === 'ADMIN') {
    const [receiving, payment] = await Promise.all([
      receivingForOrders([enriched], { details: true }),
      Payment.findOne({ orderId: id, status: order.paymentStatus === PAYMENT_STATUS.PAID ? 'SUCCESS' : { $in: ['PENDING', 'INITIATED'] } })
        .select('transactionId razorpayPaymentId updatedAt paymentMethod metadata.creditUsed').sort({ updatedAt: -1 }).lean(),
    ]);
    enriched.receiving = receiving.get(String(enriched._id));
    const pendingCredit = order.paymentStatus === PAYMENT_STATUS.PENDING && payment?.paymentMethod === 'HYBRID'
      ? Math.min(order.totalAmount, Math.max(0, Number(payment.metadata?.creditUsed) || 0)) : 0;
    const amountPaid = order.paymentStatus === PAYMENT_STATUS.PAID ? order.totalAmount
      : order.paymentStatus === PAYMENT_STATUS.REFUNDED ? null : pendingCredit;
    enriched.paymentDetails = {
      amountPaid,
      amountPending: amountPaid == null ? null : money(order.totalAmount - amountPaid),
      reference: payment?.razorpayPaymentId || payment?.transactionId,
      paidAt: order.paymentCollectedAt || (order.paymentStatus === PAYMENT_STATUS.PAID ? payment?.updatedAt : null),
    };
    const deliveryStatuses = ['ASSIGNED', 'ACCEPTED', 'OUT_FOR_PICKUP', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'COMPLETED', 'DELIVERY_FAILED', 'CUSTOMER_UNAVAILABLE'];
    enriched.deliveryHistory = (enriched.statusHistory || []).filter((entry) => deliveryStatuses.includes(entry.status));
    await Order.populate(enriched.deliveryHistory, { path: 'changedBy', model: 'User', select: 'name role' });
    return withOrderReference(enriched);
  }
  const [refunds, returns] = await Promise.all([
    Refund.find({ orderId: id, userId }).select('status amount updatedAt').sort({ createdAt: -1 }).lean(),
    ReturnRequest.find({ orderId: id, customerId: userId }).select('status reason updatedAt').sort({ createdAt: -1 }).lean(),
  ]);
  enriched.refunds = refunds;
  enriched.returns = returns;
  enriched.canCancel = Boolean(customerCanCancel(order) && !await Payment.exists({ orderId: id }));
  return withOrderReference(enriched);
};

export const downloadInvoice = async (orderId, user) => {
  logger.info('Searching for invoice', { orderId });
  // Ownership check: ensure the requester owns the order or has admin privileges
  if (!mongoose.Types.ObjectId.isValid(orderId)) throw new AppError('Invalid order ID', 400);
  const order = await orderRepo.findById(orderId);
  if (!order) throw new AppError('Order not found', 404);
  const orderUserId = order.userId?._id ?? order.userId;
  const userId = typeof user === 'string' ? user : (user?.id || user?._id);
  const role = user?.role || null;
  if (!(role === 'ADMIN' || role === 'SUPER_ADMIN') && (!userId || String(orderUserId) !== String(userId))) {
    throw new AppError('Access denied', 403);
  }

  let invoice = await getInvoiceByOrderId(orderId);
  
  // If invoice doesn't exist OR fileUrl is missing, generate/regenerate it
  if (!invoice || !invoice.fileUrl) {
    logger.info('Invoice missing or fileUrl null - generating', { orderId });
    invoice = await generateInvoice(orderId);
    
    if (!invoice || !invoice.fileUrl) {
      logger.error('Invoice generation failed', { orderId });
      throw new AppError('Invoice could not be generated', 404);
    }
  }

  let filePath = findPrivateMedia(invoice.fileUrl, 'invoices');
  if (!filePath) {
    const regenerated = await generateInvoice(orderId, true);
    filePath = findPrivateMedia(regenerated?.fileUrl, 'invoices');
    if (filePath) invoice = regenerated;
  }

  if (!filePath) {
    logger.error('Invoice file not found after all attempts', { orderId });
    throw new AppError('Invoice file could not be found or generated on the server. Please contact support.', 404);
  }

  logger.info('Invoice ready for download', { orderId, filePath });
  return {
    filePath,
    fileName: `invoice-${invoice.invoiceNumber || orderId}.pdf`
  };
};

export const markOrderAsFailed = async (id) => {
  throw new AppError('markOrderAsFailed requires user context - use markOrderAsFailedWithUser', 400);
};

export const markOrderAsFailedWithUser = async (id, user) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid order ID', 400);
  }

  return withPaymentOperation(id, async (order) => {
    const userId = typeof user === 'string' ? user : user?.id || user?._id;
    if (!['ADMIN', 'SUPER_ADMIN'].includes(user?.role) && (!userId || String(order.userId) !== String(userId))) {
      throw new AppError('Access denied', 403);
    }
    if (order.status === ORDER_STATUS.FAILED) return order;
    if (order.paymentStatus !== PAYMENT_STATUS.PENDING || ['COD', 'CREDIT'].includes(order.paymentMethod)
      || await Payment.exists({ orderId: id, $or: [{ status: 'SUCCESS' }, { transactionId: { $type: 'string' }, status: { $in: ['PENDING', 'INITIATED'] } }] })) {
      throw new AppError('Order cannot be marked as an unpaid payment failure', 409);
    }
    const failed = await withInventoryTransaction(async session => {
      const updated = await Order.findOneAndUpdate({ _id: id, paymentStatus: PAYMENT_STATUS.PENDING }, {
        $set: { status: ORDER_STATUS.FAILED, paymentStatus: PAYMENT_STATUS.FAILED, 'metadata.markedFailedAt': new Date() },
        $push: { statusHistory: { status: ORDER_STATUS.FAILED, changedBy: userId, changedAt: new Date(), note: 'Payment failed' } },
      }, { session, returnDocument: 'after' });
      if (!updated) throw new AppError('The payment status has changed.', 409);
      await releaseReservation(id, { session });
      return updated;
    });
    await sendNotification({ userId: order.userId, type: 'PAYMENT', category: 'PAYMENT', eventType: 'PAYMENT_FAILED',
      title: 'Payment failed', message: 'This order’s online payment was not completed.', entityType: 'ORDER', entityId: order._id,
      actionUrl: '/vendor/orders/' + id, eventKey: 'payment:' + id + ':failed' }).catch(() => {});
    await publishSuperAdminEvent('ORDER_FAILED', { entityType: 'ORDER', entityId: order._id, actorId: userId, businessKey: 'failed', status: 'FAILED' }).catch(() => {});
    return failed;
  });
};

export const updateOrderStatus = async (orderId, newStatus, actor = {}, note = '', expectedStatus) => {
  const applyStatus = () => applyOrderStatusUpdate(orderId, newStatus, actor, { source: 'admin', note, expectedStatus });
  const isTerminal = [ORDER_STATUS.CANCELLED, ORDER_STATUS.FAILED].includes(newStatus);
  const order = isTerminal ? await withPaymentOperation(orderId, async (current) => {
    if (current.paymentStatus === PAYMENT_STATUS.PENDING && current.metadata?.inventoryReservationRequired
      && await Payment.exists({ orderId, status: { $in: ['PENDING', 'INITIATED'] }, transactionId: { $type: 'string' } })) {
      throw new AppError('This order has a gateway payment attempt. Check its payment status before changing the order.', 409);
    }
    const updated = await applyStatus();
    if (current.paymentStatus === PAYMENT_STATUS.PENDING && current.metadata?.inventoryReservationRequired) {
      await releaseReservation(orderId);
    }
    return updated;
  }) : await applyStatus();

  const eventType = newStatus === ORDER_STATUS.CANCELLED ? 'ORDER_CANCELLED' : newStatus === ORDER_STATUS.FAILED ? 'ORDER_FAILED' : 'ORDER_STATUS_CHANGED';
  await publishSuperAdminEvent(eventType, { entityType: 'ORDER', entityId: order._id, actorId: actor?._id || actor?.id, businessKey: `${newStatus}:${order.updatedAt?.getTime?.() || Date.now()}`, status: newStatus, message: `Order #${order._id} changed to ${newStatus}.` });

  if (actor?.role === 'ADMIN') {
    await notifyAssignedAdmin(actor._id || actor.id, { type: 'ORDER', category: 'ORDER', eventType,
      entityType: 'ORDER', entityId: order._id, title: 'Order status updated', message: 'Order moved to ' + newStatus.toLowerCase().replaceAll('_', ' ') + '.',
      actionUrl: '/admin/orders?orderId=' + order._id, eventKey: eventType + ':' + order._id + ':' + order.updatedAt.getTime(),
    }, { optionalOrderUpdate: true });
  }
  const [enriched] = await enrichOrdersWithDeliveryPartner([order.toObject()]);
  return enriched || order;
};
