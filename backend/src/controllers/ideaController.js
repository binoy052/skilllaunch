const BusinessIdea = require('../models/BusinessIdea');

/**
 * @desc    Get all approved ideas with filters, search, and pagination
 * @route   GET /api/v1/ideas
 * @access  Public
 */
const getAllIdeas = async (req, res) => {
  const {
    category,
    difficulty,
    startupCost,
    search,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = { isApproved: true };

  if (category) filter.category = category;
  if (difficulty) filter.difficulty = difficulty;
  if (startupCost) filter.startupCost = startupCost;

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  // Sort mapping
  const sortMap = {
    newest: { createdAt: -1 },
    popular: { viewCount: -1 },
    costLow: { minInvestment: 1 },
  };
  const sortQuery = sortMap[sort] || { createdAt: -1 };

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const [ideas, total] = await Promise.all([
    BusinessIdea.find(filter).sort(sortQuery).skip(skip).limit(limitNum),
    BusinessIdea.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: ideas.length,
    total,
    pages: Math.ceil(total / limitNum),
    ideas,
  });
};

/**
 * @desc    Get a single idea by ID, increment viewCount
 * @route   GET /api/v1/ideas/:id
 * @access  Public
 */
const getIdeaById = async (req, res) => {
  const idea = await BusinessIdea.findByIdAndUpdate(
    req.params.id,
    { $inc: { viewCount: 1 } },
    { new: true }
  );

  if (!idea) {
    return res.status(404).json({ success: false, message: 'Business idea not found.' });
  }

  res.json({ success: true, idea });
};

/**
 * @desc    Get recommended ideas based on user skills and interests
 * @route   GET /api/v1/ideas/recommended
 * @access  Private
 */
const getRecommendedIdeas = async (req, res) => {
  const user = req.user;
  const userSkills = user.skills || [];
  const userInterests = user.interests || [];

  const filter = { isApproved: true };

  if (userSkills.length > 0 || userInterests.length > 0) {
    const conditions = [];
    if (userSkills.length > 0) {
      conditions.push({ skills: { $in: userSkills } });
    }
    if (userInterests.length > 0) {
      conditions.push({ category: { $in: userInterests } });
    }
    filter.$or = conditions;
  }

  const ideas = await BusinessIdea.find(filter).limit(6).sort({ viewCount: -1 });

  res.json({
    success: true,
    count: ideas.length,
    ideas,
  });
};

/**
 * @desc    Create a new business idea (admin)
 * @route   POST /api/v1/ideas
 * @access  Private + Admin
 */
const createIdea = async (req, res) => {
  const idea = await BusinessIdea.create({
    ...req.body,
    isApproved: true,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, idea });
};

/**
 * @desc    Update a business idea (admin)
 * @route   PUT /api/v1/ideas/:id
 * @access  Private + Admin
 */
const updateIdea = async (req, res) => {
  const idea = await BusinessIdea.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!idea) {
    return res.status(404).json({ success: false, message: 'Business idea not found.' });
  }

  res.json({ success: true, idea });
};

/**
 * @desc    Delete a business idea (admin)
 * @route   DELETE /api/v1/ideas/:id
 * @access  Private + Admin
 */
const deleteIdea = async (req, res) => {
  const idea = await BusinessIdea.findById(req.params.id);

  if (!idea) {
    return res.status(404).json({ success: false, message: 'Business idea not found.' });
  }

  await idea.deleteOne();

  res.json({ success: true, message: 'Business idea deleted.' });
};

/**
 * @desc    Approve a business idea (admin)
 * @route   PUT /api/v1/ideas/:id/approve
 * @access  Private + Admin
 */
const approveIdea = async (req, res) => {
  const idea = await BusinessIdea.findByIdAndUpdate(
    req.params.id,
    { isApproved: true, approvedBy: req.user._id },
    { new: true }
  );

  if (!idea) {
    return res.status(404).json({ success: false, message: 'Business idea not found.' });
  }

  res.json({ success: true, idea });
};

module.exports = {
  getAllIdeas,
  getIdeaById,
  getRecommendedIdeas,
  createIdea,
  updateIdea,
  deleteIdea,
  approveIdea,
};
