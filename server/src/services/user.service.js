const User = require('../models/User');

const create = async (userData) => {
    return User.create(userData);
};

const findByQuery = async (query) => {
    return User.findOne(query).select('+password');
};

const update = async (id, userData) => {
    return User.findByIdAndUpdate(id, userData, { returnDocument: 'after' });
};

module.exports = {
    create,
    findByQuery,
    update,
};
