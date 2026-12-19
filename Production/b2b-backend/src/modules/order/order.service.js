import { withPaymentOperation } from './paymentOperation.js';
import { findPrivateMedia } from '../../utils/privateMedia.js';
import * as cartRepo from '../cart/cart.repository.js';
import * as orderRepo from './order.repository.js';
import Product from '../product/product.model.js';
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
import { idFromOrderReference, withOrderReference } from '../../utils/orderReference.js';

import { ORDER_STATUS } from '../../constants/orderStatus.js';
import { PAYMENT_STATUS } from '../../constants/paymentStatus.js';
import { logger } from '../../config/logger.js';
import { calculateLinePricing } from '../../utils/bulkPricing.utils.js';
import { getAllowedNextStatuses, needsInventoryReview } from './order.workflow.js';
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
  const { paymentMethod = 'COD', shippingAddress, items: requestItems, idempotencyKey, expectedTotalMinor } = data;
  const start = Date.now();
  logger.debug('START createOrder', { userId, idempotencyKey, paymentMethod, items: Array.isArray(requestItems) ? requestItems.length : undefined });

  // 🔥 0. Idempotency Check
  if (idempotencyKey) {
    const existingOrder = await Order.findOne({ idempotencyKey, userId }).lean();
    if (existingOrder) {
      if (expectedTotalMinor != null && (existingOrder.paymentMethod !== paymentMethod.toUpperCase() || Math.round(existingOrder.totalAmount * 100) !== expectedTotalMinor)) {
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
      unit: product.unit,
      packSize: product.packSize,
      price: productPrice,
      quantity: item.quantity,
      discountPercent: linePricing.discountPercent,
      discountAmount: linePricing.discountAmount,
      specialDiscountAmount: linePricing.specialDiscountAmount || 0,
      bulkDiscountAmount: linePricing.bulkDiscountAmount || 0,
      finalPrice: linePricing.unitPrice,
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
    metadata: { inventoryReservationRequired: !['COD', 'CREDIT'].includes(paymentMethod.toUpperCase()), cartRevision },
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
      filter.status = { $nin: ['CANCELLED', 'FAILED', 'REJECTED', 'DELIVERY_FAILED', 'DELIVERED', 'COMPLETED', 'RETURNED', 'REFUNDED'] };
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
  if (customerView) return { orders: customerOrders, pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) || 1 } };
  return customerOrders;
};

export const getOrderById = async (id) => {
  throw new AppError('Use getOrderByIdWithUser for ownership-checked lookup', 400);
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
    enriched.receiving = (await receivingForOrders([enriched])).get(String(enriched._id));
    const next = [ORDER_STATUS.PROCESSING, ORDER_STATUS.PACKED, ORDER_STATUS.READY_TO_DISPATCH];
    if (order.paymentMethod === 'COD' || order.paymentStatus === PAYMENT_STATUS.PAID) next.push(ORDER_STATUS.CONFIRMED);
    if (order.paymentStatus === PAYMENT_STATUS.PENDING && order.metadata?.inventoryReservationRequired) next.push(ORDER_STATUS.CANCELLED);
    enriched.operationalTransitions = needsInventoryReview(order)
      ? []
      : getAllowedNextStatuses(order.status).filter((status) => next.includes(status));
    return enriched;
  }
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
      || await mongoose.model('Payment').exists({ orderId: id, status: 'SUCCESS' })) {
      throw new AppError('Order cannot be marked as an unpaid payment failure', 409);
    }
    order.status = ORDER_STATUS.FAILED;
    order.paymentStatus = PAYMENT_STATUS.FAILED;
    order.metadata = { ...order.metadata, markedFailedAt: new Date() };
    await order.save();
    await releaseReservation(id);
    await publishSuperAdminEvent('ORDER_FAILED', { entityType: 'ORDER', entityId: order._id, actorId: userId, businessKey: 'failed', status: 'FAILED' }).catch(() => {});
    return order;
  });
};

export const updateOrderStatus = async (orderId, newStatus, actor = {}, note = '', expectedStatus) => {
  const applyStatus = () => applyOrderStatusUpdate(orderId, newStatus, actor, { source: 'admin', note, expectedStatus });
  const isTerminal = [ORDER_STATUS.CANCELLED, ORDER_STATUS.FAILED].includes(newStatus);
  const order = isTerminal ? await withPaymentOperation(orderId, async (current) => {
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
