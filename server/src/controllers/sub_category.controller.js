const mongoose = require('mongoose');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const {
  create,
  findAll,
  findByQuery,
  update,
} = require('../services/sub_category.service');
const categoryService = require('../services/category.service');
const {
  normalizeVariantAttributes,
} = require('../validators/sub_category.validator');

const createSubCategory = asyncHandler(async (req, res) => {
  const trimmedName = req.body.name.trim();
  const categoryId = req.body.category.trim();

  const parentCategory = await categoryService.findByQuery({ _id: categoryId });
  if (!parentCategory) {
    throw new ApiError(404, 'Category not found');
  }

  const existingSubCategory = await findByQuery({
    category: categoryId,
    name: trimmedName,
  });
  if (existingSubCategory) {
    throw new ApiError(409, 'Sub-category already exists');
  }

  const variantAttributes =
    req.body.variantAttributes !== undefined
      ? normalizeVariantAttributes(req.body.variantAttributes)
      : ['RAM (GB)'];

  const subCategory = await create({
    name: trimmedName,
    category: categoryId,
    variantAttributes,
  });

  res.status(201).json({
    success: true,
    data: subCategory,
  });
});

const getSubCategories = asyncHandler(async (req, res) => {
  const { category } = req.query;

  if (category && !mongoose.Types.ObjectId.isValid(category)) {
    throw new ApiError(400, 'Invalid category id');
  }

  const queries = {
    category,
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

const updateSubCategory = asyncHandler(async (req, res) => {
  const currentSubCategory = await findByQuery({ _id: req.params.id });
  if (!currentSubCategory) {
    throw new ApiError(404, 'Sub-category not found');
  }

  const data = {};

  if (typeof req.body?.category === 'string') {
    const categoryId = req.body.category.trim();
    const parentCategory = await categoryService.findByQuery({ _id: categoryId });
    if (!parentCategory) {
      throw new ApiError(404, 'Category not found');
    }
    data.category = categoryId;
  }

  if (typeof req.body?.name === 'string') {
    const trimmedName = req.body.name.trim();
    const targetCategory = data.category || currentSubCategory.category;
    const existingSubCategory = await findByQuery({
      category: targetCategory,
      name: trimmedName,
    });
    if (
      existingSubCategory &&
      req.params.id.toString() !== existingSubCategory._id.toString()
    ) {
      throw new ApiError(409, 'Sub-category already exists');
    }
    data.name = trimmedName;
  }

  if (req.body?.variantAttributes !== undefined) {
    data.variantAttributes = normalizeVariantAttributes(
      req.body.variantAttributes
    );
  }

  if (typeof req.body?.is_deleted === 'boolean') {
    data.is_deleted = req.body.is_deleted;
  }

  if (req.method === 'DELETE') {
    data.is_deleted = true;
  }

  const subCategory = await update(req.params.id, data);
  if (!subCategory) {
    throw new ApiError(404, 'Sub-category not found');
  }

  res.status(200).json({
    success: true,
    data: subCategory,
  });
});

module.exports = {
  createSubCategory,
  getSubCategories,
  updateSubCategory,
};
