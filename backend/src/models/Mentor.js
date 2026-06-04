const mongoose = require('mongoose');

const mentorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    expertise: {
      type: [String],
      required: [true, 'Expertise is required'],
    },
    experience: {
      type: Number, // years
    },
    bio: {
      type: String,
      maxlength: [1000, 'Bio cannot exceed 1000 characters'],
    },
    sessionRate: {
      type: Number,
      default: 0, // 0 = free
    },
    currency: {
      type: String,
      default: 'INR',
    },
    availability: {
      type: String,
      enum: ['available', 'busy', 'unavailable'],
      default: 'available',
    },
    languages: {
      type: [String],
      default: ['English'],
    },
    rating: {
      type: Number,
      default: 0,
    },
    totalRatings: {
      type: Number,
      default: 0,
    },
    totalSessions: {
      type: Number,
      default: 0,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    profileVideoUrl: {
      type: String,
    },
    linkedIn: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Mentor', mentorSchema);
