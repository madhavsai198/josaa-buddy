const mongoose = require('mongoose');

const savedPredictionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  inputs: {
    crlRank: Number,
    jeeMainRank: Number,
    jeeAdvancedRank: Number,
    category: String,
    categoryRank: Number,
    gender: String,
    pwd: String,
    homeState: String,
    instituteTypes: [String],
    branches: [String],
  },
  recommendations: [{
    college: {
      name: String,
      code: String,
      type: String,
      NIRF: Number,
      averagePackage: Number,
      highestPackage: Number,
    },
    branchName: String,
    probability: Number, // Percentage 10-100
    expectedRound: Number,
    quota: String,
    type: {
      type: String, // Dream, Moderate, Safe
    }
  }],
}, { timestamps: true });

module.exports = mongoose.model('SavedPrediction', savedPredictionSchema);
