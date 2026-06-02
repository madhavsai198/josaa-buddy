const express = require('express');
const router = express.Router();
const { 
  predictColleges, 
  savePrediction, 
  getSavedPredictions, 
  getSavedPredictionById, 
  deleteSavedPrediction,
  getDistinctBranches,
  getHistoricalTrends,
  getAIChoiceFillingSuggestions
} = require('../controllers/predictionController');
const { protect } = require('../middleware/auth');

router.post('/predict', protect, predictColleges);
router.post('/save', protect, savePrediction);
router.get('/saved', protect, getSavedPredictions);
router.get('/saved/:id', protect, getSavedPredictionById);
router.delete('/saved/:id', protect, deleteSavedPrediction);
router.get('/branches', protect, getDistinctBranches);
router.get('/trends', protect, getHistoricalTrends);
router.post('/ai-choice-optimizer', protect, getAIChoiceFillingSuggestions);

module.exports = router;
