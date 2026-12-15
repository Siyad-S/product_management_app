const { Router } = require('express');
const {
  createSubCategory,
  getSubCategories,
  updateSubCategory,
} = require('../controllers/sub_category.controller');
const validate = require('../middlewares/validate');
const {
  validateCreateSubCategory,
  validateUpdateSubCategory,
} = require('../validators/sub_category.validator');

const router = Router();

router.get('/list', getSubCategories);
router.post('/create', validate(validateCreateSubCategory), createSubCategory);
router.put('/update/:id', validate(validateUpdateSubCategory), updateSubCategory);
router.delete('/delete/:id', updateSubCategory);

module.exports = router;
