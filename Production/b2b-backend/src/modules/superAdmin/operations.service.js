import { findLocalMedia, findPrivateMedia } from '../../utils/privateMedia.js';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import Payment from '../payment/payment.model.js';
import Refund from '../payment/refund.model.js';
import PaymentProof from '../payment-proof/paymentProof.model.js';
import Order from '../order/order.model.js';
import Invoice from '../invoice/invoice.model.js';
import Logistics from '../logistics/logistics.model.js';
import SupplierAllocation from '../procurement/supplierAllocation.model.js';
import SupplierOrder from '../procurement/supplierOrder.model.js';
import User from '../user/user.model.js';
import CompanyDocument from '../companyDocument/companyDocument.model.js';
import Audit from '../audit/audit.model.js';
import AppError from '../../errors/AppError.js';
import { ROLES } from '../../constants/roles.js';
import { s3Service } from '../../services/s3.service.js';
import { cloudinaryService } from '../../services/cloudinary.service.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { logger } from '../../config/logger.js';
import { aggregateOperationsReport, reportFacts } from './reportFacts.js';
import { receivedQuantity, supplierPayable } from '../procurement/orderReceiving.js';
import Supplier from '../supplier/supplier.model.js';
import { idFromOrderReference, withOrderReference } from '../../utils/orderReference.js';

const DAY = 86400000;
const requestStages = {
  pending: ['PENDING', 'ASSIGNED', 'SENT', 'ACKNOWLEDGED'],
  accepted: ['CONFIRMED', 'PROCESSING', 'READY', 'COLLECTED'],
  exceptions: ['REJECTED', 'CANCELLED'],
};
const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const transactionDates = (query) => query.scope === 'all' && !query.startDate && !query.endDate ? null : dateRange(query);

export function dateRange(query = {}) {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const startText = (query.startDate || today).slice(0, 10);
  const endText = (query.endDate || startText).slice(0, 10);
  const start = new Date(`${startText}T00:00:00.000+05:30`);
  const end = new Date(`${endText}T23:59:59.999+05:30`);
  if (Number.isNaN(start.valueOf()) || Number.isNaN(end.valueOf()) || end < start || end - start > 366 * DAY) {
    throw new AppError('Invalid date range (maximum 366 days)', 400);
  }
  return { start, end, startText, endText };
}

export async function listTransactions(query) {
  if (query.type === 'supplier') {
    const dates = transactionDates(query);
    const page = Number(query.page || 1), limit = Number(query.limit || 20);
    const match = dates ? { createdAt: { $gte: dates.start, $lte: dates.end } } : {};
    if (query.status) match.status = query.status;
    if (requestStages[query.requestStage] && !query.status) match.status = { $in: requestStages[query.requestStage] };
    if (query.supplier) match.supplierId = new Order.base.Types.ObjectId(query.supplier);
    if (query.order) match.customerOrderId = new Order.base.Types.ObjectId(query.order);
    if (query.requestId) match._id = new Order.base.Types.ObjectId(query.requestId);
    if (query.requestSearch) {
      const search = new RegExp(escapeRegex(query.requestSearch), 'i');
      match.$or = [{ supplierOrderNumber: search }, { 'items.productNameSnapshot': search }];
    }
    if (query.receiving === 'complete') match.status = 'RECEIVED_AT_WAREHOUSE';
    if (['awaiting', 'partial'].includes(query.receiving)) {
      match.status = 'COLLECTED';
      if (query.receiving === 'partial') match['items.receivedQuantity'] = { $gt: 0 };
    }
    if (query.verifiedOnly) {
      match.$and = [{ status: { $nin: ['CANCELLED', 'REJECTED'] } }];
      match.receiptHistory = { $elemMatch: { items: { $elemMatch: { inventoryId: { $type: 'objectId' }, quantity: { $gt: 0 } } } } };
    }
    if (query.groupSuppliers) {
      const [groups] = await SupplierOrder.aggregate([
        { $match: match },
        { $group: { _id: '$supplierId', total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $in: ['$status', requestStages.pending] }, 1, 0] } },
          accepted: { $sum: { $cond: [{ $in: ['$status', requestStages.accepted] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'RECEIVED_AT_WAREHOUSE'] }, 1, 0] } },
          updatedAt: { $max: '$updatedAt' } } },
        { $facet: {
          rows: [{ $sort: { updatedAt: -1, _id: 1 } }, { $skip: (page - 1) * limit }, { $limit: limit },
            { $lookup: { from: Supplier.collection.name, localField: '_id', foreignField: '_id', as: 'supplier' } },
            { $set: { name: { $ifNull: [{ $first: '$supplier.supplierName' }, 'Supplier unavailable'] } } }, { $unset: 'supplier' }],
          count: [{ $count: 'total' }],
        } },
      ]);
      const total = groups?.count?.[0]?.total || 0;
      return { type: 'supplier', supplierGroups: groups?.rows || [], pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
    }
    const [requests, total, grouped] = await Promise.all([
      SupplierOrder.find(match).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit)
        .populate('supplierId', 'supplierName companyName contactPerson email phone')
        .populate({ path: 'customerOrderId', select: 'orderNumber status paymentStatus createdAt', transform: (order, id) => order || { _id: id } })
        .populate('assignedBy', 'name email role').lean(),
      SupplierOrder.countDocuments(match),
      SupplierOrder.aggregate([{ $match: match }, { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$totalSupplierCost' },
        initiatedCount: { $sum: { $cond: [{ $eq: ['$payment.status', 'PENDING_EXTERNAL'] }, 1, 0] } },
        initiatedMinor: { $sum: { $cond: [{ $eq: ['$payment.status', 'PENDING_EXTERNAL'] }, '$payment.amountMinor', 0] } },
        paidMinor: { $sum: { $cond: [{ $eq: ['$payment.status', 'PAID'] }, '$payment.amountMinor', 0] } },
      } }]),
    ]);
    const completed = new Set(['COLLECTED', 'RECEIVED_AT_WAREHOUSE']);
    const rejected = new Set(['REJECTED', 'CANCELLED']);
    const totalAmount = grouped.reduce((sum, row) => sum + Number(row.amount || 0), 0);
    const completedAmount = grouped.filter((row) => completed.has(row._id)).reduce((sum, row) => sum + Number(row.amount || 0), 0);
    const rejectedAmount = grouped.filter((row) => rejected.has(row._id)).reduce((sum, row) => sum + Number(row.amount || 0), 0);
    let receivingSummary;
    if (query.includeSupplierReceiving === true || query.includeSupplierReceiving === 'true') {
      const receiptMatch = { $match: { $and: [match, { status: { $nin: [...rejected] } }] } };
      const verifiedLedger = [
        receiptMatch, { $unwind: '$receiptHistory' },
        { $match: { 'receiptHistory.receivedBy': { $type: 'objectId' }, 'receiptHistory.receivedAt': { $type: 'date' },
          'receiptHistory.warehouseId': { $type: 'objectId' } } },
        { $unwind: '$receiptHistory.items' },
        { $match: { 'receiptHistory.items.inventoryId': { $type: 'objectId' }, 'receiptHistory.items.quantity': { $gt: 0 } } },
        { $project: { accepted: '$receiptHistory.items.quantity', item: { $first: { $filter: { input: '$items',
          cond: { $eq: ['$$this._id', '$receiptHistory.items.itemId'] } } } } } },
        { $group: { _id: { request: '$_id', item: '$item._id' }, accepted: { $sum: '$accepted' }, item: { $first: '$item' } } },
        { $group: { _id: null, cents: { $sum: { $multiply: [
          { $round: [{ $multiply: ['$item.unitSupplierPrice', 100] }, 0] }, { $min: ['$accepted', '$item.quantity'] },
        ] } } } },
      ];
      const [verified, partial] = await Promise.all([
        SupplierOrder.aggregate(query.verifiedOnly ? verifiedLedger : [
          receiptMatch, { $unwind: '$items' },
          { $group: { _id: null, cents: { $sum: { $multiply: [
            { $round: [{ $multiply: ['$items.unitSupplierPrice', 100] }, 0] },
            { $cond: [{ $eq: ['$status', 'RECEIVED_AT_WAREHOUSE'] }, '$items.quantity', { $ifNull: ['$items.receivedQuantity', 0] }] },
          ] } } } },
        ]),
        SupplierOrder.countDocuments({ $and: [match, { status: 'COLLECTED', 'items.receivedQuantity': { $gt: 0 } }] }),
      ]);
      receivingSummary = { verifiedReceiptValue: Number(verified[0]?.cents || 0) / 100, partial, statuses: Object.fromEntries(grouped.map((row) => [row._id, row.count])) };
    }
    return {
      type: 'supplier',
      transactions: requests.map((request) => {
        const verifiedReceiptValue = rejected.has(request.status) ? 0 : request.items.reduce((cents, item) =>
          cents + receivedQuantity(item, request) * Math.round(item.unitSupplierPrice * 100), 0) / 100;
        return { ...request, amount: request.totalSupplierCost, verifiedReceiptValue, payable: supplierPayable(request),
          order: withOrderReference(request.customerOrderId), supplier: request.supplierId, requestedBy: request.assignedBy };
      }),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      summary: { totalTransactions: total, totalAmount, paidAmount: grouped.reduce((sum, row) => sum + row.paidMinor, 0) / 100,
        initiatedCount: grouped.reduce((sum, row) => sum + row.initiatedCount, 0), initiatedAmount: grouped.reduce((sum, row) => sum + row.initiatedMinor, 0) / 100,
        pendingAmount: totalAmount - completedAmount - rejectedAmount, completedAmount, rejectedAmount, ...receivingSummary },
      authoritativeSourceAvailable: true,
      financialTransaction: false,
    };
  }
  const dates = transactionDates(query);
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 20);
  const match = dates ? { createdAt: { $gte: dates.start, $lte: dates.end } } : {};
  const codFilter = { paymentMethod: 'COD', paymentStatus: { $in: ['PAID', 'REFUNDED'] }, paymentCollectedAt: dates ? { $gte: dates.start, $lte: dates.end } : { $type: 'date' } };
  if (['UPI', 'CARD', 'NETBANKING', 'WALLET'].includes(query.method)) match['metadata.gatewayMethod'] = query.method.toLowerCase();
  else if (query.method) match.paymentMethod = query.method;
  if (query.status === 'REFUNDED') {
    match._id = { $in: await Refund.distinct('paymentId', { status: 'SUCCESS', paymentId: { $type: 'objectId' } }) };
    codFilter._id = { $in: await Refund.distinct('orderId', { status: 'SUCCESS' }) };
  } else if (query.status) match.status = query.status;
  if (query.customer) {
    const term = new RegExp(escapeRegex(query.customer), 'i');
    const [users, refs, proofs] = await Promise.all([
      User.distinct('_id', { $or: [{ name: term }, { email: term }, { companyName: term }, { businessName: term }] }),
      Order.distinct('_id', { orderNumber: term }),
      PaymentProof.distinct('orderId', { utrNumber: term }),
    ]);
    const foundId = idFromOrderReference(query.customer) || (/^[a-f\d]{24}$/i.test(query.customer) ? query.customer : null);
    const refsAndId = foundId ? [...refs, new Order.base.Types.ObjectId(foundId)] : refs;
    match.$or = [{ userId: { $in: users } }, { orderId: { $in: [...refsAndId, ...proofs] } }, { transactionId: term }, { razorpayPaymentId: term }];
    if (foundId && !match._id) match.$or.push({ _id: new Order.base.Types.ObjectId(foundId) });
    codFilter.$or = [{ userId: { $in: users } }, { _id: { $in: refsAndId } }];
  }
  const includeCod = query.includeCodCollections && (!query.method || query.method === 'COD')
    && (!query.status || ['SUCCESS', 'REFUNDED'].includes(query.status));
  const showCod = includeCod && query.method === 'COD';
  const combineCod = includeCod && !query.method && query.combineCodCollections;
  const orderFields = 'orderNumber totalAmount subtotal discountAmount taxAmount deliveryCharge paymentMethod paymentStatus paymentCollectedBy paymentCollectedAt collectionMode cashCollectionProof metadata.failureReason';
  const userFields = 'name email mobile companyName businessName';
  const readPayments = (criteria) => Payment.find(criteria)
    .select('orderId userId amount status paymentMethod transactionId razorpayPaymentId createdAt updatedAt metadata.failureReason metadata.gatewayMethod metadata.gatewayStatus')
    .populate('userId', userFields).populate('orderId', orderFields).lean();
  const readCod = (criteria) => Order.find(criteria).select(orderFields + ' userId').populate('userId', userFields).lean();
  const skip = (page - 1) * limit;
  const [initialPayments, total, grouped, refundTotals, codTotals, initialCod, timeline] = await Promise.all([
    showCod || combineCod ? [] : readPayments(match).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit),
    Payment.countDocuments(match),
    Payment.aggregate([{ $match: match }, { $group: {
      _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amount' },
      codAmount: { $sum: { $cond: [{ $eq: ['$paymentMethod', 'COD'] }, '$amount', 0] } },
      codRecords: { $sum: { $cond: [{ $eq: ['$paymentMethod', 'COD'] }, 1, 0] } },
    } }]),
    Refund.aggregate([
      { $match: { status: 'SUCCESS', ...(dates && { updatedAt: { $gte: dates.start, $lte: dates.end } }) } },
      { $lookup: { from: Payment.collection.name, localField: 'paymentId', foreignField: '_id',
        pipeline: [{ $match: match }, { $project: { _id: 1 } }], as: 'matchingPayment' } },
      ...(includeCod ? [{ $lookup: { from: Order.collection.name, localField: 'orderId', foreignField: '_id',
        pipeline: [{ $match: codFilter }, { $project: { _id: 1 } }], as: 'matchingCod' } }] : []),
      { $match: { $or: [{ 'matchingPayment.0': { $exists: true } }, { 'matchingCod.0': { $exists: true } }] } },
      { $group: { _id: null, amount: { $sum: '$amount' } } },
    ]),
    includeCod ? Order.aggregate([{ $match: codFilter }, { $group: { _id: null, amount: { $sum: '$totalAmount' }, records: { $sum: 1 } } }]) : [],
    showCod ? readCod(codFilter).sort({ paymentCollectedAt: -1, _id: -1 }).skip(skip).limit(limit) : [],
    combineCod ? Payment.aggregate([
      { $match: { ...match, $nor: [{ paymentMethod: 'COD', status: 'SUCCESS' }] } },
      { $project: { at: '$createdAt', cod: { $literal: false } } },
      { $unionWith: { coll: Order.collection.name, pipeline: [
        { $match: codFilter }, { $project: { at: '$paymentCollectedAt', cod: { $literal: true } } },
      ] } },
      { $sort: { at: -1, _id: -1, cod: 1 } }, { $skip: skip }, { $limit: limit },
    ]).allowDiskUse(true) : [],
  ]);
  const [payments, collectedOrders] = combineCod ? await Promise.all([
    readPayments({ _id: { $in: timeline.filter((row) => !row.cod).map((row) => row._id) } }),
    readCod({ _id: { $in: timeline.filter((row) => row.cod).map((row) => row._id) } }),
  ]) : [initialPayments, initialCod];
  const orderIds = payments.map((p) => p.orderId?._id || p.orderId).filter(Boolean);
  const paymentIds = payments.map((p) => p._id);
  const [proofs, invoices, logistics, refunds, codRefunds] = await Promise.all([
    PaymentProof.find({ orderId: { $in: orderIds } }).lean(),
    Invoice.find({ orderId: { $in: orderIds } }).lean(),
    Logistics.find({ orderId: { $in: orderIds } }).populate('deliveryPartnerId', 'name mobile').lean(),
    Refund.find({ paymentId: { $in: paymentIds } }).select('paymentId amount status refundType refundMethod razorpayRefundId createdAt updatedAt').lean(),
    Refund.find({ orderId: { $in: collectedOrders.map((order) => order._id) } })
      .select('orderId amount status refundType refundMethod razorpayRefundId createdAt updatedAt').lean(),
  ]);
  const byOrder = (rows) => new Map(rows.map((row) => [String(row.orderId), row]));
  const proofByOrder = byOrder(proofs); const invoiceByOrder = byOrder(invoices); const logisticsByOrder = byOrder(logistics);
  const refundsByPayment = new Map(); refunds.forEach((r) => { const key = String(r.paymentId); refundsByPayment.set(key, [...(refundsByPayment.get(key) || []), r]); });
  const transactions = payments.map((payment) => {
    const order = withOrderReference(payment.orderId) || {}; const key = String(order._id || '');
    const paymentRefunds = refundsByPayment.get(String(payment._id)) || [];
    const refunded = paymentRefunds.filter((refund) => refund.status === 'SUCCESS').reduce((total, refund) => total + Math.round(refund.amount * 100), 0);
    return { ...payment, order, displayStatus: refunded ? (refunded >= Math.round(payment.amount * 100) ? 'REFUNDED' : 'PARTIALLY_REFUNDED') : payment.status,
      invoice: invoiceByOrder.get(key) || null, paymentProof: proofByOrder.get(key) || null, logistics: logisticsByOrder.get(key) || null, refunds: paymentRefunds,
      cod: order.paymentMethod === 'COD' ? { collectionMode: order.collectionMode, collectedBy: order.paymentCollectedBy, collectedAt: order.paymentCollectedAt, proof: order.cashCollectionProof } : null };
  });
  const amount = (status) => grouped.find((row) => row._id === status)?.amount || 0;
  const count = (status) => grouped.find((row) => row._id === status)?.count || 0;
  const refundTotal = refundTotals[0]?.amount || 0;
  const codAmount = codTotals[0]?.amount || 0;
  const codRecords = codTotals[0]?.records || 0;
  const successCodRecords = grouped.find((row) => row._id === 'SUCCESS')?.codRecords || 0;
  const displayedTotal = showCod ? codRecords : combineCod ? total - successCodRecords + codRecords : total;
  const recordedCod = collectedOrders.map((order) => {
    const associated = codRefunds.filter((refund) => String(refund.orderId) === String(order._id));
    const refundedMinor = associated.filter((refund) => refund.status === 'SUCCESS').reduce((sum, refund) => sum + Math.round(refund.amount * 100), 0);
    return { _id: order._id, order: withOrderReference(order), userId: order.userId, status: 'SUCCESS', paymentMethod: 'COD',
      displayStatus: refundedMinor ? (refundedMinor >= Math.round(order.totalAmount * 100) ? 'REFUNDED' : 'PARTIALLY_REFUNDED') : 'SUCCESS',
      amount: order.totalAmount, refunds: associated, createdAt: order.paymentCollectedAt,
      cod: { collectedAt: order.paymentCollectedAt, collectionMode: order.collectionMode, proof: order.cashCollectionProof } };
  });
  const paymentsById = new Map(transactions.map((row) => [String(row._id), row]));
  const codById = new Map(recordedCod.map((row) => [String(row._id), row]));
  return {
    type: 'customer',
    transactions: showCod ? recordedCod : combineCod
      ? timeline.map((row) => (row.cod ? codById : paymentsById).get(String(row._id))).filter(Boolean)
      : transactions,
    pagination: { page, limit, total: displayedTotal, pages: Math.ceil(displayedTotal / limit) },
    summary: {
      totalTransactions: displayedTotal, totalAmount: grouped.reduce((sum, row) => sum + row.amount, 0), paidAmount: amount('SUCCESS'),
      totalCollections: includeCod ? amount('SUCCESS') - (grouped.find((row) => row._id === 'SUCCESS')?.codAmount || 0) + codAmount : amount('SUCCESS'),
      pendingAmount: amount('PENDING') + amount('INITIATED'), failedAmount: amount('FAILED'), refundedAmount: refundTotal,
      successfulCount: showCod ? codRecords : combineCod ? count('SUCCESS') - successCodRecords + codRecords : count('SUCCESS'),
      failedCount: showCod ? 0 : count('FAILED'), pendingCount: showCod ? 0 : count('PENDING') + count('INITIATED'),
    },
  };
}

async function storeDocumentFile(file) {
  if (!file) throw new AppError('Document file is required', 400);
  const signatures = {
    'application/pdf': Buffer.from('%PDF-'),
    'application/msword': Buffer.from('d0cf11e0a1b11ae1', 'hex'),
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': Buffer.from('504b0304', 'hex'),
  };
  const signature = signatures[file.mimetype];
  if (!signature || !file.buffer?.subarray(0, signature.length).equals(signature)) {
    throw new AppError('File content does not match a supported PDF or Word document.', 400);
  }
  let result;
  if (!s3Service.isEnabled()) {
    const privateDir = path.resolve(process.cwd(), 'private-uploads', 'company-documents');
    fs.mkdirSync(privateDir, { recursive: true });
    const filename = file.filename || `${crypto.randomBytes(16).toString('hex')}${path.extname(file.originalname)}`;
    const destination = path.join(privateDir, filename);
    if (file.path && fs.existsSync(file.path)) fs.renameSync(file.path, destination);
    else if (file.buffer) fs.writeFileSync(destination, file.buffer);
    else throw new AppError('Uploaded document content is unavailable', 400);
    result = { url: `private://${filename}`, publicId: filename };
  } else {
    const uploaded = await s3Service.upload(file, 'company-documents', { privateObject: true });
    result = { url: 's3-private://' + uploaded.key, publicId: uploaded.key };
  }
  return { fileUrl: result.url, fileKey: result.publicId, originalName: file.originalname, mimeType: file.mimetype, fileSize: file.size };
}

function publicDocument(document) {
  const { fileUrl, fileKey, ...visible } = document.toObject();
  return visible;
}

async function auditDocument(action, event, document, actor, ip) {
  await Audit.create({ userId: actor, action, entity: 'COMPANY_DOCUMENT', entityId: document._id, details: action, ip, severity: 'INFO' })
    .catch((error) => logger.error('Company document audit failed', { action, documentId: document._id, message: error.message }));
  await publishSuperAdminEvent(event, { entityType: 'COMPANY_DOCUMENT', entityId: document._id, actorId: actor,
    businessKey: String(document.__v || 0), message: `Company document: ${document.name}` });
}

export async function createDocument(body, file, actor, ip) {
  const stored = await storeDocumentFile(file);
  let document;
  try {
    document = await CompanyDocument.create({ ...body, type: body.type || 'OTHER', ...stored, uploadedBy: actor });
  } catch (error) {
    await cleanDocumentFile(stored);
    throw error;
  }
  await auditDocument('UPLOAD_COMPANY_DOCUMENT', 'DOCUMENT_ADDED', document, actor, ip);
  return publicDocument(document);
}

export async function updateDocument(id, body, file, actor, ip) {
  const previous = await CompanyDocument.findOne({ _id: id, isArchived: false }).select('+fileUrl +fileKey');
  if (!previous) throw new AppError('Document not found', 404);
  const replacement = file ? await storeDocumentFile(file) : null;
  let updated;
  try {
    updated = await CompanyDocument.findOneAndUpdate({ _id: id, isArchived: false, __v: previous.__v }, {
      $set: { ...body, ...replacement }, $inc: { __v: 1 },
    }, { new: true, runValidators: true });
    if (!updated) throw new AppError('The document was changed. Refresh and try again.', 409);
  } catch (error) {
    if (replacement) await cleanDocumentFile(replacement);
    throw error;
  }
  if (replacement) await cleanDocumentFile(previous);
  await auditDocument('UPDATE_COMPANY_DOCUMENT', replacement ? 'DOCUMENT_REPLACED' : 'DOCUMENT_UPDATED', updated, actor, ip);
  return publicDocument(updated);
}

export async function listDocuments(query) {
  const page = Number(query.page || 1), limit = Number(query.limit || 20); const match = { isArchived: false };
  if (query.search) {
    const term = new RegExp(escapeRegex(query.search), 'i');
    match.$or = [{ name: term }, { description: term }];
  }
  if (query.type) match.type = query.type;
  const now = new Date(), soon = new Date(now.valueOf() + 30 * DAY);
  if (query.expiry === 'none') match.expiryDate = null;
  if (query.expiry === 'active') match.expiryDate = { $gt: soon };
  if (query.expiry === 'expiring') match.expiryDate = { $gte: now, $lte: soon };
  if (query.expiry === 'expired') match.expiryDate = { $lt: now };
  const [documents, total] = await Promise.all([CompanyDocument.find(match).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('uploadedBy', 'name email').lean(), CompanyDocument.countDocuments(match)]);
  return { documents, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getDocumentFile(id) {
  const document = await CompanyDocument.findOne({ _id: id, isArchived: false }).select('+fileUrl +fileKey').lean();
  if (!document) throw new AppError('Document not found', 404);
  if (document.fileUrl.startsWith('private://')) return { document, localPath: findLocalMedia([path.resolve('private-uploads/company-documents')], [document.fileUrl.slice(10)]) };
  if (document.fileUrl.startsWith('s3-private://') && s3Service.isEnabled()) return { document, redirect: await s3Service.getPresignedUrl(document.fileKey, 300) };
  if (document.fileUrl.startsWith('/uploads/')) return { document, localPath: findPrivateMedia(document.fileUrl, 'company-documents') };
  throw new AppError('Document storage requires migration', 503);
}

async function deleteDocumentFile(document) {
  if (document.fileUrl.startsWith('private://')) {
    const target = findLocalMedia([path.resolve('private-uploads/company-documents')], [document.fileUrl.slice(10)]);
    if (target) fs.unlinkSync(target);
  }
  else if (document.fileUrl.startsWith('s3-private://') && s3Service.isEnabled()) await s3Service.delete(document.fileKey);
  else if (document.fileUrl.startsWith('/uploads/')) {
    const target = findPrivateMedia(document.fileUrl, 'company-documents');
    if (target) fs.unlinkSync(target);
  }
  else if (document.fileKey && cloudinaryService.isEnabled()) await cloudinaryService.delete(document.fileKey);
  else throw new AppError('Document storage is unavailable for cleanup', 503);
}

async function cleanDocumentFile(document) {
  await deleteDocumentFile(document).catch((error) => logger.error('Private company document cleanup requires attention', {
    documentId: document._id, fileKey: document.fileKey, message: error.message,
  }));
}

export async function archiveDocument(id, actor, ip) {
  const document = await CompanyDocument.findOneAndUpdate({ _id: id, isArchived: false }, {
    $set: { isArchived: true }, $inc: { __v: 1 },
  }, { new: true }).select('+fileUrl +fileKey');
  if (!document) throw new AppError('Document not found', 404);
  await cleanDocumentFile(document);
  await auditDocument('ARCHIVE_COMPANY_DOCUMENT', 'DOCUMENT_ARCHIVED', document, actor, ip);
  return { message: 'Document archived' };
}

export async function listInternalStaff(query) {
  const page = Number(query.page || 1), limit = Number(query.limit || 10); const match = { role: ROLES.INTERNAL_STAFF, isDeleted: { $ne: true } };
  if (query.status && query.status !== 'all') match.status = query.status;
  if (query.search) {
    const term = new RegExp(escapeRegex(query.search), 'i');
    match.$or = ['name', 'email', 'mobile', 'customInternalRole'].map(field => ({ [field]: term }));
  }
  const [users, total] = await Promise.all([User.find(match).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(), User.countDocuments(match)]);
  return { users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function createInternalStaff(data, actor, ip) {
  if (await User.exists({ $or: [{ email: data.email.toLowerCase() }, { mobile: data.mobile }] })) throw new AppError('Email or mobile already exists', 409);
  const password = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12);
  const user = await User.create({ name: data.name, email: data.email, mobile: data.mobile, phone: data.mobile, password, role: ROLES.INTERNAL_STAFF, internalRole: data.internalRole, customInternalRole: data.customInternalRole, department: data.department || '', joiningDate: data.joiningDate || undefined, staffNotes: data.notes || '', status: data.status, isVerified: false });
  await Audit.create({ userId: actor, action: 'CREATE_INTERNAL_STAFF', entity: 'USER', entityId: user._id, details: `Created internal staff: ${user.email} (${user.internalRole})`, ip, severity: 'INFO' });
  await publishSuperAdminEvent('INTERNAL_STAFF_CHANGED', { entityType: 'USER', entityId: user._id, actorId: actor,
    message: 'An internal staff record was created.' });
  return user;
}

export async function updateInternalStaff(id, data, actor, ip) {
  const updates = { ...data }; if ('notes' in updates) { updates.staffNotes = updates.notes; delete updates.notes; }
  if (updates.mobile) updates.phone = updates.mobile;
  const update = { $set: updates };
  if (updates.internalRole && updates.internalRole !== 'OTHER') update.$unset = { customInternalRole: 1 };
  const user = await User.findOneAndUpdate({ _id: id, role: ROLES.INTERNAL_STAFF }, update, { returnDocument: 'after', runValidators: true });
  if (!user) throw new AppError('Internal staff member not found', 404);
  await Audit.create({ userId: actor, action: 'UPDATE_INTERNAL_STAFF', entity: 'USER', entityId: user._id, details: `Updated internal staff: ${user.email}`, ip, severity: 'INFO' });
  await publishSuperAdminEvent('INTERNAL_STAFF_CHANGED', { entityType: 'USER', entityId: user._id, actorId: actor,
    businessKey: String(user.updatedAt.getTime()), message: 'An internal staff record was updated.' });
  return user;
}

export async function reportAnalysis(query) {
  const { start, end, startText, endText } = dateRange(query);
  const dates = { $gte: start, $lte: end };
  const span = +end - +start + 1;
  const previousDates = { $gte: new Date(+start - span), $lte: new Date(+start - 1) };
  const orderMatch = { createdAt: dates };
  const objectId = (value) => new Order.base.Types.ObjectId(value);
  const product = query.product ? objectId(query.product) : null;
  const supplier = query.supplier ? objectId(query.supplier) : null;
  if (query.orderStatus) orderMatch.status = query.orderStatus;
  if (query.paymentMethod) orderMatch.paymentMethod = query.paymentMethod;
  if (product) orderMatch['items.productId'] = product;
  if (supplier) orderMatch._id = { $in: await SupplierAllocation.distinct('customerOrderId', { supplierId: supplier, status: 'ACTIVE' }) };
  const restrictOrders = Boolean(query.orderStatus || query.paymentMethod || product || supplier);
  const orderIds = restrictOrders ? await Order.distinct('_id', orderMatch) : [];
  const factsScope = restrictOrders ? { orderId: { $in: orderIds } } : {};
  const [aggregate, facts] = await Promise.all([
    aggregateOperationsReport({ orderMatch, dates, previousDates, product, supplier, factsScope }),
    reportFacts({ start, end, orderIds, restrictOrders }),
  ]);
  const { orders, currentRevenue, previousRevenue, supplierCount, productCount, stock, suppliers, allocationTotals, requests } = aggregate;
  const totals = orders?.totals?.[0] || {};
  const ranks = orders || {};
  const totalOrders = totals.orders || 0;
  const covered = totals.ordersWithCost || 0;
  const cost = totals.supplierCost || 0;
  const sales = {
    orders: totalOrders, productsSold: totals.units || 0, customersWithOrders: orders?.customers?.[0]?.count || 0,
    grossSales: totals.grossSales || 0, discounts: totals.discounts || 0, tax: totals.tax || 0,
    grossRevenue: totals.grossRevenue || 0, refunds: totals.refunds || 0,
    netSales: (totals.grossRevenue || 0) - (totals.refunds || 0),
  };
  const trend = (orders?.trend || []).map(({ _id, ...row }) => ({
    ...row, date: _id, revenue: row.grossRevenue - row.refunds,
    profitLoss: row.ordersWithCost === row.orders ? row.grossRevenue - row.refunds - row.supplierCost : null,
  }));
  const currentNet = currentRevenue.reduce((total, day) => total + day.net, 0);
  const previousNet = previousRevenue.reduce((total, day) => total + day.net, 0);
  return {
    period: { start: startText, end: endText, timezone: 'Asia/Kolkata' }, sales,
    payments: { received: facts.collections, pending: facts.pending, failed: facts.failed, refunded: facts.refunded },
    procurement: { allocations: allocationTotals?.count || 0, requests: requests?.count || 0, quantitySourced: allocationTotals?.quantity || 0, procurementCost: cost },
    financial: { revenue: currentNet, refunds: facts.refunded, procurementCost: cost,
      grossMargin: covered ? totals.revenueCovered - cost : null,
      grossMarginPercent: covered && totals.revenueCovered ? Number(((totals.revenueCovered - cost) / totals.revenueCovered * 100).toFixed(2)) : null,
      costCoveragePercent: totalOrders ? Number((covered / totalOrders * 100).toFixed(2)) : 0,
      ordersWithCost: covered, totalOrders, isPartial: covered < totalOrders },
    products: ranks.highest || [], topSellingProducts: ranks.most || [], lowSellingProducts: ranks.least || [],
    paymentMethods: facts.collectionsByMethod, orderStatuses: orders?.statuses || [], salesTrend: trend, facts,
    collectionTrend: currentRevenue, comparison: { currentNet, previousNet }, supplierCount, productCount, stock,
    categories: orders?.categories || [], suppliers,
  };
}
