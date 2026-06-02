const User = require('../models/User');
const College = require('../models/College');
const Cutoff = require('../models/Cutoff');
const SeatMatrix = require('../models/SeatMatrix');
const fs = require('fs');
const csv = require('csv-parser');
const xlsx = require('xlsx');

// @desc    Get counts of all database collection records for analytics dashboard
// @route   GET /api/admin/stats
// @access  Private/Admin
exports.getStats = async (req, res) => {
  try {
    const usersCount = await User.countDocuments();
    const collegesCount = await College.countDocuments();
    const cutoffsCount = await Cutoff.countDocuments();
    const matricesCount = await SeatMatrix.countDocuments();

    res.json({
      stats: {
        usersCount,
        collegesCount,
        cutoffsCount,
        matricesCount
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving statistics counts' });
  }
};

// @desc    Get list of all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving users list' });
  }
};

// @desc    Delete user record
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    await user.deleteOne();
    res.json({ message: 'User account removed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error removing user account' });
  }
};

// @desc    Upload & process JoSAA Cutoffs file (CSV or Excel)
// @route   POST /api/admin/upload-cutoffs
// @access  Private/Admin
exports.uploadCutoffs = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please upload a CSV or Excel file' });
  }

  const results = [];
  const filePath = req.file.path;

  try {
    // Check extension
    if (req.file.originalname.endsWith('.csv')) {
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', async () => {
          await processCutoffRows(results);
          fs.unlinkSync(filePath); // delete temp file
          res.json({ message: `Successfully processed and inserted ${results.length} cutoff rows.` });
        });
    } else {
      // Excel handling
      const workbook = xlsx.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const data = xlsx.utils.sheet_to_json(sheet);
      
      await processCutoffRows(data);
      fs.unlinkSync(filePath);
      res.json({ message: `Successfully processed and inserted ${data.length} cutoff rows.` });
    }
  } catch (err) {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    res.status(500).json({ message: err.message || 'Error occurred while parsing upload file.' });
  }
};

// Helper: process cutoff rows and link to colleges
async function processCutoffRows(rows) {
  for (const row of rows) {
    // Match headers (handling variations of headers)
    const collegeName = row.institute_name || row.Institute || row.college_name || '';
    const branch = row.academic_program || row.Program || row.branch_name || '';
    const quota = row.quota || row.Quota || 'AI';
    const category = row.category || row.Category || 'OPEN';
    const gender = row.gender || row.Gender || 'Gender-Neutral';
    const round = parseInt(row.round || row.Round || 6, 10);
    const openingRank = parseInt(row.opening_rank || row.Opening || 1, 10);
    const closingRank = parseInt(row.closing_rank || row.Closing || 1, 10);
    const year = parseInt(row.year || row.Year || 2025, 10);

    if (!collegeName || !branch) continue;

    // Find or create College record dynamically
    let college = await College.findOne({ name: { $regex: new RegExp(`^${collegeName.trim()}$`, 'i') } });
    if (!college) {
      // Infer type (IIT / NIT / IIIT / GFTI) from college name
      let type = 'GFTI';
      const upperName = collegeName.toUpperCase();
      if (upperName.includes('INDIAN INSTITUTE OF TECHNOLOGY') || upperName.includes('IIT')) {
        type = 'IIT';
      } else if (upperName.includes('NATIONAL INSTITUTE OF TECHNOLOGY') || upperName.includes('NIT')) {
        type = 'NIT';
      } else if (upperName.includes('INDIAN INSTITUTE OF INFORMATION') || upperName.includes('IIIT')) {
        type = 'IIIT';
      }

      // Generate a mock unique code
      const randCode = Math.floor(100 + Math.random() * 900).toString();
      college = await College.create({
        name: collegeName.trim(),
        code: `${type.toLowerCase()}-${randCode}`,
        type,
        state: 'Other', // Will update later or prompt admin
        nirf: 50,
        averagePackage: 12.0,
        highestPackage: 30.0,
        codingCulture: 'Good coding and software development groups.',
        hostelFacilities: 'Standard hostel wings with Wi-Fi connectivity.'
      });
    }

    // Insert Cutoff document
    await Cutoff.create({
      collegeId: college._id,
      branchName: branch.trim(),
      quota,
      category,
      gender,
      round,
      openingRank,
      closingRank,
      year
    });
  }
}

// @desc    Upload & process seat matrix data
// @route   POST /api/admin/upload-seat-matrix
// @access  Private/Admin
exports.uploadSeatMatrix = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please upload a CSV file' });
  }

  const results = [];
  const filePath = req.file.path;

  try {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', async () => {
        for (const row of results) {
          const collegeName = row.institute_name || row.Institute || '';
          const branch = row.academic_program || row.Program || '';
          const quota = row.quota || 'AI';
          const category = row.category || 'OPEN';
          const gender = row.gender || 'Gender-Neutral';
          const seats = parseInt(row.seats || 0, 10);
          const year = parseInt(row.year || 2025, 10);

          if (!collegeName || !branch) continue;

          // Find college
          let college = await College.findOne({ name: { $regex: new RegExp(`^${collegeName.trim()}$`, 'i') } });
          if (!college) {
            // Create if missing
            const randCode = Math.floor(100 + Math.random() * 900).toString();
            college = await College.create({
              name: collegeName.trim(),
              code: `inst-${randCode}`,
              type: collegeName.toUpperCase().includes('IIT') ? 'IIT' : 'NIT',
              state: 'Other',
              nirf: 60,
              averagePackage: 10,
              highestPackage: 25,
              codingCulture: 'General programming culture.',
              hostelFacilities: 'Standard facilities.'
            });
          }

          await SeatMatrix.create({
            collegeId: college._id,
            branchName: branch.trim(),
            quota,
            category,
            gender,
            seats,
            year
          });
        }

        fs.unlinkSync(filePath);
        res.json({ message: `Successfully loaded ${results.length} seat matrix items.` });
      });
  } catch (err) {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    res.status(500).json({ message: 'Error processing seat matrix upload' });
  }
};

// @desc    Get paginated cutoff records
// @route   GET /api/admin/cutoffs
// @access  Private/Admin
exports.getCutoffs = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 50;
    const skip = (page - 1) * limit;

    const filter = {};

    // Filter by year
    if (req.query.year) {
      filter.year = parseInt(req.query.year, 10);
    }

    // Filter by category
    if (req.query.category) {
      filter.category = req.query.category;
    }

    // Filter by round
    if (req.query.round) {
      filter.round = parseInt(req.query.round, 10);
    }

    // Filter by search query (college name or branch name matching regex)
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      
      // Find colleges that match the search string
      const matchingColleges = await College.find({ name: searchRegex }).select('_id');
      const matchingIds = matchingColleges.map(c => c._id);
      
      filter.$or = [
        { branchName: searchRegex },
        { collegeId: { $in: matchingIds } }
      ];
    }

    const cutoffs = await Cutoff.find(filter)
      .populate('collegeId', 'name type code') // populate college details
      .skip(skip)
      .limit(limit)
      .sort({ year: -1, round: -1, closingRank: 1 });

    const total = await Cutoff.countDocuments(filter);

    res.json({
      success: true,
      cutoffs,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit
      }
    });
  } catch (err) {
    console.error('Error retrieving cutoff records:', err);
    res.status(500).json({ message: 'Error retrieving cutoff records' });
  }
};

// @desc    Clear all cutoff records
// @route   DELETE /api/admin/cutoffs/clear
// @access  Private/Admin
exports.clearCutoffs = async (req, res) => {
  try {
    const result = await Cutoff.deleteMany({});
    res.json({
      success: true,
      message: `Successfully deleted all cutoff records (${result.deletedCount} items removed).`
    });
  } catch (err) {
    console.error('Error clearing cutoff records:', err);
    res.status(500).json({ message: 'Failed to delete cutoff records.' });
  }
};


