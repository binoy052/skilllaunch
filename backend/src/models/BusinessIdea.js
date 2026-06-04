const mongoose = require('mongoose');

const businessIdeaSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  shortDescription: { type: String, maxlength: 200 },
  category: {
    type: String,
    required: true,
    enum: ['tailoring', 'food', 'repair', 'digital', 'crafts', 'education', 'beauty', 'agriculture', 'retail', 'other']
  },
  skills: [{ type: String }],
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  startupCost: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
  startupCostRange: { type: String, default: '₹5,000 - ₹20,000' },
  earningPotential: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  earningRange: { type: String, default: '₹10,000 - ₹30,000/month' },
  timeToLaunch: { type: String, default: '1-2 months' },
  thumbnail: { type: String, default: '' },
  tags: [{ type: String }],
  isApproved: { type: Boolean, default: false },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  viewCount: { type: Number, default: 0 },
  bookmarkCount: { type: Number, default: 0 },
}, { timestamps: true });

businessIdeaSchema.index({ category: 1, difficulty: 1, startupCost: 1 });
businessIdeaSchema.index({ skills: 1 });

module.exports = mongoose.model('BusinessIdea', businessIdeaSchema);
