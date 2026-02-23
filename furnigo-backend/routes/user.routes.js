const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { uploadKYC, uploadAvatar } = require('../config/cloudinary.config');
const User = require('../models/User.model');

router.use(protect);

// Get profile
router.get('/profile', async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

// Update profile
router.patch('/profile', async (req, res) => {
  try {
    const { name, email, city, state, pincode } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, {
      name, email, 'address.city': city, 'address.state': state, 'address.pincode': pincode,
    }, { new: true, runValidators: true });
    res.json({ success: true, data: { user } });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// Upload avatar
router.patch('/avatar', uploadAvatar.single('avatar'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const user = await User.findByIdAndUpdate(req.user._id, { avatar: req.file.path }, { new: true });
    res.json({ success: true, data: { user } });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// Submit KYC
router.post('/kyc', uploadKYC.fields([{ name: 'aadhaarFront' }, { name: 'aadhaarBack' }, { name: 'panCard' }]), async (req, res) => {
  try {
    const { aadhaarNumber } = req.body;
    const kycUpdate = {
      'kyc.status': 'submitted',
      'kyc.aadhaarNumber': aadhaarNumber,
    };
    if (req.files?.aadhaarFront?.[0]) kycUpdate['kyc.aadhaarFront'] = req.files.aadhaarFront[0].path;
    if (req.files?.aadhaarBack?.[0]) kycUpdate['kyc.aadhaarBack'] = req.files.aadhaarBack[0].path;
    if (req.files?.panCard?.[0]) kycUpdate['kyc.panCard'] = req.files.panCard[0].path;

    const user = await User.findByIdAndUpdate(req.user._id, kycUpdate, { new: true });
    res.json({ success: true, message: 'KYC submitted for review', data: { user } });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// Get public user profile
router.get('/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('name avatar rating totalReviews address.city kyc.status createdAt');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: { user } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
