const mongoose = require('mongoose');
const SubCategory = require('../models/SubCategory');

const create = async (data) => {
    return SubCategory.create(data);
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const findAll = async (query = {}) => {
    const aggregationQuery = [];
    const matchStage = { is_deleted: false };

    if (query?.category) {
        matchStage.category = new mongoose.Types.ObjectId(query.category);
    }

    if (query?.search && query.search.trim()) {
        const searchTerm = escapeRegex(query.search.trim());
        matchStage.name = { $regex: searchTerm, $options: 'i' };
    }

    aggregationQuery.push({ $match: matchStage });

    aggregationQuery.push(
        {
            $lookup: {
                from: 'products',
                let: { subId: '$_id' },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ['$subCategory', '$$subId'] },
                                    { $eq: ['$is_deleted', false] },
                                ],
                            },
                        },
                    },
                    { $project: { _id: 1 } },
                ],
                as: 'products',
            },
        },
        {
            $addFields: {
                productCount: { $size: '$products' },
            },
        },
        {
            $project: {
                products: 0,
            },
        },
        {
            $sort: { name: 1 },
        }
    );

    const page = Math.max(1, parseInt(query?.page, 10) || 1);
    const limit = Math.max(1, parseInt(query?.limit, 10) || 10);
    const skip = (page - 1) * limit;

    aggregationQuery.push({
        $facet: {
            data: [{ $skip: skip }, { $limit: limit }],
            meta: [{ $count: 'total' }],
        },
    });

    const [result] = await SubCategory.aggregate(aggregationQuery).collation({
        locale: 'en',
        strength: 2,
    });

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
    return SubCategory.findOne({ ...query, is_deleted: false }).collation({
        locale: 'en',
        strength: 2,
    });
};

const update = async (id, data) => {
    return SubCategory.findOneAndUpdate(
        { _id: id, is_deleted: false },
        data,
        { returnDocument: 'after', runValidators: true }
    );
};

module.exports = {
    create,
    findAll,
    findByQuery,
    update,
};
