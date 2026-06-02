const mongoose = require('mongoose');

const cutoffSchema = new mongoose.Schema({
  collegeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'College',
    required: true,
  },
  branchName: {
    type: String,
    required: true,
    trim: true,
  },
  quota: {
    type: String, // HS, OS, AI, etc.
    required: true,
  },
  category: {
    type: String, // OPEN, OBC-NCL, SC, ST, EWS
    required: true,
  },
  gender: {
    type: String, // Gender-Neutral, Female-only
    required: true,
  },
  round: {
    type: Number,
    required: true,
  },
  openingRank: {
    type: Number,
    required: true,
  },
  closingRank: {
    type: Number,
    required: true,
  },
  year: {
    type: Number,
    required: true,
  },
});

// Compound index for super fast queries in prediction engine
cutoffSchema.index({ category: 1, gender: 1, quota: 1, closingRank: 1 });

module.exports = mongoose.model('Cutoff', cutoffSchema);
