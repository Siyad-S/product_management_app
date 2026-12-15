const mongoose = require('mongoose');

const getVariantKey = (variant) => {
  if (
    variant?.attributes &&
    typeof variant.attributes === 'object' &&
    !Array.isArray(variant.attributes)
  ) {
    const entries = Object.entries(variant.attributes)
      .filter(([, v]) => typeof v === 'string' && v.trim() !== '')
      .map(([k, v]) => `${k.trim().toLowerCase()}:${v.trim().toLowerCase()}`)
      .sort();
    if (entries.length > 0) {
      return entries.join('|');
    }
  }

  if (variant?.ram !== undefined && variant?.ram !== null && variant.ram !== '') {
    return `ram:${Number(variant.ram)}`;
  }

  return '';
};

const validateVariants = (variants) => {
  const errors = [];

  if (!Array.isArray(variants) || variants.length < 1) {
    errors.push({
      field: 'variants',
      message: 'At least one variant is required',
    });
    return errors;
  }

  const seenKeys = new Set();

  variants.forEach((variant, index) => {
    const hasAttributes =
      variant?.attributes &&
      typeof variant.attributes === 'object' &&
      !Array.isArray(variant.attributes) &&
      Object.keys(variant.attributes).length > 0;

    if (hasAttributes) {
      const attrEntries = Object.entries(variant.attributes);
      const hasEmpty = attrEntries.some(
        ([, val]) => typeof val !== 'string' || !val.trim()
      );
      if (hasEmpty) {
        errors.push({
          field: `variants.${index}.attributes`,
          message: 'All variant attribute values are required',
        });
      }
    } else {
      const ram = Number(variant?.ram);
      if (!Number.isFinite(ram) || ram <= 0) {
        errors.push({
          field: `variants.${index}.ram`,
          message: 'Variant attributes (or RAM > 0 GB) are required',
        });
      }
    }

    const key = getVariantKey(variant);
    if (key) {
      if (seenKeys.has(key)) {
        errors.push({
          field: `variants.${index}.attributes`,
          message: 'Duplicate variant in same product',
        });
      } else {
        seenKeys.add(key);
      }
    }

    const price = Number(variant?.price);
    const qty = Number(variant?.qty);

    if (
      variant?.price === '' ||
      variant?.price === undefined ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      errors.push({
        field: `variants.${index}.price`,
        message: 'Price must be 0 or greater',
      });
    }

    if (
      variant?.qty === '' ||
      variant?.qty === undefined ||
      !Number.isInteger(qty) ||
      qty < 0
    ) {
      errors.push({
        field: `variants.${index}.qty`,
        message: 'Quantity must be a whole number >= 0',
      });
    }
  });

  return errors;
};

const validateCreateProduct = (body) => {
  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const subCategory =
    typeof body.subCategory === 'string' ? body.subCategory.trim() : '';

  if (!name) {
    errors.push({ field: 'name', message: 'Product name is required' });
  }

  if (!subCategory) {
    errors.push({ field: 'subCategory', message: 'Sub-category is required' });
  } else if (!mongoose.Types.ObjectId.isValid(subCategory)) {
    errors.push({ field: 'subCategory', message: 'Invalid sub-category id' });
  }

  errors.push(...validateVariants(body.variants));

  return errors;
};

const validateUpdateProduct = (body) => {
  const errors = [];

  if (body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name) {
      errors.push({ field: 'name', message: 'Product name is required' });
    }
  }

  if (body.subCategory !== undefined) {
    const subCategory =
      typeof body.subCategory === 'string' ? body.subCategory.trim() : '';
    if (!subCategory || !mongoose.Types.ObjectId.isValid(subCategory)) {
      errors.push({ field: 'subCategory', message: 'Invalid sub-category id' });
    }
  }

  if (body.variants !== undefined) {
    errors.push(...validateVariants(body.variants));
  }

  return errors;
};

module.exports = {
  validateCreateProduct,
  validateUpdateProduct,
};
