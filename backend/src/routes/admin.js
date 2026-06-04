const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getStats,
  getAllUsers,
  toggleUserStatus,
  getPendingMentors,
  verifyMentor,
  getPendingResources,
  getAllFeedback,
} = require('../controllers/adminController');

// All admin routes are protected + admin only
router.use(protect, authorize('admin'));

// GET  /api/v1/admin/stats
router.get('/stats', getStats);

// GET  /api/v1/admin/users
router.get('/users', getAllUsers);

// PUT  /api/v1/admin/users/:id/status
router.put('/users/:id/status', toggleUserStatus);

// GET  /api/v1/admin/mentors/pending
router.get('/mentors/pending', getPendingMentors);

// PUT  /api/v1/admin/mentors/:id/verify
router.put('/mentors/:id/verify', verifyMentor);

// GET  /api/v1/admin/resources/pending
router.get('/resources/pending', getPendingResources);

// GET  /api/v1/admin/feedback
router.get('/feedback', getAllFeedback);

module.exports = router;
