const admin = require('../config/firebase.config');
const jwt = require('jsonwebtoken');
const User = require('../models/User.model');

// Verify JWT token
const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) return res.status(401).json({ success: false, message: 'Not authenticated' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ success: false, message: 'User not found' });
    if (user.isBanned) return res.status(403).json({ success: false, message: 'Account banned' });

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// Require specific roles
const restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Permission denied' });
  }
  next();
};

// Admin only
const adminOnly = restrictTo('admin');

// Verify Firebase token
const verifyFirebaseToken = async (req, res, next) => {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ success: false, message: 'Firebase token required' });

    const decodedToken = await admin.auth().verifyIdToken(idToken);
    req.firebaseUser = decodedToken;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid Firebase token' });
  }
};

// KYC verified check
const requireKYC = (req, res, next) => {
  if (req.user.kyc?.status !== 'verified') {
    return res.status(403).json({ success: false, message: 'KYC verification required' });
  }
  next();
};

module.exports = { protect, restrictTo, adminOnly, verifyFirebaseToken, requireKYC };
