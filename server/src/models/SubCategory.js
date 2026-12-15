const mongoose = require('mongoose');

const subCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Sub-category name is required'],
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    variantAttributes: {
      type: [String],
      default: ['RAM (GB)'],
      validate: {
        validator: (attrs) => Array.isArray(attrs) && attrs.length >= 1,
        message: 'At least one variant attribute is required',
      },
    },
    is_deleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

subCategorySchema.index(
  { category: 1, name: 1 },
  {
    unique: true,
    collation: { locale: 'en', strength: 2 },
    partialFilterExpression: { is_deleted: false },
  }
);

module.exports = mongoose.model('SubCategory', subCategorySchema);
