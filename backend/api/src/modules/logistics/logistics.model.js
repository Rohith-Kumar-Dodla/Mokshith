import mongoose from 'mongoose';
import { DELIVERY_STATUS } from '../../constants/deliveryStatus.js';

const logisticsSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },

    warehouseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Warehouse',
    },
    contextType: { type: String, enum: ['OUTBOUND_DELIVERY', 'RETURN_PICKUP'], default: 'OUTBOUND_DELIVERY', index: true },
    returnRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'ReturnRequest', unique: true, sparse: true, index: true },
    pickupWarehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', default: null },
    pickupWarehouseName: { type: String, default: '' },
    pickupAddress: { type: String, default: '' },
    pickupLatitude: { type: Number, min: -90, max: 90, default: null },
    pickupLongitude: { type: Number, min: -180, max: 180, default: null },

    deliveryPartnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    status: {
      type: String,
      enum: Object.values(DELIVERY_STATUS),
      default: DELIVERY_STATUS.ASSIGNED,
    },

    address: {
      type: String,
      required: true,
    },
    customerName: String,
    phone: String,
    etaMinutes: {
      type: Number,
      default: 0,
    },
    locationUpdatedAt: Date,
    currentLocation: {
      lat: Number,
      lng: Number,
    },

    trackingNumber: {
      type: String,
      unique: true,
    },

    estimatedDelivery: Date,
    assignedAt: Date,
    acceptedAt: Date,
    pickedAt: Date,
    startedAt: Date,

    deliveredAt: Date,
    completedAt: Date,
    deliveryNotes: String,
    deliveryProofImage: String,

    /** Last partner who rejected this assignment (audit; not the active assignee) */
    lastRejectedPartnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    rejectedAt: Date,
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },
    currentOfferId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DeliveryOffer',
      default: null,
      index: true,
    },
    currentOfferVersion: { type: Number, default: 0 },
    rejectionCount: { type: Number, default: 0, min: 0 },
    distanceKm: { type: Number, default: null, min: 0 },
    distanceUnit: { type: String, enum: ['KM'], default: 'KM' },
    deliveryAmount: { type: Number, default: null, min: 0 },
  },
  { timestamps: true }
);

logisticsSchema.index({ deliveryPartnerId: 1, status: 1 });

export default mongoose.model('Logistics', logisticsSchema);
