const User = require('../models/User');
const jwt = require('jsonwebtoken');
const emailService = require('../services/emailService');

// The sole permitted admin email — no other email may ever have admin role
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'madhavsaiv789@gmail.com').toLowerCase().trim();

// Helper to sign JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret_key_123456', {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.registerUser = async (req, res) => {
  const { name, email, password, jeeMainRank, jeeAdvancedRank, crlRank, category, categoryRank, gender, pwd, homeState, role } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Role is ONLY granted admin if registering email matches the designated admin address
    const assignedRole = email.toLowerCase().trim() === ADMIN_EMAIL ? 'admin' : 'user';

    const user = await User.create({
      name,
      email,
      password,
      jeeMainRank,
      jeeAdvancedRank,
      crlRank,
      category,
      categoryRank,
      gender,
      pwd,
      homeState,
      role: assignedRole,
    });

    const token = generateToken(user._id);

    // Send new signup alert mail notification
    emailService.sendNewUserAlert(user).catch((err) => console.error('Email registration alert failure:', err));

    res.status(201).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        crlRank: user.crlRank,
        jeeMainRank: user.jeeMainRank,
        jeeAdvancedRank: user.jeeAdvancedRank,
        category: user.category,
        categoryRank: user.categoryRank,
        gender: user.gender,
        pwd: user.pwd,
        homeState: user.homeState,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Server registration error' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Enforce role on every login — correct role based on email, fix stale DB values
    const correctRole = user.email.toLowerCase().trim() === ADMIN_EMAIL ? 'admin' : 'user';
    if (user.role !== correctRole) {
      user.role = correctRole;
      await user.save();
    }

    const token = generateToken(user._id);

    // Send login alert notification mail
    const clientInfo = {
      ip: req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent']
    };
    emailService.sendLoginAlert(user, clientInfo).catch((err) => console.error('Login email alert failure:', err));

    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        crlRank: user.crlRank,
        jeeMainRank: user.jeeMainRank,
        jeeAdvancedRank: user.jeeAdvancedRank,
        category: user.category,
        categoryRank: user.categoryRank,
        gender: user.gender,
        pwd: user.pwd,
        homeState: user.homeState,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server login error' });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    res.json({ user: req.user });
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving current session' });
  }
};

// @desc    Logout User
// @route   POST /api/auth/logout
// @access  Private
exports.logoutUser = async (req, res) => {
  res.json({ message: 'Logged out successfully' });
};

// @desc    Forgot Password
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found with this email' });
    }

    // Sign a temporary 10-minute token for password reset link
    const resetToken = jwt.sign({ email }, process.env.JWT_SECRET || 'fallback_secret_key_123456', { expiresIn: '10m' });
    
    // Send real email link using nodemailer
    await emailService.sendPasswordResetEmail(user.email, resetToken);

    res.json({
      message: `A password reset link has been dispatched to ${user.email}. Please check your inbox or spam folder.`,
      resetToken
    });
  } catch (err) {
    res.status(500).json({ message: 'Error triggering password reset link' });
  }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password/:token
// @access  Public
exports.resetPassword = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key_123456');
    const user = await User.findOne({ email: decoded.email });
    
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired token link' });
    }

    user.password = password; // pre-save hook will hash it automatically
    await user.save();

    res.json({ message: 'Password updated successfully! Redirecting...' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid or expired token signature' });
  }
};

// @desc    Update profile preferences
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.crlRank = req.body.crlRank !== undefined ? req.body.crlRank : user.crlRank;
      user.jeeMainRank = req.body.jeeMainRank !== undefined ? req.body.jeeMainRank : user.jeeMainRank;
      user.jeeAdvancedRank = req.body.jeeAdvancedRank !== undefined ? req.body.jeeAdvancedRank : user.jeeAdvancedRank;
      user.category = req.body.category || user.category;
      user.categoryRank = req.body.categoryRank !== undefined ? req.body.categoryRank : user.categoryRank;
      user.gender = req.body.gender || user.gender;
      user.pwd = req.body.pwd || user.pwd;
      user.homeState = req.body.homeState || user.homeState;

      const updatedUser = await user.save();

      res.json({
        message: 'Profile statistics modified successfully',
        user: {
          _id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          crlRank: updatedUser.crlRank,
          jeeMainRank: updatedUser.jeeMainRank,
          jeeAdvancedRank: updatedUser.jeeAdvancedRank,
          category: updatedUser.category,
          categoryRank: updatedUser.categoryRank,
          gender: updatedUser.gender,
          pwd: updatedUser.pwd,
          homeState: updatedUser.homeState,
          role: updatedUser.role,
        }
      });
    } else {
      res.status(404).json({ message: 'User profile not found' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message || 'Profile modification error' });
  }
};

// @desc    Authenticate with Google OAuth
// @route   POST /api/auth/google
// @access  Public
exports.googleLogin = async (req, res) => {
  const { idToken } = req.body;

  try {
    if (!idToken) {
      return res.status(400).json({ message: 'Missing Google identity token' });
    }

    // Call Google APIs to verify the integrity of the JWT payload token info
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`);
    if (!response.ok) {
      return res.status(400).json({ message: 'Invalid or expired Google token' });
    }

    const payload = await response.json();
    const { email, name } = payload;

    if (!email) {
      return res.status(400).json({ message: 'Google account is missing email address' });
    }

    let user = await User.findOne({ email });
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      // Role assigned based on email only — Google login cannot bypass this
      const googleRole = email.toLowerCase().trim() === ADMIN_EMAIL ? 'admin' : 'user';
      user = await User.create({
        name: name || 'Google User',
        email,
        password: Math.random().toString(36).slice(-10), // Random placeholder password
        crlRank: 999999, // default placeholder rank to trigger profile configuration
        category: 'OPEN',
        gender: 'Gender-Neutral',
        pwd: 'NO',
        homeState: 'Delhi',
        role: googleRole
      });

      // Notify administrator on new user signup
      emailService.sendNewUserAlert(user).catch((err) => console.error('Registration email notify failed:', err));
    }

    const token = generateToken(user._id);

    // Send login alert notification mail
    const clientInfo = {
      ip: req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent']
    };
    emailService.sendLoginAlert(user, clientInfo).catch((err) => console.error('Login email notify failed:', err));

    res.json({
      token,
      isNewUser,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        crlRank: user.crlRank,
        jeeMainRank: user.jeeMainRank,
        jeeAdvancedRank: user.jeeAdvancedRank,
        category: user.category,
        categoryRank: user.categoryRank,
        gender: user.gender,
        pwd: user.pwd,
        homeState: user.homeState,
        role: user.role
      }
    });

  } catch (err) {
    res.status(500).json({ message: err.message || 'Google Auth service failure' });
  }
};
