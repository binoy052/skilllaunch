const Resource = require('../models/Resource');

/**
 * @desc    Get all approved resources with filters and pagination
 * @route   GET /api/v1/resources
 * @access  Public
 */
const getAllResources = async (req, res) => {
  const { type, category, search, page = 1, limit = 12 } = req.query;

  const filter = { isApproved: true };

  if (type) filter.type = type;
  if (category) filter.category = category;

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const [resources, total] = await Promise.all([
    Resource.find(filter)
      .populate('uploadedBy', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Resource.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: resources.length,
    total,
    pages: Math.ceil(total / limitNum),
    resources,
  });
};

/**
 * @desc    Get a single resource by ID, increment viewCount
 * @route   GET /api/v1/resources/:id
 * @access  Public
 */
const getResourceById = async (req, res) => {
  const resource = await Resource.findByIdAndUpdate(
    req.params.id,
    { $inc: { viewCount: 1 } },
    { new: true }
  ).populate('uploadedBy', 'name avatar');

  if (!resource) {
    return res.status(404).json({ success: false, message: 'Resource not found.' });
  }

  res.json({ success: true, resource });
};

/**
 * @desc    Create a new resource (mentor or admin)
 * @route   POST /api/v1/resources
 * @access  Private (mentor + admin)
 */
const createResource = async (req, res) => {
  const isAdmin = req.user.role === 'admin';

  const resource = await Resource.create({
    ...req.body,
    isApproved: isAdmin, // Admins get auto-approved; mentors need approval
    uploadedBy: req.user._id,
  });

  res.status(201).json({ success: true, resource });
};

/**
 * @desc    Approve a resource (admin)
 * @route   PUT /api/v1/resources/:id/approve
 * @access  Private + Admin
 */
const approveResource = async (req, res) => {
  const resource = await Resource.findByIdAndUpdate(
    req.params.id,
    { isApproved: true },
    { new: true }
  );

  if (!resource) {
    return res.status(404).json({ success: false, message: 'Resource not found.' });
  }

  res.json({ success: true, resource });
};

/**
 * @desc    Delete a resource (admin)
 * @route   DELETE /api/v1/resources/:id
 * @access  Private + Admin
 */
const deleteResource = async (req, res) => {
  const resource = await Resource.findById(req.params.id);

  if (!resource) {
    return res.status(404).json({ success: false, message: 'Resource not found.' });
  }

  await resource.deleteOne();

  res.json({ success: true, message: 'Resource deleted.' });
};

module.exports = {
  getAllResources,
  getResourceById,
  createResource,
  approveResource,
  deleteResource,
};
