const Category = require('../models/Category');

const create = async (data) => {
    return Category.create(data);
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const findAll = async (query = {}) => {
    const aggregationQuery = [];
    const matchStage = { is_deleted: false };

    if (query?.search && query.search.trim()) {
        const searchTerm = escapeRegex(query.search.trim());
        matchStage.name = { $regex: searchTerm, $options: 'i' };
    }

    aggregationQuery.push({ $match: matchStage });

    if (query?.sub) {
        aggregationQuery.push(
            {
                $lookup: {
                    from: 'subcategories',
                    let: { categoryId: '$_id' },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ['$category', '$$categoryId'] },
                                        { $eq: ['$is_deleted', false] },
                                    ],
                                },
                            },
                        },
                    ],
                    as: 'subCategories',
                },
            },
            {
                $addFields: {
                    subCategoryCount: { $size: '$subCategories' },
                },
            },
            {
                $project: {
                    subCategories: 0,
                },
            }
        );
    }

    aggregationQuery.push({ $sort: { name: 1 } });

    const page = Math.max(1, parseInt(query?.page, 10) || 1);
    const limit = Math.max(1, parseInt(query?.limit, 10) || 10);
    const skip = (page - 1) * limit;

    aggregationQuery.push({
        $facet: {
            data: [{ $skip: skip }, { $limit: limit }],
            meta: [{ $count: 'total' }],
        },
    });

    const [result] = await Category.aggregate(aggregationQuery).collation({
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
    query.is_deleted = false;
    return Category.findOne(query).collation({ locale: 'en', strength: 2 });
};

const update = async (id, data) => {
    return Category.findOneAndUpdate(
        { _id: id, is_deleted: false },
        data,
        { returnDocument: 'after', runValidators: true }
    );
};

module.exports = {
    create,
    findAll,
    findByQuery,
    update
};
