const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  jeeMainRank: {
    type: Number,
  },
  jeeAdvancedRank: {
    type: Number,
  },
  crlRank: {
    type: Number,
    required: true,
  },
  category: {
    type: String,
    enum: ['OPEN', 'OBC-NCL', 'SC', 'ST', 'EWS'],
    default: 'OPEN',
  },
  categoryRank: {
    type: Number,
  },
  gender: {
    type: String,
    enum: ['Gender-Neutral', 'Female-only'],
    default: 'Gender-Neutral',
  },
  pwd: {
    type: String,
    enum: ['YES', 'NO'],
    default: 'NO',
  },
  homeState: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Pre-save hook: Hash password
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
