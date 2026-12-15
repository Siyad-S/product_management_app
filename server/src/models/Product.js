const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema(
  {
    ram: {
      type: Number,
      required: [true, 'RAM is required'],
      validate: {
        validator: (value) => value > 0,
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
          // Prevent duplicate RAM sizes within the same product
          validator: (variants) => {
            if (!Array.isArray(variants)) return false;
            const rams = variants.map((v) => v.ram);
            return new Set(rams).size === rams.length;
          },
          message: 'Duplicate RAM size in same product',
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
