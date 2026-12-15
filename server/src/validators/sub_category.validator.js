const mongoose = require('mongoose');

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

  return errors;
};

const validateUpdateSubCategory = (body) => {
  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';

  if (!name) {
    errors.push({ field: 'name', message: 'Name is required' });
  }

  if (body.category !== undefined) {
    const category = typeof body.category === 'string' ? body.category.trim() : '';
    if (!category || !mongoose.Types.ObjectId.isValid(category)) {
      errors.push({ field: 'category', message: 'Invalid category id' });
    }
  }

  return errors;
};

module.exports = {
  validateCreateSubCategory,
  validateUpdateSubCategory,
};
