const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { create, findByQuery, update } = require('../services/user.service');

const isProd = process.env.NODE_ENV === 'production';

const getCookieOptions = () => ({
  httpOnly: true,
  secure: isProd,
  sameSite: process.env.COOKIE_SAME_SITE || (isProd ? 'none' : 'lax'),
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
});

const signToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new ApiError(500, 'JWT_SECRET is not configured');
  }
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

const signup = asyncHandler(async (req, res) => {
  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const { password } = req.body;

  const existingUser = await findByQuery({ email });
  if (existingUser) {
    throw new ApiError(409, 'Email already registered');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await create({
    name,
    email,
    password: hashedPassword,
  });

  const token = signToken(user._id);
  res.cookie('token', token, getCookieOptions());

  res.status(201).json({
    success: true,
    user: sanitizeUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const { password } = req.body;

  const user = await findByQuery({ email });
  if (!user) {
    throw new ApiError(401, 'Wrong email or password');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, 'Wrong email or password');
  }

  const token = signToken(user._id);
  res.cookie('token', token, getCookieOptions());

  res.status(200).json({
    success: true,
    user: sanitizeUser(user),
  });
});

const logout = asyncHandler(async (req, res) => {
  const { maxAge: _maxAge, ...clearOptions } = getCookieOptions();
  res.clearCookie('token', clearOptions);

  res.status(200).json({
    success: true,
    message: 'Logged out',
  });
});

const me = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: sanitizeUser(req.user),
  });
});

module.exports = {
  signup,
  login,
  logout,
  me,
};
