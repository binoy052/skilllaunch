const express = require('express');
const router = express.Router();
const { getAllSkills, getSkillCategories } = require('../controllers/skillController');

// GET /api/v1/skills/categories  — must come before /:id style routes
router.get('/categories', getSkillCategories);

// GET /api/v1/skills
router.get('/', getAllSkills);

module.exports = router;
