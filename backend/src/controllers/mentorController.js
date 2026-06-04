const Mentor = require('../models/Mentor');
const Session = require('../models/Session');
const User = require('../models/User');

/**
 * @desc    Get all verified mentors with optional filters
 * @route   GET /api/v1/mentors
 * @access  Public
 */
const getAllMentors = async (req, res) => {
  const { expertise, availability } = req.query;

  const filter = { isVerified: true };

  if (expertise) {
    // expertise can be comma-separated list
    const expertiseArr = expertise.split(',').map((e) => e.trim());
    filter.expertise = { $in: expertiseArr };
  }

  if (availability) {
    filter.availability = availability;
  }

  const mentors = await Mentor.find(filter)
    .populate('userId', 'name avatar email location')
    .sort({ rating: -1 });

  res.json({
    success: true,
    count: mentors.length,
    mentors,
  });
};

/**
 * @desc    Get a single mentor by ID
 * @route   GET /api/v1/mentors/:id
 * @access  Public
 */
const getMentorById = async (req, res) => {
  const mentor = await Mentor.findById(req.params.id).populate(
    'userId',
    'name avatar email location bio'
  );

  if (!mentor) {
    return res.status(404).json({ success: false, message: 'Mentor not found.' });
  }

  res.json({ success: true, mentor });
};

/**
 * @desc    Mentor updates their own profile
 * @route   PUT /api/v1/mentors/profile
 * @access  Private (mentor)
 */
const updateMentorProfile = async (req, res) => {
  const allowedFields = [
    'expertise',
    'experience',
    'bio',
    'sessionRate',
    'currency',
    'availability',
    'languages',
    'profileVideoUrl',
    'linkedIn',
  ];

  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const mentor = await Mentor.findOneAndUpdate(
    { userId: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  ).populate('userId', 'name avatar email');

  if (!mentor) {
    return res.status(404).json({
      success: false,
      message: 'Mentor profile not found. Please contact admin.',
    });
  }

  res.json({ success: true, mentor });
};

/**
 * @desc    User requests a mentoring session
 * @route   POST /api/v1/mentors/sessions
 * @access  Private (user)
 */
const requestSession = async (req, res) => {
  const { mentorId, topic, description, scheduledAt, duration } = req.body;

  if (!mentorId || !topic || !scheduledAt) {
    return res.status(400).json({
      success: false,
      message: 'mentorId, topic and scheduledAt are required.',
    });
  }

  const mentor = await Mentor.findById(mentorId);
  if (!mentor) {
    return res.status(404).json({ success: false, message: 'Mentor not found.' });
  }

  if (mentor.availability === 'unavailable') {
    return res.status(400).json({
      success: false,
      message: 'This mentor is currently unavailable.',
    });
  }

  const session = await Session.create({
    mentorId,
    menteeId: req.user._id,
    topic,
    description,
    scheduledAt: new Date(scheduledAt),
    duration: duration || 60,
  });

  res.status(201).json({ success: true, session });
};

/**
 * @desc    Get sessions for the current user (mentor sees their sessions; user sees theirs)
 * @route   GET /api/v1/mentors/sessions
 * @access  Private
 */
const getSessions = async (req, res) => {
  let sessions;

  if (req.user.role === 'mentor') {
    // Find the mentor doc for this user
    const mentor = await Mentor.findOne({ userId: req.user._id });
    if (!mentor) {
      return res.status(404).json({ success: false, message: 'Mentor profile not found.' });
    }
    sessions = await Session.find({ mentorId: mentor._id })
      .populate('menteeId', 'name avatar email phone')
      .sort({ scheduledAt: -1 });
  } else {
    sessions = await Session.find({ menteeId: req.user._id })
      .populate({
        path: 'mentorId',
        populate: { path: 'userId', select: 'name avatar email' },
      })
      .sort({ scheduledAt: -1 });
  }

  res.json({
    success: true,
    count: sessions.length,
    sessions,
  });
};

/**
 * @desc    Mentor updates a session (status, meetingLink, notes)
 * @route   PUT /api/v1/mentors/sessions/:id
 * @access  Private (mentor)
 */
const updateSession = async (req, res) => {
  const { status, meetingLink, notes, cancelReason } = req.body;

  const session = await Session.findById(req.params.id);
  if (!session) {
    return res.status(404).json({ success: false, message: 'Session not found.' });
  }

  // Verify the logged-in mentor owns this session
  const mentor = await Mentor.findOne({ userId: req.user._id });
  if (!mentor || session.mentorId.toString() !== mentor._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this session.',
    });
  }

  if (status) session.status = status;
  if (meetingLink) session.meetingLink = meetingLink;
  if (notes) session.notes = notes;
  if (cancelReason) session.cancelReason = cancelReason;

  // Increment totalSessions when mentor marks session as completed
  if (status === 'completed') {
    await Mentor.findByIdAndUpdate(mentor._id, { $inc: { totalSessions: 1 } });
  }

  await session.save();

  res.json({ success: true, session });
};

/**
 * @desc    User rates a completed session
 * @route   POST /api/v1/mentors/sessions/:id/rate
 * @access  Private (user)
 */
const rateSession = async (req, res) => {
  const { menteeRating, menteeReview } = req.body;

  if (!menteeRating || menteeRating < 1 || menteeRating > 5) {
    return res.status(400).json({
      success: false,
      message: 'menteeRating must be between 1 and 5.',
    });
  }

  const session = await Session.findById(req.params.id);
  if (!session) {
    return res.status(404).json({ success: false, message: 'Session not found.' });
  }

  if (session.menteeId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized.' });
  }

  if (session.status !== 'completed') {
    return res.status(400).json({
      success: false,
      message: 'Only completed sessions can be rated.',
    });
  }

  if (session.menteeRating) {
    return res.status(400).json({
      success: false,
      message: 'You have already rated this session.',
    });
  }

  session.menteeRating = menteeRating;
  if (menteeReview) session.menteeReview = menteeReview;
  await session.save();

  // Recalculate mentor's average rating
  const mentor = await Mentor.findById(session.mentorId);
  if (mentor) {
    const newTotal = mentor.totalRatings + 1;
    const newAvg =
      Math.round(((mentor.rating * mentor.totalRatings + menteeRating) / newTotal) * 10) / 10;
    mentor.rating = newAvg;
    mentor.totalRatings = newTotal;
    await mentor.save();
  }

  res.json({ success: true, session });
};

module.exports = {
  getAllMentors,
  getMentorById,
  updateMentorProfile,
  requestSession,
  getSessions,
  updateSession,
  rateSession,
};
