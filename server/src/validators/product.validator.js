const mongoose = require('mongoose');

const validateVariants = (variants) => {
  const errors = [];

  if (!Array.isArray(variants) || variants.length < 1) {
    errors.push({
      field: 'variants',
      message: 'At least one variant is required',
    });
    return errors;
  }

  const seenRams = new Set();

  variants.forEach((variant, index) => {
    const ram = Number(variant?.ram);
    const price = Number(variant?.price);
    const qty = Number(variant?.qty);

    if (!Number.isFinite(ram) || ram <= 0) {
      errors.push({
        field: `variants.${index}.ram`,
        message: 'RAM must be greater than 0 GB',
      });
    } else if (seenRams.has(ram)) {
      errors.push({
        field: `variants.${index}.ram`,
        message: 'Duplicate RAM size in same product',
      });
    } else {
      seenRams.add(ram);
    }

    if (variant?.price === '' || variant?.price === undefined || !Number.isFinite(price) || price < 0) {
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
