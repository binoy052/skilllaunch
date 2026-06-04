const Skill = require('../models/Skill');

/**
 * @desc    Get all active skills, grouped by category
 * @route   GET /api/v1/skills
 * @access  Public
 */
const getAllSkills = async (req, res) => {
  const skills = await Skill.find({ isActive: true }).sort({ category: 1, name: 1 });

  // Group by category
  const grouped = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  res.json({
    success: true,
    count: skills.length,
    skills: grouped,
  });
};

/**
 * @desc    Get distinct skill categories
 * @route   GET /api/v1/skills/categories
 * @access  Public
 */
const getSkillCategories = async (req, res) => {
  const categories = await Skill.distinct('category', { isActive: true });

  res.json({
    success: true,
    categories,
  });
};

module.exports = { getAllSkills, getSkillCategories };
