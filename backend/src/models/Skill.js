const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      enum: [
        'technical',
        'creative',
        'culinary',
        'fashion',
        'repair',
        'education',
        'agricultural',
        'beauty',
        'digital',
        'business',
      ],
      required: [true, 'Category is required'],
    },
    icon: {
      type: String,
      default: '🔧',
    },
    description: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Skill', skillSchema);
