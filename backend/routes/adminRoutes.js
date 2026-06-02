const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const { 
  getStats, 
  getUsers, 
  deleteUser, 
  uploadCutoffs, 
  uploadSeatMatrix,
  getCutoffs,
  clearCutoffs
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

// Make sure local uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage });

router.get('/stats', protect, admin, getStats);
router.get('/users', protect, admin, getUsers);
router.get('/cutoffs', protect, admin, getCutoffs);
router.delete('/cutoffs/clear', protect, admin, clearCutoffs);
router.delete('/users/:id', protect, admin, deleteUser);
router.post('/upload-cutoffs', protect, admin, upload.single('file'), uploadCutoffs);
router.post('/upload-seat-matrix', protect, admin, upload.single('file'), uploadSeatMatrix);

module.exports = router;
