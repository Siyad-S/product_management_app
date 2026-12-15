const { Router } = require('express');
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
} = require('../controllers/product.controller');
const validate = require('../middlewares/validate');
const { uploadSingleImage } = require('../middlewares/upload');
const {
  validateCreateProduct,
  validateUpdateProduct,
} = require('../validators/product.validator');

const router = Router();

router.get('/list', getProducts);
router.get('/:id', getProductById);
router.post(
  '/create',
  uploadSingleImage,
  validate(validateCreateProduct),
  createProduct
);
router.put(
  '/update/:id',
  uploadSingleImage,
  validate(validateUpdateProduct),
  updateProduct
);
router.delete('/delete/:id', updateProduct);

module.exports = router;
