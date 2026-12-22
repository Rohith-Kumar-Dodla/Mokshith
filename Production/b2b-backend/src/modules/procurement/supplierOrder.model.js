import mongoose from 'mongoose';
import { SUPPLIER_ORDER_STATUS } from '../../constants/supplierOrderStatus.js';

const supplierOrderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productNameSnapshot: { type: String, required: true, trim: true },
  supplierProductId: { type: mongoose.Schema.Types.ObjectId, ref: 'SupplierProduct', required: true },
  allocationId: { type: mongoose.Schema.Types.ObjectId, ref: 'SupplierAllocation' },
  supplierSkuSnapshot: { type: String, default: '' },
  unitSnapshot: { type: String, default: '' },
  quantity: { type: Number, required: true, min: 1 },
  receivedQuantity: { type: Number, min: 0 },
  unitSupplierPrice: { type: Number, required: true, min: 0 },
  subtotal: { type: Number, required: true, min: 0 },
}, { _id: true });

const supplierOrderSchema = new mongoose.Schema({
  supplierOrderNumber: { type: String, required: true, unique: true, index: true },
  customerOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  allocationRequestKey: { type: String, unique: true, sparse: true, index: true },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true, index: true },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedAt: { type: Date, default: Date.now },
  recommendedSupplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', default: null },
  recommendationPrice: { type: Number, default: null },
  selectedSupplierPrice: { type: Number, default: null },
  status: { type: String, enum: Object.values(SUPPLIER_ORDER_STATUS), default: SUPPLIER_ORDER_STATUS.ASSIGNED, index: true },
  rejectionReason: { type: String, trim: true, default: '' },
  items: { type: [supplierOrderItemSchema], required: true, min: 1 },
  totalSupplierCost: { type: Number, required: true, min: 0 },
  payment: {
    type: new mongoose.Schema({
      reference: { type: String, required: true },
      method: { type: String, enum: ['BANK_TRANSFER'], required: true },
      status: { type: String, enum: ['PENDING_EXTERNAL', 'PAID', 'FAILED'], required: true },
      amountMinor: { type: Number, min: 1, required: true },
      initiatedAt: { type: Date, required: true },
      initiatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    }, { _id: false }),
    default: undefined,
  },
  whatsappStatus: { type: String, enum: ['NONE', 'MESSAGE_GENERATED', 'WHATSAPP_OPENED'], default: 'NONE' },
  whatsappMessage: { type: String, default: '' },
  whatsappGeneratedAt: { type: Date, default: null },
  whatsappOpenedAt: { type: Date, default: null },
  acknowledgedAt: { type: Date, default: null },
  collectedAt: { type: Date, default: null },
  receivedAtWarehouseAt: { type: Date, default: null },
  receiptHistory: [{
    _id: false,
    operationId: String,
    receivedAt: Date,
    receivedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: String,
    deliveryReference: String,
    evidence: {
      _id: false,
      id: { type: mongoose.Schema.Types.ObjectId, ref: 'SupplierReceiptEvidence' },
      name: String,
      digest: String,
    },
    warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse' },
    items: [{
      _id: false, itemId: mongoose.Schema.Types.ObjectId, allocationId: mongoose.Schema.Types.ObjectId,
      productId: mongoose.Schema.Types.ObjectId, quantity: Number, delivered: Number, damaged: Number, rejected: Number, shortage: Number,
      inventoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory' },
    }],
  }],
  warehouseDestination: { type: String, default: '' },
  receivingWarehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse' },
  statusHistory: [{
    _id: false,
    status: { type: String, enum: Object.values(SUPPLIER_ORDER_STATUS) },
    at: Date,
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: String,
    channel: { type: String, enum: ['WHATSAPP', 'EMAIL', 'PORTAL'] },
  }],
  communicationHistory: [{
    _id: false,
    channel: { type: String, enum: ['WHATSAPP', 'EMAIL'] },
    action: { type: String, enum: ['DRAFT_PREPARED', 'LINK_OPENED', 'DELIVERY_FAILED', 'DISPATCHED'] },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    at: Date,
    note: String,
  }],
  deliveryFailure: { channel: String, note: String, at: Date },
}, { timestamps: true });

supplierOrderSchema.index({ customerOrderId: 1, supplierId: 1, createdAt: -1 });
supplierOrderSchema.index({ 'payment.reference': 1 }, { unique: true, sparse: true });

export default mongoose.model('SupplierOrder', supplierOrderSchema);
