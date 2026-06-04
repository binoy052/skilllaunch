const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAllIdeas,
  getIdeaById,
  getRecommendedIdeas,
  createIdea,
  updateIdea,
  deleteIdea,
  approveIdea,
} = require('../controllers/ideaController');

// GET /api/v1/ideas — public
router.get('/', getAllIdeas);

// GET /api/v1/ideas/recommended — protected (must come before /:id)
router.get('/recommended', protect, getRecommendedIdeas);

// GET /api/v1/ideas/:id — public
router.get('/:id', getIdeaById);

// POST /api/v1/ideas — admin only
router.post('/', protect, authorize('admin'), createIdea);

// PUT /api/v1/ideas/:id — admin only
router.put('/:id', protect, authorize('admin'), updateIdea);

// DELETE /api/v1/ideas/:id — admin only
router.delete('/:id', protect, authorize('admin'), deleteIdea);

// PUT /api/v1/ideas/:id/approve — admin only
router.put('/:id/approve', protect, authorize('admin'), approveIdea);

module.exports = router;
