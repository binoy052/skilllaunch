const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  register,
  login,
  getMe,
  updatePassword,
  logout,
} = require('../controllers/authController');

// POST /api/v1/auth/register
router.post('/register', register);

// POST /api/v1/auth/login
router.post('/login', login);

// GET /api/v1/auth/me
router.get('/me', protect, getMe);

// PUT /api/v1/auth/update-password
router.put('/update-password', protect, updatePassword);

// POST /api/v1/auth/logout
router.post('/logout', logout);

module.exports = router;
