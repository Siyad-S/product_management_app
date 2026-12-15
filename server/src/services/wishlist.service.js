const mongoose = require('mongoose');
const Wishlist = require('../models/Wishlist');

const addOrRestore = async (userId, productId) => {
  return Wishlist.findOneAndUpdate(
    { user: userId, product: productId },
    { $set: { is_deleted: false } },
    {
      upsert: true,
      returnDocument: 'after',
      setDefaultsOnInsert: true,
    }
  );
};

const findAll = async (query = {}) => {
  const page = Math.max(1, parseInt(query?.page, 10) || 1);
  const limit = Math.max(1, parseInt(query?.limit, 10) || 6);
  const skip = (page - 1) * limit;

  const aggregationQuery = [
    {
      $match: {
        user: new mongoose.Types.ObjectId(query.userId),
        is_deleted: false,
      },
    },
    {
      $lookup: {
        from: 'products',
        localField: 'product',
        foreignField: '_id',
        pipeline: [{ $match: { is_deleted: false } }],
        as: 'product',
      },
    },
    { $unwind: '$product' },
    {
      $replaceRoot: {
        newRoot: {
          $mergeObjects: ['$product', { wishlistedAt: '$createdAt' }],
        },
      },
    },
    {
      $addFields: {
        minPrice: { $min: '$variants.price' },
        isWishlisted: true,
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
    { $sort: { wishlistedAt: -1 } },
    {
      $facet: {
        data: [{ $skip: skip }, { $limit: limit }],
        meta: [{ $count: 'total' }],
      },
    },
  ];

  const [result] = await Wishlist.aggregate(aggregationQuery);
  const total = result?.meta[0]?.total || 0;
  const totalPages = Math.ceil(total / limit) || 1;

  return {
    data: result?.data || [],
    page,
    limit,
    total,
    totalPages,
  };
};

const findByQuery = async (query) => {
  return Wishlist.findOne({ ...query, is_deleted: false });
};

const update = async (query, data) => {
  return Wishlist.findOneAndUpdate(
    { ...query, is_deleted: false },
    data,
    { returnDocument: 'after', runValidators: true }
  );
};

module.exports = {
  addOrRestore,
  findAll,
  findByQuery,
  update,
};
