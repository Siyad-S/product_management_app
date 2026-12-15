const express = require('express');
const { signup, login, logout, me } = require('../controllers/auth.controller');
const { protect } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { validateSignup, validateLogin } = require('../validators/auth.validator');

const router = express.Router();

router.post('/signup', validate(validateSignup), signup);
router.post('/login', validate(validateLogin), login);
router.post('/logout', logout);
router.get('/me', protect, me);

module.exports = router;
