const ApiError = require('../utils/ApiError');

/**
 * Runs a validator function on req.body and forwards a 400 ApiError if any field fails.
 */
const validate = (validatorFn) => (req, res, next) => {
  const errors = validatorFn(req.body || {});
  if (errors.length > 0) {
    return next(new ApiError(400, errors[0].message, errors));
  }
  next();
};

module.exports = validate;
