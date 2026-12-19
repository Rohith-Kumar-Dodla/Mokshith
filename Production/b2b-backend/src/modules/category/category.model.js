import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      trim: true,
      lowercase: true,
    },

    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
      index: true,
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },

    image: {
      type: String,
      default: null,
    },

    imagePublicId: {
      type: String,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    procurementOnly: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// 🔥 Prevent duplicate category under same parent
categorySchema.index({ name: 1, parentId: 1 }, { unique: true });
categorySchema.index({ name: 1, parentId: 1 }, {
  name: 'category_name_parent_case_insensitive',
  unique: true,
  collation: { locale: 'en', strength: 2 },
});

export default mongoose.model('Category', categorySchema);
