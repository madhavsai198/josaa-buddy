const College = require('../models/College');

// @desc    Get all colleges
// @route   GET /api/colleges
// @access  Public
exports.getColleges = async (req, res) => {
  try {
    const colleges = await College.find({}).sort({ nirf: 1 });
    res.json({ colleges });
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving colleges database list' });
  }
};

// @desc    Get college details by ID
// @route   GET /api/colleges/:id
// @access  Public
exports.getCollegeById = async (req, res) => {
  try {
    const college = await College.findById(req.params.id);
    if (!college) {
      return res.status(404).json({ message: 'College not found' });
    }
    res.json({ college });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching college details' });
  }
};
