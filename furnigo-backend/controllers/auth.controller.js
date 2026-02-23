const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const admin = require('../config/firebase.config');

// Generate JWT
const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const sendTokenResponse = (user, statusCode, res) => {
  const token = signToken(user._id);
  const userData = user.toObject();
  delete userData.password;
  res.status(statusCode).json({ success: true, token, data: { user: userData } });
};

// Firebase OTP / Phone auth
exports.firebaseAuth = async (req, res) => {
  try {
    const { idToken, name, role } = req.body;
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { uid, phone_number, email, picture, name: firebaseName } = decodedToken;

    let user = await User.findOne({ firebaseUid: uid });

    if (!user) {
      // Check if user exists with phone/email
      if (phone_number) user = await User.findOne({ phone: phone_number });
      if (!user && email) user = await User.findOne({ email });
    }

    if (!user) {
      // Create new user
      user = await User.create({
        firebaseUid: uid,
        name: name || firebaseName || 'FurniGo User',
        phone: phone_number || undefined,
        email: email || undefined,
        avatar: picture || '',
        role: role || 'renter',
      });
    } else {
      // Update firebase UID if needed
      if (!user.firebaseUid) {
        user.firebaseUid = uid;
        user.lastLogin = new Date();
        await user.save();
      }
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    console.error('Firebase auth error:', err);
    res.status(400).json({ success: false, message: err.message });
  }
};

// Google Social Login
exports.googleAuth = async (req, res) => {
  try {
    const { idToken } = req.body;
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { uid, email, name, picture } = decodedToken;

    let user = await User.findOne({ $or: [{ googleId: uid }, { email }] });

    if (!user) {
      user = await User.create({
        firebaseUid: uid,
        googleId: uid,
        name,
        email,
        avatar: picture || '',
        role: 'renter',
      });
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Email/Password Register
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ success: false, message: 'Email already registered' });

    const user = await User.create({ name, email, password, role: role || 'renter' });
    sendTokenResponse(user, 201, res);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Email/Password Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.password) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    if (!(await user.comparePassword(password))) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    if (user.isBanned) return res.status(403).json({ success: false, message: `Account banned: ${user.banReason}` });

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    sendTokenResponse(user, 200, res);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Get current user
exports.getMe = async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
};

// Complete profile after OTP login
exports.completeProfile = async (req, res) => {
  try {
    const { name, email, role, city, state } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, email, role, 'address.city': city, 'address.state': state },
      { new: true, runValidators: true }
    );
    res.json({ success: true, data: { user } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
