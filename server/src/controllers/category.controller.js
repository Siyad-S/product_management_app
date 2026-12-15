const mongoose = require('mongoose');
const asyncHandler = require('../utils/asyncHandler');
const { create, findByQuery, update, findAll } = require('../services/category.service');
const SubCategory = require('../models/SubCategory');
const ApiError = require('../utils/ApiError');

const createCategory = asyncHandler(async (req, res) => {
    const trimmedName = req.body.name.trim();
    const existingCategory = await findByQuery({ name: trimmedName });
    if (existingCategory) {
        throw new ApiError(409, 'Category already exists');
    }

    const category = await create({ name: trimmedName });

    res.status(201).json({
        success: true,
        data: category,
    });
});

const getCategories = asyncHandler(async (req, res) => {
    const queries = {
        sub: req.query?.sub !== 'false',
        search: req.query?.search || '',
        page: req.query?.page,
        limit: req.query?.limit,
    };
    const result = await findAll(queries);

    res.status(200).json({
        success: true,
        ...result,
    });
});

const updateCategory = asyncHandler(async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw new ApiError(400, 'Invalid category id');
    }

    const currentCategory = await findByQuery({ _id: req.params.id });
    if (!currentCategory) {
        throw new ApiError(404, 'Category not found');
    }

    const data = {};

    if (typeof req.body?.name === 'string') {
        const trimmedName = req.body.name.trim();
        const existingCategory = await findByQuery({ name: trimmedName });
        if (existingCategory && req.params.id.toString() !== existingCategory._id.toString()) {
            throw new ApiError(409, 'Category already exists');
        }
        data.name = trimmedName;
    }

    if (typeof req.body?.is_deleted === 'boolean') {
        data.is_deleted = req.body.is_deleted;
    }

    if (req.method === 'DELETE') {
        data.is_deleted = true;
    }

    if (data.is_deleted === true) {
        const hasSubCategories = await SubCategory.exists({
            category: req.params.id,
            is_deleted: false,
        });
        if (hasSubCategories) {
            throw new ApiError(
                400,
                'Cannot delete category while it has sub-categories. Delete its sub-categories first.'
            );
        }
    }

    const category = await update(req.params.id, data);
    if (!category) {
        throw new ApiError(404, 'Category not found');
    }

    res.status(200).json({
        success: true,
        data: category,
    });
});

module.exports = {
    createCategory,
    getCategories,
    updateCategory,
};
