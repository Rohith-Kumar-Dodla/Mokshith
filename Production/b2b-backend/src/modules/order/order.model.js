import mongoose from 'mongoose';
import { ORDER_STATUS } from '../../constants/orderStatus.js';
import { PAYMENT_STATUS } from '../../constants/paymentStatus.js';

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        name: { type: String, required: true },
        sku: String,
        unit: String,
        packSize: String,
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
        discountPercent: { type: Number, default: 0 },
        discountAmount: { type: Number, default: 0 },
        specialDiscountAmount: { type: Number, default: 0 },
        bulkDiscountAmount: { type: Number, default: 0 },
        finalPrice: { type: Number },
        itemSubtotal: { type: Number, min: 0 },
        gstRate: { type: Number, min: 0, max: 100 },
        gstAmount: { type: Number, min: 0 },
        promotionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Promotion' },
        promotionName: { type: String },
        promotionCode: { type: String },
      },
    ],

    totalAmount: {
      type: Number,
      required: true,
    },
    subtotal: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    specialDiscountAmount: { type: Number, default: 0 },
    bulkDiscountAmount: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },

    totalWeight: {
      type: Number,
      default: 0,
    },

    requiresHeavyVehicle: {
      type: Boolean,
      default: false,
    },

    commissionRate: {
      type: Number,
      default: 0
    },

    commissionAmount: {
      type: Number,
      default: 0
    },

    paymentMethod: {
      type: String,
      enum: ['COD', 'ONLINE', 'CREDIT', 'RAZORPAY', 'UPI', 'CARD', 'HYBRID', 'BANK_TRANSFER'],
      default: 'COD',
      required: true,
    },

    shipmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Logistics',
    },

    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
      required: true,
      index: true,
    },

    // COD collection metadata (Order is source of truth)
    collectionMode: {
      type: String,
      enum: ['QR', 'CASH'],
    },
    paymentCollectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    paymentCollectedAt: {
      type: Date,
      default: null,
    },
    cashCollectionProof: {
      type: String,
      default: null,
    },
    cashProofUploadedAt: {
      type: Date,
      default: null,
    },
    collectionNotes: {
      type: String,
      default: '',
    },

    address: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      addressLine: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      location: {
        latitude: { type: Number, min: -90, max: 90 },
        longitude: { type: Number, min: -180, max: 180 },
      },
    },

    shippingAddress: {
      name: String,
      phone: String,
      addressLine: String,
      city: String,
      state: String,
      pincode: String,
      location: {
        latitude: { type: Number, min: -90, max: 90 },
        longitude: { type: Number, min: -180, max: 180 },
      },
    },

    status: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.PENDING,
      required: true,
      index: true,
    },

    idempotencyKey: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    supplierAllocationLock: { type: Boolean, default: false },
    warehouseReceiptRequired: { type: Boolean, default: false },
    paymentOperation: { type: { id: String, startedAt: Date }, default: null, select: false },
    inventoryReservation: {
      type: {
        _id: false,
        state: { type: String, enum: ['HELD', 'CONSUMED', 'RELEASED', 'EXPIRED'], required: true },
        signature: String,
        expiresAt: Date,
        allocations: [{ _id: false, inventoryId: mongoose.Schema.Types.ObjectId, productId: mongoose.Schema.Types.ObjectId, quantity: Number }],
      },
      select: false,
    },
    returnRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'ReturnRequest', unique: true, sparse: true, index: true },
    replacementForOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null, index: true },

    metadata: {
      type: Object,
      default: {},
    },
    
    // Track how many times payment creation was attempted for this order
    paymentAttempts: {
      type: Number,
      default: 0,
      index: true,
    },

    statusHistory: [
      {
        status: { type: String, required: true },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        changedAt: { type: Date, default: Date.now },
        note: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
);

// 🔥 Compound indexes for common queries
orderSchema.index({ userId: 1, createdAt: -1 }); // User's orders sorted by date
orderSchema.index({ status: 1, createdAt: -1 }); // Orders by status and date
orderSchema.index({ paymentStatus: 1, status: 1 }); // Payment and order status
orderSchema.index({ 'items.productId': 1, status: 1, paymentStatus: 1 });
orderSchema.index({ userId: 1, status: 1 }); // User's orders by status

export default mongoose.model('Order', orderSchema);
