const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      enum: ['video', 'article', 'checklist', 'template', 'guide'],
      required: [true, 'Resource type is required'],
    },
    url: {
      type: String,
      required: [true, 'Resource URL is required'],
    },
    category: {
      type: String,
      enum: ['legal', 'marketing', 'finance', 'operations', 'skills', 'mindset', 'tools'],
      required: [true, 'Resource category is required'],
    },
    thumbnail: {
      type: String,
    },
    duration: {
      type: String,
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    businessIdeas: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BusinessIdea',
      },
    ],
    tags: [{ type: String }],
    viewCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resource', resourceSchema);
