const { Router } = require("express");
const authRouter = require('./auth.route');
const categoryRouter = require('./category.route');
const subCategoryRouter = require('./sub_category.route');
const productRouter = require('./product.route');
const wishlistRouter = require('./wishlist.route');
const { protect } = require('../middlewares/auth');

const router = Router();
//auth route
router.use('/auth', authRouter);
//category route
router.use('/categories', protect, categoryRouter);
//sub-category route
router.use('/subcategories', protect, subCategoryRouter);
//product route
router.use('/products', protect, productRouter);
//wishlist route
router.use('/wishlist', protect, wishlistRouter);

module.exports = router;