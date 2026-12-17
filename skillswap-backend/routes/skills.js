const express = require('express');
const Skill = require('../models/Skill');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/skills?limit=12&category=...&search=...
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    const limit = Math.min(parseInt(req.query.limit) || 12, 50);

    const filter = {};
    if (category) filter.category = category;
    if (search) filter.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };

    const skills = await Skill.find(filter)
      .populate('user', 'name university')
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json({ success: true, skills });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/skills  (login required)
router.post('/', auth, async (req, res) => {
  try {
    const { title, category, description } = req.body;
    if (!title || !category)
      return res.status(400).json({ success: false, message: 'Title and category are required.' });

    // Normalise so dropdown values like "Offer" or "teach" never fail validation
    const raw = String(req.body.type || 'offer').toLowerCase();
    const type = ['request', 'learn', 'seeking', 'want'].includes(raw) ? 'request' : 'offer';
    const level = req.body.level || 'Beginner';

    const skill = await Skill.create({
      title, category, type, level, description, user: req.user.id
    });

    res.status(201).json({ success: true, skill });
  } catch (err) {
    console.error(err);
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;