const { Router } = require('express');
const {
    createCategory,
    getCategories,
    updateCategory,
} = require('../controllers/category.controller');
const validate = require('../middlewares/validate');
const { validateCreateCategory, validateUpdateCategory } = require('../validators/category.validator');

const router = Router();

router.get('/list', getCategories);
router.post('/create', validate(validateCreateCategory), createCategory);
router.put('/update/:id', validate(validateUpdateCategory), updateCategory);
router.delete('/delete/:id', updateCategory);

module.exports = router;
