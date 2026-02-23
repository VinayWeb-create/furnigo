// wishlist.routes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const User = require('../models/User.model');

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({ path: 'wishlist', populate: { path: 'owner', select: 'name avatar rating' } });
    res.json({ success: true, data: { wishlist: user.wishlist } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/toggle/:listingId', async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const listingId = req.params.listingId;
    const index = user.wishlist.indexOf(listingId);
    if (index > -1) user.wishlist.splice(index, 1);
    else user.wishlist.push(listingId);
    await user.save();
    res.json({ success: true, data: { wishlisted: index === -1 } });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

module.exports = router;
