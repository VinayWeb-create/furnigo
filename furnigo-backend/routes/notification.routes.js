// notification.routes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const User = require('../models/User.model');

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('notifications');
    res.json({ success: true, data: { notifications: user.notifications.sort((a, b) => b.createdAt - a.createdAt) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.patch('/read-all', async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { $set: { 'notifications.$[].isRead': true } });
    res.json({ success: true, message: 'All marked read' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

router.patch('/:notifId/read', async (req, res) => {
  try {
    await User.findOneAndUpdate(
      { _id: req.user._id, 'notifications._id': req.params.notifId },
      { $set: { 'notifications.$.isRead': true } }
    );
    res.json({ success: true });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

module.exports = router;
