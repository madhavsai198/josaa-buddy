const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  sendMessage,
  getChatHistory,
  explainRecommendation,
  explainComparison,
  explainDecision,
  explainStrategy,
  explainTrends
} = require('../controllers/chatController');

router.post('/', protect, sendMessage);
router.get('/history', protect, getChatHistory);
router.post('/explain-recommendation', protect, explainRecommendation);
router.post('/explain-comparison', protect, explainComparison);
router.post('/explain-decision', protect, explainDecision);
router.post('/explain-strategy', protect, explainStrategy);
router.post('/explain-trends', protect, explainTrends);

module.exports = router;
