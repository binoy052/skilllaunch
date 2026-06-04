const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getProfile,
  updateProfile,
  getDashboard,
  addBookmark,
  removeBookmark,
  getBookmarks,
} = require('../controllers/userController');

// All user routes are protected
router.use(protect);

// GET  /api/v1/users/profile
router.get('/profile', getProfile);

// PUT  /api/v1/users/profile
router.put('/profile', updateProfile);

// GET  /api/v1/users/dashboard
router.get('/dashboard', getDashboard);

// GET  /api/v1/users/bookmarks
router.get('/bookmarks', getBookmarks);

// POST /api/v1/users/bookmarks/:ideaId
router.post('/bookmarks/:ideaId', addBookmark);

// DELETE /api/v1/users/bookmarks/:ideaId
router.delete('/bookmarks/:ideaId', removeBookmark);

module.exports = router;
