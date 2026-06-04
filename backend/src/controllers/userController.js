const User = require('../models/User');
const Progress = require('../models/Progress');
const BusinessIdea = require('../models/BusinessIdea');
const Session = require('../models/Session');
const Resource = require('../models/Resource');

/**
 * @desc    Get current user's profile (with bookmarks populated)
 * @route   GET /api/v1/users/profile
 * @access  Private
 */
const getProfile = async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-password')
    .populate('bookmarks');

  res.json({
    success: true,
    user,
  });
};

/**
 * @desc    Update profile fields
 * @route   PUT /api/v1/users/profile
 * @access  Private
 */
const updateProfile = async (req, res) => {
  const allowedFields = ['name', 'bio', 'phone', 'location', 'skills', 'interests', 'avatar'];
  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  ).select('-password');

  res.json({
    success: true,
    user,
  });
};

/**
 * @desc    Get dashboard data for the current user
 * @route   GET /api/v1/users/dashboard
 * @access  Private
 */
const getDashboard = async (req, res) => {
  const userId = req.user._id;

  const [user, progressList, activeSessions] = await Promise.all([
    User.findById(userId).select('-password').populate('bookmarks'),
    Progress.find({ userId })
      .populate('roadmapId', 'title description phases')
      .populate('businessIdeaId', 'title category thumbnail'),
    Session.countDocuments({ menteeId: userId, status: { $in: ['pending', 'confirmed'] } }),
  ]);

  const bookmarks = user.bookmarks || [];
  const totalRoadmaps = progressList.length;
  const completedRoadmaps = progressList.filter((p) => p.isCompleted).length;
  const totalResources = progressList.reduce(
    (acc, p) => acc + (p.completedResources ? p.completedResources.length : 0),
    0
  );

  res.json({
    success: true,
    user,
    progressList,
    bookmarks,
    stats: {
      totalRoadmaps,
      completedRoadmaps,
      totalResources,
      activeSessions,
    },
  });
};

/**
 * @desc    Add a business idea to bookmarks
 * @route   POST /api/v1/users/bookmarks/:ideaId
 * @access  Private
 */
const addBookmark = async (req, res) => {
  const { ideaId } = req.params;

  // Verify idea exists
  const idea = await BusinessIdea.findById(ideaId);
  if (!idea) {
    return res.status(404).json({ success: false, message: 'Business idea not found.' });
  }

  const user = await User.findById(req.user._id);
  const alreadyBookmarked = user.bookmarks.some(
    (b) => b.toString() === ideaId.toString()
  );

  if (!alreadyBookmarked) {
    user.bookmarks.push(ideaId);
    await user.save({ validateBeforeSave: false });
  }

  res.json({
    success: true,
    message: 'Bookmark added.',
    bookmarks: user.bookmarks,
  });
};

/**
 * @desc    Remove a business idea from bookmarks
 * @route   DELETE /api/v1/users/bookmarks/:ideaId
 * @access  Private
 */
const removeBookmark = async (req, res) => {
  const { ideaId } = req.params;

  await User.findByIdAndUpdate(req.user._id, {
    $pull: { bookmarks: ideaId },
  });

  res.json({
    success: true,
    message: 'Bookmark removed.',
  });
};

/**
 * @desc    Get all bookmarks for current user (populated)
 * @route   GET /api/v1/users/bookmarks
 * @access  Private
 */
const getBookmarks = async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('bookmarks')
    .populate('bookmarks');

  res.json({
    success: true,
    count: user.bookmarks.length,
    bookmarks: user.bookmarks,
  });
};

module.exports = {
  getProfile,
  updateProfile,
  getDashboard,
  addBookmark,
  removeBookmark,
  getBookmarks,
};
