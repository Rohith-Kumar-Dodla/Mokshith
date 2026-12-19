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
import { reportFacts } from './reportFacts.js';
import { receivedQuantity } from '../procurement/orderReceiving.js';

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
    const [requests, total, grouped] = await Promise.all([
      SupplierOrder.find(match).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit)
        .populate('supplierId', 'supplierName companyName contactPerson email phone')
        .populate('customerOrderId', 'orderNumber status paymentStatus createdAt')
        .populate('assignedBy', 'name email role').lean(),
      SupplierOrder.countDocuments(match),
      SupplierOrder.aggregate([{ $match: match }, { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$totalSupplierCost' } } }]),
    ]);
    const completed = new Set(['COLLECTED', 'RECEIVED_AT_WAREHOUSE']);
    const rejected = new Set(['REJECTED', 'CANCELLED']);
    const totalAmount = grouped.reduce((sum, row) => sum + Number(row.amount || 0), 0);
    const completedAmount = grouped.filter((row) => completed.has(row._id)).reduce((sum, row) => sum + Number(row.amount || 0), 0);
    const rejectedAmount = grouped.filter((row) => rejected.has(row._id)).reduce((sum, row) => sum + Number(row.amount || 0), 0);
    let receivingSummary;
    if (query.includeSupplierReceiving === true || query.includeSupplierReceiving === 'true') {
      const [verified, partial] = await Promise.all([
        SupplierOrder.aggregate([
          { $match: { $and: [match, { status: { $nin: [...rejected] } }] } }, { $unwind: '$items' },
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
        return { ...request, amount: request.totalSupplierCost, verifiedReceiptValue, order: request.customerOrderId, supplier: request.supplierId, requestedBy: request.assignedBy };
      }),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      summary: { totalTransactions: total, totalAmount, paidAmount: 0, pendingAmount: totalAmount - completedAmount - rejectedAmount, completedAmount, rejectedAmount, ...receivingSummary },
      authoritativeSourceAvailable: true,
      financialTransaction: false,
    };
  }
  const dates = transactionDates(query);
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 20);
  const match = dates ? { createdAt: { $gte: dates.start, $lte: dates.end } } : {};
  const codFilter = { paymentMethod: 'COD', paymentStatus: 'PAID', paymentCollectedAt: dates ? { $gte: dates.start, $lte: dates.end } : { $type: 'date' } };
  if (query.method) match.paymentMethod = query.method;
  if (query.status) match.status = query.status;
  if (query.customer) {
    const term = new RegExp(escapeRegex(query.customer), 'i');
    const users = await User.find({ $or: [{ name: term }, { email: term }, { companyName: term }, { businessName: term }] }).select('_id').lean();
    match.$or = [{ userId: { $in: users.map((u) => u._id) } }, { transactionId: term }, { razorpayPaymentId: term }];
    if (/^[a-f\d]{24}$/i.test(query.customer)) match.$or.push({ orderId: new Order.base.Types.ObjectId(query.customer) });
    codFilter.$or = [{ userId: { $in: users.map((u) => u._id) } }];
    if (/^[a-f\d]{24}$/i.test(query.customer)) codFilter.$or.push({ _id: new Order.base.Types.ObjectId(query.customer) });
  }
  const includeCod = query.includeCodCollections && (!query.method || query.method === 'COD')
    && (!query.status || query.status === 'SUCCESS');
  const showCod = includeCod && query.method === 'COD';
  const combineCod = includeCod && !query.method && query.combineCodCollections;
  const readPayments = (criteria) => Payment.find(criteria).populate('userId', 'name email mobile').populate('orderId').lean();
  const readCod = (criteria) => Order.find(criteria).populate('userId', 'name companyName businessName').lean();
  const skip = (page - 1) * limit;
  const [initialPayments, total, grouped, refundTotals, codTotals, initialCod, timeline] = await Promise.all([
    showCod || combineCod ? [] : readPayments(match).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit),
    Payment.countDocuments(match),
    Payment.aggregate([{ $match: match }, { $group: {
      _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amount' },
      codAmount: { $sum: { $cond: [{ $eq: ['$paymentMethod', 'COD'] }, '$amount', 0] } },
      codRecords: { $sum: { $cond: [{ $eq: ['$paymentMethod', 'COD'] }, 1, 0] } },
    } }]),
    Payment.aggregate([
      { $match: match },
      { $lookup: { from: Refund.collection.name, localField: '_id', foreignField: 'paymentId', as: 'refund' } },
      { $unwind: '$refund' },
      { $match: { 'refund.status': 'SUCCESS' } },
      { $group: { _id: null, amount: { $sum: '$refund.amount' } } },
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
  const [proofs, invoices, logistics, refunds] = await Promise.all([
    PaymentProof.find({ orderId: { $in: orderIds } }).lean(),
    Invoice.find({ orderId: { $in: orderIds } }).lean(),
    Logistics.find({ orderId: { $in: orderIds } }).populate('deliveryPartnerId', 'name mobile').lean(),
    Refund.find({ paymentId: { $in: paymentIds } }).lean(),
  ]);
  const byOrder = (rows) => new Map(rows.map((row) => [String(row.orderId), row]));
  const proofByOrder = byOrder(proofs); const invoiceByOrder = byOrder(invoices); const logisticsByOrder = byOrder(logistics);
  const refundsByPayment = new Map(); refunds.forEach((r) => { const key = String(r.paymentId); refundsByPayment.set(key, [...(refundsByPayment.get(key) || []), r]); });
  const transactions = payments.map((payment) => {
    const order = payment.orderId || {}; const key = String(order._id || '');
    return { ...payment, order, invoice: invoiceByOrder.get(key) || null, paymentProof: proofByOrder.get(key) || null, logistics: logisticsByOrder.get(key) || null, refunds: refundsByPayment.get(String(payment._id)) || [], cod: order.paymentMethod === 'COD' ? { collectionMode: order.collectionMode, collectedBy: order.paymentCollectedBy, collectedAt: order.paymentCollectedAt, proof: order.cashCollectionProof, notes: order.collectionNotes } : null };
  });
  const amount = (status) => grouped.find((row) => row._id === status)?.amount || 0;
  const refundTotal = refundTotals[0]?.amount || 0;
  const codAmount = codTotals[0]?.amount || 0;
  const codRecords = codTotals[0]?.records || 0;
  const successCodRecords = grouped.find((row) => row._id === 'SUCCESS')?.codRecords || 0;
  const displayedTotal = showCod ? codRecords : combineCod ? total - successCodRecords + codRecords : total;
  const recordedCod = collectedOrders.map((order) => ({
    _id: order._id, order, userId: order.userId, status: 'SUCCESS', paymentMethod: 'COD', amount: order.totalAmount,
    createdAt: order.paymentCollectedAt, cod: { collectedAt: order.paymentCollectedAt, collectionMode: order.collectionMode, proof: order.cashCollectionProof },
  }));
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
  const page = Number(query.page || 1), limit = Number(query.limit || 20); const match = { role: ROLES.INTERNAL_STAFF };
  if (query.status && query.status !== 'all') match.status = query.status;
  if (query.search) match.$or = [{ name: new RegExp(escapeRegex(query.search), 'i') }, { email: new RegExp(escapeRegex(query.search), 'i') }, { mobile: new RegExp(escapeRegex(query.search), 'i') }];
  const [users, total] = await Promise.all([User.find(match).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(), User.countDocuments(match)]);
  return { users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function createInternalStaff(data, actor, ip) {
  if (await User.exists({ $or: [{ email: data.email.toLowerCase() }, { mobile: data.mobile }] })) throw new AppError('Email or mobile already exists', 409);
  const password = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12);
  const user = await User.create({ name: data.name, email: data.email, mobile: data.mobile, phone: data.mobile, password, role: ROLES.INTERNAL_STAFF, internalRole: data.internalRole, department: data.department || '', joiningDate: data.joiningDate || undefined, staffNotes: data.notes || '', status: data.status, isVerified: false });
  await Audit.create({ userId: actor, action: 'CREATE_INTERNAL_STAFF', entity: 'USER', entityId: user._id, details: `Created internal staff: ${user.email} (${user.internalRole})`, ip, severity: 'INFO' });
  await publishSuperAdminEvent('INTERNAL_STAFF_CHANGED', { entityType: 'USER', entityId: user._id, actorId: actor,
    message: 'An internal staff record was created.' });
  return user;
}

export async function updateInternalStaff(id, data, actor, ip) {
  const updates = { ...data }; if ('notes' in updates) { updates.staffNotes = updates.notes; delete updates.notes; }
  const user = await User.findOneAndUpdate({ _id: id, role: ROLES.INTERNAL_STAFF }, updates, { new: true, runValidators: true });
  if (!user) throw new AppError('Internal staff member not found', 404);
  await Audit.create({ userId: actor, action: 'UPDATE_INTERNAL_STAFF', entity: 'USER', entityId: user._id, details: `Updated internal staff: ${user.email}`, ip, severity: 'INFO' });
  await publishSuperAdminEvent('INTERNAL_STAFF_CHANGED', { entityType: 'USER', entityId: user._id, actorId: actor,
    businessKey: String(user.updatedAt.getTime()), message: 'An internal staff record was updated.' });
  return user;
}

export async function reportAnalysis(query) {
  const { start, end, startText, endText } = dateRange(query); const orderMatch = { createdAt: { $gte: start, $lte: end } };
  if (query.orderStatus) orderMatch.status = query.orderStatus;
  if (query.paymentMethod) orderMatch.paymentMethod = query.paymentMethod;
  if (query.product) orderMatch['items.productId'] = query.product;
  let allowedOrders = null;
  if (query.supplier) { allowedOrders = await SupplierAllocation.distinct('customerOrderId', { supplierId: query.supplier, status: 'ACTIVE' }); orderMatch._id = { $in: allowedOrders }; }
  const orders = await Order.find(orderMatch).select('items totalAmount subtotal discountAmount specialDiscountAmount bulkDiscountAmount taxAmount paymentMethod paymentStatus status userId createdAt').lean();
  const orderIds = orders.map((o) => o._id);
  const [payments, allocations, supplierOrders, refunds, facts] = await Promise.all([
    Payment.find({ orderId: { $in: orderIds }, createdAt: { $gte: start, $lte: end } }).lean(),
    SupplierAllocation.find({ customerOrderId: { $in: orderIds }, status: 'ACTIVE', ...(query.supplier ? { supplierId: query.supplier } : {}) }).populate('supplierId', 'supplierName companyName').lean(),
    SupplierOrder.find({ customerOrderId: { $in: orderIds }, ...(query.supplier ? { supplierId: query.supplier } : {}) }).populate('supplierId', 'supplierName companyName').lean(),
    Refund.find({ orderId: { $in: orderIds }, status: 'SUCCESS', createdAt: { $gte: start, $lte: end } }).lean(),
    reportFacts({ start, end, orderIds, restrictOrders: Boolean(query.orderStatus || query.paymentMethod || query.product || query.supplier) }),
  ]);
  const grossSales = orders.reduce((s, o) => s + (o.subtotal || o.totalAmount || 0), 0); const discounts = orders.reduce((s, o) => s + (o.discountAmount || 0) + (o.specialDiscountAmount || 0) + (o.bulkDiscountAmount || 0), 0); const tax = orders.reduce((s, o) => s + (o.taxAmount || 0), 0); const grossRevenue = orders.reduce((s, o) => s + (o.totalAmount || 0), 0); const refundTotal = refunds.reduce((s, r) => s + (r.amount || 0), 0); const netSales = grossRevenue - refundTotal;
  const refundsByOrder = refunds.reduce((map, refund) => map.set(String(refund.orderId), (map.get(String(refund.orderId)) || 0) + (refund.amount || 0)), new Map());
  const procurementCost = allocations.reduce((s, a) => s + a.quantity * a.unitSupplierPriceSnapshot, 0); const covered = new Set(allocations.map((a) => String(a.customerOrderId))); const revenueCovered = orders.filter((o) => covered.has(String(o._id))).reduce((s, o) => s + (o.totalAmount || 0) - (refundsByOrder.get(String(o._id)) || 0), 0); const margin = revenueCovered - procurementCost;
  const productMap = new Map(); orders.forEach((o) => o.items.forEach((item) => { if (query.product && String(item.productId) !== query.product) return; const key = String(item.productId); const row = productMap.get(key) || { productId: key, name: item.name, unitsSold: 0, orders: new Set(), revenue: 0, discount: 0 }; row.unitsSold += item.quantity; row.orders.add(String(o._id)); row.revenue += (item.finalPrice ?? item.price) * item.quantity; row.discount += (item.discountAmount || 0) + (item.specialDiscountAmount || 0) + (item.bulkDiscountAmount || 0); productMap.set(key, row); }));
  const allocationByProduct = new Map(); allocations.forEach((a) => { const key = String(a.productId); const row = allocationByProduct.get(key) || { cost: 0, suppliers: new Set() }; row.cost += a.quantity * a.unitSupplierPriceSnapshot; row.suppliers.add(a.supplierId?.supplierName || a.supplierId?.companyName || 'Supplier'); allocationByProduct.set(key, row); });
  const rankedProducts = [...productMap.values()].map((p) => { const cost = allocationByProduct.get(p.productId); return { ...p, orders: p.orders.size, supplier: cost ? [...cost.suppliers].join(', ') : null, supplierCost: cost?.cost ?? null, margin: cost ? p.revenue - cost.cost : null }; });
  const products = [...rankedProducts].sort((a, b) => b.revenue - a.revenue).slice(0, 20);
  const topSellingProducts = [...rankedProducts].sort((a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue).slice(0, 10);
  const lowSellingProducts = [...rankedProducts].sort((a, b) => a.unitsSold - b.unitsSold || a.revenue - b.revenue).slice(0, 10);
  const paymentMethods = Object.values(payments.reduce((acc, p) => { const key = p.paymentMethod || 'OTHER'; acc[key] ||= { method: key, count: 0, amount: 0 }; acc[key].count++; acc[key].amount += p.amount; return acc; }, {}));
  const orderStatuses = Object.values(orders.reduce((acc, o) => { acc[o.status] ||= { status: o.status, count: 0 }; acc[o.status].count++; return acc; }, {}));
  const orderById = new Map(orders.map((o) => [String(o._id), o]));
  const trendByDate = orders.reduce((acc, o) => { const key = new Date(o.createdAt).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); acc[key] ||= { date: key, grossRevenue: 0, refunds: 0, revenue: 0, supplierCost: 0, profitLoss: null, orders: 0, ordersWithCost: 0, units: 0 }; acc[key].grossRevenue += o.totalAmount || 0; acc[key].refunds += refundsByOrder.get(String(o._id)) || 0; acc[key].orders++; acc[key].ordersWithCost += Number(covered.has(String(o._id))); acc[key].units += o.items.reduce((s, i) => s + i.quantity, 0); return acc; }, {});
  allocations.forEach((allocation) => { const order = orderById.get(String(allocation.customerOrderId)); if (!order) return; const key = new Date(order.createdAt).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); trendByDate[key].supplierCost += allocation.quantity * allocation.unitSupplierPriceSnapshot; });
  Object.values(trendByDate).forEach((row) => { row.revenue = row.grossRevenue - row.refunds; row.profitLoss = row.ordersWithCost === row.orders ? row.revenue - row.supplierCost : null; });
  const trend = Object.values(trendByDate).sort((a, b) => a.date.localeCompare(b.date));
  return { period: { start: startText, end: endText, timezone: 'Asia/Kolkata' }, sales: { orders: orders.length, productsSold: orders.reduce((s, o) => s + o.items.reduce((x, i) => x + i.quantity, 0), 0), customersWithOrders: new Set(orders.map((o) => String(o.userId))).size, grossSales, discounts, tax, grossRevenue, refunds: refundTotal, netSales }, payments: { received: payments.filter((p) => p.status === 'SUCCESS').reduce((s, p) => s + p.amount, 0), pending: payments.filter((p) => ['PENDING', 'INITIATED'].includes(p.status)).reduce((s, p) => s + p.amount, 0), failed: payments.filter((p) => p.status === 'FAILED').reduce((s, p) => s + p.amount, 0), refunded: refundTotal }, procurement: { allocations: allocations.length, requests: supplierOrders.length, quantitySourced: allocations.reduce((s, a) => s + a.quantity, 0), procurementCost, supplierPaymentsMade: null, outstandingSupplierAmount: null }, financial: { revenue: netSales, refunds: refundTotal, procurementCost, grossMargin: covered.size ? margin : null, grossMarginPercent: covered.size && revenueCovered ? Number(((margin / revenueCovered) * 100).toFixed(2)) : null, costCoveragePercent: orders.length ? Number(((covered.size / orders.length) * 100).toFixed(2)) : 0, ordersWithCost: covered.size, totalOrders: orders.length, isPartial: covered.size < orders.length }, products, topSellingProducts, lowSellingProducts, paymentMethods, orderStatuses, salesTrend: trend, supplierPaymentsAvailable: false, facts };
}
