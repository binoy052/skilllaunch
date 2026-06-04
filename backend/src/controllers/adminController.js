const User = require('../models/User');
const BusinessIdea = require('../models/BusinessIdea');
const Resource = require('../models/Resource');
const Mentor = require('../models/Mentor');
const Session = require('../models/Session');
const Progress = require('../models/Progress');
const Feedback = require('../models/Feedback');

/**
 * @desc    Get platform-wide statistics
 * @route   GET /api/v1/admin/stats
 * @access  Private + Admin
 */
const getStats = async (req, res) => {
  const [
    totalUsers,
    totalMentors,
    totalIdeas,
    totalResources,
    pendingMentors,
    pendingResources,
    totalSessions,
    completedRoadmaps,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    User.countDocuments({ role: 'mentor' }),
    BusinessIdea.countDocuments({ isApproved: true }),
    Resource.countDocuments({ isApproved: true }),
    Mentor.countDocuments({ isVerified: false }),
    Resource.countDocuments({ isApproved: false }),
    Session.countDocuments(),
    Progress.countDocuments({ isCompleted: true }),
  ]);

  res.json({
    success: true,
    stats: {
      totalUsers,
      totalMentors,
      totalIdeas,
      totalResources,
      pendingMentors,
      pendingResources,
      totalSessions,
      completedRoadmaps,
    },
  });
};

/**
 * @desc    Get all users (non-admin) with pagination and filters
 * @route   GET /api/v1/admin/users
 * @access  Private + Admin
 */
const getAllUsers = async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;

  const filter = { role: { $ne: 'admin' } };

  if (role) filter.role = role;

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    User.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: users.length,
    total,
    pages: Math.ceil(total / limitNum),
    users,
  });
};

/**
 * @desc    Toggle a user's isActive status
 * @route   PUT /api/v1/admin/users/:id/status
 * @access  Private + Admin
 */
const toggleUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  if (user.role === 'admin') {
    return res.status(400).json({ success: false, message: 'Cannot toggle admin status.' });
  }

  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully.`,
    user,
  });
};

/**
 * @desc    Get all unverified mentors
 * @route   GET /api/v1/admin/mentors/pending
 * @access  Private + Admin
 */
const getPendingMentors = async (req, res) => {
  const mentors = await Mentor.find({ isVerified: false })
    .populate('userId', 'name email avatar createdAt')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: mentors.length,
    mentors,
  });
};

/**
 * @desc    Verify a mentor
 * @route   PUT /api/v1/admin/mentors/:id/verify
 * @access  Private + Admin
 */
const verifyMentor = async (req, res) => {
  const mentor = await Mentor.findByIdAndUpdate(
    req.params.id,
    { isVerified: true, verifiedBy: req.user._id },
    { new: true }
  ).populate('userId', 'name email');

  if (!mentor) {
    return res.status(404).json({ success: false, message: 'Mentor not found.' });
  }

  res.json({ success: true, mentor });
};

/**
 * @desc    Get all unapproved resources
 * @route   GET /api/v1/admin/resources/pending
 * @access  Private + Admin
 */
const getPendingResources = async (req, res) => {
  const resources = await Resource.find({ isApproved: false })
    .populate('uploadedBy', 'name email')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: resources.length,
    resources,
  });
};

/**
 * @desc    Get all feedback entries
 * @route   GET /api/v1/admin/feedback
 * @access  Private + Admin
 */
const getAllFeedback = async (req, res) => {
  const feedback = await Feedback.find()
    .populate('userId', 'name email avatar')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: feedback.length,
    feedback,
  });
};

module.exports = {
  getStats,
  getAllUsers,
  toggleUserStatus,
  getPendingMentors,
  verifyMentor,
  getPendingResources,
  getAllFeedback,
};
