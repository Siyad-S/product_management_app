const validateCreateCategory = (body) => {
  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';

  if (!name) {
    errors.push({ field: 'name', message: 'Name is required' });
  }

  return errors;
};

const validateUpdateCategory = (body) => {
  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';

  if (!name) {
    errors.push({ field: 'name', message: 'Name is required' });
  }

  return errors;
};

module.exports = {
  validateCreateCategory,
  validateUpdateCategory,
};
