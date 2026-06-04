const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getUserProgress,
  getRoadmapProgress,
  updateStepProgress,
  updateResourceProgress,
} = require('../controllers/progressController');

// All progress routes are protected
router.use(protect);

// GET /api/v1/progress — all progress for current user
router.get('/', getUserProgress);

// GET /api/v1/progress/:roadmapId — progress for specific roadmap
router.get('/:roadmapId', getRoadmapProgress);

// PUT /api/v1/progress/:roadmapId/steps — mark/unmark step
router.put('/:roadmapId/steps', updateStepProgress);

// PUT /api/v1/progress/:roadmapId/resources — mark resource as complete
router.put('/:roadmapId/resources', updateResourceProgress);

module.exports = router;
