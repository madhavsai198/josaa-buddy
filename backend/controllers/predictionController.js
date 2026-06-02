const Cutoff = require('../models/Cutoff');
const College = require('../models/College');
const SavedPrediction = require('../models/SavedPrediction');

// @desc    Run prediction algorithm based on rank, category, state & preferences
// @route   POST /api/predictions/predict
// @access  Private
exports.predictColleges = async (req, res) => {
  const { 
    crlRank, 
    jeeMainRank, 
    jeeAdvancedRank, 
    category, 
    categoryRank, 
    gender, 
    pwd, 
    homeState, 
    instituteTypes, 
    branches 
  } = req.body;

  // Validation: Category Rank must be strictly smaller than CRL Rank
  if (category && category !== 'OPEN' && categoryRank) {
    const catRankNum = parseInt(categoryRank, 10);
    const crlRankNum = parseInt(crlRank, 10);
    const mainRankNum = jeeMainRank ? parseInt(jeeMainRank, 10) : null;
    const advRankNum = jeeAdvancedRank ? parseInt(jeeAdvancedRank, 10) : null;

    if (catRankNum >= crlRankNum) {
      return res.status(400).json({ message: 'Category Rank must be strictly smaller than CRL Rank.' });
    }
    if (mainRankNum && catRankNum >= mainRankNum) {
      return res.status(400).json({ message: 'Category Rank must be strictly smaller than JEE Main Rank.' });
    }
    if (advRankNum && catRankNum >= advRankNum) {
      return res.status(400).json({ message: 'Category Rank must be strictly smaller than JEE Advanced Rank.' });
    }
  }

  try {
    // 1. Fetch colleges matching selected types
    const queryTypes = instituteTypes && instituteTypes.length > 0 ? instituteTypes : ['IIT', 'NIT', 'IIIT', 'GFTI'];
    const collegesList = await College.find({ type: { $in: queryTypes } });
    const collegeIds = collegesList.map(c => c._id);
    const collegeMap = {};
    collegesList.forEach(c => {
      collegeMap[c._id.toString()] = c;
    });

    // 2. Query cutoffs linked to these colleges
    // Filter by branches if specified
    const cutoffFilter = { collegeId: { $in: collegeIds } };
    if (branches && branches.length > 0) {
      cutoffFilter.branchName = { $in: branches.map(b => new RegExp(b, 'i')) };
    }

    const allCutoffs = await Cutoff.find(cutoffFilter);
    const recommendations = [];

    // 3. Process matches using JoSAA rules
    for (const cutoff of allCutoffs) {
      const college = collegeMap[cutoff.collegeId.toString()];
      if (!college) continue;

      // Determine Quota eligibility
      // IITs only use 'AI'
      // NITs/IIITs use 'HS' for Home State, 'OS' for Other State, or 'AI'
      let isEligibleQuota = false;
      if (college.type === 'IIT') {
        if (cutoff.quota === 'AI') isEligibleQuota = true;
      } else {
        const isHomeState = college.state.toLowerCase() === homeState.toLowerCase();
        if (isHomeState && cutoff.quota === 'HS') isEligibleQuota = true;
        if (!isHomeState && cutoff.quota === 'OS') isEligibleQuota = true;
        if (cutoff.quota === 'AI') isEligibleQuota = true;
      }

      if (!isEligibleQuota) continue;

      // Determine Exam eligibility (IITs use Advanced, NIT/IIIT/GFTI use Main)
      let candidateRankToCompare = crlRank;
      if (college.type === 'IIT') {
        if (jeeAdvancedRank) {
          candidateRankToCompare = jeeAdvancedRank;
        } else {
          // If student has no Advanced Rank, they cannot qualify for IIT
          continue;
        }
      } else {
        if (jeeMainRank) {
          candidateRankToCompare = jeeMainRank;
        }
      }

      // Determine Category and PwD eligibility
      // JoSAA lists seat allocations for OPEN, OBC-NCL, SC, ST, EWS (along with PwD tags)
      let isEligibleCategory = false;
      let effectiveRank = candidateRankToCompare;

      // Check Category
      if (cutoff.category === 'OPEN' && cutoff.gender === (gender === 'Female-only' ? 'Female-only' : 'Gender-Neutral')) {
        isEligibleCategory = true;
        effectiveRank = candidateRankToCompare; // OPEN seat evaluated against CRL/Main Rank
      } else if (category !== 'OPEN' && cutoff.category === category && cutoff.gender === (gender === 'Female-only' ? 'Female-only' : 'Gender-Neutral')) {
        isEligibleCategory = true;
        effectiveRank = categoryRank || candidateRankToCompare; // Reserved seat evaluated against Category Rank
      }

      if (!isEligibleCategory) continue;

      // Calculate Admission Probability & College Tier classifications
      const closing = cutoff.closingRank;
      
      // Calculate how close the candidate rank is to closing rank
      // Better rank = lower number.
      // E.g., user is 4000, closing is 5000: diff ratio = 4000/5000 = 0.8 (Safe)
      // E.g., user is 6000, closing is 5000: diff ratio = 6000/5000 = 1.2 (Dream)
      const ratio = effectiveRank / closing;

      let type = '';
      let probability = 0;

      if (ratio <= 0.85) {
        type = 'Safe';
        probability = Math.min(99, Math.round(98 - (ratio * 15))); // ~85% to 99%
      } else if (ratio > 0.85 && ratio <= 1.05) {
        type = 'Moderate';
        probability = Math.round(80 - ((ratio - 0.85) * 150)); // ~50% to 80%
      } else if (ratio > 1.05 && ratio <= 1.25) {
        type = 'Dream';
        probability = Math.round(45 - ((ratio - 1.05) * 175)); // ~10% to 45%
      } else {
        // Ranks is too high (ratio > 1.25). Filter out to avoid cluttered lists.
        continue;
      }

      // Safeguard probability bounds
      probability = Math.max(5, Math.min(99, probability));

      recommendations.push({
        college: {
          _id: college._id,
          name: college.name,
          code: college.code,
          type: college.type,
          NIRF: college.nirf,
          averagePackage: college.averagePackage,
          highestPackage: college.highestPackage,
        },
        branchName: cutoff.branchName,
        probability,
        expectedRound: cutoff.round,
        quota: cutoff.quota,
        closingRank: cutoff.closingRank,
        type,
      });
    }

    // Sort: Safe first, then Moderate, then Dream. Within each type, sort by NIRF rank.
    const tierPriority = { 'Safe': 1, 'Moderate': 2, 'Dream': 3 };
    recommendations.sort((a, b) => {
      if (tierPriority[a.type] !== tierPriority[b.type]) {
        return tierPriority[a.type] - tierPriority[b.type];
      }
      return (a.college?.NIRF || 999) - (b.college?.NIRF || 999);
    });

    // Limit to top 40 recommendations to keep frontend responsive
    res.json({ recommendations: recommendations.slice(0, 40) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Error executing prediction engine' });
  }
};

// @desc    Save prediction run parameters & results
// @route   POST /api/predictions/save
// @access  Private
exports.savePrediction = async (req, res) => {
  const { inputs, recommendations } = req.body;
  try {
    const newPrediction = await SavedPrediction.create({
      userId: req.user._id,
      inputs,
      recommendations,
    });
    res.status(201).json({ message: 'Prediction session saved successfully', prediction: newPrediction });
  } catch (err) {
    res.status(500).json({ message: 'Failed to persist prediction details' });
  }
};

// @desc    Get user's saved predictions
// @route   GET /api/predictions/saved
// @access  Private
exports.getSavedPredictions = async (req, res) => {
  try {
    const predictions = await SavedPrediction.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    
    // Return with a count of colleges in each
    const mapped = predictions.map(p => ({
      _id: p._id,
      inputs: p.inputs,
      predictionsCount: p.recommendations.length,
      createdAt: p.createdAt
    }));
    
    res.json({ predictions: mapped });
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving saved runs' });
  }
};

// @desc    Get saved prediction details by ID
// @route   GET /api/predictions/saved/:id
// @access  Private
exports.getSavedPredictionById = async (req, res) => {
  try {
    const prediction = await SavedPrediction.findById(req.params.id);
    if (!prediction) {
      return res.status(404).json({ message: 'Record not found' });
    }
    // Verify user ownership
    if (prediction.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized access to this session data' });
    }
    res.json({ prediction });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching session detail' });
  }
};

// @desc    Delete a saved prediction run
// @route   DELETE /api/predictions/saved/:id
// @access  Private
exports.deleteSavedPrediction = async (req, res) => {
  try {
    const prediction = await SavedPrediction.findById(req.params.id);
    if (!prediction) {
      return res.status(404).json({ message: 'Record not found' });
    }
    if (prediction.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    await prediction.deleteOne();
    res.json({ message: 'Saved run deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete prediction record' });
  }
};

// @desc    Get distinct branch names (optionally filtered by college)
// @route   GET /api/predictions/branches
// @access  Private
exports.getDistinctBranches = async (req, res) => {
  const { collegeId } = req.query;
  try {
    const filter = {};
    if (collegeId) {
      filter.collegeId = collegeId;
    }
    const branches = await Cutoff.distinct('branchName', filter);
    res.json({ branches: branches.sort() });
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving branches list' });
  }
};

// @desc    Get 10 year historical cutoffs for a college & branch
// @route   GET /api/predictions/trends
// @access  Private
exports.getHistoricalTrends = async (req, res) => {
  const { collegeId, branchName, category, quota, gender, round } = req.query;

  try {
    if (!collegeId || !branchName || !category || !quota || !gender) {
      return res.status(400).json({ message: 'Missing parameters for trend analysis' });
    }

    const cutoffs = await Cutoff.find({
      collegeId,
      branchName,
      category,
      quota,
      gender,
      round: round ? parseInt(round, 10) : 6
    }).sort({ year: 1 }); // Sort by year ascending (2016 -> 2025)

    res.json({ trends: cutoffs });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Error fetching historical trends' });
  }
};

// @desc    Get AI Choice-Filling Optimization recommendations from Gemini
// @route   POST /api/predictions/ai-choice-optimizer
// @access  Private
exports.getAIChoiceFillingSuggestions = async (req, res) => {
  try {
    const student = req.user;
    if (!student.crlRank) {
      return res.status(400).json({ message: 'CRL Rank is required in user profile to generate AI suggestions.' });
    }

    let optionsText = '';
    let topEligible = [];

    // 1. Try to find DB matches — but don't block if DB is empty
    try {
      const collegesList = await College.find({});
      const collegeMap = {};
      collegesList.forEach(c => { collegeMap[c._id.toString()] = c; });
      const allCutoffs = await Cutoff.find({ collegeId: { $in: collegesList.map(c => c._id) } });

      const eligibleOptions = [];
      for (const cutoff of allCutoffs) {
        const college = collegeMap[cutoff.collegeId.toString()];
        if (!college) continue;

        let isEligibleQuota = false;
        if (college.type === 'IIT') {
          if (cutoff.quota === 'AI') isEligibleQuota = true;
        } else {
          const isHomeState = (college.state || '').toLowerCase() === (student.homeState || '').toLowerCase();
          if (isHomeState && cutoff.quota === 'HS') isEligibleQuota = true;
          if (!isHomeState && cutoff.quota === 'OS') isEligibleQuota = true;
          if (cutoff.quota === 'AI') isEligibleQuota = true;
        }
        if (!isEligibleQuota) continue;

        let candidateRankToCompare = student.crlRank;
        if (college.type === 'IIT') {
          if (student.jeeAdvancedRank) candidateRankToCompare = student.jeeAdvancedRank;
          else continue;
        } else if (student.jeeMainRank) {
          candidateRankToCompare = student.jeeMainRank;
        }

        let isEligibleCategory = false;
        let effectiveRank = candidateRankToCompare;
        const genderMatch = cutoff.gender === (student.gender === 'Female-only' ? 'Female-only' : 'Gender-Neutral');

        if (cutoff.category === 'OPEN' && genderMatch) {
          isEligibleCategory = true;
        } else if (student.category !== 'OPEN' && cutoff.category === student.category && genderMatch) {
          isEligibleCategory = true;
          effectiveRank = student.categoryRank || candidateRankToCompare;
        }

        if (!isEligibleCategory) continue;

        const ratio = effectiveRank / cutoff.closingRank;
        if (ratio <= 1.25) {
          eligibleOptions.push({
            college: {
              _id: college._id,
              name: college.name,
              type: college.type,
              NIRF: college.nirf || college.NIRF,
              averagePackage: college.averagePackage,
              code: college.code,
            },
            branchName: cutoff.branchName,
            closingRank: cutoff.closingRank,
            expectedRound: cutoff.round,
            quota: cutoff.quota
          });
        }
      }

      eligibleOptions.sort((a, b) => a.closingRank - b.closingRank);
      topEligible = eligibleOptions.slice(0, 25);

      if (topEligible.length > 0) {
        optionsText = topEligible.map((opt, i) =>
          `${i + 1}. Code: ${opt.college.code} | ${opt.college.name} (${opt.college.type}) | Branch: ${opt.branchName} | Quota: ${opt.quota} | Closing Rank: ${opt.closingRank}`
        ).join('\n');
      }
    } catch (dbErr) {
      console.warn('DB cutoff lookup failed, falling back to rank-only Gemini prompt:', dbErr.message);
    }

    // 2. Always call Gemini — with DB options if available, otherwise purely from rank profile
    const geminiService = require('../services/geminiService');
    const aiResponse = await geminiService.explainChoiceFilling(student, optionsText);

    res.json({
      success: true,
      suggestions: aiResponse,
      rawOptions: topEligible   // empty array when DB is empty — frontend handles gracefully
    });
  } catch (err) {
    console.error('Error generating AI choice recommendations:', err);
    res.status(500).json({ message: 'Error generating AI choice recommendations' });
  }
};


