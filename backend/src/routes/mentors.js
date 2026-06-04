const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAllMentors,
  getMentorById,
  updateMentorProfile,
  requestSession,
  getSessions,
  updateSession,
  rateSession,
} = require('../controllers/mentorController');

// GET /api/v1/mentors — public
router.get('/', getAllMentors);

// GET /api/v1/mentors/sessions — protected (must be before /:id)
router.get('/sessions', protect, getSessions);

// PUT /api/v1/mentors/profile — protected mentor
router.put('/profile', protect, authorize('mentor'), updateMentorProfile);

// POST /api/v1/mentors/sessions — protected user/mentor (anyone can request)
router.post('/sessions', protect, authorize('user', 'mentor'), requestSession);

// PUT /api/v1/mentors/sessions/:id — protected mentor (updates status/link/notes)
router.put('/sessions/:id', protect, authorize('mentor'), updateSession);

// POST /api/v1/mentors/sessions/:id/rate — protected user
router.post('/sessions/:id/rate', protect, authorize('user'), rateSession);

// GET /api/v1/mentors/:id — public (after named routes to avoid conflicts)
router.get('/:id', getMentorById);

module.exports = router;
