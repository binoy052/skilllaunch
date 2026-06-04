const mongoose = require('mongoose');

const stepSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    type: {
      type: String,
      enum: ['action', 'learn', 'legal', 'financial', 'marketing'],
      default: 'action',
    },
    isRequired: { type: Boolean, default: true },
    resources: [{ type: String }],
    estimatedCost: { type: String },
    checklist: [{ type: String }],
  },
  { _id: true }
);

const phaseSchema = new mongoose.Schema(
  {
    phaseNumber: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String },
    duration: { type: String },
    steps: [stepSchema],
  },
  { _id: true }
);

const roadmapSchema = new mongoose.Schema(
  {
    businessIdeaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BusinessIdea',
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: [true, 'Roadmap title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    phases: [phaseSchema],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Roadmap', roadmapSchema);
