const mongoose = require('mongoose');
const Product = require('../models/Product');
const Wishlist = require('../models/Wishlist');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const create = async (data) => {
  const product = await Product.create(data);
  return Product.findById(product._id)
    .populate('category', 'name')
    .populate('subCategory', 'name variantAttributes');
};

const findAll = async (query = {}) => {
  const aggregationQuery = [];
  const matchStage = { is_deleted: false };

  if (Array.isArray(query?.subCategories) && query.subCategories.length > 0) {
    matchStage.subCategory =
      query.subCategories.length === 1
        ? new mongoose.Types.ObjectId(query.subCategories[0])
        : {
            $in: query.subCategories.map(
              (id) => new mongoose.Types.ObjectId(id)
            ),
          };
  } else if (query?.subCategory) {
    matchStage.subCategory = new mongoose.Types.ObjectId(query.subCategory);
  }

  if (query?.search && query.search.trim()) {
    const searchTerm = escapeRegex(query.search.trim());
    matchStage.name = { $regex: searchTerm, $options: 'i' };
  }

  aggregationQuery.push({ $match: matchStage });

  aggregationQuery.push(
    {
      $addFields: {
        minPrice: { $min: '$variants.price' },
      },
    },
    {
      $lookup: {
        from: 'categories',
        localField: 'category',
        foreignField: '_id',
        pipeline: [{ $project: { name: 1, variantAttributes: 1 } }],
        as: 'category',
      },
    },
    {
      $unwind: {
        path: '$category',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: 'subcategories',
        localField: 'subCategory',
        foreignField: '_id',
        pipeline: [{ $project: { name: 1, variantAttributes: 1 } }],
        as: 'subCategory',
      },
    },
    {
      $unwind: {
        path: '$subCategory',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $sort: { createdAt: -1 },
    }
  );

  const page = Math.max(1, parseInt(query?.page, 10) || 1);
  const limit = Math.max(1, parseInt(query?.limit, 10) || 6);
  const skip = (page - 1) * limit;

  aggregationQuery.push({
    $facet: {
      data: [{ $skip: skip }, { $limit: limit }],
      meta: [{ $count: 'total' }],
    },
  });

  const [result] = await Product.aggregate(aggregationQuery);
  let data = result?.data || [];

  if (query?.userId && data.length > 0) {
    const productIds = data.map((item) => item._id);
    const wishlistedDocs = await Wishlist.find({
      user: query.userId,
      product: { $in: productIds },
      is_deleted: false,
    })
      .select('product')
      .lean();

    const wishlistedSet = new Set(
      wishlistedDocs.map((doc) => doc.product.toString())
    );

    data = data.map((item) => ({
      ...item,
      isWishlisted: wishlistedSet.has(item._id.toString()),
    }));
  }

  const total = result?.meta[0]?.total || 0;
  const totalPages = Math.ceil(total / limit) || 1;

  return {
    data,
    page,
    limit,
    total,
    totalPages,
  };
};

const findByQuery = async (query, userId = null) => {
  const product = await Product.findOne({ ...query, is_deleted: false })
    .populate('category', 'name')
    .populate('subCategory', 'name variantAttributes')
    .lean();

  if (!product) {
    return null;
  }

  const minPrice =
    product.variants?.length > 0
      ? Math.min(...product.variants.map((v) => v.price))
      : 0;

  let isWishlisted = false;
  if (userId) {
    const wish = await Wishlist.exists({
      user: userId,
      product: product._id,
      is_deleted: false,
    });
    isWishlisted = Boolean(wish);
  }

  return {
    ...product,
    minPrice,
    isWishlisted,
  };
};

const update = async (id, data) => {
  return Product.findOneAndUpdate(
    { _id: id, is_deleted: false },
    data,
    { returnDocument: 'after', runValidators: true }
  )
    .populate('category', 'name')
    .populate('subCategory', 'name variantAttributes');
};

module.exports = {
  create,
  findAll,
  findByQuery,
  update,
};
