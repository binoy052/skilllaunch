const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getRoadmapByIdeaId,
  createRoadmap,
  updateRoadmap,
} = require('../controllers/roadmapController');

// GET /api/v1/roadmaps/:ideaId — protected
router.get('/:ideaId', protect, getRoadmapByIdeaId);

// POST /api/v1/roadmaps — admin only
router.post('/', protect, authorize('admin'), createRoadmap);

// PUT /api/v1/roadmaps/:id — admin only
router.put('/:id', protect, authorize('admin'), updateRoadmap);

module.exports = router;
