const ChatHistory = require('../models/ChatHistory');
const College = require('../models/College');
const geminiService = require('../services/geminiService');

// @desc    Send a message to the AI Counsellor
// @route   POST /api/chat
// @access  Private
exports.sendMessage = async (req, res) => {
  const { message } = req.body;
  
  if (!message) {
    return res.status(400).json({ message: 'Message is required' });
  }

  try {
    // 1. Fetch previous conversation logs for the user to provide context (limit to last 15)
    const history = await ChatHistory.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(15);
    
    // Reverse to chronological order
    const chronologicalHistory = history.reverse();

    // 2. Call Gemini service
    const aiResponse = await geminiService.generateChatResponse(message, chronologicalHistory);

    // 3. Persist conversation in ChatHistory collection
    const savedChat = await ChatHistory.create({
      userId: req.user._id,
      message,
      response: aiResponse
    });

    res.json({ chat: savedChat });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Error occurred while contacting AI Counsellor' });
  }
};

// @desc    Get Chat History logs
// @route   GET /api/chat/history
// @access  Private
exports.getChatHistory = async (req, res) => {
  try {
    const history = await ChatHistory.find({ userId: req.user._id })
      .sort({ createdAt: 1 });
    res.json({ history });
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve chat history log.' });
  }
};

// @desc    Explain prediction seat why it was recommended
// @route   POST /api/chat/explain-recommendation
// @access  Private
exports.explainRecommendation = async (req, res) => {
  const { prediction } = req.body;
  if (!prediction || !prediction.college) {
    return res.status(400).json({ message: 'Prediction object is required' });
  }

  try {
    const student = req.user;
    const explanation = await geminiService.explainRecommendation(student, prediction);
    res.json({ explanation });
  } catch (err) {
    res.status(500).json({ message: 'Explanation failed' });
  }
};

// @desc    Explain side-by-side college comparisons
// @route   POST /api/chat/explain-comparison
// @access  Private
exports.explainComparison = async (req, res) => {
  const { collegeAId, collegeBId, branchA, branchB } = req.body;
  if (!collegeAId || !collegeBId) {
    return res.status(400).json({ message: 'Both college IDs are required' });
  }

  try {
    const collegeA = await College.findById(collegeAId);
    const collegeB = await College.findById(collegeBId);

    if (!collegeA || !collegeB) {
      return res.status(404).json({ message: 'One or both colleges not found in database.' });
    }

    const explanation = await geminiService.explainComparison(
      collegeA, 
      collegeB, 
      branchA || null, 
      branchB || null, 
      req.user || null
    );
    res.json({ explanation });
  } catch (err) {
    console.error('Comparison AI Error:', err);
    res.status(500).json({ message: 'Comparison explanation failed' });
  }
};

// @desc    Explain Freeze/Float/Slide strategy for a seat
// @route   POST /api/chat/explain-decision
// @access  Private
exports.explainDecision = async (req, res) => {
  const { seat } = req.body;
  if (!seat || !seat.college) {
    return res.status(400).json({ message: 'Seat details are required' });
  }

  try {
    const student = req.user;
    const explanation = await geminiService.explainDecision(student, seat);
    res.json({ explanation });
  } catch (err) {
    res.status(500).json({ message: 'Decision counseling explanation failed' });
  }
};

// @desc    Generate a personalized counseling strategy
// @route   POST /api/chat/explain-strategy
// @access  Private
exports.explainStrategy = async (req, res) => {
  const { branches, instituteTypes } = req.body;
  try {
    const student = req.user;
    const explanation = await geminiService.explainStrategy(student, { branches, instituteTypes });
    res.json({ explanation });
  } catch (err) {
    res.status(500).json({ message: 'Strategy generation failed' });
  }
};

// @desc    Explain historical cutoff trends
// @route   POST /api/chat/explain-trends
// @access  Private
exports.explainTrends = async (req, res) => {
  const { collegeName, branchName, category, quota, gender, trends } = req.body;
  if (!collegeName || !branchName || !category || !quota || !gender || !trends) {
    return res.status(400).json({ message: 'All parameters including trends data are required' });
  }

  try {
    const student = req.user;
    const explanation = await geminiService.explainTrends(student, {
      collegeName,
      branchName,
      category,
      quota,
      gender,
      trends
    });
    res.json({ explanation });
  } catch (err) {
    res.status(500).json({ message: 'Trend explanation analysis failed' });
  }
};
