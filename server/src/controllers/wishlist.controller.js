const mongoose = require('mongoose');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const {
    addOrRestore,
    findAll,
    update,
} = require('../services/wishlist.service');
const productService = require('../services/product.service');

const getWishlist = asyncHandler(async (req, res) => {
    const queries = {
        userId: req.user._id,
        page: req.query?.page,
        limit: req.query?.limit,
    };

    const result = await findAll(queries);

    res.status(200).json({
        success: true,
        ...result,
    });
});

const addToWishlist = asyncHandler(async (req, res) => {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
        throw new ApiError(400, 'Invalid product id');
    }

    const product = await productService.findByQuery({ _id: productId });
    if (!product) {
        throw new ApiError(404, 'Product not found');
    }

    const wishlistItem = await addOrRestore(req.user._id, productId);

    res.status(200).json({
        success: true,
        data: wishlistItem,
    });
});

const removeFromWishlist = asyncHandler(async (req, res) => {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
        throw new ApiError(400, 'Invalid product id');
    }

    await update(
        { user: req.user._id, product: productId },
        { is_deleted: true }
    );

    res.status(200).json({
        success: true,
        message: 'Removed from wishlist',
    });
});

module.exports = {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
};
