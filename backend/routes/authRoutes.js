const express = require('express');
const router = express.Router();
const { 
  registerUser, 
  loginUser, 
  googleLogin,
  getMe, 
  logoutUser, 
  forgotPassword, 
  resetPassword, 
  updateProfile 
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/google', googleLogin);
router.post('/logout', protect, logoutUser);
router.get('/me', protect, getMe);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.put('/profile', protect, updateProfile);

module.exports = router;
