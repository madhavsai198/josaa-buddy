const jwt = require('jsonwebtoken');
const User = require('../models/User');

// The single permitted admin email address
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'madhavsaiv789@gmail.com').toLowerCase().trim();

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized to access this route, token missing' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key_123456');
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'No user associated with this token' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token signature is invalid or expired' });
  }
};

const admin = (req, res, next) => {
  const userEmail = (req.user?.email || '').toLowerCase().trim();
  // Double gate: role must be 'admin' AND email must match the designated admin
  if (req.user && req.user.role === 'admin' && userEmail === ADMIN_EMAIL) {
    next();
  } else {
    return res.status(403).json({ message: 'Forbidden: Access restricted to the designated administrator only' });
  }
};

module.exports = { protect, admin };

