import mongoose from 'mongoose';
import { CATALOG_SCOPE } from '../../constants/catalogScope.js';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    sku: {
      type: String,
      trim: true,
      uppercase: true,
      sparse: true,
      unique: true,
      index: true,
    },

    description: {
      type: String,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },

    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      // Seeded "vendors" are users with role=VENDOR. Store ownership as the User id.
      ref: 'User',
      required: false,
    },

    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: false,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    catalogScope: {
      type: String,
      enum: Object.values(CATALOG_SCOPE),
      default: CATALOG_SCOPE.CUSTOMER,
      index: true,
    },
    catalogRemovedAt: { type: Date, default: null },
    createdBySupplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      select: false,
    },

    unit: {
      type: String,
      default: 'unit',
    },
    packSize: { type: String, trim: true, maxlength: 80, default: '' },

    minOrderQty: {
      type: Number,
      default: 1,
      min: 1,
    },

    weight: {
      type: Number,
      default: 0,
    },

    moq: {
      type: Number,
      default: 1,
      min: 1,
    },

    gst: {
      type: Number,
      default: 18, // Legacy compatibility default; calculations read this field.
      min: 0,
      max: 100,
    },

    image: {
      type: String,
      required: false,
    },

    imageUrl: {
      type: String,
      required: false,
    },

    imagePublicId: {
      type: String,
      required: false,
    },

    bulkPricing: [
      {
        minQuantity: Number,
        price: Number,
      },
    ],

    variants: [
      {
        name: String,
        value: String,
        additionalPrice: {
          type: Number,
          default: 0,
        },
        stock: {
          type: Number,
          default: 0,
        },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
