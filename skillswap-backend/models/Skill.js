const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  category:    { type: String, required: true },
  type:        { type: String, enum: ['offer', 'request'], default: 'offer' },
  level:       { type: String, default: 'Beginner' },
  description: { type: String, default: '' },
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Skill', skillSchema);