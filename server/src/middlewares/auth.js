const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { findByQuery } = require('../services/user.service');

const getCookieToken = (cookieHeader = '') => {
  const cookies = cookieHeader.split(';');
  for (const part of cookies) {
    const [rawName, ...rawVal] = part.trim().split('=');
    if (rawName === 'token') {
      return decodeURIComponent(rawVal.join('='));
    }
  }
  return '';
};

const protect = asyncHandler(async (req, res, next) => {
  const cookieToken = getCookieToken(req.headers.cookie);
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : '';

  const token = cookieToken || bearerToken;
  if (!token) {
    throw new ApiError(401, 'Not authorized, token missing');
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await findByQuery({ _id: decoded.id });
  if (!user) {
    throw new ApiError(401, 'Not authorized, user not found');
  }

  req.user = user;
  next();
});

module.exports = { protect };
