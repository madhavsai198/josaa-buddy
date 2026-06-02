const mongoose = require('mongoose');

const collegeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  code: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['IIT', 'NIT', 'IIIT', 'GFTI'],
    required: true,
  },
  state: {
    type: String,
    required: true,
  },
  nirf: {
    type: Number,
    required: true,
  },
  averagePackage: {
    type: Number, // In LPA
    required: true,
  },
  highestPackage: {
    type: Number, // In LPA
    required: true,
  },
  codingCulture: {
    type: String,
    trim: true,
  },
  hostelFacilities: {
    type: String,
    trim: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('College', collegeSchema);
