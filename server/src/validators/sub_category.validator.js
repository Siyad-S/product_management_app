const mongoose = require('mongoose');

const normalizeVariantAttributes = (attrs) => {
  if (!Array.isArray(attrs)) return null;
  const seen = new Set();
  const result = [];
  for (const item of attrs) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    const lower = trimmed.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      result.push(trimmed);
    }
  }
  return result;
};

const validateCreateSubCategory = (body) => {
  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';

  if (!name) {
    errors.push({ field: 'name', message: 'Name is required' });
  }

  if (!category) {
    errors.push({ field: 'category', message: 'Category is required' });
  } else if (!mongoose.Types.ObjectId.isValid(category)) {
    errors.push({ field: 'category', message: 'Invalid category id' });
  }

  if (body.variantAttributes !== undefined) {
    const normalized = normalizeVariantAttributes(body.variantAttributes);
    if (!normalized || normalized.length < 1) {
      errors.push({
        field: 'variantAttributes',
        message: 'At least one variant attribute is required',
      });
    }
  }

  return errors;
};

const validateUpdateSubCategory = (body) => {
  const errors = [];

  if (body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name) {
      errors.push({ field: 'name', message: 'Name is required' });
    }
  }

  if (body.category !== undefined) {
    const category = typeof body.category === 'string' ? body.category.trim() : '';
    if (!category || !mongoose.Types.ObjectId.isValid(category)) {
      errors.push({ field: 'category', message: 'Invalid category id' });
    }
  }

  if (body.variantAttributes !== undefined) {
    const normalized = normalizeVariantAttributes(body.variantAttributes);
    if (!normalized || normalized.length < 1) {
      errors.push({
        field: 'variantAttributes',
        message: 'At least one variant attribute is required',
      });
    }
  }

  return errors;
};

module.exports = {
  normalizeVariantAttributes,
  validateCreateSubCategory,
  validateUpdateSubCategory,
};
