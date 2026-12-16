const mongoose = require('mongoose');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const {
  create,
  findAll,
  findByQuery,
  update,
} = require('../services/product.service');
const subCategoryService = require('../services/sub_category.service');
const {
  uploadImageBuffer,
  deleteImageByUrl,
} = require('../config/cloudinary');

const normalizeVariants = (variants, allowedAttributes = ['RAM (GB)']) =>
  variants.map((v) => {
    const attributes = {};
    if (
      v.attributes &&
      typeof v.attributes === 'object' &&
      !Array.isArray(v.attributes)
    ) {
      for (const attrName of allowedAttributes) {
        const raw = v.attributes[attrName];
        if (typeof raw !== 'string' || !raw.trim()) {
          throw new ApiError(400, `${attrName} is required for every variant`);
        }
        attributes[attrName] = raw.trim();
      }
      return {
        attributes,
        price: Number(v.price),
        qty: Number(v.qty),
      };
    }

    // Legacy fallback when { ram, price, qty } is sent directly
    const ramNum = Number(v.ram);
    return {
      attributes: {
        [allowedAttributes[0] || 'RAM (GB)']: `${ramNum} GB`,
      },
      ram: ramNum,
      price: Number(v.price),
      qty: Number(v.qty),
    };
  });

const createProduct = asyncHandler(async (req, res) => {
  const subCategoryId = req.body.subCategory.trim();
  const subCategory = await subCategoryService.findByQuery({
    _id: subCategoryId,
  });
  if (!subCategory) {
    throw new ApiError(404, 'Sub-category not found');
  }

  const allowedAttributes = subCategory?.variantAttributes?.length
    ? subCategory.variantAttributes
    : ['RAM (GB)'];

  let imageUrl = typeof req.body.image === 'string' ? req.body.image.trim() : '';
  if (req.file) {
    imageUrl = await uploadImageBuffer(req.file.buffer);
  }

  const product = await create({
    name: req.body.name.trim(),
    description:
      typeof req.body.description === 'string' ? req.body.description.trim() : '',
    image: imageUrl,
    category: subCategory.category,
    subCategory: subCategory._id,
    variants: normalizeVariants(req.body.variants, allowedAttributes),
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    data: product,
  });
});

const getProducts = asyncHandler(async (req, res) => {
  const { subCategory } = req.query;
  const subCategoryIds = (Array.isArray(subCategory)
    ? subCategory
    : typeof subCategory === 'string'
      ? subCategory.split(',')
      : []
  )
    .map((id) => id.trim())
    .filter(Boolean);

  for (const id of subCategoryIds) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ApiError(400, 'Invalid sub-category id');
    }
  }

  const queries = {
    subCategories: subCategoryIds,
    search: req.query?.search || '',
    page: req.query?.page,
    limit: req.query?.limit,
    userId: req.user._id,
  };

  const result = await findAll(queries);

  res.status(200).json({
    success: true,
    ...result,
  });
});

const getProductById = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new ApiError(400, 'Invalid product id');
  }

  const product = await findByQuery({ _id: req.params.id }, req.user._id);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  res.status(200).json({
    success: true,
    data: product,
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new ApiError(400, 'Invalid product id');
  }

  const currentProduct = await findByQuery({ _id: req.params.id });
  if (!currentProduct) {
    throw new ApiError(404, 'Product not found');
  }

  const data = {};

  if (typeof req.body?.name === 'string') {
    data.name = req.body.name.trim();
  }

  if (typeof req.body?.description === 'string') {
    data.description = req.body.description.trim();
  }

  if (req.file) {
    data.image = await uploadImageBuffer(req.file.buffer);
  } else if (typeof req.body?.image === 'string') {
    data.image = req.body.image.trim();
  }

  if (typeof req.body?.subCategory === 'string') {
    const subCategoryId = req.body.subCategory.trim();
    const subCategory = await subCategoryService.findByQuery({
      _id: subCategoryId,
    });
    if (!subCategory) {
      throw new ApiError(404, 'Sub-category not found');
    }
    data.subCategory = subCategory._id;
    data.category = subCategory.category;
  }

  if (Array.isArray(req.body?.variants)) {
    const targetSubCategoryId =
      data.subCategory ||
      currentProduct.subCategory?._id ||
      currentProduct.subCategory;
    const targetSubCategory = await subCategoryService.findByQuery({
      _id: targetSubCategoryId,
    });
    const allowedAttributes = targetSubCategory?.variantAttributes?.length
      ? targetSubCategory.variantAttributes
      : ['RAM (GB)'];
    data.variants = normalizeVariants(req.body.variants, allowedAttributes);
  }

  if (typeof req.body?.is_deleted === 'boolean') {
    data.is_deleted = req.body.is_deleted;
  }

  if (req.method === 'DELETE') {
    data.is_deleted = true;
  }

  const product = await update(req.params.id, data);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const shouldDeleteOldImage =
    Boolean(currentProduct.image) &&
    (data.is_deleted === true ||
      (data.image !== undefined && data.image !== currentProduct.image));

  if (shouldDeleteOldImage) {
    try {
      await deleteImageByUrl(currentProduct.image);
    } catch {
      console.error('Error deleting old image:', error);
    }
  }

  res.status(200).json({
    success: true,
    data: product,
  });
});

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
};
