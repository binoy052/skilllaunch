const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAllResources,
  getResourceById,
  createResource,
  approveResource,
  deleteResource,
} = require('../controllers/resourceController');

// GET /api/v1/resources — public
router.get('/', getAllResources);

// GET /api/v1/resources/:id — public
router.get('/:id', getResourceById);

// POST /api/v1/resources — mentor or admin
router.post('/', protect, authorize('mentor', 'admin'), createResource);

// PUT /api/v1/resources/:id/approve — admin only
router.put('/:id/approve', protect, authorize('admin'), approveResource);

// DELETE /api/v1/resources/:id — admin only
router.delete('/:id', protect, authorize('admin'), deleteResource);

module.exports = router;
