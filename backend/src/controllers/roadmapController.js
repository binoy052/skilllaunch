const Roadmap = require('../models/Roadmap');
const BusinessIdea = require('../models/BusinessIdea');

/**
 * @desc    Get roadmap for a given business idea
 * @route   GET /api/v1/roadmaps/:ideaId
 * @access  Private
 */
const getRoadmapByIdeaId = async (req, res) => {
  const roadmap = await Roadmap.findOne({ businessIdeaId: req.params.ideaId }).populate(
    'businessIdeaId',
    'title category description coverImage'
  );

  if (!roadmap) {
    return res.status(404).json({
      success: false,
      message: 'Roadmap not found for this business idea.',
    });
  }

  res.json({ success: true, roadmap });
};

/**
 * @desc    Create a new roadmap (admin only)
 * @route   POST /api/v1/roadmaps
 * @access  Private + Admin
 */
const createRoadmap = async (req, res) => {
  // Verify the idea exists
  const idea = await BusinessIdea.findById(req.body.businessIdeaId);
  if (!idea) {
    return res.status(404).json({
      success: false,
      message: 'Business idea not found.',
    });
  }

  const roadmap = await Roadmap.create({
    ...req.body,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, roadmap });
};

/**
 * @desc    Update an existing roadmap (admin only)
 * @route   PUT /api/v1/roadmaps/:id
 * @access  Private + Admin
 */
const updateRoadmap = async (req, res) => {
  const roadmap = await Roadmap.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!roadmap) {
    return res.status(404).json({ success: false, message: 'Roadmap not found.' });
  }

  res.json({ success: true, roadmap });
};

module.exports = { getRoadmapByIdeaId, createRoadmap, updateRoadmap };
