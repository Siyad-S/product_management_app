const mongoose = require('mongoose');

const getVariantKey = (variant) => {
  if (variant?.attributes) {
    const entries =
      variant.attributes instanceof Map
        ? Array.from(variant.attributes.entries())
        : Object.entries(variant.attributes);
    if (entries.length > 0) {
      return entries
        .map(([k, v]) => `${String(k).trim().toLowerCase()}:${String(v).trim().toLowerCase()}`)
        .sort()
        .join('|');
    }
  }
  if (variant?.ram !== undefined && variant?.ram !== null) {
    return `ram:${Number(variant.ram)}`;
  }
  return '';
};

const variantSchema = new mongoose.Schema(
  {
    attributes: {
      type: Map,
      of: String,
      default: undefined,
    },
    ram: {
      type: Number,
      required: false,
      validate: {
        validator: (value) => value === undefined || value === null || value > 0,
        message: 'RAM must be greater than 0 GB',
      },
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be 0 or greater'],
    },
    qty: {
      type: Number,
      required: [true, 'Quantity is required'],
      validate: {
        validator: (value) => Number.isInteger(value) && value >= 0,
        message: 'Quantity must be a whole number >= 0',
      },
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    subCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SubCategory',
      required: [true, 'Sub-category is required'],
    },
    variants: {
      type: [variantSchema],
      required: [true, 'At least one variant is required'],
      validate: [
        {
          validator: (variants) => Array.isArray(variants) && variants.length >= 1,
          message: 'At least one variant is required',
        },
        {
          // Prevent duplicate variant combinations within the same product
          validator: (variants) => {
            if (!Array.isArray(variants)) return false;
            const keys = variants.map(getVariantKey);
            return new Set(keys).size === keys.length;
          },
          message: 'Duplicate variant combination in same product',
        },
      ],
    },
    is_deleted: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index({ name: 1 });
productSchema.index({ subCategory: 1 });

module.exports = mongoose.model('Product', productSchema);
