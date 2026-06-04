const Progress = require('../models/Progress');
const Roadmap = require('../models/Roadmap');

/**
 * @desc    Get all progress documents for the logged-in user
 * @route   GET /api/v1/progress
 * @access  Private
 */
const getUserProgress = async (req, res) => {
  const progressList = await Progress.find({ userId: req.user._id })
    .populate('roadmapId', 'title description phases')
    .populate('businessIdeaId', 'title category coverImage');

  res.json({
    success: true,
    count: progressList.length,
    progressList,
  });
};

/**
 * @desc    Get progress for a specific roadmap
 * @route   GET /api/v1/progress/:roadmapId
 * @access  Private
 */
const getRoadmapProgress = async (req, res) => {
  const progress = await Progress.findOne({
    userId: req.user._id,
    roadmapId: req.params.roadmapId,
  })
    .populate('roadmapId', 'title description phases')
    .populate('businessIdeaId', 'title category');

  if (!progress) {
    return res.status(404).json({
      success: false,
      message: 'Progress not found for this roadmap.',
    });
  }

  res.json({ success: true, progress });
};

/**
 * Helper: count all steps across all phases of a roadmap
 */
const countTotalSteps = (roadmap) => {
  return roadmap.phases.reduce((total, phase) => total + (phase.steps ? phase.steps.length : 0), 0);
};

/**
 * @desc    Mark or unmark a step as completed; upsert progress doc
 * @route   PUT /api/v1/progress/:roadmapId/steps
 * @access  Private
 * @body    { stepId: 'phase-1-step-0', completed: true/false, businessIdeaId (optional) }
 */
const updateStepProgress = async (req, res) => {
  const { roadmapId } = req.params;
  const { stepId, completed, businessIdeaId } = req.body;

  if (!stepId || completed === undefined) {
    return res.status(400).json({
      success: false,
      message: 'stepId and completed (boolean) are required.',
    });
  }

  // Fetch roadmap to count total steps
  const roadmap = await Roadmap.findById(roadmapId);
  if (!roadmap) {
    return res.status(404).json({ success: false, message: 'Roadmap not found.' });
  }

  const totalSteps = countTotalSteps(roadmap);

  // Find or initialise progress doc
  let progress = await Progress.findOne({ userId: req.user._id, roadmapId });

  if (!progress) {
    progress = new Progress({
      userId: req.user._id,
      roadmapId,
      businessIdeaId: businessIdeaId || roadmap.businessIdeaId,
      completedSteps: [],
      completedResources: [],
    });
  }

  if (completed) {
    // Add stepId if not already present
    if (!progress.completedSteps.includes(stepId)) {
      progress.completedSteps.push(stepId);
    }
  } else {
    // Remove stepId
    progress.completedSteps = progress.completedSteps.filter((s) => s !== stepId);
  }

  // Recalculate percentComplete
  progress.percentComplete =
    totalSteps > 0 ? Math.round((progress.completedSteps.length / totalSteps) * 100) : 0;

  // Mark as completed if 100%
  if (progress.percentComplete === 100) {
    progress.isCompleted = true;
    progress.completedAt = new Date();
  } else {
    progress.isCompleted = false;
    progress.completedAt = undefined;
  }

  await progress.save();

  res.json({ success: true, progress });
};

/**
 * @desc    Mark a resource as completed for this roadmap's progress
 * @route   PUT /api/v1/progress/:roadmapId/resources
 * @access  Private
 * @body    { resourceId }
 */
const updateResourceProgress = async (req, res) => {
  const { roadmapId } = req.params;
  const { resourceId, businessIdeaId } = req.body;

  if (!resourceId) {
    return res.status(400).json({ success: false, message: 'resourceId is required.' });
  }

  // Upsert progress doc
  let progress = await Progress.findOne({ userId: req.user._id, roadmapId });

  if (!progress) {
    const roadmap = await Roadmap.findById(roadmapId);
    progress = new Progress({
      userId: req.user._id,
      roadmapId,
      businessIdeaId: businessIdeaId || (roadmap ? roadmap.businessIdeaId : undefined),
      completedSteps: [],
      completedResources: [],
    });
  }

  const alreadyCompleted = progress.completedResources.some(
    (r) => r.toString() === resourceId.toString()
  );

  if (!alreadyCompleted) {
    progress.completedResources.push(resourceId);
  }

  await progress.save();

  res.json({ success: true, progress });
};

module.exports = {
  getUserProgress,
  getRoadmapProgress,
  updateStepProgress,
  updateResourceProgress,
};
